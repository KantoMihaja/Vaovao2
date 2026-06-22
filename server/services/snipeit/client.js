import axios from 'axios'
import { config } from '../../config.js'

export function createSnipeItClient() {
  if (!config.snipeIt.apiToken) {
    throw new Error('SNIPEIT_API_TOKEN manquant dans le fichier .env')
  }

  return axios.create({
    baseURL: config.snipeIt.apiUrl,
    headers: {
      Authorization: `Bearer ${config.snipeIt.apiToken}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    timeout: 60000,
  })
}

export function extractApiError(error) {
  const data = error.response?.data

  if (data?.messages) {
    if (typeof data.messages === 'string') {
      return data.messages
    }
    return JSON.stringify(data.messages)
  }

  if (data?.message) {
    return data.message
  }

  return error.message
}

export function extractPayloadId(response) {
  const payload = response.data?.payload

  if (!payload) {
    return null
  }

  if (typeof payload === 'object' && payload.id) {
    return payload.id
  }

  return null
}

export async function listRows(client, endpoint, params = {}) {
  const response = await client.get(endpoint, {
    params: { limit: 500, offset: 0, ...params },
  })

  return response.data?.rows ?? []
}

/** Récupère toutes les pages d'un endpoint Snipe-IT paginé (limit/offset). */
export async function fetchAllRows(client, endpoint, params = {}) {
  const limit = 500
  let offset = 0
  let allRows = []
  let total = Infinity

  while (offset < total) {
    const response = await client.get(endpoint, {
      params: { limit, offset, ...params },
    })

    const rows = response.data?.rows ?? []
    total = response.data?.total ?? rows.length
    allRows = allRows.concat(rows)

    if (rows.length === 0) {
      break
    }

    offset += limit
  }

  return allRows
}

export async function findExactByName(client, endpoint, name, extraMatch = null) {
  const normalizedName = name.trim().toLowerCase()
  const rows = await listRows(client, endpoint, { search: name.trim() })

  return rows.find((row) => {
    const rowName = String(row.name ?? '').trim().toLowerCase()
    if (rowName !== normalizedName) {
      return false
    }

    if (extraMatch) {
      return extraMatch(row)
    }

    return true
  })
}
