export const KANBAN_STATUSES = ['New', 'In Progress', 'Closed']

export const KANBAN_COLUMNS = [
  { status: 'New' },
  { status: 'In Progress' },
  { status: 'Closed' },
]

export const DEFAULT_KANBAN_SETTINGS = {
  New: { status: 'New', label_mg: 'Vaovao', background_color: '#dbeafe' },
  'In Progress': { status: 'In Progress', label_mg: 'Efa manao', background_color: '#fef3c7' },
  Closed: { status: 'Closed', label_mg: 'Vita', background_color: '#dcfce7' },
}

export function buildSettingsMap(settings = []) {
  const map = { ...DEFAULT_KANBAN_SETTINGS }

  for (const item of settings) {
    if (item?.status) {
      map[item.status] = item
    }
  }

  return map
}

export function getColumnLabel(status, settingsMap = DEFAULT_KANBAN_SETTINGS) {
  return settingsMap[status]?.label_mg ?? DEFAULT_KANBAN_SETTINGS[status]?.label_mg ?? status
}

/** Normalise un statut SQLite vers l'une des 3 colonnes Kanban. */
export function normalizeKanbanStatus(status) {
  const value = String(status ?? '').trim().toLowerCase()

  if (value === 'new' || value.includes('nouveau')) {
    return 'New'
  }

  if (value.includes('progress') || value.includes('cours')) {
    return 'In Progress'
  }

  if (value === 'closed' || value.includes('clos') || value.includes('termin')) {
    return 'Closed'
  }

  return 'New'
}

export function groupTicketsByStatus(tickets) {
  const groups = {
    New: [],
    'In Progress': [],
    Closed: [],
  }

  for (const ticket of tickets) {
    const column = normalizeKanbanStatus(ticket.status)
    groups[column].push(ticket)
  }

  return groups
}
