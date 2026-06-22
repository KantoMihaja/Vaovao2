import { useCallback, useEffect, useState } from 'react'
import FrontofficeLayout from '../components/FrontofficeLayout'
import { createTicket, fetchAssets } from '../api/client'
import './CreateTicket.css'

const EMPTY_FORM = {
  titre: '',
  description: '',
  priority: 'Medium',
}

const PRIORITIES = ['Low', 'Medium', 'High']

export default function CreateTicket() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [assets, setAssets] = useState([])
  const [selectedTags, setSelectedTags] = useState([])
  const [loadingAssets, setLoadingAssets] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadAssets = useCallback(async () => {
    setLoadingAssets(true)
    setError('')

    try {
      const data = await fetchAssets()
      setAssets(data.assets ?? [])
    } catch (err) {
      setAssets([])
      setError(err.response?.data?.message || 'Impossible de charger la liste des assets')
    } finally {
      setLoadingAssets(false)
    }
  }, [])

  useEffect(() => {
    loadAssets()
  }, [loadAssets])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleAsset = (assetTag) => {
    setSelectedTags((prev) => (
      prev.includes(assetTag)
        ? prev.filter((tag) => tag !== assetTag)
        : [...prev, assetTag]
    ))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const data = await createTicket({
        titre: form.titre,
        description: form.description,
        priority: form.priority,
        assets: selectedTags,
      })

      setSuccess(data.message || 'Ticket créé avec succès')
      setForm(EMPTY_FORM)
      setSelectedTags([])
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du ticket')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <FrontofficeLayout title="Créer un ticket">
      <div className="frontoffice-content create-ticket-page">
        <p className="create-ticket-description">
          Décrivez votre problème et sélectionnez un ou plusieurs éléments (assets) concernés.
          Le ticket sera enregistré dans SQLite avec le statut « New ».
        </p>

        <form className="create-ticket-form" onSubmit={handleSubmit}>
          <div className="create-ticket-fields">
            <label>
              Titre *
              <input
                type="text"
                name="titre"
                value={form.titre}
                onChange={handleChange}
                placeholder="Ex : PC qui chauffe"
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Décrivez le problème rencontré…"
              />
            </label>

            <label>
              Priorité *
              <select name="priority" value={form.priority} onChange={handleChange} required>
                {PRIORITIES.map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </label>
          </div>

          <section className="create-ticket-assets">
            <div className="create-ticket-assets-header">
              <h2>Éléments associés *</h2>
              <span className="create-ticket-assets-count">
                {selectedTags.length} sélectionné{selectedTags.length !== 1 ? 's' : ''}
              </span>
            </div>

            {loadingAssets && <p className="create-ticket-message">Chargement des assets…</p>}

            {!loadingAssets && assets.length === 0 && (
              <p className="create-ticket-message">Aucun asset disponible dans Snipe-IT.</p>
            )}

            {!loadingAssets && assets.length > 0 && (
              <div className="create-ticket-assets-list">
                {assets.map((asset) => (
                  <label key={asset.id} className="create-ticket-asset-item">
                    <input
                      type="checkbox"
                      checked={selectedTags.includes(asset.asset_tag)}
                      onChange={() => toggleAsset(asset.asset_tag)}
                    />
                    <span className="create-ticket-asset-tag">{asset.asset_tag}</span>
                    <span className="create-ticket-asset-name">{asset.name || '—'}</span>
                    <span className="create-ticket-asset-category">{asset.category || '—'}</span>
                  </label>
                ))}
              </div>
            )}
          </section>

          {error && <p className="create-ticket-error">{error}</p>}
          {success && <p className="create-ticket-success">{success}</p>}

          <button
            type="submit"
            className="create-ticket-submit"
            disabled={submitting || loadingAssets || assets.length === 0}
          >
            {submitting ? 'Création en cours…' : 'Créer le ticket'}
          </button>
        </form>
      </div>
    </FrontofficeLayout>
  )
}
