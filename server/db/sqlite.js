import path from 'node:path'
import fs from 'node:fs'
import sqlite3 from 'sqlite3'
import { config } from '../config.js'

sqlite3.verbose()

let db = null

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) reject(error)
      else resolve({ lastID: this.lastID, changes: this.changes })
    })
  })
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) reject(error)
      else resolve(row)
    })
  })
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) reject(error)
      else resolve(rows)
    })
  })
}

async function createTables() {
  await run(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_ticket_number TEXT NOT NULL UNIQUE,
      date_ticket TEXT NOT NULL,
      heure_ticket TEXT NOT NULL,
      titre TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      cout REAL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  await ensureTicketCoutColumn()

  await run(`
    CREATE TABLE IF NOT EXISTS ticket_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL,
      asset_tag TEXT NOT NULL,
      FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
      UNIQUE(ticket_id, asset_tag)
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS kanban_settings (
      status TEXT PRIMARY KEY,
      label_mg TEXT NOT NULL,
      background_color TEXT NOT NULL
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS type_cout (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      libelle TEXT NOT NULL UNIQUE
    )
  `)

  await seedTypeCout()

  await run(`
    CREATE TABLE IF NOT EXISTS parametre_pourcentage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pourcentage REAL NOT NULL
    )
  `)

  await seedParametrePourcentage()

  await run(`
    CREATE TABLE IF NOT EXISTS ticket_costs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ticket INTEGER NOT NULL,
      cout REAL NOT NULL,
      id_item INTEGER,
      category TEXT,
      id_type_cout INTEGER NOT NULL,
      groupe INTEGER NOT NULL,
      enregistre_le TEXT NOT NULL,
      FOREIGN KEY (id_ticket) REFERENCES tickets(id) ON DELETE CASCADE,
      FOREIGN KEY (id_type_cout) REFERENCES type_cout(id)
    )
  `)

  await ensureTicketCostsTypeColumn()
  await ensureTicketCostsGroupColumns()
  await ensureTicketCostsValeurSaisieColumn()

  await seedKanbanSettings()
}

const DEFAULT_TYPE_COUT = [
  { libelle: 'cout' },
  { libelle: 'reouverture' },
]

async function seedTypeCout() {
  for (const item of DEFAULT_TYPE_COUT) {
    const existing = await get('SELECT id FROM type_cout WHERE libelle = ?', [item.libelle])
    if (!existing) {
      await run('INSERT INTO type_cout (libelle) VALUES (?)', [item.libelle])
    }
  }
}

async function seedParametrePourcentage() {
  const row = await get('SELECT COUNT(*) AS total FROM parametre_pourcentage')
  if ((row?.total ?? 0) === 0) {
    await run('INSERT INTO parametre_pourcentage (pourcentage) VALUES (?)', [25])
  }
}

async function ensureTicketCostsTypeColumn() {
  const columns = await all('PRAGMA table_info(ticket_costs)')
  const names = columns.map((column) => column.name)

  if (!names.includes('id_type_cout')) {
    await seedTypeCout()
    const coutType = await get("SELECT id FROM type_cout WHERE libelle = 'cout'")
    await run(
      'ALTER TABLE ticket_costs ADD COLUMN id_type_cout INTEGER REFERENCES type_cout(id)',
    )
    if (coutType?.id) {
      await run('UPDATE ticket_costs SET id_type_cout = ? WHERE id_type_cout IS NULL', [
        coutType.id,
      ])
    }
  }
}

async function ensureTicketCostsGroupColumns() {
  const columns = await all('PRAGMA table_info(ticket_costs)')
  const names = columns.map((column) => column.name)

  if (!names.includes('groupe')) {
    await run('ALTER TABLE ticket_costs ADD COLUMN groupe INTEGER')
    await run('UPDATE ticket_costs SET groupe = id WHERE groupe IS NULL')
  }

  if (!names.includes('enregistre_le')) {
    await run('ALTER TABLE ticket_costs ADD COLUMN enregistre_le TEXT')
    await run("UPDATE ticket_costs SET enregistre_le = datetime('now') WHERE enregistre_le IS NULL")
  }
}

async function ensureTicketCostsValeurSaisieColumn() {
  const columns = await all('PRAGMA table_info(ticket_costs)')
  const names = columns.map((column) => column.name)

  if (!names.includes('valeur_saisie')) {
    await run('ALTER TABLE ticket_costs ADD COLUMN valeur_saisie REAL')
  }
}

async function ensureTicketCoutColumn() {
  const columns = await all('PRAGMA table_info(tickets)')
  const names = columns.map((column) => column.name)

  if (!names.includes('cout')) {
    await run('ALTER TABLE tickets ADD COLUMN cout REAL')
  }
}

const DEFAULT_KANBAN_SETTINGS = [
  { status: 'New', label_mg: 'Vaovao', background_color: '#dbeafe' },
  { status: 'In Progress', label_mg: 'Efa manao', background_color: '#fef3c7' },
  { status: 'Closed', label_mg: 'Vita', background_color: '#dcfce7' },
]

async function seedKanbanSettings() {
  const row = await get('SELECT COUNT(*) AS total FROM kanban_settings')
  if ((row?.total ?? 0) > 0) {
    return
  }

  for (const setting of DEFAULT_KANBAN_SETTINGS) {
    await run(
      'INSERT INTO kanban_settings (status, label_mg, background_color) VALUES (?, ?, ?)',
      [setting.status, setting.label_mg, setting.background_color],
    )
  }
}

export async function initSqlite() {
  const dbPath = path.resolve(config.sqlite.path)
  const dbDir = path.dirname(dbPath)

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true })
  }

  db = await new Promise((resolve, reject) => {
    const instance = new sqlite3.Database(dbPath, (error) => {
      if (error) reject(error)
      else resolve(instance)
    })
  })

  await run('PRAGMA foreign_keys = ON')
  await run('PRAGMA journal_mode = WAL')
  await run('PRAGMA busy_timeout = 10000')
  await createTables()

  return dbPath
}

