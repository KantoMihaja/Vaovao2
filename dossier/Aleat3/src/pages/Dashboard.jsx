import { useEffect, useState } from 'react'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchDashboardAssets, fetchDashboardTickets } from '../api/client'
import './Dashboard.css'

function StatsTable({ title, total, items, emptyMessage, nameLabel = 'Type' }) {
  return (
    <div className="dashboard-section">
      <h3>{title}</h3>

      {items.length === 0 ? (
        <p className="dashboard-empty">{emptyMessage}</p>
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>{nameLabel}</th>
                <th>Nombre</th>
                <th>Part</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const percent = total > 0 ? Math.round((item.count / total) * 100) : 0

                return (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.count}</td>
                    <td>
                      <div className="dashboard-bar-cell">
                        <div className="dashboard-bar">
                          <div
                            className="dashboard-bar-fill"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span>{percent}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const [assetStats, setAssetStats] = useState(null)
  const [ticketStats, setTicketStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true)
      setError('')

      const errors = []

      try {
        const assets = await fetchDashboardAssets()
        setAssetStats(assets)
      } catch (err) {
        errors.push(err.response?.data?.message || 'Assets Snipe-IT indisponibles')
        setAssetStats(null)
      }

      try {
        const tickets = await fetchDashboardTickets()
        setTicketStats(tickets)
      } catch (err) {
        errors.push(err.response?.data?.message || 'Tickets SQLite indisponibles')
        setTicketStats(null)
      }

      if (errors.length === 2) {
        setError(errors.join(' · '))
      } else if (errors.length === 1) {
        setError(errors[0])
      }

      setLoading(false)
    }

    loadStats()
  }, [])

  return (
    <BackofficeLayout title="Dashboard">
      <div className="backoffice-content dashboard-page">
        <p className="dashboard-description">
          Vue d&apos;ensemble des assets Snipe-IT et des tickets locaux NewAPP (SQLite).
        </p>

        {loading && <p className="dashboard-loading">Chargement des statistiques…</p>}
        {error && <p className="dashboard-warning">{error}</p>}

        {!loading && (
          <div className="dashboard-grid">
            <div className="dashboard-panel">
              <div className="dashboard-total-card">
                <span className="dashboard-total-label">Total assets</span>
                <span className="dashboard-total-value">{assetStats?.total ?? 0}</span>
              </div>

              <StatsTable
                title="Assets par type"
                total={assetStats?.total ?? 0}
                items={assetStats?.byType ?? []}
                emptyMessage="Aucun asset trouvé dans Snipe-IT."
                nameLabel="Type"
              />
            </div>

            <div className="dashboard-panel">
              <div className="dashboard-total-card dashboard-total-card-tickets">
                <span className="dashboard-total-label">Total tickets</span>
                <span className="dashboard-total-value">{ticketStats?.total ?? 0}</span>
              </div>

              <StatsTable
                title="Tickets par status"
                total={ticketStats?.total ?? 0}
                items={ticketStats?.byStatus ?? []}
                emptyMessage="Aucun ticket importé. Utilisez la page Tickets."
                nameLabel="Status"
              />
            </div>
          </div>
        )}
      </div>
    </BackofficeLayout>
  )
}
