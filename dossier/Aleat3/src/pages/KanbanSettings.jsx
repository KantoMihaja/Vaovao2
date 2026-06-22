import { useEffect, useState } from 'react'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchKanbanSettings, saveKanbanSettings } from '../api/client'
import './KanbanSettings.css'

const STATUS_LABELS = {
  New: 'Nouveau (New)',
  'In Progress': 'En cours (In Progress)',
  Closed: 'Terminé (Closed)',
}

export default function KanbanSettings() {
  const [settings, setSettings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await fetchKanbanSettings()
        setSettings(data.settings ?? [])
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les réglages Kanban')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleChange = (status, field, value) => {
    setSettings((prev) => prev.map((item) => (
      item.status === status ? { ...item, [field]: value } : item
    )))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const data = await saveKanbanSettings(settings)
      setSettings(data.settings ?? settings)
      setSuccess(data.message || 'Réglages enregistrés')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement')
    } finally {
      setSaving(false)
    }
  }

  return (
    <BackofficeLayout title="Personnalisation Kanban">
      <div className="backoffice-content kanban-settings-page">
        <p className="kanban-settings-description">
          Personnalisez les couleurs de fond des colonnes Kanban (FrontOffice) et les libellés
          en malgache affichés à la place des noms de statut.
        </p>

        {loading && <p className="kanban-settings-message">Chargement…</p>}
        {error && <p className="kanban-settings-error">{error}</p>}
        {success && <p className="kanban-settings-success">{success}</p>}

        {!loading && settings.length > 0 && (
          <form className="kanban-settings-form" onSubmit={handleSubmit}>
            <div className="kanban-settings-grid">
              {settings.map((item) => (
                <section
                  key={item.status}
                  className="kanban-settings-card"
                  style={{ borderTopColor: item.background_color }}
                >
                  <header
                    className="kanban-settings-preview"
                    style={{ backgroundColor: item.background_color }}
                  >
                    <span>{item.label_mg}</span>
                    <small>(aperçu)</small>
                  </header>

                  <div className="kanban-settings-fields">
                    <label>
                      Statut SQLite
                      <input type="text" value={STATUS_LABELS[item.status] ?? item.status} disabled />
                    </label>

                    <label>
                      Nom malgache *
                      <input
                        type="text"
                        value={item.label_mg}
                        onChange={(e) => handleChange(item.status, 'label_mg', e.target.value)}
                        placeholder="Ex : Vaovao"
                        required
                      />
                    </label>

                    <label>
                      Couleur de fond *
                      <div className="kanban-settings-color-row">
                        <input
                          type="color"
                          value={item.background_color}
                          onChange={(e) => handleChange(item.status, 'background_color', e.target.value)}
                        />
                        <input
                          type="text"
                          value={item.background_color}
                          onChange={(e) => handleChange(item.status, 'background_color', e.target.value)}
                          pattern="^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$"
                          required
                        />
                      </div>
                    </label>
                  </div>
                </section>
              ))}
            </div>

            <button type="submit" className="kanban-settings-submit" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer les réglages'}
            </button>
          </form>
        )}
      </div>
    </BackofficeLayout>
  )
}