export async function ticketExists(externalNumber) {
  const row = await get(
    'SELECT id FROM tickets WHERE external_ticket_number = ?',
    [String(externalNumber).trim()],
  )
  return Boolean(row)
}

export async function insertTicket(ticket) {
  const result = await run(
    `INSERT INTO tickets (
      external_ticket_number, date_ticket, heure_ticket,
      titre, description, status, priority
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      ticket.external_ticket_number,
      ticket.date_ticket,
      ticket.heure_ticket,
      ticket.titre,
      ticket.description,
      ticket.status,
      ticket.priority,
    ],
  )

  return result.lastID
}

export async function insertTicketAsset(ticketId, assetTag) {
  await run(
    'INSERT INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?)',
    [ticketId, assetTag],
  )
}

export async function getAllTickets() {
  const tickets = await all('SELECT * FROM tickets ORDER BY id DESC')

  const ticketsWithAssets = await Promise.all(
    tickets.map(async (ticket) => {
      const assets = await all(
        'SELECT asset_tag FROM ticket_assets WHERE ticket_id = ? ORDER BY asset_tag',
        [ticket.id],
      )

      return {
        ...ticket,
        asset_tags: assets.map((item) => item.asset_tag),
      }
    }),
  )

  return ticketsWithAssets
}

export async function getTicketById(id) {
  const ticket = await get('SELECT * FROM tickets WHERE id = ?', [Number(id)])

  if (!ticket) {
    return null
  }

  const assets = await all(
    'SELECT asset_tag FROM ticket_assets WHERE ticket_id = ? ORDER BY asset_tag',
    [ticket.id],
  )

  return {
    ...ticket,
    asset_tags: assets.map((item) => item.asset_tag),
  }
}

export async function getTicketByExternalNumber(externalNumber) {
  const ticket = await get(
    'SELECT * FROM tickets WHERE external_ticket_number = ?',
    [String(externalNumber).trim()],
  )

  if (!ticket) {
    return null
  }

  const assets = await all(
    'SELECT asset_tag FROM ticket_assets WHERE ticket_id = ? ORDER BY asset_tag',
    [ticket.id],
  )

  return {
    ...ticket,
    asset_tags: assets.map((item) => item.asset_tag),
  }
}

export async function countTickets() {
  const row = await get('SELECT COUNT(*) AS total FROM tickets')
  return row?.total ?? 0
}

export async function updateTicketStatus(id, status, cout = null, { forceCout = false } = {}) {
  const sql = forceCout
    ? 'UPDATE tickets SET status = ?, cout = ? WHERE id = ?'
    : 'UPDATE tickets SET status = ?, cout = COALESCE(?, cout) WHERE id = ?'

  const result = await run(sql, [status, cout, Number(id)])

  if (result.changes === 0) {
    return null
  }

  return getTicketById(id)
}

export async function getKanbanSettings() {
  const rows = await all(
    'SELECT status, label_mg, background_color FROM kanban_settings ORDER BY status',
  )

  if (rows.length === 0) {
    await seedKanbanSettings()
    return all(
      'SELECT status, label_mg, background_color FROM kanban_settings ORDER BY status',
    )
  }

  return rows
}

export async function updateKanbanSettings(settings) {
  for (const item of settings) {
    await run(
      'UPDATE kanban_settings SET label_mg = ?, background_color = ? WHERE status = ?',
      [item.label_mg, item.background_color, item.status],
    )
  }

  return getKanbanSettings()
}

export async function clearTickets() {
  const ticketCosts = await run('DELETE FROM ticket_costs')
  const ticketAssets = await run('DELETE FROM ticket_assets')
  const tickets = await run('DELETE FROM tickets')

  return {
    ticketsDeleted: tickets.changes,
    ticketAssetsDeleted: ticketAssets.changes,
    ticketCostsDeleted: ticketCosts.changes,
  }
}

export async function getTypeCoutId(libelle) {
  const row = await get('SELECT id FROM type_cout WHERE libelle = ?', [String(libelle).trim()])
  return row?.id ?? null
}

export async function getAllTypeCout() {
  return all('SELECT id, libelle FROM type_cout ORDER BY id')
}

/**
 * Horodatage SQLite pour ordonner et retrouver le dernier coût d'un ticket.
 */
export async function buildCostTimestamp() {
  const row = await get("SELECT datetime('now') AS ts")
  return row?.ts ?? new Date().toISOString().slice(0, 19).replace('T', ' ')
}

/**
 * Numéro de groupe suivant pour un ticket (lignes insérées ensemble = même groupe).
 */
export async function getNextCostGroup(id_ticket) {
  const row = await get(
    'SELECT COALESCE(MAX(groupe), 0) + 1 AS next_group FROM ticket_costs WHERE id_ticket = ?',
    [Number(id_ticket)],
  )
  return row?.next_group ?? 1
}

export async function insertTicketCostLine({
  id_ticket,
  cout,
  id_item,
  category,
  id_type_cout,
  groupe,
  enregistre_le,
  valeur_saisie = null,
}) {
  const result = await run(
    `INSERT INTO ticket_costs (
      id_ticket, cout, id_item, category, id_type_cout, groupe, enregistre_le, valeur_saisie
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(id_ticket),
      Number(cout),
      id_item ?? null,
      category ?? '—',
      Number(id_type_cout),
      Number(groupe),
      enregistre_le,
      valeur_saisie != null ? Number(valeur_saisie) : null,
    ],
  )
  return result.lastID
}

