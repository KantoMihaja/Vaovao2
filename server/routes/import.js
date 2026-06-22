import { Router } from 'express'
import multer from 'multer'
import { config } from '../config.js'
import { getAllTickets, getTicketById } from '../db/sqlite.js'
import { importAssetsFromCsv } from '../services/import/importAssets.js'
import { importTicketsFromCsv } from '../services/import/importTickets.js'
import { importKanbanMouvementsFromCsv } from '../services/import/importKanbanMouvements.js'

const router = Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.originalname.toLowerCase().endsWith('.csv')) {
      return callback(new Error('Seuls les fichiers CSV sont acceptés'))
    }
    return callback(null, true)
  },
})

router.get('/tickets', async (_req, res) => {
  try {
    const tickets = await getAllTickets()

    return res.json({
      success: true,
      total: tickets.length,
      tickets,
    })
  } catch (error) {
    console.error('Erreur lecture tickets:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la lecture des tickets',
    })
  }
})

router.get('/tickets/:id', async (req, res) => {
  try {
    const ticket = await getTicketById(req.params.id)

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket introuvable',
      })
    }

    return res.json({
      success: true,
      ticket,
    })
  } catch (error) {
    console.error('Erreur lecture ticket:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la lecture du ticket',
    })
  }
})

router.post('/import-assets', upload.single('file'), async (req, res) => {
  if (!config.snipeIt.apiToken) {
    return res.status(503).json({
      success: false,
      message: 'SNIPEIT_API_TOKEN manquant dans .env. Générez un token dans Snipe-IT (Profil → API Keys) ou via : php artisan snipeit:make-api-key --user_id=1 --name=NewAPP --key-only',
    })
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier CSV fourni (champ "file" requis)',
    })
  }

  try {
    const results = await importAssetsFromCsv(req.file.buffer)

    return res.json({
      success: true,
      message: `Import terminé : ${results.created} créé(s), ${results.skipped} ignoré(s), ${results.errors} erreur(s)`,
      ...results,
    })
  } catch (error) {
    console.error('Erreur import assets:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'import CSV assets',
    })
  }
})

router.post('/import-tickets', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier CSV fourni (champ "file" requis)',
    })
  }

  try {
    const results = await importTicketsFromCsv(req.file.buffer)

    return res.json({
      success: true,
      message: `Import tickets terminé : ${results.created} créé(s), ${results.skipped} ignoré(s), ${results.errors} erreur(s)`,
      ...results,
    })
  } catch (error) {
    console.error('Erreur import tickets:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'import CSV tickets',
    })
  }
})

router.post('/import-kanban-mouvements', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier CSV fourni (champ "file" requis)',
    })
  }

  try {
    const results = await importKanbanMouvementsFromCsv(req.file.buffer)

    return res.json({
      success: true,
      message: `Import mouvements terminé : ${results.updated} mis à jour, ${results.skipped} ignoré(s), ${results.errors} erreur(s)`,
      ...results,
    })
  } catch (error) {
    console.error('Erreur import mouvements kanban:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'import CSV mouvements kanban',
    })
  }
})

export default router
