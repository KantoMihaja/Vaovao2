import { useEffect, useMemo, useState } from 'react'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTicketCosts } from '../api/client'
import './CostTable.css'

function formatMoney(value) {
  return Number(value).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatAmount(value) {
  return Number(value) > 0 ? formatMoney(value) : '—'
}

function sumCosts(items, field) {
  return items.reduce((sum, item) => sum + Number(item[field]), 0)
}

export default function CostTable() {
  const [byTicket, setByTicket] = useState([])
  const [byCategory, setByCategory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadCosts = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await fetchTicketCosts()
        setByTicket(data.byTicket ?? [])
        setByCategory(data.byCategory ?? [])
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger le tableau des coûts')
      } finally {
        setLoading(false)
      }
    }

    loadCosts()
  }, [])

  const totalsCategory = useMemo(
    () => ({
      cout_saisi: sumCosts(byCategory, 'cout_saisi'),
      reouverture: sumCosts(byCategory, 'reouverture'),
    }),
    [byCategory],
  )

  const totalsTicket = useMemo(
    () => ({
      cout_saisi: sumCosts(byTicket, 'cout_saisi'),
      reouverture: sumCosts(byTicket, 'reouverture'),
      total: sumCosts(byTicket, 'total'),
    }),
    [byTicket],
  )

  const totalGeneralCategory = totalsCategory.cout_saisi + totalsCategory.reouverture

  return (
    <BackofficeLayout title="Tableau des coûts">
      <div className="backoffice-content cost-table-page">
        {loading && <p className="cost-table-message">Chargement…</p>}
        {error && <p className="cost-table-error">{error}</p>}

        {!loading && !error && byTicket.length === 0 && (
          <p className="cost-table-message">
            Aucun coût enregistré. Fermez un ticket depuis le Kanban avec un montant.
          </p>
        )}

        {!loading && !error && byTicket.length > 0 && (
          <>
            <section className="cost-table-section">
              <h2>Coûts par catégorie</h2>
              <div className="cost-table-wrapper">
                <table className="cost-table cost-table-category">
                  <thead>
                    <tr>
                      <th>category</th>
                      <th>cout_saisi</th>
                      <th>reouverture</th>
                      <th>total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byCategory.map((item) => {
                      const rowTotal = Number(item.cout_saisi) + Number(item.reouverture)

                      return (
                        <tr key={item.category}>
                          <td className="cost-category-name">{item.category}</td>
                          <td className="cost-category-total">{formatAmount(item.cout_saisi)}</td>
                          <td className="cost-category-total">{formatAmount(item.reouverture)}</td>
                          <td className="cost-category-total cost-category-row-total">
                            {formatAmount(rowTotal)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="cost-table-footer">
                      <td><strong>Total général</strong></td>
                      <td><strong>{formatMoney(totalsCategory.cout_saisi)}</strong></td>
                      <td><strong>{formatMoney(totalsCategory.reouverture)}</strong></td>
                      <td><strong>{formatMoney(totalGeneralCategory)}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section className="cost-table-section">
              <h2>Coûts par ticket</h2>
              <div className="cost-table-wrapper">
                <table className="cost-table cost-table-ticket">
                  <thead>
                    <tr>
                      <th>id_ticket</th>
                      <th>titre</th>
                      <th>cout_saisi</th>
                      <th>reouverture</th>
                      <th>total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byTicket.map((row) => (
                      <tr key={row.id_ticket}>
                        <td>{row.id_ticket}</td>
                        <td className="cost-ticket-title">{row.titre}</td>
                        <td className="cost-category-total">{formatAmount(row.cout_saisi)}</td>
                        <td className="cost-category-total">{formatAmount(row.reouverture)}</td>
                        <td className="cost-category-total cost-category-row-total">
                          {formatAmount(row.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="cost-table-footer">
                      <td colSpan={2}><strong>Total général</strong></td>
                      <td><strong>{formatMoney(totalsTicket.cout_saisi)}</strong></td>
                      <td><strong>{formatMoney(totalsTicket.reouverture)}</strong></td>
                      <td><strong>{formatMoney(totalsTicket.total)}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </BackofficeLayout>
  )
}
