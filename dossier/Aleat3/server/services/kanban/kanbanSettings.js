import { getKanbanSettings, updateKanbanSettings as saveSettings } from '../../db/sqlite.js'

export const KANBAN_STATUS_ORDER = ['New', 'In Progress', 'Closed']

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/

function validateSetting(item) {
  const status = String(item.status ?? '').trim()
  const labelMg = String(item.label_mg ?? '').trim()
  const backgroundColor = String(item.background_color ?? '').trim()

  if (!KANBAN_STATUS_ORDER.includes(status)) {
    throw new Error(`Statut invalide : ${status}`)
  }

  if (!labelMg) {
    throw new Error(`Le libellé malgache est obligatoire pour ${status}`)
  }

  if (!HEX_COLOR_REGEX.test(backgroundColor)) {
    throw new Error(`Couleur invalide pour ${status} (format attendu : #RRGGBB)`)
  }

  return { status, label_mg: labelMg, background_color: backgroundColor }
}

export async function listKanbanSettings() {
  const rows = await getKanbanSettings()

  return KANBAN_STATUS_ORDER.map((status) => {
    const row = rows.find((item) => item.status === status)
    return row ?? { status, label_mg: status, background_color: '#f1f5f9' }
  })
}

export async function updateKanbanSettings(settings) {
  if (!Array.isArray(settings) || settings.length !== KANBAN_STATUS_ORDER.length) {
    throw new Error('3 réglages Kanban sont requis (New, In Progress, Closed)')
  }

  const validated = settings.map(validateSetting)

  for (const status of KANBAN_STATUS_ORDER) {
    if (!validated.some((item) => item.status === status)) {
      throw new Error(`Réglage manquant pour le statut : ${status}`)
    }
  }

  return saveSettings(validated)
}
