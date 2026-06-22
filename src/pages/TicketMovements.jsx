import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTicketMovements, updateTicketCostLine } from '../api/client'
import './Tickets.css'
import './TicketMovements.css'

function formatMoney(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount < 0) return '—'
  return amount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatType(typeCout) {
  if (typeCout === 'reouverture') return 'Réouverture'
  if (typeCout === 'cout') return 'Fermeture'
  return typeCout ?? '—'
}

function typeClass(typeCout) {
  if (typeCout === 'reouverture') return 'type-reopen'
  if (typeCout === 'cout') return 'type-closed'
  return 'type-default'
}

export default function TicketMovements() {
  const [lines, setLines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editing, setEditing] = useState(null)
  const [cout, setCout] = useState('')
  const [saving, setSaving] = useState(false)

  const loadLines = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await fetchTicketMovements()
      setLines(data.lines ?? [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les lignes ticket_costs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLines()
  }, [loadLines])

  const openEdit = (line) => {
    setEditing(line)
    setCout(String(line.cout ?? ''))
    setSuccess('')
    setError('')
  }

  const closeEdit = () => {
    setEditing(null)
    setCout('')
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!editing) return

    const normalized = cout.trim().replace(',', '.')
    const amount = Number(normalized)

    if (!normalized || !Number.isFinite(amount) || amount < 0) {
      setError('Montant invalide')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const data = await updateTicketCostLine(editing.id, amount)
      const msg = data.recalculatedLines > 0
        ? `Ligne #${editing.id} mise à jour — ${data.recalculatedLines} réouverture(s) recalculée(s)`
        : `Ligne #${editing.id} mise à jour`
      setSuccess(msg)
      closeEdit()
      await loadLines()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la modification')
    } finally {
      setSaving(false)
    }
  }

  return (
    <BackofficeLayout title="Mouvements — table ticket_costs">
      <div className="backoffice-content ticket-movements-page">
        <p className="ticket-movements-description">
          Liste des lignes enregistrées dans <strong>ticket_costs</strong> : fermetures
          (type <em>cout</em>) et réouvertures (type <em>reouverture</em>).
          À la réouverture : <strong>valeur saisie + 10&nbsp;%</strong> de la somme des fermetures
          du ticket (réparti entre les assets). Modifier une fermeture recalcule
          automatiquement les réouvertures du même ticket.
        </p>

        {loading && <p className="ticket-movements-message">Chargement…</p>}
        {error && !editing && <p className="ticket-movements-error">{error}</p>}
        {success && <p className="ticket-movements-success">{success}</p>}

        {!loading && lines.length === 0 && (
          <p className="ticket-movements-message">Aucune ligne dans ticket_costs.</p>
        )}

        {!loading && lines.length > 0 && (
          <div className="ticket-movements-table-wrapper">
            <table className="ticket-movements-table">
              <thead>
                <tr>
                  <th>ID ligne</th>
                  <th>Ticket</th>
                  <th>Num</th>
                  <th>Titre</th>
                  <th>Type</th>
                  <th>Catégorie</th>
                  <th>Montant</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <tr key={line.id}>
                    <td>{line.id}</td>
                    <td>
                      <Link to={`/tickets/${line.id_ticket}`} className="ticket-movements-link">
                        #{line.id_ticket}
                      </Link>
                    </td>
                    <td>{line.external_ticket_number}</td>
                    <td className="ticket-movements-title">{line.titre}</td>
                    <td>
                      <span className={`ticket-movements-type ${typeClass(line.type_cout)}`}>
                        {formatType(line.type_cout)}
                      </span>
                    </td>
                    <td>{line.category || '—'}</td>
                    <td>{formatMoney(line.cout)}</td>
                    <td>
                      <button
                        type="button"
                        className="ticket-movements-edit-btn"
                        onClick={() => openEdit(line)}
                      >
                        Modifier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {editing && (
          <div className="ticket-movements-modal-overlay" role="presentation">
            <div className="ticket-movements-modal" role="dialog" aria-modal="true">
              <h2>Modifier la ligne #{editing.id}</h2>
              <p className="ticket-movements-modal-subtitle">
                Ticket #{editing.external_ticket_number} — {formatType(editing.type_cout)}
              </p>

              <form onSubmit={handleSave} className="ticket-movements-form">
                <label>
                  Montant
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={cout}
                    onChange={(e) => setCout(e.target.value)}
                    required
                  />
                </label>

                {error && <p className="ticket-movements-error">{error}</p>}

                <div className="ticket-movements-modal-actions">
                  <button type="submit" className="ticket-movements-save-btn" disabled={saving}>
                    {saving ? 'Enregistrement…' : 'Enregistrer'}
                  </button>
                  <button type="button" className="ticket-movements-cancel-btn" onClick={closeEdit}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </BackofficeLayout>
  )
}
