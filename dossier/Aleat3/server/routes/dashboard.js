import { Router } from 'express'
import { config } from '../config.js'
import { extractApiError } from '../services/snipeit/client.js'
import { getAssetDashboardStats } from '../services/dashboard/assetStats.js'
import { getTicketDashboardStats } from '../services/dashboard/ticketStats.js'

const router = Router()

router.get('/dashboard/assets', async (_req, res) => {
  if (!config.snipeIt.apiToken) {
    return res.status(503).json({
      success: false,
      message: 'SNIPEIT_API_TOKEN manquant dans .env — impossible de lire les assets Snipe-IT',
    })
  }

  try {
    const stats = await getAssetDashboardStats()

    return res.json({
      success: true,
      message: 'Statistiques assets récupérées depuis Snipe-IT',
      total: stats.total,
      byType: stats.byType,
    })
  } catch (error) {
    console.error('Erreur dashboard assets:', error)

    return res.status(500).json({
      success: false,
      message: extractApiError(error) || 'Erreur lors de la récupération des statistiques assets',
    })
  }
})

router.get('/dashboard/tickets', async (_req, res) => {
  try {
    const stats = await getTicketDashboardStats()

    return res.json({
      success: true,
      message: 'Statistiques tickets récupérées depuis SQLite',
      total: stats.total,
      byStatus: stats.byStatus,
    })
  } catch (error) {
    console.error('Erreur dashboard tickets:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la récupération des statistiques tickets',
    })
  }
})

export default router
