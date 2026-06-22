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

function formatTypeCout(type) {
  if (type === 'cout') {
    return 'Coût saisi'
  }
  if (type === 'reouverture') {
    return 'Réouverture'
  }
  return type ?? '—'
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
    () =>
      byCategory.reduce(
        (acc, item) => ({
          cout_saisi: acc.cout_saisi + Number(item.cout_saisi),
          reouverture: acc.reouverture + Number(item.reouverture),
        }),
        { cout_saisi: 0, reouverture: 0 },
      ),
    [byCategory],
  )

  const totalGeneral = totalsCategory.cout_saisi + totalsCategory.reouverture

  return (
    <BackofficeLayout title="Tableau des coûts">
      <div className="backoffice-content cost-table-page">
        <p className="cost-table-description">
          Présentation pivotée : par catégorie (<strong>CASE WHEN</strong> en base) et par ticket
          (colonnes <strong>type_cout</strong>, <strong>cout</strong>, <strong>category</strong>).
        </p>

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
                    </tr>
                  </thead>
                  <tbody>
                    {byCategory.map((item) => (
                      <tr key={item.category}>
                        <td className="cost-category-name">{item.category}</td>
                        <td className="cost-category-total">
                          {Number(item.cout_saisi) > 0 ? formatMoney(item.cout_saisi) : '—'}
                        </td>
                        <td className="cost-category-total">
                          {Number(item.reouverture) > 0 ? formatMoney(item.reouverture) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="cost-table-footer">
                      <td><strong>Total général</strong></td>
                      <td><strong>{formatMoney(totalsCategory.cout_saisi)}</strong></td>
                      <td><strong>{formatMoney(totalsCategory.reouverture)}</strong></td>
                    </tr>
                    <tr className="cost-table-footer cost-table-footer-total">
                      <td colSpan={2}><strong>Total cumulé</strong></td>
                      <td><strong>{formatMoney(totalGeneral)}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section className="cost-table-section">
              <h2>Coûts par ticket</h2>
              <div className="cost-table-wrapper">
                <table className="cost-table">
                  <thead>
                    <tr>
                      <th>id</th>
                      <th>id_ticket</th>
                      <th>type_cout</th>
                      <th>cout</th>
                      <th>id_item</th>
                      <th>category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byTicket.map((row) => (
                      <tr
                        key={row.id}
                        className={
                          row.type_cout === 'reouverture'
                            ? 'cost-row-reouverture'
                            : 'cost-row-cout'
                        }
                      >
                        <td>{row.id}</td>
                        <td>{row.id_ticket}</td>
                        <td>{formatTypeCout(row.type_cout)}</td>
                        <td>{formatMoney(row.cout)}</td>
                        <td>{row.id_item ?? '—'}</td>
                        <td>{row.category}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </BackofficeLayout>
  )
}
