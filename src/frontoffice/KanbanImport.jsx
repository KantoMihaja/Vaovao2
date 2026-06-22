import { useState } from 'react'
import { Link } from 'react-router-dom'
import Papa from 'papaparse'
import FrontofficeLayout from '../components/FrontofficeLayout'
import { importMouvementKanbanCsv } from '../api/client'
import './Kanban.css'

const EXPECTED_COLUMNS = ['ticket', 'mouvement', 'valeur']
const COLUMN_ALIASES = {
  ticket: ['num_ticket'],
  mouvement: ['mvt'],
  valeur: ['montant'],
}

function hasColumn(headers, column) {
  if (headers.includes(column)) return true
  return (COLUMN_ALIASES[column] ?? []).some((alias) => headers.includes(alias))
}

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

export default function KanbanImport() {
  const [fichierCsv, setFichierCsv] = useState(null)
  const [apercu, setApercu] = useState(null)
  const [erreurParse, setErreurParse] = useState('')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resultatImport, setResultatImport] = useState(null)

  const gererSelectionFichier = async (event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setFichierCsv(selectedFile)
    setApercu(null)
    setErreurParse('')
    setSuccess('')
    setError('')
    setResultatImport(null)

    if (!selectedFile) return

    try {
      const parsed = await parseCsvFile(selectedFile)
      setApercu(parsed)
    } catch (err) {
      setErreurParse(err.message || 'Impossible de lire le fichier CSV')
    }
  }

  const gererImportCsv = async (event) => {
    event.preventDefault()

    if (!fichierCsv || !apercu) {
      setError('Veuillez sélectionner un fichier CSV valide')
      return
    }

    setImporting(true)
    setError('')
    setSuccess('')
    setResultatImport(null)

    try {
      const data = await importMouvementKanbanCsv(fichierCsv)
      setResultatImport(data)
      setSuccess(data.message || 'Import terminé !')
    } catch (err) {
      const data = err.response?.data
      setResultatImport(data ?? null)
      setError(data?.message || 'Erreur lors de l\'import')
    } finally {
      setImporting(false)
    }
  }

  const colonnesManquantes = EXPECTED_COLUMNS.filter(
    (column) => apercu && !hasColumn(apercu.headers, column),
  )

  return (
    <FrontofficeLayout title="Import Mouvement">
      <div className="frontoffice-content kanban-page">
        <div className="kanban-toolbar">
          <Link to="/frontoffice/kanban" className="kanban-add-btn">
            Retour au Kanban
          </Link>
        </div>

        <p className="kanban-description">
          Importez un CSV pour déplacer des tickets entre colonnes.
          Colonnes attendues : <code>{EXPECTED_COLUMNS.join(', ')}</code>
          {' '}
          (ou <code>num_ticket, mvt, montant</code>)
          {' '}
          (<code>ticket</code> ou <code>num_ticket</code> = id SQLite ou Num_Ticket)
        </p>

        <div className="kanban-import-form">
          <label htmlFor="kanban-csv">Fichier CSV mouvements</label>
          <input
            id="kanban-csv"
            type="file"
            accept=".csv,text/csv"
            onChange={gererSelectionFichier}
            disabled={importing}
          />
        </div>

        {erreurParse && <p className="kanban-error">{erreurParse}</p>}

        {apercu && (
          <div className="kanban-import-preview">
            <div className="kanban-import-preview-header">
              <h3>Aperçu du CSV</h3>
              <span>{apercu.rows.length} ligne(s) — {fichierCsv?.name}</span>
            </div>

            {colonnesManquantes.length > 0 && (
              <p className="kanban-import-warning">
                Colonnes manquantes : {colonnesManquantes.join(', ')}
              </p>
            )}

            <div className="kanban-import-table-wrapper">
              <table className="kanban-import-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {apercu.headers.map((header) => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {apercu.rows.map((row, index) => (
                    <tr key={`mouvement-row-${index}`}>
                      <td>{index + 1}</td>
                      {apercu.headers.map((header) => (
                        <td key={`${index}-${header}`}>{row[header] ?? ''}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form onSubmit={gererImportCsv}>
              <button
                type="submit"
                className="kanban-add-btn"
                disabled={importing || colonnesManquantes.includes('ticket') || colonnesManquantes.includes('mouvement')}
              >
                {importing ? 'Import en cours…' : 'Importer les mouvements'}
              </button>
            </form>
          </div>
        )}

        {error && <p className="kanban-error">{error}</p>}
        {success && <p className="kanban-message">{success}</p>}

        {resultatImport && (
          <div className="kanban-import-results">
            <div className="kanban-import-stats">
              {resultatImport.updated != null && (
                <span>{resultatImport.updated} mis à jour</span>
              )}
              {resultatImport.skipped != null && (
                <span>{resultatImport.skipped} ignoré(s)</span>
              )}
              {resultatImport.errors != null && (
                <span>{resultatImport.errors} erreur(s)</span>
              )}
            </div>

            {resultatImport.details?.length > 0 && (
              <ul className="kanban-import-details">
                {resultatImport.details.map((detail) => (
                  <li
                    key={`import-detail-${detail.line}-${detail.ticket_ref ?? detail.message}`}
                    className={`kanban-import-detail kanban-import-detail-${detail.status}`}
                  >
                    Ligne {detail.line}
                    {detail.ticket_ref ? ` (${detail.ticket_ref})` : ''}
                    {' — '}
                    {detail.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </FrontofficeLayout>
  )
}
