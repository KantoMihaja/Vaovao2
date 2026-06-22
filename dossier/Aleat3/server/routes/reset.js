import { Router } from 'express'
import { config } from '../config.js'
import { PROTECTED_TABLES, SAFE_TABLES } from '../constants/resetTables.js'
import { resetSnipeItData } from '../services/resetData.js'

const router = Router()

router.delete('/reset', async (req, res) => {
  const { code } = req.body ?? {}

  if (code !== config.resetSecretCode) {
    return res.status(401).json({
      success: false,
      message: 'Code secret incorrect',
    })
  }

  try {
    const result = await resetSnipeItData()

    return res.json({
      success: true,
      message:
        'Reset complet terminé : données métier Snipe-IT et tickets SQLite supprimés, superadmin et tables système conservés.',
      totalDeletedRows: result.totalDeletedRows,
      usersDeleted: result.usersDeleted,
      ticketsDeleted: result.ticketsDeleted,
      ticketAssetsDeleted: result.ticketAssetsDeleted,
      clearedTables: result.clearedTables,
      superAdminVerified: result.superAdmin,
      safeTablesCount: SAFE_TABLES.length,
      protectedTablesCount: PROTECTED_TABLES.length,
    })
  } catch (error) {
    console.error('Erreur reset Snipe-IT:', error)

    const isSecurityError = error.message.startsWith('Sécurité')
      || error.message.startsWith('Protection superadmin')

    return res.status(isSecurityError ? 403 : 500).json({
      success: false,
      message: error.message || 'Erreur lors de la réinitialisation des données Snipe-IT',
    })
  }
})

export default router
