import { createSnipeItClient, fetchAllRows } from '../snipeit/client.js'

function normalize(value) {
  return String(value ?? '').trim().toLowerCase()
}

function matchesContains(haystack, needle) {
  if (!needle) {
    return true
  }

  return normalize(haystack).includes(normalize(needle))
}

/** Construit une map userId → nom de département depuis la liste des users Snipe-IT. */
export function buildUserDepartmentMap(users) {
  const map = new Map()

  for (const user of users) {
    const departmentName = user.department?.name?.trim()
    if (user.id && departmentName) {
      map.set(Number(user.id), departmentName)
    }
  }

  return map
}

/**
 * Transforme un asset Snipe-IT en objet léger pour le FrontOffice.
 * Snipe-IT n'inclut pas le département dans GET /hardware : il est sur l'utilisateur assigné.
 */
export function mapAssetRow(asset, userDepartmentMap = null) {
  const assignedTo = asset.assigned_to
  const userId = assignedTo?.id ? Number(assignedTo.id) : null
  const departmentFromUser = userId && userDepartmentMap
    ? (userDepartmentMap.get(userId) ?? '')
    : ''

  return {
    id: asset.id,
    asset_tag: asset.asset_tag ?? '',
    name: asset.name ?? '',
    category: asset.category?.name ?? '',
    status: asset.status_label?.name ?? '',
    company: asset.company?.name ?? '',
    department: asset.department?.name ?? assignedTo?.department?.name ?? departmentFromUser,
    user: assignedTo?.name ?? '',
  }
}

/**
 * Filtre les assets selon les critères fournis (recherche partielle, insensible à la casse).
 * Tous les critères renseignés sont combinés en AND.
 */
export function filterAssets(assets, criteria, userDepartmentMap = null) {
  const {
    asset_tag: assetTag,
    name,
    category,
    status,
    company,
    department,
    user,
  } = criteria

  return assets.filter((asset) => {
    const row = mapAssetRow(asset, userDepartmentMap)

    return (
      matchesContains(row.asset_tag, assetTag)
      && matchesContains(row.name, name)
      && matchesContains(row.category, category)
      && matchesContains(row.status, status)
      && matchesContains(row.company, company)
      && matchesContains(row.department, department)
      && matchesContains(row.user, user)
    )
  })
}

/**
 * Récupère les assets depuis Snipe-IT et applique les filtres multicritères.
 */
export async function listAssets(criteria = {}) {
  const client = createSnipeItClient()

  const [allAssets, allUsers] = await Promise.all([
    fetchAllRows(client, '/hardware'),
    fetchAllRows(client, '/users'),
  ])

  const userDepartmentMap = buildUserDepartmentMap(allUsers)
  const filtered = filterAssets(allAssets, criteria, userDepartmentMap)

  return {
    total: filtered.length,
    assets: filtered.map((asset) => mapAssetRow(asset, userDepartmentMap)),
  }
}
