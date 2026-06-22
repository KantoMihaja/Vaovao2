import {
  getAllTicketCostLines,
  getTicketCostLineById,
  updateTicketCostLineAmount,
} from '../../db/sqlite.js'
import {
  recalculateReopensForTicket,
  syncReopenValeurSaisieAfterEdit,
} from './recalculateTicketReopens.js'

export async function getTicketMovementsList() {
  const lines = await getAllTicketCostLines()

  return {
    lines,
    total: lines.length,
  }
}

export async function updateTicketCostMovement(id, cout) {
  const existing = await getTicketCostLineById(id)

  if (!existing) {
    throw new Error('Ligne de coût introuvable')
  }

  const line = await updateTicketCostLineAmount(id, cout)

  if (!line) {
    throw new Error('Ligne de coût introuvable')
  }

  let recalculatedLines = 0

  if (existing.type_cout === 'cout') {
    recalculatedLines = await recalculateReopensForTicket(existing.id_ticket)
  } else if (existing.type_cout === 'reouverture') {
    await syncReopenValeurSaisieAfterEdit(existing.id_ticket, existing.groupe)
  }

  return {
    line,
    recalculatedLines,
  }
}
