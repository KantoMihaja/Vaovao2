import {
  createSnipeItClient,
  extractApiError,
  extractPayloadId,
  findExactByName,
  listRows,
} from './client.js'
import { config } from '../../config.js'

const STATUS_TYPE_MAP = {
  deployed: 'deployable',
  'ready to deploy': 'deployable',
  'ready to deploye': 'deployable',
  deployable: 'deployable',
  pending: 'pending',
  archived: 'archived',
}

export function resolveStatusType(statusName) {
  return STATUS_TYPE_MAP[statusName.trim().toLowerCase()] ?? 'deployable'
}

function cacheKey(type, ...parts) {
  return `${type}:${parts.map((part) => String(part).trim().toLowerCase()).join(':')}`
}

export class SnipeItEntityResolver {
  constructor(client = createSnipeItClient()) {
    this.client = client
    this.cache = new Map()
  }

  getCached(key) {
    return this.cache.get(key) ?? null
  }

  setCached(key, id) {
    this.cache.set(key, id)
    return id
  }

  async findOrCreateCategory(name) {
    const key = cacheKey('category', name)
    const cached = this.getCached(key)
    if (cached) return cached

    const existing = await findExactByName(this.client, '/categories', name, (row) => row.category_type === 'asset')
    if (existing) {
      return this.setCached(key, existing.id)
    }

    const response = await this.client.post('/categories', {
      name: name.trim(),
      category_type: 'asset',
    })

    return this.setCached(key, extractPayloadId(response))
  }

  async findOrCreateManufacturer(name) {
    const key = cacheKey('manufacturer', name)
    const cached = this.getCached(key)
    if (cached) return cached

    const existing = await findExactByName(this.client, '/manufacturers', name)
    if (existing) {
      return this.setCached(key, existing.id)
    }

    const response = await this.client.post('/manufacturers', { name: name.trim() })
    return this.setCached(key, extractPayloadId(response))
  }

  async findOrCreateModel(name, categoryId, manufacturerId) {
    const key = cacheKey('model', name, categoryId, manufacturerId)
    const cached = this.getCached(key)
    if (cached) return cached

    const rows = await listRows(this.client, '/models', { search: name.trim() })
    const existing = rows.find((row) => {
      return (
        String(row.name).trim().toLowerCase() === name.trim().toLowerCase()
        && Number(row.category?.id ?? row.category_id) === Number(categoryId)
        && Number(row.manufacturer?.id ?? row.manufacturer_id) === Number(manufacturerId)
      )
    })

    if (existing) {
      return this.setCached(key, existing.id)
    }

    const response = await this.client.post('/models', {
      name: name.trim(),
      category_id: categoryId,
      manufacturer_id: manufacturerId,
    })

    return this.setCached(key, extractPayloadId(response))
  }

  async findOrCreateCompany(name) {
    const key = cacheKey('company', name)
    const cached = this.getCached(key)
    if (cached) return cached

    const existing = await findExactByName(this.client, '/companies', name)
    if (existing) {
      return this.setCached(key, existing.id)
    }

    const response = await this.client.post('/companies', { name: name.trim() })
    return this.setCached(key, extractPayloadId(response))
  }

  async findOrCreateDepartment(name, companyId) {
    const key = cacheKey('department', name, companyId)
    const cached = this.getCached(key)
    if (cached) return cached

    const rows = await listRows(this.client, '/departments', { search: name.trim() })
    const existing = rows.find((row) => {
      return (
        String(row.name).trim().toLowerCase() === name.trim().toLowerCase()
        && Number(row.company?.id ?? row.company_id) === Number(companyId)
      )
    })

    if (existing) {
      return this.setCached(key, existing.id)
    }

    const response = await this.client.post('/departments', {
      name: name.trim(),
      company_id: companyId,
    })

    return this.setCached(key, extractPayloadId(response))
  }

  async findOrCreateStatus(name) {
    const key = cacheKey('status', name)
    const cached = this.getCached(key)
    if (cached) return cached

    const existing = await findExactByName(this.client, '/statuslabels', name)
    if (existing) {
      return this.setCached(key, existing.id)
    }

    const normalized = name.trim().toLowerCase()
    const type = STATUS_TYPE_MAP[normalized] ?? 'deployable'

    const response = await this.client.post('/statuslabels', {
      name: name.trim(),
      type,
    })

    return this.setCached(key, extractPayloadId(response))
  }

  async findUserByEmail(email) {
    const key = cacheKey('user-email', email)
    const cached = this.getCached(key)
    if (cached) return cached

    const response = await this.client.get('/users', {
      params: { email: email.trim(), limit: 1 },
    })

    const user = response.data?.rows?.[0]
    if (user) {
      return this.setCached(key, user.id)
    }

    return null
  }

  async findOrCreateUser({ fullName, email, companyId, departmentId }) {
    const existingId = await this.findUserByEmail(email)
    if (existingId) {
      return existingId
    }

    const nameParts = fullName.trim().split(/\s+/)
    const firstName = nameParts[0] || email.split('@')[0]
    const lastName = nameParts.slice(1).join(' ') || ''
    const username = email.split('@')[0].toLowerCase()
    const password = config.importDefaultPassword

    const payload = {
      first_name: firstName,
      last_name: lastName,
      username,
      email: email.trim(),
      password,
      password_confirmation: password,
      activated: 1,
      company_id: companyId,
      department_id: departmentId,
    }

    const response = await this.client.post('/users', payload)
    const userId = extractPayloadId(response)

    this.setCached(cacheKey('user-email', email), userId)
    return userId
  }

  async assetExistsByTag(assetTag) {
    const response = await this.client.get(`/hardware/bytag/${encodeURIComponent(assetTag.trim())}`)
    const data = response.data

    if (data?.status === 'error') {
      return false
    }

    if (data?.id) {
      return true
    }

    if (Array.isArray(data?.rows) && data.rows.length > 0) {
      return true
    }

    return false
  }

  async createAsset(payload) {
    const response = await this.client.post('/hardware', payload)
    return extractPayloadId(response) ?? response.data?.payload?.id
  }

  async checkoutAsset(assetId, userId, statusId) {
    await this.client.post(`/hardware/${assetId}/checkout`, {
      checkout_to_type: 'user',
      assigned_user: userId,
      status_id: statusId,
      note: 'Assignation automatique via import CSV NewAPP',
    })
  }
}
