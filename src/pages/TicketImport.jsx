import { useState } from 'react'
import { Link } from 'react-router-dom'
import Papa from 'papaparse'
import BackofficeLayout from '../components/BackofficeLayout'
import { importTicketsCsv } from '../api/client'
import './Tickets.css'

const EXPECTED_COLUMNS = [
  'Num_Ticket',
  'Date',
  'Heure',
  'Titre',
  'Description',
  'Status',
  'Priority',
  'Items',
]

function normalizeHeader(header) {
  return header.replace(/^\uFEFF/, '').trim()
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

export default function TicketImport() {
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

    if (!selectedFile) return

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

    if (!file || !preview) {
      setError('Veuillez sélectionner un fichier CSV valide')
      return
    }

    setLoading(true)

    try {
      const data = await importTicketsCsv(file)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'import des tickets')
    } finally {
      setLoading(false)
    }
  }

  const missingColumns = EXPECTED_COLUMNS.filter(
    (column) => preview && !preview.headers.includes(column),
  )

  return (
    <BackofficeLayout title="Import tickets">
      <div className="backoffice-content tickets-page">
        <Link to="/tickets" className="ticket-back-link">← Retour à la liste</Link>

        <p className="tickets-description">
          Importez des tickets CSV dans SQLite. Les assets sont référencés par <code>asset_tag</code>.
        </p>

        <div className="tickets-columns">
          <code>{EXPECTED_COLUMNS.join(', ')}</code>
        </div>

        <div className="tickets-form">
          <label htmlFor="tickets-csv">Fichier CSV tickets</label>
          <input
            id="tickets-csv"
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={loading}
          />
        </div>

        {parseError && <p className="tickets-error">{parseError}</p>}

        {preview && (
          <div className="tickets-preview">
            <div className="tickets-preview-header">
              <h3>Aperçu du CSV</h3>
              <span>{preview.rows.length} ligne(s) — {file?.name}</span>
            </div>

            {missingColumns.length > 0 && (
              <p className="tickets-warning">
                Colonnes manquantes : {missingColumns.join(', ')}
              </p>
            )}

            <div className="tickets-table-wrapper">
              <table className="tickets-table">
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
                    <tr key={`ticket-row-${index}`}>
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
              className="tickets-submit"
              onClick={handleImport}
              disabled={loading || missingColumns.includes('Num_Ticket')}
            >
              {loading ? 'Import en cours...' : 'Importer les tickets'}
            </button>
          </div>
        )}

        {error && <p className="tickets-error">{error}</p>}

        {result && (
          <div className="tickets-results">
            <p className="tickets-success">{result.message}</p>
            <div className="tickets-stats">
              <span className="stat-created">{result.created} créé(s)</span>
              <span className="stat-skipped">{result.skipped} ignoré(s)</span>
              <span className="stat-errors">{result.errors} erreur(s)</span>
            </div>
            <Link to="/tickets" className="tickets-link-button">Voir la liste des tickets</Link>
          </div>
        )}
      </div>
    </BackofficeLayout>
  )
}
