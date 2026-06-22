import { SnipeItEntityResolver, resolveStatusType } from '../snipeit/entityResolver.js'
import { extractApiError } from '../snipeit/client.js'
import { parseCsvBuffer, parsePurchaseCost, parsePurchaseDate, validateCsvRows } from './parseCsv.js'

function isFilled(value) {
  return value !== undefined && value !== null && String(value).trim() !== ''
}

async function importRow(resolver, row, lineNumber) {
  const assetTag = row.asset_tag?.trim()

  if (!assetTag) {
    throw new Error('asset_tag manquant')
  }

  for (const field of ['category', 'manufacturer', 'model']) {
    if (!isFilled(row[field])) {
      throw new Error(`Champ obligatoire manquant : ${field}`)
    }
  }

  if (await resolver.assetExistsByTag(assetTag)) {
    return {
      status: 'skipped',
      line: lineNumber,
      asset_tag: assetTag,
      message: 'Asset déjà existant (asset_tag en doublon)',
    }
  }

  const categoryId = await resolver.findOrCreateCategory(row.category)
  const manufacturerId = await resolver.findOrCreateManufacturer(row.manufacturer)
  const modelId = await resolver.findOrCreateModel(row.model, categoryId, manufacturerId)
  const companyId = isFilled(row.company) ? await resolver.findOrCreateCompany(row.company) : null
  const departmentId = isFilled(row.department) && companyId
    ? await resolver.findOrCreateDepartment(row.department, companyId)
    : null
  const statusName = row.status || 'Ready to Deploy'
  const statusId = await resolver.findOrCreateStatus(statusName)

  let userId = null
  if (isFilled(row.email)) {
    userId = await resolver.findOrCreateUser({
      fullName: row.user || row.email,
      email: row.email,
      companyId,
      departmentId,
    })
  }

  const assetPayload = {
    asset_tag: assetTag,
    serial: row.serial || null,
    name: row.name || assetTag,
    model_id: modelId,
    status_id: statusId,
    purchase_date: parsePurchaseDate(row.purchase_date),
    purchase_cost: parsePurchaseCost(row.purchase_cost),
  }

  if (companyId) {
    assetPayload.company_id = companyId
  }

  const assetId = await resolver.createAsset(assetPayload)

  let checkoutMessage = ''
  if (userId) {
    if (resolveStatusType(statusName) === 'deployable') {
      await resolver.checkoutAsset(assetId, userId, statusId)
      checkoutMessage = ' et assigné à l\'utilisateur'
    } else {
      checkoutMessage = ' (utilisateur non assigné : statut non deployable)'
    }
  }

  return {
    status: 'created',
    line: lineNumber,
    asset_tag: assetTag,
    asset_id: assetId,
    user_id: userId,
    message: `Asset créé${checkoutMessage}`,
  }
}

export async function importAssetsFromCsv(buffer) {
  const rows = await parseCsvBuffer(buffer)
  validateCsvRows(rows)

  const resolver = new SnipeItEntityResolver()
  const results = {
    total: rows.length,
    created: 0,
    skipped: 0,
    errors: 0,
    details: [],
  }

  for (let index = 0; index < rows.length; index += 1) {
    const lineNumber = index + 2
    const row = rows[index]

    try {
      const result = await importRow(resolver, row, lineNumber)
      results.details.push(result)

      if (result.status === 'created') {
        results.created += 1
      } else if (result.status === 'skipped') {
        results.skipped += 1
      }
    } catch (error) {
      results.errors += 1
      results.details.push({
        status: 'error',
        line: lineNumber,
        asset_tag: row.asset_tag || null,
        message: extractApiError(error),
      })
    }
  }

  return results
}
