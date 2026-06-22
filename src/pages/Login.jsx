import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { isAuthenticated, login, SECRET_CODE } from '../auth/auth'
import './Login.css'

export default function Login() {
  const [code, setCode] = useState(SECRET_CODE)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    if (login(code)) {
      navigate('/dashboard')
    } else {
      setError('Code incorrect. Veuillez réessayer.')
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>NewAPP Backoffice</h1>
        <p className="login-subtitle">Entrez le code secret pour accéder au backoffice</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="code">Code secret</label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="off"
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit">Se connecter</button>
        </form>

        <p className="login-frontoffice-link">
          <Link to="/frontoffice/assets">Accéder au FrontOffice (consultation des éléments)</Link>
        </p>
      </div>
    </div>
  )
}
