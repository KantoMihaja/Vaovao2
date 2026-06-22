import { getTicketByExternalNumber, getTicketById } from '../../db/sqlite.js'
import { updateTicketStatus } from '../tickets/updateTicketStatus.js'
import { parseKanbanMouvementsCsvBuffer } from './parseKanbanMouvementsCsv.js'

async function resolveTicket(ticketRef) {
  if (!/^\d+$/.test(ticketRef)) {
    return getTicketByExternalNumber(ticketRef)
  }

  const byId = await getTicketById(Number(ticketRef))
  if (byId) {
    return byId
  }

  return getTicketByExternalNumber(ticketRef)
}

function resolveReopenParams(existingStatus, targetStatus, mouvement, valeur) {
  if (targetStatus === 'Closed') {
    return { cout: valeur, reopenAction: null }
  }

  if (existingStatus !== 'Closed' || targetStatus !== 'In Progress') {
    return { cout: null, reopenAction: null }
  }

  if (mouvement.type === 'reopen') {
    if (mouvement.action === 'reouverture') {
      if (valeur == null) {
        throw new Error('Valeur obligatoire pour une réouverture')
      }
      return {
        cout: valeur,
        reopenAction: 'reouverture',
      }
    }
    return {
      cout: null,
      reopenAction: mouvement.action,
    }
  }

  if (valeur != null) {
    return { cout: valeur, reopenAction: 'reouverture' }
  }

  return { cout: null, reopenAction: 'annulation' }
}

async function importMouvementRow(row, lineNumber) {
  if (!row.ticketRef) {
    throw new Error(`Ligne ${lineNumber} : ticket manquant`)
  }

  if (!/^\d+$/.test(row.ticketRef)) {
    throw new Error(`Ligne ${lineNumber} : id ticket invalide (${row.ticketRef}) — id numérique attendu`)
  }

  const ticket = await resolveTicket(row.ticketRef)

  if (!ticket) {
    throw new Error(`Ligne ${lineNumber} : ticket introuvable (id ${row.ticketRef})`)
  }

  const targetStatus = row.mouvement.status
  const { cout, reopenAction } = resolveReopenParams(
    ticket.status,
    targetStatus,
    row.mouvement,
    row.valeur,
  )

  if (
    ticket.status === targetStatus
    && reopenAction == null
    && targetStatus !== 'Closed'
  ) {
    return {
      status: 'skipped',
      line: lineNumber,
      ticket_id: ticket.id,
      ticket_ref: row.ticketRef,
      message: 'Ticket déjà dans cette colonne',
    }
  }

  const updatedTicket = await updateTicketStatus(
    ticket.id,
    targetStatus,
    cout,
    reopenAction,
  )

  return {
    status: 'updated',
    line: lineNumber,
    ticket_id: ticket.id,
    ticket_ref: row.ticketRef,
    from_status: ticket.status,
    to_status: updatedTicket.status,
    cout: updatedTicket.cout ?? null,
    message: `Ticket ${row.ticketRef} déplacé vers ${updatedTicket.status}`,
  }
}

export async function importKanbanMouvementsFromCsv(buffer) {
  const rows = await parseKanbanMouvementsCsvBuffer(buffer)

  const results = {
    total: rows.length,
    updated: 0,
    skipped: 0,
    errors: 0,
    details: [],
  }

  for (let index = 0; index < rows.length; index += 1) {
    const lineNumber = index + 2
    const row = rows[index]

    try {
      const result = await importMouvementRow(row, lineNumber)
      results.details.push(result)

      if (result.status === 'updated') {
        results.updated += 1
      } else if (result.status === 'skipped') {
        results.skipped += 1
      }
    } catch (error) {
      results.errors += 1
      results.details.push({
        status: 'error',
        line: lineNumber,
        ticket_ref: row.ticketRef,
        message: error.message,
      })
    }
  }

  return results
}
