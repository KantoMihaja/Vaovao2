import { pool } from '../db.js'
import { config } from '../config.js'
import { SAFE_TABLES, validateResetPlan } from '../constants/resetTables.js'
import { clearTickets } from '../db/sqlite.js'

/**
 * Vérifie que le superadmin existe avant toute suppression.
 */
async function assertSuperAdminExists(connection) {
  const [rows] = await connection.query(
    `SELECT id, username FROM users
     WHERE id = ? OR username = ?
     LIMIT 1`,
    [config.superAdminId, config.superAdminUsername],
  )

  if (rows.length === 0) {
    throw new Error(
      `Protection superadmin : aucun compte trouvé (id=${config.superAdminId} ou username="${config.superAdminUsername}"). Reset annulé.`,
    )
  }

  return rows[0]
}

/**
 * Supprime tous les utilisateurs sauf le superadmin (ligne 1 / compte admin).
 * Nettoie aussi les pivots users_groups et company_user liés aux utilisateurs supprimés.
 */
async function deleteUsersExceptSuperAdmin(connection, superAdmin, clearedTables) {
  const superAdminId = superAdmin.id

  const pivotCleanups = [
    { table: 'users_groups', query: 'DELETE FROM users_groups WHERE user_id != ?' },
    { table: 'company_user', query: 'DELETE FROM company_user WHERE user_id != ?' },
  ]

  for (const { table, query } of pivotCleanups) {
    try {
      const [result] = await connection.query(query, [superAdminId])
      clearedTables.push({ table, deletedRows: result.affectedRows })
    } catch (error) {
      if (error.code === 'ER_NO_SUCH_TABLE') {
        clearedTables.push({ table, deletedRows: 0, skipped: true })
        continue
      }
      throw error
    }
  }

  const [result] = await connection.query(
    `DELETE FROM users
     WHERE id != ?
       AND username != ?`,
    [config.superAdminId, config.superAdminUsername],
  )

  clearedTables.push({ table: 'users', deletedRows: result.affectedRows, keptSuperAdmin: superAdmin.username })
}

/**
 * Reset complet des données métier Snipe-IT.
 * Conserve : superadmin, settings, permissions, oauth, migrations.
 */
export async function resetSnipeItData() {
  validateResetPlan(SAFE_TABLES)

  const connection = await pool.getConnection()
  const clearedTables = []

  try {
    await connection.beginTransaction()

    const superAdmin = await assertSuperAdminExists(connection)

    await connection.query('SET FOREIGN_KEY_CHECKS = 0')

    for (const table of SAFE_TABLES) {
      try {
        const [result] = await connection.query(`DELETE FROM \`${table}\``)
        clearedTables.push({ table, deletedRows: result.affectedRows })
      } catch (error) {
        if (error.code === 'ER_NO_SUCH_TABLE') {
          clearedTables.push({ table, deletedRows: 0, skipped: true })
          continue
        }
        throw error
      }
    }

    await deleteUsersExceptSuperAdmin(connection, superAdmin, clearedTables)

    await connection.query('SET FOREIGN_KEY_CHECKS = 1')

    const verifiedSuperAdmin = await assertSuperAdminExists(connection)

    await connection.commit()

    const ticketsCleared = await clearTickets()

    const usersRemaining = clearedTables.find((item) => item.table === 'users')

    return {
      clearedTables,
      totalDeletedRows: clearedTables.reduce((sum, item) => sum + item.deletedRows, 0),
      superAdmin: { id: verifiedSuperAdmin.id, username: verifiedSuperAdmin.username },
      usersDeleted: usersRemaining?.deletedRows ?? 0,
      ticketsDeleted: ticketsCleared.ticketsDeleted,
      ticketAssetsDeleted: ticketsCleared.ticketAssetsDeleted,
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
