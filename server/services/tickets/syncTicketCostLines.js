import {
  buildCostTimestamp,
  deleteTicketCostLinesByType,
  getNextCostGroup,
  getSumClosedCosts,
  getTicketById,
  getTypeCoutId,
  insertTicketCostLine,
} from '../../db/sqlite.js'
import { listAssets } from '../assets/listAssets.js'

async function buildAssetMap() {
  const assetByTag = new Map()

  try {
    const { assets } = await listAssets({})
    for (const asset of assets) {
      if (asset.asset_tag) {
        assetByTag.set(asset.asset_tag, {
          id_item: asset.id,
          category: asset.category || '—',
        })
      }
    }
  } catch (error) {
    console.warn('Snipe-IT indisponible pour ticket_costs:', error.message)
  }

  return assetByTag
}

/**
 * Insère des lignes ticket_costs pour un montant donné, réparti entre les items.
 * @param {string} typeLibelle - 'cout' (fermeture) ou 'reouverture'
 * @param {boolean} replaceExisting - si true, supprime d'abord les lignes de ce type
 */
export async function insertTicketCostLinesForAmount(
  ticketId,
  amount,
  typeLibelle,
  { replaceExisting = false } = {},
) {
  const idTypeCout = await getTypeCoutId(typeLibelle)

  if (!idTypeCout) {
    throw new Error(`Type de coût inconnu : ${typeLibelle}`)
  }

  if (replaceExisting) {
    await deleteTicketCostLinesByType(ticketId, idTypeCout)
  }

  const ticket = await getTicketById(ticketId)
  if (!ticket) {
    return []
  }

  const tags = ticket.asset_tags ?? []
  const itemCount = Math.max(tags.length, 1)
  const costPerItem = Number(amount) / itemCount
  const assetByTag = await buildAssetMap()
  const tagsToUse = tags.length > 0 ? tags : [null]
  const insertedIds = []
  const groupe = await getNextCostGroup(ticketId)
  const enregistre_le = await buildCostTimestamp()

  for (const assetTag of tagsToUse) {
    const assetInfo = assetTag ? assetByTag.get(assetTag) : null

    const lineId = await insertTicketCostLine({
      id_ticket: ticketId,
      cout: costPerItem,
      id_item: assetInfo?.id_item ?? null,
      category: assetInfo?.category ?? '—',
      id_type_cout: idTypeCout,
      groupe,
      enregistre_le,
    })

    insertedIds.push(lineId)
  }

  return insertedIds
}

/** Fermeture : ajoute des lignes de type « cout » (chaque fermeture est conservée). */
export async function syncClosureCostLines(ticketId, totalCout) {
  return insertTicketCostLinesForAmount(ticketId, totalCout, 'cout', {
    replaceExisting: false,
  })
}

/**
 * Réouverture : valeur saisie + 10 % de la somme des fermetures du ticket.
 * La valeur saisie et le supplément 10 % sont répartis équitablement entre les assets.
 */
export async function syncReopenCostLines(ticketId, userEnteredTotal, surchargeRate = 0.10) {
  const idTypeCout = await getTypeCoutId('reouverture')

  if (!idTypeCout) {
    throw new Error('Type de coût inconnu : reouverture')
  }

  const ticket = await getTicketById(ticketId)
  if (!ticket) {
    return []
  }

  const userTotal = Number(userEnteredTotal)
  const sumClosedTicket = await getSumClosedCosts(ticketId)
  const totalSurcharge = sumClosedTicket * surchargeRate
  const tags = ticket.asset_tags ?? []
  const tagsToUse = tags.length > 0 ? tags : [null]
  const itemCount = tagsToUse.length
  const basePerItem = userTotal / itemCount
  const surchargePerItem = totalSurcharge / itemCount
  const assetByTag = await buildAssetMap()
  const insertedIds = []
  const groupe = await getNextCostGroup(ticketId)
  const enregistre_le = await buildCostTimestamp()

  for (const assetTag of tagsToUse) {
    const assetInfo = assetTag ? assetByTag.get(assetTag) : null
    const lineCout = basePerItem + surchargePerItem

    const lineId = await insertTicketCostLine({
      id_ticket: ticketId,
      cout: lineCout,
      id_item: assetInfo?.id_item ?? null,
      category: assetInfo?.category ?? '—',
      id_type_cout: idTypeCout,
      groupe,
      enregistre_le,
      valeur_saisie: userTotal,
    })

    insertedIds.push(lineId)
  }

  return insertedIds
}
