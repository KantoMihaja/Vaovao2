import { Router } from 'express'
import {
  listKanbanSettings,
  updateKanbanSettings,
} from '../services/kanban/kanbanSettings.js'

const router = Router()

router.get('/kanban/settings', async (_req, res) => {
  try {
    const settings = await listKanbanSettings()

    return res.json({
      success: true,
      settings,
    })
  } catch (error) {
    console.error('Erreur lecture kanban settings:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la lecture des réglages Kanban',
    })
  }
})

router.put('/kanban/settings', async (req, res) => {
  try {
    const settings = await updateKanbanSettings(req.body?.settings)

    return res.json({
      success: true,
      message: 'Réglages Kanban enregistrés',
      settings,
    })
  } catch (error) {
    console.error('Erreur mise à jour kanban settings:', error)

    const isValidation = error.message?.includes('invalide')
      || error.message?.includes('obligatoire')
      || error.message?.includes('requis')
      || error.message?.includes('manquant')

    return res.status(isValidation ? 400 : 500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'enregistrement des réglages Kanban',
    })
  }
})

export default router
