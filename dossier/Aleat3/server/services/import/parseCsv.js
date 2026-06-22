import { Readable } from 'node:stream'
import csv from 'csv-parser'

const REQUIRED_COLUMNS = ['asset_tag']

export function parsePurchaseDate(value) {
  if (!value || !String(value).trim()) {
    return null
  }

  const raw = String(value).trim()

  const ddmmyyyy = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  const yyyymmdd = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (yyyymmdd) {
    return raw
  }

  throw new Error(`Format de date invalide : "${raw}" (attendu : JJ/MM/AAAA)`)
}

export function parsePurchaseCost(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null
  }

  const normalized = String(value).trim().replace(',', '.')
  const amount = Number(normalized)

  if (Number.isNaN(amount)) {
    throw new Error(`Coût d'achat invalide : "${value}"`)
  }

  return amount
}

function normalizeRow(row) {
  const normalized = {}

  for (const [key, value] of Object.entries(row)) {
    normalized[key.trim().toLowerCase()] = typeof value === 'string' ? value.trim() : value
  }

  return normalized
}

export function parseCsvBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const rows = []

    Readable.from(buffer)
      .pipe(csv({
        mapHeaders: ({ header }) => header.replace(/^\uFEFF/, '').trim().toLowerCase(),
        skipLines: 0,
      }))
      .on('data', (row) => {
        const normalized = normalizeRow(row)
        if (Object.values(normalized).some((value) => String(value ?? '').trim() !== '')) {
          rows.push(normalized)
        }
      })
      .on('end', () => resolve(rows))
      .on('error', reject)
  })
}

export function validateCsvRows(rows, requiredColumns = ['asset_tag']) {
  if (rows.length === 0) {
    throw new Error('Le fichier CSV est vide ou ne contient aucune ligne de données')
  }

  const missingColumns = requiredColumns.filter((column) => !(column in rows[0]))
  if (missingColumns.length > 0) {
    throw new Error(`Colonnes obligatoires manquantes : ${missingColumns.join(', ')}`)
  }
}
