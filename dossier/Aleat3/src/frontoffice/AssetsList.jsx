import { useCallback, useEffect, useState } from 'react'
import FrontofficeLayout from '../components/FrontofficeLayout'
import { fetchAssets } from '../api/client'
import './AssetsList.css'

const EMPTY_CRITERIA = {
  asset_tag: '',
  name: '',
  category: '',
  status: '',
  company: '',
  department: '',
  user: '',
}
// const PAR_PAGE = 3
export default function AssetsList() {
  const [criteria, setCriteria] = useState(EMPTY_CRITERIA)
  const [assets, setAssets] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // const [page, setPage] = useState(1)

  const loadAssets = useCallback(async (searchCriteria) => {
    setLoading(true)
    setError('')

    try {
      const data = await fetchAssets(searchCriteria)
      setAssets(data.assets ?? [])
      setTotal(data.total ?? 0)
      // setPage(1)
    } catch (err) {
      setAssets([])
      setTotal(0)
      setError(err.response?.data?.message || 'Impossible de charger les éléments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAssets(EMPTY_CRITERIA)
  }, [loadAssets])

  const handleChange = (event) => {
    const { name, value } = event.target
    setCriteria((prev) => ({ ...prev, [name]: value }))
  }

  const handleSearch = (event) => {
    event.preventDefault()
    loadAssets(criteria)
  }

  const handleReset = () => {
    setCriteria(EMPTY_CRITERIA)
    loadAssets(EMPTY_CRITERIA)
  }
  // const nbPages = Math.max(1, Math.ceil(assets.length / PAR_PAGE))

  // const assetsPage = useMemo(() => {
  //   const debut = (page - 1) * PAR_PAGE
  //   return assets.slice(debut, debut + PAR_PAGE)
  // }, [assets, page])

  return (
    <FrontofficeLayout title="Liste des éléments">
      <div className="frontoffice-content assets-page">
        <p className="assets-description">
          Consultez tous les assets enregistrés dans Snipe-IT. Utilisez le formulaire pour
          filtrer par asset tag, nom, catégorie, statut, entreprise, département ou utilisateur.
        </p>

        <form className="assets-search-form" onSubmit={handleSearch}>
          <div className="assets-search-grid">
            <label>
              Asset Tag
              <input
                type="text"
                name="asset_tag"
                value={criteria.asset_tag}
                onChange={handleChange}
                placeholder="Ex : PC-001"
              />
            </label>

            <label>
              Nom
              <input
                type="text"
                name="name"
                value={criteria.name}
                onChange={handleChange}
                placeholder="Ex : Poste RH"
              />
            </label>

            <label>
              Catégorie
              <input
                type="text"
                name="category"
                value={criteria.category}
                onChange={handleChange}
                placeholder="Ex : Desktop"
              />
            </label>

            <label>
              Statut
              <input
                type="text"
                name="status"
                value={criteria.status}
                onChange={handleChange}
                placeholder="Ex : Deployed"
              />
            </label>

            <label>
              Entreprise
              <input
                type="text"
                name="company"
                value={criteria.company}
                onChange={handleChange}
                placeholder="Ex : Acme"
              />
            </label>

            <label>
              Département
              <input
                type="text"
                name="department"
                value={criteria.department}
                onChange={handleChange}
                placeholder="Ex : IT"
              />
            </label>

            <label>
              Utilisateur
              <input
                type="text"
                name="user"
                value={criteria.user}
                onChange={handleChange}
                placeholder="Ex : Jean Dupont"
              />
            </label>
          </div>

          <div className="assets-search-actions">
            <button type="submit" className="assets-btn assets-btn-primary">
              Rechercher
            </button>
            <button type="button" className="assets-btn assets-btn-secondary" onClick={handleReset}>
              Réinitialiser
            </button>
          </div>
        </form>

        {loading && <p className="assets-message">Chargement…</p>}
        {error && <p className="assets-error">{error}</p>}

        {!loading && !error && (
          <p className="assets-result-count">
            {total} élément{total !== 1 ? 's' : ''} trouvé{total !== 1 ? 's' : ''}
          </p>
        )}

        {!loading && !error && assets.length > 0 && (
          <div className="assets-table-wrapper">
            <table className="assets-table">
              <thead>
                <tr>
                  <th>Asset Tag</th>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Statut</th>
                  <th>Entreprise</th>
                  <th>Département</th>
                  <th>Utilisateur</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.id}>
                    <td>{asset.asset_tag || '—'}</td>
                    <td>{asset.name || '—'}</td>
                    <td>{asset.category || '—'}</td>
                    <td>{asset.status || '—'}</td>
                    <td>{asset.company || '—'}</td>
                    <td>{asset.department || '—'}</td>
                    <td>{asset.user || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* <div className="assets-pagination">
              <button
                type="button"
                className="assets-btn assets-btn-secondary"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Précédent
              </button>

              <span className="assets-page-info">
                Page {page} / {nbPages}
              </span>

              <button
                type="button"
                className="assets-btn assets-btn-secondary"
                disabled={page === nbPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant
              </button>
            </div> */}
          </div>
        )}
        
        {!loading && !error && assets.length === 0 && (
          <p className="assets-message">Aucun élément ne correspond à votre recherche.</p>
        )}
      </div>
    </FrontofficeLayout>
  )
}
