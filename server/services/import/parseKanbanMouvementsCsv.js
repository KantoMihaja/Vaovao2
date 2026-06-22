import { parseCsvBuffer, validateCsvRows } from './parseCsv.js'

const REQUIRED_COLUMNS = ['ticket', 'mouvement']

function parseValeur(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null
  }

  const normalized = String(value).trim().replace(',', '.')
  const amount = Number(normalized)

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Valeur invalide : "${value}"`)
  }

  return amount
}

export function normalizeMouvement(value) {
  const raw = String(value ?? '').trim().toLowerCase()

  if (raw === 'fermeture' || raw === 'fermer' || raw === 'close') {
    return { type: 'status', status: 'Closed' }
  }

  if (raw === 'ouverture' || raw === 'ouvrir' || raw === 'open') {
    return { type: 'status', status: 'In Progress' }
  }

  if (raw === 'reouverture') {
    return { type: 'reopen', action: 'reouverture', status: 'In Progress' }
  }

  if (raw === 'annulation' || raw === 'cancel') {
    return { type: 'reopen', action: 'annulation', status: 'In Progress' }
  }

  if (raw === 'new' || raw.includes('nouveau') || raw === 'vaovao') {
    return { type: 'status', status: 'New' }
  }

  if (raw.includes('progress') || raw.includes('cours') || raw.includes('manao')) {
    return { type: 'status', status: 'In Progress' }
  }

  if (raw === 'closed' || raw.includes('clos') || raw.includes('termin') || raw.includes('vita')) {
    return { type: 'status', status: 'Closed' }
  }

  throw new Error(`Mouvement invalide : "${value}" (attendu : ouverture, fermeture, New, In Progress, Closed, reouverture, annulation)`)
}

export function normalizeMouvementRow(row) {
  return {
    ticketRef: String(row.ticket ?? row.num_ticket ?? '').trim(),
    mouvement: normalizeMouvement(row.mouvement ?? row.mvt),
    valeur: parseValeur(row.valeur ?? row.montant),
  }
}

function mapMouvementColumns(row) {
  return {
    ticket: row.ticket ?? row.num_ticket,
    mouvement: row.mouvement ?? row.mvt,
    valeur: row.valeur ?? row.montant,
  }
}

export async function parseKanbanMouvementsCsvBuffer(buffer) {
  const rows = await parseCsvBuffer(buffer)
  const mappedRows = rows.map(mapMouvementColumns)
  validateCsvRows(mappedRows, REQUIRED_COLUMNS)

  return mappedRows.map(normalizeMouvementRow)
}
