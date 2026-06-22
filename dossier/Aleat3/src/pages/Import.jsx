import { useState } from 'react'
import Papa from 'papaparse'
import BackofficeLayout from '../components/BackofficeLayout'
import { importAssetsCsv } from '../api/client'
import './Import.css'

const EXPECTED_COLUMNS = [
  'asset_tag',
  'serial',
  'name',
  'category',
  'manufacturer',
  'model',
  'status',
  'company',
  'user',
  'email',
  'department',
  'purchase_date',
  'purchase_cost',
]

function normalizeHeader(header) {
  return header.replace(/^\uFEFF/, '').trim().toLowerCase()
}

function parseCsvFile(selectedFile) {
  return new Promise((resolve, reject) => {
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      transformHeader: normalizeHeader,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors[0].message))
          return
        }

        const rows = results.data.filter((row) =>
          Object.values(row).some((value) => String(value ?? '').trim() !== ''),
        )

        if (rows.length === 0) {
          reject(new Error('Le fichier CSV ne contient aucune ligne de données'))
          return
        }

        const headers = results.meta.fields ?? Object.keys(rows[0])
        resolve({ headers, rows })
      },
      error: (err) => reject(err),
    })
  })
}

export default function Import() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [parseError, setParseError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setFile(selectedFile)
    setPreview(null)
    setParseError('')
    setResult(null)
    setError('')

    if (!selectedFile) {
      return
    }

    try {
      const parsed = await parseCsvFile(selectedFile)
      setPreview(parsed)
    } catch (err) {
      setParseError(err.message || 'Impossible de lire le fichier CSV')
    }
  }

  const handleImport = async () => {
    setError('')
    setResult(null)

    if (!file) {
      setError('Veuillez sélectionner un fichier CSV')
      return
    }

    if (!preview) {
      setError('Aperçu CSV invalide. Resélectionnez le fichier.')
      return
    }

    setLoading(true)

    try {
      const data = await importAssetsCsv(file)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'import. Vérifiez le backend et SNIPEIT_API_TOKEN.')
    } finally {
      setLoading(false)
    }
  }

  const missingColumns = EXPECTED_COLUMNS.filter(
    (column) => preview && !preview.headers.includes(column),
  )

  return (
    <BackofficeLayout title="Import">
      <div className="backoffice-content import-page">
        <p className="import-description">
          Sélectionnez un CSV, vérifiez l&apos;aperçu du contenu, puis lancez l&apos;import vers Snipe-IT.
        </p>

        <div className="import-columns">
          <code>{EXPECTED_COLUMNS.join(', ')}</code>
        </div>

        <div className="import-form">
          <label htmlFor="csv-file">Fichier CSV</label>
          <input
            id="csv-file"
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={loading}
          />
        </div>

        {parseError && <p className="import-error">{parseError}</p>}

        {preview && (
          <div className="import-preview">
            <div className="import-preview-header">
              <h3>Aperçu du CSV</h3>
              <span>{preview.rows.length} ligne(s) — {file?.name}</span>
            </div>

            {missingColumns.length > 0 && (
              <p className="import-warning">
                Colonnes manquantes : {missingColumns.join(', ')}
              </p>
            )}

            <div className="import-table-wrapper">
              <table className="import-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {preview.headers.map((header) => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((row, index) => (
                    <tr key={`row-${index}`}>
                      <td>{index + 1}</td>
                      {preview.headers.map((header) => (
                        <td key={`${index}-${header}`}>{row[header] ?? ''}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              className="import-submit"
              onClick={handleImport}
              disabled={loading || missingColumns.includes('asset_tag')}
            >
              {loading ? 'Import en cours...' : 'Importer vers Snipe-IT'}
            </button>
          </div>
        )}

        {error && <p className="import-error">{error}</p>}

        {result && (
          <div className="import-results">
            <p className="import-success">{result.message}</p>

            <div className="import-stats">
              <span className="stat-created">{result.created} créé(s)</span>
              <span className="stat-skipped">{result.skipped} ignoré(s)</span>
              <span className="stat-errors">{result.errors} erreur(s)</span>
            </div>

            {result.details?.length > 0 && (
              <div className="import-details">
                <h3>Détail par ligne</h3>
                <ul>
                  {result.details.map((detail) => (
                    <li key={`${detail.line}-${detail.asset_tag}`} className={`detail-${detail.status}`}>
                      Ligne {detail.line} — {detail.asset_tag || 'N/A'} : {detail.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </BackofficeLayout>
  )
}