export async function deleteTicketCostLines(id_ticket) {
  const result = await run('DELETE FROM ticket_costs WHERE id_ticket = ?', [Number(id_ticket)])
  return result.changes
}

export async function deleteTicketCostLinesByType(id_ticket, id_type_cout) {
  const result = await run(
    'DELETE FROM ticket_costs WHERE id_ticket = ? AND id_type_cout = ?',
    [Number(id_ticket), Number(id_type_cout)],
  )
  return result.changes
}

export async function getAllTicketCostLines() {
  return all(`
    SELECT
      tc.id,
      tc.id_ticket,
      t.external_ticket_number,
      t.titre,
      t.status AS ticket_status,
      tc.cout,
      tc.id_item,
      tc.category,
      tc.id_type_cout,
      tc.groupe,
      tc.enregistre_le,
      tc.valeur_saisie,
      tco.libelle AS type_cout
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    INNER JOIN tickets t ON t.id = tc.id_ticket
    WHERE tco.libelle IN ('cout', 'reouverture')
    ORDER BY
      CAST(t.external_ticket_number AS INTEGER) ASC,
      tc.enregistre_le ASC,
      tc.groupe ASC,
      tc.id ASC
  `)
}

export async function getTicketCostLineById(id) {
  return get(`
    SELECT
      tc.id,
      tc.id_ticket,
      t.external_ticket_number,
      t.titre,
      t.status AS ticket_status,
      tc.cout,
      tc.id_item,
      tc.category,
      tc.id_type_cout,
      tc.groupe,
      tc.enregistre_le,
      tc.valeur_saisie,
      tco.libelle AS type_cout
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    INNER JOIN tickets t ON t.id = tc.id_ticket
    WHERE tc.id = ?
  `, [Number(id)])
}

