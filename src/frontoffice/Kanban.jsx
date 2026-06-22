import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import FrontofficeLayout from '../components/FrontofficeLayout'
import { fetchTickets, updateTicketStatus, fetchKanbanSettings } from '../api/client'
import {
  KANBAN_COLUMNS,
  groupTicketsByStatus,
  getColumnLabel,
  buildSettingsMap,
  DEFAULT_KANBAN_SETTINGS,
} from './kanbanUtils'
import './Kanban.css'

function priorityClass(priority) {
  const value = priority?.toLowerCase() ?? ''
  if (value.includes('high')) return 'kanban-priority-high'
  if (value.includes('medium')) return 'kanban-priority-medium'
  return 'kanban-priority-low'
}

export default function Kanban() {
  const [columns, setColumns] = useState(() => groupTicketsByStatus([]))
  const [settingsMap, setSettingsMap] = useState(DEFAULT_KANBAN_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [reopenModal, setReopenModal] = useState(null)
  const [reopenCout, setReopenCout] = useState('')
  const dragActiveRef = useRef(false)

  const applyStatusMove = async ({
    ticketId,
    sourceStatus,
    destStatus,
    source,
    destination,
    cout = null,
    reopenAction = null,
  }) => {
    const previousColumns = columns

    setColumns((prev) => {
      const next = {
        New: [...prev.New],
        'In Progress': [...prev['In Progress']],
        Closed: [...prev.Closed],
      }

      const [moved] = next[sourceStatus].splice(source.index, 1)
      let nextCout = moved.cout ?? null

      if (reopenAction === 'annulation') {
        nextCout = null
      } else if (reopenAction === 'reouverture') {
        nextCout = (Number(moved.cout) || 0) + (Number(cout) || 0)
      } else if (cout != null) {
        nextCout = cout
      }

      const updated = {
        ...moved,
        status: destStatus,
        cout: nextCout,
      }
      next[destStatus].splice(destination.index, 0, updated)

      return next
    })

    if (sourceStatus !== destStatus) {
      try {
        const data = await updateTicketStatus(ticketId, destStatus, cout, reopenAction)
        const updatedTicket = data.ticket

        setColumns((prev) => {
          const next = {
            New: [...prev.New],
            'In Progress': [...prev['In Progress']],
            Closed: [...prev.Closed],
          }

          const list = next[destStatus]
          const index = list.findIndex((item) => item.id === ticketId)
          if (index !== -1) {
            list[index] = { ...list[index], ...updatedTicket }
          }

          return next
        })

        if (selectedTicket?.id === ticketId) {
          setSelectedTicket((prev) => (prev ? { ...prev, ...updatedTicket } : prev))
        }
      } catch (err) {
        setColumns(previousColumns)
        setError(err.response?.data?.message || 'Erreur lors du déplacement du ticket')
      }
    }
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [ticketsData, settingsData] = await Promise.all([
        fetchTickets(),
        fetchKanbanSettings(),
      ])
      setColumns(groupTicketsByStatus(ticketsData.tickets ?? []))
      setSettingsMap(buildSettingsMap(settingsData.settings ?? []))
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger le Kanban')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleDragStart = () => {
    dragActiveRef.current = true
  }

  const handleDragEnd = async (result) => {
    setTimeout(() => {
      dragActiveRef.current = false
    }, 150)

    setError('')

    const { source, destination, draggableId } = result

    if (!destination) {
      return
    }

    const sourceStatus = source.droppableId
    const destStatus = destination.droppableId

    if (sourceStatus === destStatus && source.index === destination.index) {
      return
    }

    const ticketId = Number(draggableId)

    if (sourceStatus === 'Closed' && destStatus === 'In Progress') {
      setReopenCout('')
      setReopenModal({
        ticketId,
        sourceStatus,
        destStatus,
        source,
        destination,
        currentCout: columns.Closed[source.index]?.cout ?? null,
      })
      return
    }

    let cout = null
    if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
      const value = window.prompt('Coût obligatoire pour fermer le ticket :')

      if (value === null) {
        return
      }

      const normalizedValue = value.trim().replace(',', '.')
      cout = Number(normalizedValue)

      if (!normalizedValue || !Number.isFinite(cout) || cout < 0) {
        setError('Coût obligatoire et valide pour fermer le ticket')
        return
      }
    }

    await applyStatusMove({
      ticketId,
      sourceStatus,
      destStatus,
      source,
      destination,
      cout,
    })
  }

  const closeReopenModal = () => {
    setReopenModal(null)
    setReopenCout('')
  }

  const handleReopenAnnulation = async () => {
    if (!reopenModal) return

    const { ticketId, sourceStatus, destStatus, source, destination } = reopenModal
    closeReopenModal()

    await applyStatusMove({
      ticketId,
      sourceStatus,
      destStatus,
      source,
      destination,
      reopenAction: 'annulation',
    })
  }

  const handleReopenConfirm = async () => {
    if (!reopenModal) return

    const normalized = reopenCout.trim().replace(',', '.')
    const cout = Number(normalized)

    if (!normalized || !Number.isFinite(cout) || cout < 0) {
      setError('Coût de réouverture obligatoire et valide')
      return
    }

    const { ticketId, sourceStatus, destStatus, source, destination } = reopenModal
    closeReopenModal()

    await applyStatusMove({
      ticketId,
      sourceStatus,
      destStatus,
      source,
      destination,
      cout,
      reopenAction: 'reouverture',
    })
  }

  const handleTicketClick = (ticket) => {
    if (dragActiveRef.current) {
      return
    }
    setSelectedTicket(ticket)
  }

  const closeModal = () => setSelectedTicket(null)

  return (
    <FrontofficeLayout title="Kanban des tickets">
      <div className="frontoffice-content kanban-page">
        <div className="kanban-toolbar">
          
          <Link to="/frontoffice/create-ticket" className="kanban-add-btn">
            Ajouter 1 ticket
          </Link>
        </div>

        {loading && <p className="kanban-message">Chargement…</p>}
        {error && <p className="kanban-error">{error}</p>}

        {!loading && (
          <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="kanban-board">
              {KANBAN_COLUMNS.map((column) => {
                const columnSettings = settingsMap[column.status]
                return (
                <div key={column.status} className="kanban-column">
                  <header
                    className="kanban-column-header"
                    style={{ backgroundColor: columnSettings?.background_color }}
                  >
                    <h2>
                      {getColumnLabel(column.status, settingsMap)}
                      {' '}
                      <span className="kanban-column-count">({columns[column.status].length})</span>
                    </h2>
                  </header>

                  <Droppable droppableId={column.status}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`kanban-column-body${snapshot.isDraggingOver ? ' is-dragging-over' : ''}`}
                      >
                        {columns[column.status].map((ticket, index) => (
                          <Draggable
                            key={ticket.id}
                            draggableId={String(ticket.id)}
                            index={index}
                          >
                            {(dragProvided, dragSnapshot) => (
                              <article
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                                {...dragProvided.dragHandleProps}
                                className={`kanban-card${dragSnapshot.isDragging ? ' is-dragging' : ''}`}
                                onClick={() => handleTicketClick(ticket)}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter') {
                                    handleTicketClick(ticket)
                                  }
                                }}
                                role="button"
                                tabIndex={0}
                              >
                                <div className="kanban-card-top">
                                  <span className="kanban-card-id">#{ticket.external_ticket_number}</span>
                                  <span className={`kanban-priority ${priorityClass(ticket.priority)}`}>
                                    {ticket.priority}
                                  </span>
                                </div>
                                <h3 className="kanban-card-title">{ticket.titre}</h3>
                                <p className="kanban-card-date">
                                  {ticket.date_ticket} à {ticket.heure_ticket}
                                </p>
                                {ticket.asset_tags?.length > 0 && (
                                  <div className="kanban-card-tags">
                                    {ticket.asset_tags.slice(0, 3).map((tag) => (
                                      <span key={tag} className="kanban-asset-tag">{tag}</span>
                                    ))}
                                    {ticket.asset_tags.length > 3 && (
                                      <span className="kanban-asset-tag">+{ticket.asset_tags.length - 3}</span>
                                    )}
                                  </div>
                                )}
                              </article>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
                )
              })}
            </div>
          </DragDropContext>
        )}

        {reopenModal && (
          <div className="kanban-modal-overlay" role="presentation">
            <div
              className="kanban-modal kanban-reopen-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="kanban-reopen-title"
            >
              <h2 id="kanban-reopen-title">Réouverture du ticket</h2>
              <p className="kanban-reopen-text">
                Ce ticket était fermé
                {reopenModal.currentCout != null && (
                  <> avec un coût de <strong>{reopenModal.currentCout}</strong></>
                )}
                . Choisissez une action :
              </p>
              <ul className="kanban-reopen-help">
                <li>
                  <strong>Réouverture</strong> : valeur saisie + 10&nbsp;% de la somme
                  des fermetures du ticket.
                </li>
                <li><strong>Annulation</strong> : supprime le coût du ticket.</li>
              </ul>
              <label className="kanban-reopen-field">
                Coût de réouverture
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={reopenCout}
                  onChange={(e) => setReopenCout(e.target.value)}
                  placeholder="Ex. 100"
                />
              </label>
              <div className="kanban-reopen-actions">
                <button type="button" className="kanban-reopen-btn primary" onClick={handleReopenConfirm}>
                  Réouverture
                </button>
                <button type="button" className="kanban-reopen-btn secondary" onClick={handleReopenAnnulation}>
                  Annulation
                </button>
                <button type="button" className="kanban-reopen-btn cancel" onClick={closeReopenModal}>
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedTicket && (
          <div className="kanban-modal-overlay" onClick={closeModal} role="presentation">
            <div
              className="kanban-modal"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="kanban-modal-title"
            >
              <button type="button" className="kanban-modal-close" onClick={closeModal}>
                ×
              </button>

              <h2 id="kanban-modal-title">{selectedTicket.titre}</h2>

              <dl className="kanban-modal-details">
                <div>
                  <dt>Description</dt>
                  <dd>{selectedTicket.description || '—'}</dd>
                </div>
                <div>
                  <dt>Priorité</dt>
                  <dd>{selectedTicket.priority}</dd>
                </div>
                <div>
                  <dt>Statut</dt>
                  <dd>{getColumnLabel(selectedTicket.status, settingsMap)} ({selectedTicket.status})</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>
                    {selectedTicket.date_ticket} à {selectedTicket.heure_ticket}
                    {selectedTicket.created_at && (
                      <span className="kanban-modal-created">
                        {' '}
                        (créé le {selectedTicket.created_at})
                      </span>
                    )}
                  </dd>
                </div>
                {selectedTicket.cout != null && (
                  <div>
                    <dt>Coût</dt>
                    <dd>{selectedTicket.cout}</dd>
                  </div>
                )}
                <div>
                  <dt>Assets associés</dt>
                  <dd>
                    {selectedTicket.asset_tags?.length > 0 ? (
                      <ul className="kanban-modal-assets">
                        {selectedTicket.asset_tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    ) : (
                      'Aucun asset'
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </FrontofficeLayout>
  )
}
