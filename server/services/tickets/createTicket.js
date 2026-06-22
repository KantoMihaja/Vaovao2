import {
  insertTicket,
  insertTicketAsset,
  getTicketById,
} from '../../db/sqlite.js'

const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High']

function formatDate(now) {
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = now.getFullYear()
  return `${day}/${month}/${year}`
}


function formatHeure(now) {
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function normalizeAssetTags(assets) {
  if (!Array.isArray(assets)) {
    return []
  }

  const tags = assets
    .map((tag) => String(tag).trim())
    .filter(Boolean)

  return [...new Set(tags)]
}

/**
 * Crée un ticket dans SQLite et associe les asset tags sélectionnés.
 */
export async function createTicket({ titre, description, priority, assets }) {
  const trimmedTitle = String(titre ?? '').trim()
  const trimmedDescription = String(description ?? '').trim()
  const trimmedPriority = String(priority ?? '').trim()
  const assetTags = normalizeAssetTags(assets)

  if (!trimmedTitle) {
    throw new Error('Le titre est obligatoire')
  }

  if (!trimmedPriority) {
    throw new Error('La priorité est obligatoire')
  }

  if (!ALLOWED_PRIORITIES.includes(trimmedPriority)) {
    throw new Error(`Priorité invalide. Valeurs acceptées : ${ALLOWED_PRIORITIES.join(', ')}`)
  }

  if (assetTags.length === 0) {
    throw new Error('Au moins un asset doit être sélectionné')
  }

  const now = new Date()

  const ticketId = await insertTicket({
    external_ticket_number: `WEB-${Date.now()}`,
    date_ticket: formatDate(now),
    heure_ticket: formatHeure(now),
    titre: trimmedTitle,
    description: trimmedDescription,
    status: 'New',
    priority: trimmedPriority,
  })

  for (const assetTag of assetTags) {
    await insertTicketAsset(ticketId, assetTag)
  }

  return getTicketById(ticketId)
}
