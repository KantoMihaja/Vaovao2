import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './auth/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Import from './pages/Import'
import TicketList from './pages/TicketList'
import TicketDetail from './pages/TicketDetail'
import TicketImport from './pages/TicketImport'
import ResetData from './pages/ResetData'
import AssetsList from './frontoffice/AssetsList'
import CreateTicket from './frontoffice/CreateTicket'
import KanbanSettings from './pages/KanbanSettings'
import Kanban from './frontoffice/Kanban'
import KanbanImport from './frontoffice/KanbanImport'
import CostTable from './pages/CostTable'
import TicketMovements from './pages/TicketMovements'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/import"
        element={
          <ProtectedRoute>
            <Import />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets"
        element={
          <ProtectedRoute>
            <TicketList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/movements"
        element={
          <ProtectedRoute>
            <TicketMovements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/import"
        element={
          <ProtectedRoute>
            <TicketImport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/:id"
        element={
          <ProtectedRoute>
            <TicketDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kanban-settings"
        element={
          <ProtectedRoute>
            <KanbanSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cost-table"
        element={
          <ProtectedRoute>
            <CostTable />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reset-data"
        element={
          <ProtectedRoute>
            <ResetData />
          </ProtectedRoute>
        }
      />
      <Route path="/frontoffice" element={<Navigate to="/frontoffice/assets" replace />} />
      <Route path="/frontoffice/assets" element={<AssetsList />} />
      <Route path="/frontoffice/create-ticket" element={<CreateTicket />} />
      <Route path="/frontoffice/kanban" element={<Kanban />} />
      <Route path="/frontoffice/kanban/import" element={<KanbanImport />} />
    </Routes>
  )
}

export default App
