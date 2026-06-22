import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

export async function resetSnipeItData(code) {
  const response = await api.delete('/reset', { data: { code } })
  return response.data
}

export async function importAssetsCsv(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/import-assets', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return response.data
}

export async function importTicketsCsv(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/import-tickets', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return response.data
}

export async function importMouvementKanbanCsv(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/import-kanban-mouvements', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return response.data
}

export async function fetchTickets() {
  const response = await api.get('/tickets')
  return response.data
}

export async function fetchTicketById(id) {
  const response = await api.get(`/tickets/${id}`)
  return response.data
}

export async function fetchDashboardAssets() {
  const response = await api.get('/dashboard/assets')
  return response.data
}

export async function fetchDashboardTickets() {
  const response = await api.get('/dashboard/tickets')
  return response.data
}

export async function fetchTicketCosts() {
  const response = await api.get('/ticket-costs')
  return response.data
}

export async function fetchTicketMovements() {
  const response = await api.get('/ticket-costs/movements')
  return response.data
}

export async function updateTicketCostLine(id, cout) {
  const response = await api.put(`/ticket-costs/${id}`, { cout })
  return response.data
}

export async function fetchAssets(criteria = {}) {
  const params = {}

  for (const [key, value] of Object.entries(criteria)) {
    if (typeof value === 'string' && value.trim()) {
      params[key] = value.trim()
    }
  }

  const response = await api.get('/assets', { params })
  return response.data
}

export async function createTicket(payload) {
  const response = await api.post('/tickets', payload)
  return response.data
}

export async function updateTicketStatus(id, status, cout = null, reopenAction = null) {
  const response = await api.put(`/tickets/${id}/status`, {
    status,
    cout,
    reopenAction,
  })
  return response.data
}

export async function fetchKanbanSettings() {
  const response = await api.get('/kanban/settings')
  return response.data
}

export async function saveKanbanSettings(settings) {
  const response = await api.put('/kanban/settings', { settings })
  return response.data
}

export default api
