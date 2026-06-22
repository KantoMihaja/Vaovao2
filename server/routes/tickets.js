import { Router } from 'express'
import { createTicket } from '../services/tickets/createTicket.js'
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
import { getTicketCostTable } from '../services/tickets/ticketCosts.js'
import {
  getTicketMovementsList,
  updateTicketCostMovement,
} from '../services/tickets/ticketMovements.js'

const router = Router()

router.get('/ticket-costs', async (_req, res) => {
  try {
    const data = await getTicketCostTable()

    return res.json({
      success: true,
      ...data,
    })
  } catch (error) {
    console.error('Erreur tableau des coûts:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la lecture du tableau des coûts',
    })
  }
})

router.get('/ticket-costs/movements', async (_req, res) => {
  try {
    const data = await getTicketMovementsList()

    return res.json({
      success: true,
      ...data,
    })
  } catch (error) {
    console.error('Erreur liste ticket_costs:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la lecture des mouvements',
    })
  }
})

router.put('/ticket-costs/:id', async (req, res) => {
  try {
    const { cout } = req.body ?? {}
    const result = await updateTicketCostMovement(req.params.id, cout)

    const message = result.recalculatedLines > 0
      ? `Ligne mise à jour — ${result.recalculatedLines} ligne(s) de réouverture recalculée(s)`
      : 'Ligne de coût mise à jour'

    return res.json({
      success: true,
      message,
      line: result.line,
      recalculatedLines: result.recalculatedLines,
    })
  } catch (error) {
    console.error('Erreur mise à jour ticket_costs:', error)

    const isValidationError = error.message?.includes('introuvable')
      || error.message?.includes('Montant')

    return res.status(isValidationError ? 400 : 500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour de la ligne',
    })
  }
})

router.put('/tickets/:id/status', async (req, res) => {
  try {
    const { status, cout, reopenAction } = req.body ?? {}

    const ticket = await updateTicketStatus(req.params.id, status, cout, reopenAction)

    return res.json({
      success: true,
      message: 'Statut du ticket mis à jour',
      ticket,
    })
  } catch (error) {
    console.error('Erreur mise à jour statut ticket:', error)

    const isValidationError = error.message?.includes('Statut invalide')
      || error.message?.includes('Ticket introuvable')
      || error.message?.includes('Coût')
      || error.message?.includes('réouverture')


    return res.status(isValidationError ? 400 : 500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour du statut',
    })
  }
})

router.post('/tickets', async (req, res) => {
  try {
    const { titre, description, priority, assets } = req.body ?? {}

    const ticket = await createTicket({
      titre,
      description,
      priority,
      assets,
    })

    return res.status(201).json({
      success: true,
      message: `Ticket créé avec ${ticket.asset_tags.length} asset(s) associé(s)`,
      ticket,
    })
  } catch (error) {
    console.error('Erreur création ticket:', error)

    const isValidationError = [
      'Le titre est obligatoire',
      'La priorité est obligatoire',
      'Priorité invalide',
      'Au moins un asset doit être sélectionné',
    ].some((msg) => error.message?.startsWith(msg) || error.message?.includes(msg))

    return res.status(isValidationError ? 400 : 500).json({
      success: false,
      message: error.message || 'Erreur lors de la création du ticket',
    })
  }
})

export default router
