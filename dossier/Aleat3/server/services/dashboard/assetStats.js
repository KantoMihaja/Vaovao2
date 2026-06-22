import { createSnipeItClient, fetchAllRows } from '../snipeit/client.js'

/**
 * Récupère tous les assets Snipe-IT et calcule les statistiques par catégorie (type).
 * Exemples de types : Desktop, Laptop, Tablet, Smartphone, Projector…
 */
export async function getAssetDashboardStats() {
  const client = createSnipeItClient()
  const assets = await fetchAllRows(client, '/hardware')

  const typeCounts = new Map()

  for (const asset of assets) {
    const typeName = asset.category?.name?.trim() || 'Non classé'
    typeCounts.set(typeName, (typeCounts.get(typeName) ?? 0) + 1)
  }

  const byType = [...typeCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

  return {
    total: assets.length,
    byType,
  }
}