export async function getTicketCostLinesForTicket(id_ticket) {
  return all(`
    SELECT
      tc.id,
      tc.id_ticket,
      tc.cout,
      tc.id_item,
      tc.category,
      tc.id_type_cout,
      tc.groupe,
      tc.enregistre_le,
      tc.valeur_saisie,
      tco.libelle AS type_cout
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    WHERE tc.id_ticket = ?
      AND tco.libelle IN ('cout', 'reouverture')
    ORDER BY tc.enregistre_le ASC, tc.groupe ASC, tc.id ASC
  `, [Number(id_ticket)])
}

export async function updateTicketCostLineAmount(id, cout) {
  const amount = Number(cout)

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Montant invalide')
  }

  const result = await run(
    'UPDATE ticket_costs SET cout = ? WHERE id = ?',
    [amount, Number(id)],
  )

  if (result.changes === 0) {
    return null
  }

  return getTicketCostLineById(id)
}

export async function updateReopenGroupValeurSaisie(ticketId, groupe, valeurSaisie) {
  const reopenTypeId = await getTypeCoutId('reouverture')

  await run(
    `UPDATE ticket_costs
     SET valeur_saisie = ?
     WHERE id_ticket = ? AND groupe = ? AND id_type_cout = ?`,
    [
      valeurSaisie != null ? Number(valeurSaisie) : null,
      Number(ticketId),
      Number(groupe),
      Number(reopenTypeId),
    ],
  )
}

export async function updateReopenGroupAmounts(ticketId, groupe, lineAmounts, valeurSaisie) {
  const reopenTypeId = await getTypeCoutId('reouverture')

  for (const { id, cout } of lineAmounts) {
    await run(
      `UPDATE ticket_costs
       SET cout = ?, valeur_saisie = ?
       WHERE id = ? AND id_ticket = ? AND groupe = ? AND id_type_cout = ?`,
      [
        Number(cout),
        valeurSaisie != null ? Number(valeurSaisie) : null,
        Number(id),
        Number(ticketId),
        Number(groupe),
        Number(reopenTypeId),
      ],
    )
  }
}

export async function updateTicketCostLine(id, cout) {
  return updateTicketCostLineAmount(id, cout)
}

/**
 * Pivot lignes → colonnes par ticket (CASE WHEN côté base).
 */
export async function getTicketCostsByTicket() {
  return all(`
    SELECT
      t.id AS id_ticket,
      t.titre,
      SUM(CASE WHEN tco.libelle = 'cout' THEN tc.cout ELSE 0 END) AS cout_saisi,
      SUM(CASE WHEN tco.libelle = 'reouverture' THEN tc.cout ELSE 0 END) AS reouverture,
      SUM(tc.cout) AS total
    FROM ticket_costs tc
    INNER JOIN tickets t ON t.id = tc.id_ticket
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    GROUP BY t.id, t.titre
    ORDER BY total DESC, t.id DESC
  `)
}

/**
 * Pivot lignes → colonnes par catégorie (CASE WHEN côté base).
 * cout_saisi = type « cout », reouverture = type « reouverture ».
 */
