import {
  deleteTicketCostLines,
  getTicketById,
  updateTicketStatus as updateStatusInDb,
} from '../../db/sqlite.js'
import {
  syncClosureCostLines,
  syncReopenCostLines,
} from './syncTicketCostLines.js'

export const ALLOWED_KANBAN_STATUSES = ['New', 'In Progress', 'Closed']
export const REOPEN_ACTIONS = ['reouverture', 'annulation']

function normalizeCout(value, { required = false } = {}) {
  if (value === undefined || value === null || String(value).trim() === '') {
    if (required) {
      throw new Error('Coût obligatoire')
    }
    return null
  }

  const normalized = String(value).trim().replace(',', '.')
  const cost = Number(normalized)

  if (!Number.isFinite(cost) || cost < 0) {
    throw new Error('Coût invalide')
  }

  return cost
}

export async function updateTicketStatus(ticketId, status, cout = null, reopenAction = null) {
  const trimmedStatus = String(status ?? '').trim()
  const trimmedReopenAction = reopenAction ? String(reopenAction).trim() : null

  if (!ALLOWED_KANBAN_STATUSES.includes(trimmedStatus)) {
    throw new Error(`Statut invalide. Valeurs acceptées : ${ALLOWED_KANBAN_STATUSES.join(', ')}`)
  }

  const existing = await getTicketById(ticketId)

  if (!existing) {
    throw new Error('Ticket introuvable')
  }

  let newCout = existing.cout ?? null
  let forceCout = false
  let additionalReopenCost = null

  if (trimmedStatus === 'Closed') {
    const closureCost = normalizeCout(cout, { required: true })
    newCout = closureCost
    forceCout = true
  } else if (
    trimmedStatus === 'In Progress'
    && existing.status === 'Closed'
  ) {
    if (!trimmedReopenAction || !REOPEN_ACTIONS.includes(trimmedReopenAction)) {
      throw new Error('Action de réouverture obligatoire (reouverture ou annulation)')
    }

    if (trimmedReopenAction === 'annulation') {
      newCout = null
      forceCout = true
    } else {
      additionalReopenCost = normalizeCout(cout, { required: true })
      newCout = (Number(existing.cout) || 0) + additionalReopenCost
      forceCout = true
    }
  }

  const ticket = await updateStatusInDb(
    ticketId,
    trimmedStatus,
    newCout,
    { forceCout },
  )

  if (!ticket) {
    throw new Error('Ticket introuvable')
  }

  if (trimmedStatus === 'Closed') {
    await syncClosureCostLines(ticketId, newCout)
  } else if (existing.status === 'Closed' && trimmedStatus === 'In Progress') {
    if (trimmedReopenAction === 'annulation') {
      await deleteTicketCostLines(ticketId)
    } else if (additionalReopenCost != null) {
      await syncReopenCostLines(ticketId, additionalReopenCost)
    }
  }

  return ticket
}
