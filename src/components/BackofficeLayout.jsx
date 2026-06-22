import { NavLink, useNavigate } from 'react-router-dom'
import { logout } from '../auth/auth'
import './BackofficeLayout.css'

export default function BackofficeLayout({ title, children }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="backoffice">
      <aside className="backoffice-sidebar">
        <div className="backoffice-brand">
          <span>NewAPP</span>
          <small>Backoffice</small>
          <span className="layout-student-id layout-student-id--sidebar">ETU3526</span>
        </div>

        <nav className="backoffice-nav">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/import">Import</NavLink>
          <NavLink to="/tickets">Tickets</NavLink>
          <NavLink to="/tickets/movements">Mouvements</NavLink>
          <NavLink to="/cost-table">Coûts</NavLink>
          <NavLink to="/kanban-settings">Kanban</NavLink>
          <NavLink to="/reset-data">Reset Data</NavLink>
        </nav>

        <button type="button" className="backoffice-logout" onClick={handleLogout}>
          Déconnexion
        </button>
      </aside>

      <main className="backoffice-main">
        <header className="backoffice-header">
          <h1>{title}</h1>
          <span className="layout-student-id layout-student-id--header">ETU3526</span>
        </header>
        {children}
      </main>
    </div>
  )
}
