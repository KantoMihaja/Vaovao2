import { useState } from 'react'
import BackofficeLayout from '../components/BackofficeLayout'
import { RESET_SECRET_CODE } from '../auth/auth'
import { resetSnipeItData } from '../api/client'
import './ResetData.css'

export default function ResetData() {
  const [code, setCode] = useState(RESET_SECRET_CODE)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleReset = async () => {
    setMessage('')
    setError('')

    const confirmed = window.confirm(
      'ATTENTION : Cette action supprimera TOUTES les données métier Snipe-IT (assets, licences, utilisateurs importés, référentiels, logs…).\n\nSeuls le superadmin, les paramètres système et les permissions seront conservés.\n\nVoulez-vous continuer ?',
    )

    if (!confirmed) {
      return
    }

    setLoading(true)

    try {
      const result = await resetSnipeItData(code)
      setMessage(result.message)
    } catch (err) {
      const status = err.response?.status
      const apiMessage = err.response?.data?.message

      if (status === 401) {
        setError(apiMessage || 'Code secret incorrect')
      } else {
        setError(
          apiMessage
          || 'Erreur lors de la réinitialisation. Vérifiez que le backend est démarré (npm run dev:server) et que le fichier .env contient les identifiants MySQL Snipe-IT.',
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <BackofficeLayout title="Reset Data">
      <div className="backoffice-content reset-data">
        <div className="reset-warning">
          <strong>Zone dangereuse</strong>
          <p>
            Reset complet : vide toutes les données métier et supprime tous les utilisateurs sauf le superadmin (id=1).
            Conservés : settings, permission_groups, oauth, migrations.
          </p>
        </div>

        <div className="reset-form">
          <label htmlFor="reset-code">Code secret</label>
          <input
            id="reset-code"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="off"
            disabled={loading}
          />

          <button
            type="button"
            className="reset-button"
            onClick={handleReset}
            disabled={loading}
          >
            {loading ? 'Réinitialisation en cours...' : 'RESET'}
          </button>
        </div>

        {message && <p className="reset-success">{message}</p>}
        {error && <p className="reset-error">{error}</p>}
      </div>
    </BackofficeLayout>
  )
}
