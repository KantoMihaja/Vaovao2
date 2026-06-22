import {
  getLastCostForTicket,
  getLastCostLinesForTicket,
  getTicketCostsByCategory,
  getTicketCostsByTicket,
} from '../../db/sqlite.js'

export { getLastCostForTicket, getLastCostLinesForTicket }

/**
 * Tableau des coûts : pivot par ticket et par catégorie (cout_saisi / reouverture / total).
 */
export async function getTicketCostTable() {
  const byTicket = await getTicketCostsByTicket()
  const byCategory = await getTicketCostsByCategory()

  return {
    byTicket,
    byCategory,
    totalRows: byTicket.length,
  }
}
