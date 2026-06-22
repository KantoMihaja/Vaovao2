import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTickets } from '../api/client'
import './Tickets.css'

function statusClass(status) {
  const normalized = status?.toLowerCase() ?? ''
  if (normalized.includes('closed') || normalized.includes('clos')) return 'status-closed'
  if (normalized.includes('progress') || normalized.includes('cours')) return 'status-progress'
  if (normalized.includes('new') || normalized.includes('nouveau')) return 'status-new'
  return 'status-default'
}

export default function TicketList() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadTickets = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await fetchTickets()
        setTickets(data.tickets ?? [])
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les tickets')
      } finally {
        setLoading(false)
      }
    }

    loadTickets()
  }, [])

  return (
    <BackofficeLayout title="Tickets">
      <div className="backoffice-content tickets-page">
        <div className="tickets-list-header">
          <p className="tickets-description">
            Liste des tickets enregistrés dans SQLite. Cliquez sur un ticket pour voir sa fiche détaillée.
          </p>
          <Link to="/tickets/import" className="tickets-link-button">
            Importer CSV
          </Link>
        </div>

        {loading && <p className="tickets-empty">Chargement…</p>}
        {error && <p className="tickets-error">{error}</p>}

        {!loading && !error && tickets.length === 0 && (
          <p className="tickets-empty">
            Aucun ticket. <Link to="/tickets/import">Importer un fichier CSV</Link>
          </p>
        )}

        {!loading && tickets.length > 0 && (
          <div className="tickets-cards">
            {tickets.map((ticket) => (
              <Link
                key={ticket.id}
                to={`/tickets/${ticket.id}`}
                className="ticket-card"
              >
                <div className="ticket-card-header">
                  <span className="ticket-card-number">#{ticket.external_ticket_number}</span>
                  <span className={`ticket-badge ${statusClass(ticket.status)}`}>
                    {ticket.status}
                  </span>
                </div>
                <h3 className="ticket-card-title">{ticket.titre}</h3>
                <p className="ticket-card-meta">
                  {ticket.date_ticket} à {ticket.heure_ticket}
                  {' · '}
                  Priorité : {ticket.priority}
                </p>
                {ticket.asset_tags?.length > 0 && (
                  <div className="ticket-card-assets">
                    {ticket.asset_tags.map((tag) => (
                      <span key={tag} className="ticket-asset-tag">{tag}</span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </BackofficeLayout>
  )
}