export async function getTicketCostsByCategory() {
  return all(`
    SELECT
      COALESCE(tc.category, '—') AS category,
      SUM(CASE WHEN tco.libelle = 'cout' THEN tc.cout ELSE 0 END) AS cout_saisi,
      SUM(CASE WHEN tco.libelle = 'reouverture' THEN tc.cout ELSE 0 END) AS reouverture
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    GROUP BY COALESCE(tc.category, '—')
    ORDER BY (cout_saisi + reouverture) DESC
  `)
}

/**
 * Dernier coût d'un ticket = toutes les lignes dont enregistre_le = MAX(enregistre_le)
 * pour ce ticket (même groupe, insérées ensemble).
 */
export async function getLastCostLinesForTicket(id_ticket) {
  return all(`
    SELECT
      tc.id,
      tc.id_ticket,
      tc.cout,
      tc.id_item,
      tc.category,
      tc.id_type_cout,
      tc.groupe,
      tc.enregistre_le,
      tco.libelle AS type_cout
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    WHERE tc.id_ticket = ?
      AND tc.enregistre_le = (
        SELECT MAX(enregistre_le) FROM ticket_costs WHERE id_ticket = ?
      )
    ORDER BY tc.id
  `, [Number(id_ticket), Number(id_ticket)])
}

/**
 * Résumé du dernier coût : groupe, timestamp, lignes et total.
 */
export async function getLastCostForTicket(id_ticket) {
  const lines = await getLastCostLinesForTicket(id_ticket)

  if (lines.length === 0) {
    return null
  }

  const total = lines.reduce((sum, line) => sum + Number(line.cout), 0)

  return {
    id_ticket: Number(id_ticket),
    groupe: lines[0].groupe,
    enregistre_le: lines[0].enregistre_le,
    id_type_cout: lines[0].id_type_cout,
    type_cout: lines[0].type_cout,
    total,
    lines,
  }
}

export async function getSumClosedCosts(id_ticket) {
  const row = await get(`
    SELECT COALESCE(SUM(tc.cout), 0) AS total
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
    WHERE tc.id_ticket = ? AND tco.libelle = 'cout'
  `, [Number(id_ticket)])

  return Number(row?.total ?? 0)
}

export async function getSumClosedCostsByCategory(id_ticket) {
  return all(`
    SELECT
      COALESCE(tc.category, '—') AS category,
      COALESCE(SUM(tc.cout), 0) AS total
    FROM ticket_costs tc
    INNER JOIN type_cout tco ON tco.id = tc.id_type_cout AND tco.libelle = 'cout'
    WHERE tc.id_ticket = ?
    GROUP BY COALESCE(tc.category, '—')
  `, [Number(id_ticket)])
}

export async function getAllTicketsWithMovementSummary() {
  return all(`
    SELECT
      t.id,
      t.external_ticket_number,
      t.titre,
      t.status,
      t.cout,
      COALESCE(closed_stats.nb_fermetures, 0) AS nb_fermetures,
      COALESCE(reopen_stats.nb_reouvertures, 0) AS nb_reouvertures,
      COALESCE(closed_stats.total_closed, 0) AS total_closed,
      COALESCE(reopen_stats.total_reopen, 0) AS total_reopen
    FROM tickets t
    LEFT JOIN (
      SELECT
        tc.id_ticket,
        COUNT(DISTINCT tc.groupe) AS nb_fermetures,
        SUM(tc.cout) AS total_closed
      FROM ticket_costs tc
      INNER JOIN type_cout tco ON tco.id = tc.id_type_cout AND tco.libelle = 'cout'
      GROUP BY tc.id_ticket
    ) closed_stats ON closed_stats.id_ticket = t.id
    LEFT JOIN (
      SELECT
        tc.id_ticket,
        COUNT(DISTINCT tc.groupe) AS nb_reouvertures,
        SUM(tc.cout) AS total_reopen
      FROM ticket_costs tc
      INNER JOIN type_cout tco ON tco.id = tc.id_type_cout AND tco.libelle = 'reouverture'
      GROUP BY tc.id_ticket
    ) reopen_stats ON reopen_stats.id_ticket = t.id
    ORDER BY t.id DESC
  `)
}

export { run, get, all }
