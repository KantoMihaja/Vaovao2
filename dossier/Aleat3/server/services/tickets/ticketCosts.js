import {
  getAllTicketCostLines,
  getLastCostForTicket,
  getLastCostLinesForTicket,
  getTicketCostsByCategory,
} from '../../db/sqlite.js'

export { getLastCostForTicket, getLastCostLinesForTicket }

/**
 * Tableau des coûts : lignes par ticket + pivot par catégorie (cout_saisi / reouverture).
 */
export async function getTicketCostTable() {
  const lines = await getAllTicketCostLines()
  const byCategory = await getTicketCostsByCategory()

  const byTicket = lines.map((line) => ({
    id: line.id,
    id_ticket: line.id_ticket,
    type_cout: line.type_cout,
    cout: line.cout,
    id_item: line.id_item,
    category: line.category ?? '—',
  }))

  return {
    byTicket,
    byCategory,
    totalRows: byTicket.length,
  }
}
