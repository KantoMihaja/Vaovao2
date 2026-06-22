import {
  getTicketCostLinesForTicket,
  updateReopenGroupAmounts,
  updateReopenGroupValeurSaisie,
} from '../../db/sqlite.js'
import { REOPEN_SURCHARGE_RATE } from './updateTicketStatus.js'

function groupMovements(lines) {
  const groupMap = new Map()

  for (const line of lines) {
    const key = `${line.groupe}:${line.type_cout}`
    if (!groupMap.has(key)) {
      groupMap.set(key, {
        groupe: line.groupe,
        type_cout: line.type_cout,
        enregistre_le: line.enregistre_le,
        lines: [],
      })
    }
    groupMap.get(key).lines.push(line)
  }

  return [...groupMap.values()].sort((a, b) => {
    if (a.enregistre_le !== b.enregistre_le) {
      return String(a.enregistre_le).localeCompare(String(b.enregistre_le))
    }
    return Number(a.groupe) - Number(b.groupe)
  })
}

function sumGroupAmount(group) {
  return group.lines.reduce((total, line) => total + Number(line.cout), 0)
}

function resolveValeurSaisie(group, sumClosedBefore, rate) {
  const stored = group.lines[0]?.valeur_saisie
  if (stored != null && Number.isFinite(Number(stored))) {
    return Number(stored)
  }

  const currentTotal = sumGroupAmount(group)
  const inferred = currentTotal - sumClosedBefore * rate
  return Math.max(0, inferred)
}

/**
 * Recalcule toutes les réouvertures d'un ticket après modification d'une fermeture.
 * Chaque réouverture conserve sa valeur_saisie ; seul le 10 % est recalculé.
 */
export async function recalculateReopensForTicket(
  ticketId,
  rate = REOPEN_SURCHARGE_RATE,
) {
  const lines = await getTicketCostLinesForTicket(ticketId)
  const movements = groupMovements(lines)
  let sumClosed = 0
  let updatedLines = 0

  for (const movement of movements) {
    if (movement.type_cout === 'cout') {
      sumClosed += sumGroupAmount(movement)
      continue
    }

    if (movement.type_cout !== 'reouverture') {
      continue
    }

    const valeurSaisie = resolveValeurSaisie(movement, sumClosed, rate)
    const newTotal = valeurSaisie + sumClosed * rate
    const perItem = newTotal / movement.lines.length
    const lineAmounts = movement.lines.map((line) => ({
      id: line.id,
      cout: perItem,
    }))

    await updateReopenGroupAmounts(
      ticketId,
      movement.groupe,
      lineAmounts,
      valeurSaisie,
    )
    updatedLines += movement.lines.length
  }

  return updatedLines
}

/**
 * Met à jour valeur_saisie d'un groupe réouverture après édition manuelle d'une ligne.
 */
export async function syncReopenValeurSaisieAfterEdit(
  ticketId,
  groupe,
  rate = REOPEN_SURCHARGE_RATE,
) {
  const lines = await getTicketCostLinesForTicket(ticketId)
  const movements = groupMovements(lines)
  let sumClosed = 0

  for (const movement of movements) {
    if (movement.type_cout === 'cout') {
      sumClosed += sumGroupAmount(movement)
      continue
    }

    if (movement.type_cout !== 'reouverture') {
      continue
    }

    if (Number(movement.groupe) !== Number(groupe)) {
      continue
    }

    const groupTotal = sumGroupAmount(movement)
    const valeurSaisie = Math.max(0, groupTotal - sumClosed * rate)

    await updateReopenGroupValeurSaisie(ticketId, movement.groupe, valeurSaisie)
    return movement.lines.length
  }

  return 0
}
