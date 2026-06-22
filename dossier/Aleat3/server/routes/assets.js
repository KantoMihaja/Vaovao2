import { Router } from 'express'
import { config } from '../config.js'
import { extractApiError } from '../services/snipeit/client.js'
import { listAssets } from '../services/assets/listAssets.js'

const router = Router()

const SEARCH_PARAMS = [
  'asset_tag',
  'name',
  'category',
  'status',
  'company',
  'department',
  'user',
]

router.get('/assets', async (req, res) => {
  if (!config.snipeIt.apiToken) {
    return res.status(503).json({
      success: false,
      message: 'SNIPEIT_API_TOKEN manquant dans .env — impossible de lire les assets Snipe-IT',
    })
  }

  try {
    const criteria = {}

    for (const key of SEARCH_PARAMS) {
      const value = req.query[key]
      if (typeof value === 'string' && value.trim()) {
        criteria[key] = value.trim()
      }
    }

    const { total, assets } = await listAssets(criteria)

    return res.json({
      success: true,
      message: 'Assets récupérés depuis Snipe-IT',
      total,
      assets,
      criteria,
    })
  } catch (error) {
    console.error('Erreur recherche assets:', error)

    return res.status(500).json({
      success: false,
      message: extractApiError(error) || 'Erreur lors de la recherche des assets',
    })
  }
})

export default router
