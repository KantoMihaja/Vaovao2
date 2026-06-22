import {
  ticketExists,
  insertTicket,
  insertTicketAsset,
} from '../../db/sqlite.js'
import { parseTicketsCsvBuffer } from './parseTicketsCsv.js'

async function importTicketRow(ticket, lineNumber) {
  const exists = await ticketExists(ticket.external_ticket_number)

  if (exists) {
    return {
      status: 'skipped',
      line: lineNumber,
      external_ticket_number: ticket.external_ticket_number,
      message: 'Ticket déjà existant (Num_Ticket en doublon)',
    }
  }

  const ticketId = await insertTicket(ticket)

  for (const assetTag of ticket.items) {
    await insertTicketAsset(ticketId, assetTag)
  }

  return {
    status: 'created',
    line: lineNumber,
    ticket_id: ticketId,
    external_ticket_number: ticket.external_ticket_number,
    asset_tags: ticket.items,
    message: `Ticket importé avec ${ticket.items.length} asset(s) associé(s)`,
  }
}

export async function importTicketsFromCsv(buffer) {
  const tickets = await parseTicketsCsvBuffer(buffer)

  const results = {
    total: tickets.length,
    created: 0,
    skipped: 0,
    errors: 0,
    details: [],
  }

  for (let index = 0; index < tickets.length; index += 1) {
    const lineNumber = index + 2
    const ticket = tickets[index]

    try {
      const result = await importTicketRow(ticket, lineNumber)
      results.details.push(result)

      if (result.status === 'created') {
        results.created += 1
      } else if (result.status === 'skipped') {
        results.skipped += 1
      }
    } catch (error) {
      results.errors += 1
      results.details.push({
        status: 'error',
        line: lineNumber,
        external_ticket_number: ticket.external_ticket_number,
        message: error.message,
      })
    }
  }

  return results
}
