import { NavLink } from 'react-router-dom'
import './FrontofficeLayout.css'

export default function FrontofficeLayout({ title, children }) {
  return (
    <div className="frontoffice">
      <header className="frontoffice-header">
        <div className="frontoffice-brand">
          <span>NewAPP</span>
          <small>FrontOffice</small>
          <span className="layout-student-id layout-student-id--sidebar">ETU3526</span>
        </div>

        <nav className="frontoffice-nav">
          <NavLink to="/frontoffice/assets">Éléments</NavLink>
          <NavLink to="/frontoffice/kanban">Kanban</NavLink>
          <NavLink to="/frontoffice/create-ticket">Créer un ticket</NavLink>
        </nav>

        <span className="layout-student-id layout-student-id--header">ETU3526</span>
      </header>

      <main className="frontoffice-main">
        <h1 className="frontoffice-title">{title}</h1>
        {children}
      </main>
    </div>
  )
}
