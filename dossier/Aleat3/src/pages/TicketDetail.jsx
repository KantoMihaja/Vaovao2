import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTicketById } from '../api/client'
import './Tickets.css'
import './TicketDetail.css'

function statusClass(status) {
  const normalized = status?.toLowerCase() ?? ''
  if (normalized.includes('closed') || normalized.includes('clos')) return 'status-closed'
  if (normalized.includes('progress') || normalized.includes('cours')) return 'status-progress'
  if (normalized.includes('new') || normalized.includes('nouveau')) return 'status-new'
  return 'status-default'
}

function priorityClass(priority) {
  const normalized = priority?.toLowerCase() ?? ''
  if (normalized.includes('high') || normalized.includes('haute')) return 'priority-high'
  if (normalized.includes('low') || normalized.includes('basse')) return 'priority-low'
  return 'priority-medium'
}

export default function TicketDetail() {
  const { id } = useParams()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadTicket = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await fetchTicketById(id)
        setTicket(data.ticket)
      } catch (err) {
        setError(err.response?.data?.message || 'Ticket introuvable')
        setTicket(null)
      } finally {
        setLoading(false)
      }
    }

    loadTicket()
  }, [id])

  return (
    <BackofficeLayout title="Fiche ticket">
      <div className="backoffice-content ticket-detail-page">
        <Link to="/tickets" className="ticket-back-link">← Retour à la liste</Link>

        {loading && <p className="ticket-detail-loading">Chargement de la fiche…</p>}
        {error && <p className="ticket-detail-error">{error}</p>}

        {ticket && !loading && (
          <article className="ticket-fiche">
            <header className="ticket-fiche-header">
              <div>
                <span className="ticket-fiche-number">Ticket #{ticket.external_ticket_number}</span>
                <h2>{ticket.titre}</h2>
              </div>
              <div className="ticket-fiche-badges">
                <span className={`ticket-badge ${statusClass(ticket.status)}`}>
                  {ticket.status}
                </span>
                <span className={`ticket-badge ${priorityClass(ticket.priority)}`}>
                  {ticket.priority}
                </span>
              </div>
            </header>

            <div className="ticket-fiche-grid">
              <div className="ticket-fiche-field">
                <span className="ticket-fiche-label">Date</span>
                <span className="ticket-fiche-value">{ticket.date_ticket}</span>
              </div>
              <div className="ticket-fiche-field">
                <span className="ticket-fiche-label">Heure</span>
                <span className="ticket-fiche-value">{ticket.heure_ticket}</span>
              </div>
              <div className="ticket-fiche-field">
                <span className="ticket-fiche-label">ID interne</span>
                <span className="ticket-fiche-value">{ticket.id}</span>
              </div>
              <div className="ticket-fiche-field">
                <span className="ticket-fiche-label">Créé le</span>
                <span className="ticket-fiche-value">{ticket.created_at ?? '—'}</span>
              </div>
            </div>

            <section className="ticket-fiche-section">
              <h3>Description</h3>
              <p className="ticket-fiche-description">
                {ticket.description || 'Aucune description'}
              </p>
            </section>

            <section className="ticket-fiche-section">
              <h3>Assets associés (Snipe-IT)</h3>
              {ticket.asset_tags?.length > 0 ? (
                <ul className="ticket-fiche-assets">
                  {ticket.asset_tags.map((tag) => (
                    <li key={tag}>
                      <span className="ticket-asset-tag">{tag}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ticket-fiche-empty">Aucun asset associé à ce ticket.</p>
              )}
            </section>
          </article>
        )}
      </div>
    </BackofficeLayout>
  )
}
