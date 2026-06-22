import { all, get } from '../../db/sqlite.js'

/**
 * Compte les tickets SQLite par statut (New, In Progress, Closed, etc.).
 */
export async function getTicketDashboardStats() {
  const totalRow = await get('SELECT COUNT(*) AS total FROM tickets')
  const rows = await all(`
    SELECT status AS name, COUNT(*) AS count
    FROM tickets
    GROUP BY status
    ORDER BY count DESC, status ASC
  `)

  return {
    total: totalRow?.total ?? 0,
    byStatus: rows.map((row) => ({
      name: row.name,
      count: row.count,
    })),
  }
}
