import { parseCsvBuffer, validateCsvRows } from './parseCsv.js'

const REQUIRED_COLUMNS = ['num_ticket', 'date', 'heure', 'titre', 'status', 'priority']

const COLUMN_ALIASES = {
  num_ticket: ['num_ticket', 'num ticket', 'numero_ticket'],
}

function getColumnValue(row, field) {
  if (row[field] !== undefined) {
    return row[field]
  }

  for (const alias of COLUMN_ALIASES[field] ?? []) {
    if (row[alias] !== undefined) {
      return row[alias]
    }
  }

  return undefined
}

export function parseItems(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return []
  }

  const raw = String(value).trim()

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      throw new Error('Items doit être un tableau JSON')
    }
    return parsed.map((tag) => String(tag).trim()).filter(Boolean)
  } catch {
    if (raw.startsWith('[')) {
      throw new Error(`Colonne Items JSON invalide : ${raw}`)
    }

    return raw.split(',').map((tag) => tag.trim()).filter(Boolean)
  }
}

export function normalizeTicketRow(row) {
  return {
    external_ticket_number: String(getColumnValue(row, 'num_ticket') ?? '').trim(),
    date_ticket: String(row.date ?? '').trim(),
    heure_ticket: String(row.heure ?? '').trim(),
    titre: String(row.titre ?? '').trim(),
    description: String(row.description ?? '').trim(),
    status: String(row.status ?? '').trim(),
    priority: String(row.priority ?? '').trim(),
    items: parseItems(row.items),
  }
}

export function validateTicketRow(ticket, lineNumber) {
  if (!ticket.external_ticket_number) {
    throw new Error(`Ligne ${lineNumber} : Num_Ticket manquant`)
  }
  if (!ticket.date_ticket) {
    throw new Error(`Ligne ${lineNumber} : Date manquante`)
  }
  if (!ticket.heure_ticket) {
    throw new Error(`Ligne ${lineNumber} : Heure manquante`)
  }
  if (!ticket.titre) {
    throw new Error(`Ligne ${lineNumber} : Titre manquant`)
  }
  if (!ticket.status) {
    throw new Error(`Ligne ${lineNumber} : Status manquant`)
  }
  if (!ticket.priority) {
    throw new Error(`Ligne ${lineNumber} : Priority manquante`)
  }
}

export async function parseTicketsCsvBuffer(buffer) {
  const rows = await parseCsvBuffer(buffer)
  validateCsvRows(rows, REQUIRED_COLUMNS)

  return rows.map((row, index) => {
    const ticket = normalizeTicketRow(row)
    validateTicketRow(ticket, index + 2)
    return ticket
  })
}
