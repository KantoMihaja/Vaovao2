# Kanban — Sujets probables d'examen (ancien code / nouveau code)

> Format : pour chaque fonctionnalité que le prof pourrait demander,
> **ancien code** = ce qu'on avait avant, **nouveau code** = ce qu'il faut ajouter ou modifier.
> Projet : NewAPP — statuts exacts : `New`, `In Progress`, `Closed`.

---

## Sommaire

1. [Kanban drag & drop simple (changement de statut)](#fonctionnalité-1--kanban-drag--drop-simple-changement-de-statut)
2. [Coût obligatoire à la fermeture (Examen 1)](#fonctionnalité-2--coût-obligatoire-à-la-fermeture-examen-1)
3. [Réouverture / Annulation (Examen 2)](#fonctionnalité-3--réouverture--annulation-examen-2)
4. [Import CSV mouvements (sans drag & drop)](#fonctionnalité-4--import-csv-mouvements-sans-drag--drop)
5. [Commentaire obligatoire à la fermeture](#fonctionnalité-5--commentaire-obligatoire-à-la-fermeture)
6. [Coût minimum / maximum à la fermeture](#fonctionnalité-6--coût-minimum--maximum-à-la-fermeture)
7. [Afficher le coût sur la carte Kanban](#fonctionnalité-7--afficher-le-coût-sur-la-carte-kanban)
8. [Filtrer le Kanban par priorité](#fonctionnalité-8--filtrer-le-kanban-par-priorité)
9. [Interdire New → Closed directement](#fonctionnalité-9--interdire-new--closed-directement)
10. [Bouton « Import CSV » sur le Kanban](#fonctionnalité-10--bouton-import-csv-sur-le-kanban)
11. [Modale React au lieu de window.prompt (coût)](#fonctionnalité-11--modale-react-au-lieu-de-windowprompt-coût)
12. [4e colonne Kanban « On Hold »](#fonctionnalité-12--4e-colonne-kanban-on-hold)
13. [Trier les cartes par priorité dans chaque colonne](#fonctionnalité-13--trier-les-cartes-par-priorité-dans-chaque-colonne)
14. [Limite WIP (max 3 tickets en In Progress)](#fonctionnalité-14--limite-wip-max-3-tickets-en-in-progress)
15. [Technicien assigné à l'ouverture](#fonctionnalité-15--technicien-assigné-à-louverture)
16. [Historique des mouvements](#fonctionnalité-16--historique-des-mouvements)
17. [Recherche par titre sur le Kanban](#fonctionnalité-17--recherche-par-titre-sur-le-kanban)
18. [Export CSV depuis le Kanban](#fonctionnalité-18--export-csv-depuis-le-kanban)
19. [Import CSV — colonne commentaire](#fonctionnalité-19--import-csv--colonne-commentaire)
20. [Message succès après drag](#fonctionnalité-20--message-succès-après-drag)
21. [Afficher le coût dans le modal détail ticket](#fonctionnalité-21--afficher-le-coût-dans-le-modal-détail-ticket)
22. [Double confirmation à la fermeture](#fonctionnalité-22--double-confirmation-à-la-fermeture)
23. [Boutons de statut dans le modal (sans drag)](#fonctionnalité-23--boutons-de-statut-dans-le-modal-sans-drag)
24. [Interdire In Progress → New](#fonctionnalité-24--interdire-in-progress--new)
25. [Coût obligatoire seulement si priorité High](#fonctionnalité-25--coût-obligatoire-seulement-si-priorité-high)
26. [Masquer les tickets Closed sans coût](#fonctionnalité-26--masquer-les-tickets-closed-sans-coût)
27. [Total des coûts dans l'en-tête Closed](#fonctionnalité-27--total-des-coûts-dans-len-tête-closed)
28. [Trier par date dans chaque colonne](#fonctionnalité-28--trier-par-date-dans-chaque-colonne)
29. [Rafraîchir le Kanban automatiquement (30 s)](#fonctionnalité-29--rafraîchir-le-kanban-automatiquement-30-s)
30. [Bouton « Actualiser » manuel](#fonctionnalité-30--bouton-actualiser-manuel)
31. [Lien fiche backoffice depuis le modal](#fonctionnalité-31--lien-fiche-backoffice-depuis-le-modal)
32. [Dashboard — compteur par colonne Kanban](#fonctionnalité-32--dashboard--compteur-par-colonne-kanban)
33. [Kanban Settings — icône par colonne](#fonctionnalité-33--kanban-settings--icône-par-colonne)
34. [WIP limit dans Kanban Settings](#fonctionnalité-34--wip-limit-dans-kanban-settings)
35. [Télécharger modèle CSV vide](#fonctionnalité-35--télécharger-modèle-csv-vide)
36. [Import CSV — rollback si une ligne échoue](#fonctionnalité-36--import-csv--rollback-si-une-ligne-échoue)
37. [Date de fermeture enregistrée](#fonctionnalité-37--date-de-fermeture-enregistrée)
38. [Bordure rouge si priorité High](#fonctionnalité-38--bordure-rouge-si-priorité-high)
39. [Badge nombre d'assets sur la carte](#fonctionnalité-39--badge-nombre-dassets-sur-la-carte)
40. [Kanban mobile — colonnes empilées](#fonctionnalité-40--kanban-mobile--colonnes-empilées)
41. [Raison obligatoire pour réouverture](#fonctionnalité-41--raison-obligatoire-pour-réouverture)
42. [Page statistiques Kanban (backoffice)](#fonctionnalité-42--page-statistiques-kanban-backoffice)

**Annexes**

- [Fichiers à toucher selon le type de sujet](#fichiers-à-toucher-selon-le-type-de-sujet)
- [Les 3 recettes déjà dans le projet](#les-3-recettes-déjà-dans-le-projet-à-connaître)

---

## Fonctionnalité 1 : Kanban drag & drop simple (changement de statut)

**Énoncé type :** déplacer un ticket entre colonnes met à jour le statut en SQLite.

### Ancien code

Pas de Kanban. Seulement la liste tickets backoffice.

```jsx
// App.jsx — avant
<Route path="/frontoffice/create-ticket" element={<CreateTicket />} />
// pas de route /frontoffice/kanban
```

```js
// updateTicketStatus.js — n'existait pas
```

### Nouveau code

```jsx
// Kanban.jsx — handleDragEnd simplifié
await applyStatusMove({
  ticketId,
  sourceStatus,
  destStatus,
  source,
  destination,
})
```

```js
// updateTicketStatus.js
export async function updateTicketStatus(ticketId, status) {
  if (!ALLOWED_KANBAN_STATUSES.includes(status)) {
    throw new Error('Statut invalide')
  }
  return updateStatusInDb(ticketId, status, null)
}
```

```js
// client.js
export async function updateTicketStatus(id, status) {
  const response = await api.put(`/tickets/${id}/status`, { status })
  return response.data
}
```

---

## Fonctionnalité 2 : Coût obligatoire à la fermeture (Examen 1)

**Énoncé type :** quand un ticket passe à **Closed**, demander un coût et l'enregistrer.

### Ancien code

```jsx
// Kanban.jsx — drag sans coût
await applyStatusMove({
  ticketId,
  sourceStatus,
  destStatus,
  source,
  destination,
})
```

```js
// updateTicketStatus.js — sans gestion coût
export async function updateTicketStatus(ticketId, status) {
  return updateStatusInDb(ticketId, status, null)
}
```

```js
// sqlite.js — tickets sans colonne cout
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY,
  status TEXT,
  -- pas de cout
)
```

### Nouveau code

```jsx
// Kanban.jsx
let cout = null
if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
  const value = window.prompt('Coût obligatoire pour fermer le ticket :')
  if (value === null) return
  cout = Number(value.trim().replace(',', '.'))
  if (!Number.isFinite(cout) || cout < 0) {
    setError('Coût obligatoire et valide pour fermer le ticket')
    return
  }
}
await applyStatusMove({ ticketId, sourceStatus, destStatus, source, destination, cout })
```

```js
// client.js
export async function updateTicketStatus(id, status, cout = null) {
  const response = await api.put(`/tickets/${id}/status`, { status, cout })
  return response.data
}
```

```js
// updateTicketStatus.js
if (trimmedStatus === 'Closed') {
  const closureCost = normalizeCout(cout, { required: true })
  newCout = closureCost
  forceCout = true
}
await syncClosureCostLines(ticketId, newCout)
```

```js
// sqlite.js
cout REAL,
// UPDATE tickets SET status = ?, cout = ? WHERE id = ?
```

---

## Fonctionnalité 3 : Réouverture / Annulation (Examen 2)

**Énoncé type :** Closed → In Progress : modale avec **Réouverture** (coût additionnel) ou **Annulation** (coût remis à null).

### Ancien code

```jsx
// Kanban.jsx — Closed → In Progress comme les autres transitions
await applyStatusMove({
  ticketId,
  sourceStatus,
  destStatus,
  source,
  destination,
})
```

```js
// updateTicketStatus.js — pas de reopenAction
export async function updateTicketStatus(ticketId, status, cout = null) {
  // ...
}
```

### Nouveau code

```jsx
// Kanban.jsx — intercepter la transition
if (sourceStatus === 'Closed' && destStatus === 'In Progress') {
  setReopenModal({ ticketId, sourceStatus, destStatus, source, destination })
  return
}

// Bouton Annulation
await applyStatusMove({ ..., reopenAction: 'annulation' })

// Bouton Réouverture
const additionalCout = Number(window.prompt('Coût à ajouter pour la réouverture :'))
await applyStatusMove({ ..., cout: additionalCout, reopenAction: 'reouverture' })
```

```js
// client.js
export async function updateTicketStatus(id, status, cout = null, reopenAction = null) {
  const response = await api.put(`/tickets/${id}/status`, {
    status, cout, reopenAction,
  })
  return response.data
}
```

```js
// updateTicketStatus.js
if (trimmedStatus === 'In Progress' && existing.status === 'Closed') {
  if (trimmedReopenAction === 'annulation') {
    newCout = null
  } else {
    additionalReopenCost = normalizeCout(cout, { required: true })
    newCout = (Number(existing.cout) || 0) + additionalReopenCost
  }
}
```

---

## Fonctionnalité 4 : Import CSV mouvements (sans drag & drop)

**Énoncé type :** page import CSV `ticket,mouvement,valeur` pour déplacer les tickets.

### Ancien code

```jsx
// KanbanImport.jsx — n'existait pas
// App.jsx — pas de route import
<Route path="/frontoffice/kanban" element={<Kanban />} />
```

```js
// client.js — pas de fonction import mouvements
```

```js
// import.js — seulement import-assets et import-tickets
router.post('/import-tickets', ...)
```

### Nouveau code

```jsx
// KanbanImport.jsx — aperçu + import
const data = await importMouvementKanbanCsv(fichierCsv)
```

```js
// client.js
export async function importMouvementKanbanCsv(file) {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post('/import-kanban-mouvements', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}
```

```js
// import.js
router.post('/import-kanban-mouvements', upload.single('file'), async (req, res) => {
  const results = await importKanbanMouvementsFromCsv(req.file.buffer)
  return res.json({ success: true, ...results })
})
```

```js
// importKanbanMouvements.js — id SQLite uniquement
async function resolveTicket(ticketRef) {
  if (!/^\d+$/.test(ticketRef)) return null
  return getTicketById(Number(ticketRef))
}
await updateTicketStatus(ticket.id, targetStatus, cout, reopenAction)
```

```jsx
// App.jsx
<Route path="/frontoffice/kanban/import" element={<KanbanImport />} />
```

**CSV exemple :**
```csv
ticket,mouvement,valeur
8,ouverture,
9,fermeture,150
10,reouverture,30
```

---

## Fonctionnalité 5 : Commentaire obligatoire à la fermeture

**Énoncé type :** à la fermeture, saisir un **commentaire** TEXT obligatoire (variante du coût).

### Ancien code

```jsx
// Kanban.jsx
const value = window.prompt('Coût obligatoire pour fermer le ticket :')
cout = Number(value.trim().replace(',', '.'))
await applyStatusMove({ ..., cout })
```

```js
// updateTicketStatus.js
if (trimmedStatus === 'Closed') {
  const closureCost = normalizeCout(cout, { required: true })
}
```

### Nouveau code

```jsx
// Kanban.jsx
const commentaire = window.prompt('Commentaire obligatoire pour fermer le ticket :')
if (!commentaire?.trim()) {
  setError('Commentaire obligatoire')
  return
}
await applyStatusMove({ ..., commentaire: commentaire.trim() })
```

```js
// client.js
export async function updateTicketStatus(id, status, cout = null, reopenAction = null, commentaire = null) {
  const response = await api.put(`/tickets/${id}/status`, {
    status, cout, reopenAction, commentaire,
  })
  return response.data
}
```

```js
// updateTicketStatus.js
if (trimmedStatus === 'Closed') {
  const texte = String(commentaire ?? '').trim()
  if (!texte) throw new Error('Commentaire obligatoire')
  // enregistrer commentaire en base
}
```

```js
// sqlite.js
ALTER TABLE tickets ADD COLUMN commentaire TEXT;
```

---

## Fonctionnalité 6 : Coût minimum / maximum à la fermeture

**Énoncé type :** le coût à la fermeture doit être entre 10 et 10 000.

### Ancien code

```js
// updateTicketStatus.js
if (trimmedStatus === 'Closed') {
  const closureCost = normalizeCout(cout, { required: true })
  newCout = closureCost
}
```

### Nouveau code

```js
// updateTicketStatus.js
if (trimmedStatus === 'Closed') {
  const closureCost = normalizeCout(cout, { required: true })
  if (closureCost < 10 || closureCost > 10000) {
    throw new Error('Le coût doit être entre 10 et 10000')
  }
  newCout = closureCost
}
```

```jsx
// Kanban.jsx — optionnel côté front
if (cout < 10 || cout > 10000) {
  setError('Le coût doit être entre 10 et 10000')
  return
}
```

---

## Fonctionnalité 7 : Afficher le coût sur la carte Kanban

**Énoncé type :** montrer le coût sur chaque carte quand il existe.

### Ancien code

```jsx
// Kanban.jsx — carte sans coût
<h3 className="kanban-card-title">{ticket.titre}</h3>
<p className="kanban-card-date">{ticket.date_ticket} à {ticket.heure_ticket}</p>
```

### Nouveau code

```jsx
// Kanban.jsx
<h3 className="kanban-card-title">{ticket.titre}</h3>
{ticket.cout != null && (
  <p className="kanban-card-cout">Coût : {ticket.cout} €</p>
)}
<p className="kanban-card-date">{ticket.date_ticket} à {ticket.heure_ticket}</p>
```

```css
/* Kanban.css */
.kanban-card-cout {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: #15803d;
}
```

---

## Fonctionnalité 8 : Filtrer le Kanban par priorité

**Énoncé type :** filtre Low / Medium / High au-dessus du board.

### Ancien code

```jsx
// Kanban.jsx — toutes les cartes affichées
{columns[column.status].map((ticket, index) => (
  <Draggable key={ticket.id} ...>
```

### Nouveau code

```jsx
// Kanban.jsx
const [filtrePriorite, setFiltrePriorite] = useState('Toutes')

const filtrerTickets = (tickets) => {
  if (filtrePriorite === 'Toutes') return tickets
  return tickets.filter((t) => t.priority === filtrePriorite)
}

// toolbar
<select value={filtrePriorite} onChange={(e) => setFiltrePriorite(e.target.value)}>
  <option value="Toutes">Toutes priorités</option>
  <option value="Low">Low</option>
  <option value="Medium">Medium</option>
  <option value="High">High</option>
</select>

// dans la colonne
{filtrerTickets(columns[column.status]).map((ticket, index) => (
```

---

## Fonctionnalité 9 : Interdire New → Closed directement

**Énoncé type :** un ticket doit passer par In Progress avant Closed.

### Ancien code

```jsx
// Kanban.jsx — toute transition autorisée côté front
await applyStatusMove({ ticketId, sourceStatus, destStatus, source, destination, cout })
```

```js
// updateTicketStatus.js — pas de contrôle de transition
```

### Nouveau code

```jsx
// Kanban.jsx
if (sourceStatus === 'New' && destStatus === 'Closed') {
  setError('Passage obligatoire par In Progress')
  return
}
```

```js
// updateTicketStatus.js
if (existing.status === 'New' && trimmedStatus === 'Closed') {
  throw new Error('Transition New → Closed interdite')
}
```

---

## Fonctionnalité 10 : Bouton « Import CSV » sur le Kanban

**Énoncé type :** lien vers la page d'import depuis la toolbar Kanban.

### Ancien code

```jsx
// Kanban.jsx
<div className="kanban-toolbar">
  <Link to="/frontoffice/create-ticket" className="kanban-add-btn">
    Ajouter 1 ticket
  </Link>
</div>
```

### Nouveau code

```jsx
// Kanban.jsx
<div className="kanban-toolbar">
  <Link to="/frontoffice/create-ticket" className="kanban-add-btn">
    Ajouter 1 ticket
  </Link>
  <Link to="/frontoffice/kanban/import" className="kanban-add-btn">
    Import CSV
  </Link>
</div>
```

---

## Fonctionnalité 11 : Modale React au lieu de window.prompt (coût)

**Énoncé type :** remplacer le prompt coût par une modale avec input.

### Ancien code

```jsx
// Kanban.jsx
const value = window.prompt('Coût obligatoire pour fermer le ticket :')
if (value === null) return
cout = Number(value.trim().replace(',', '.'))
await applyStatusMove({ ..., cout })
```

### Nouveau code

```jsx
// Kanban.jsx
const [costModal, setCostModal] = useState(null)

if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
  setCostModal({ ticketId, sourceStatus, destStatus, source, destination })
  return
}

const handleCostConfirm = async () => {
  const cout = Number(costModal.value)
  await applyStatusMove({ ...costModal, cout })
  setCostModal(null)
}

// JSX
{costModal && (
  <div className="kanban-modal-overlay">
    <div className="kanban-modal">
      <h2>Coût de fermeture</h2>
      <input
        type="number"
        value={costModal.value}
        onChange={(e) => setCostModal({ ...costModal, value: e.target.value })}
      />
      <button type="button" onClick={handleCostConfirm}>Valider</button>
      <button type="button" onClick={() => setCostModal(null)}>Annuler</button>
    </div>
  </div>
)}
```

---

## Fonctionnalité 12 : 4e colonne Kanban « On Hold »

**Énoncé type :** ajouter une colonne **On Hold** au board.

### Ancien code

```js
// kanbanUtils.js
export const KANBAN_STATUSES = ['New', 'In Progress', 'Closed']

export const KANBAN_COLUMNS = [
  { status: 'New' },
  { status: 'In Progress' },
  { status: 'Closed' },
]
```

```js
// updateTicketStatus.js
export const ALLOWED_KANBAN_STATUSES = ['New', 'In Progress', 'Closed']
```

```css
/* Kanban.css */
.kanban-board {
  grid-template-columns: repeat(3, 1fr);
}
```

### Nouveau code

```js
// kanbanUtils.js
export const KANBAN_STATUSES = ['New', 'On Hold', 'In Progress', 'Closed']

export const KANBAN_COLUMNS = [
  { status: 'New' },
  { status: 'On Hold' },
  { status: 'In Progress' },
  { status: 'Closed' },
]

export function groupTicketsByStatus(tickets) {
  const groups = { New: [], 'On Hold': [], 'In Progress': [], Closed: [] }
  // ...
}
```

```js
// updateTicketStatus.js
export const ALLOWED_KANBAN_STATUSES = ['New', 'On Hold', 'In Progress', 'Closed']
```

```js
// sqlite.js — kanban_settings
INSERT INTO kanban_settings (status, label_mg, background_color)
VALUES ('On Hold', 'Miandry', '#fce7f3');
```

```css
/* Kanban.css */
.kanban-board {
  grid-template-columns: repeat(4, 1fr);
}
```

---

## Fonctionnalité 13 : Trier les cartes par priorité dans chaque colonne

**Énoncé type :** High en premier, puis Medium, puis Low.

### Ancien code

```js
// kanbanUtils.js
export function groupTicketsByStatus(tickets) {
  for (const ticket of tickets) {
    const column = normalizeKanbanStatus(ticket.status)
    groups[column].push(ticket)
  }
  return groups
}
```

### Nouveau code

```js
// kanbanUtils.js
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 }

export function sortTicketsByPriority(tickets) {
  return [...tickets].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9),
  )
}

export function groupTicketsByStatus(tickets) {
  // ...
  groups[column] = sortTicketsByPriority(groups[column])
  return groups
}
```

---

## Fonctionnalité 14 : Limite WIP (max 3 tickets en In Progress)

**Énoncé type :** refuser le drag si déjà 3 tickets en In Progress.

### Ancien code

```jsx
// Kanban.jsx — pas de limite
await applyStatusMove({ ticketId, sourceStatus, destStatus, source, destination, cout })
```

### Nouveau code

```jsx
// Kanban.jsx
if (destStatus === 'In Progress' && columns['In Progress'].length >= 3) {
  setError('Maximum 3 tickets en In Progress')
  return
}
```

```js
// updateTicketStatus.js
if (trimmedStatus === 'In Progress') {
  const count = await countTicketsByStatus('In Progress')
  if (existing.status !== 'In Progress' && count >= 3) {
    throw new Error('Maximum 3 tickets en In Progress')
  }
}
```

```js
// sqlite.js
export async function countTicketsByStatus(status) {
  const row = await get('SELECT COUNT(*) AS total FROM tickets WHERE status = ?', [status])
  return row?.total ?? 0
}
```

---

## Fonctionnalité 15 : Technicien assigné à l'ouverture

**Énoncé type :** passage en In Progress → saisir le nom du technicien.

### Ancien code

```jsx
// Kanban.jsx — ouverture sans technicien
await applyStatusMove({ ticketId, sourceStatus, destStatus, source, destination })
```

```js
// sqlite.js — pas de colonne technicien
```

### Nouveau code

```jsx
// Kanban.jsx
if (destStatus === 'In Progress' && sourceStatus === 'New') {
  const technicien = window.prompt('Nom du technicien :')
  if (!technicien?.trim()) {
    setError('Technicien obligatoire')
    return
  }
  await applyStatusMove({ ..., technicien: technicien.trim() })
  return
}
```

```js
// sqlite.js
ALTER TABLE tickets ADD COLUMN technicien TEXT;

// updateTicketStatus.js
if (trimmedStatus === 'In Progress' && existing.status === 'New') {
  const nom = String(technicien ?? '').trim()
  if (!nom) throw new Error('Technicien obligatoire')
}
```

```jsx
// Kanban.jsx — affichage carte
{ticket.technicien && (
  <span className="kanban-card-tech">{ticket.technicien}</span>
)}
```

---

## Fonctionnalité 16 : Historique des mouvements

**Énoncé type :** enregistrer chaque changement de statut dans une table `ticket_history`.

### Ancien code

```js
// updateTicketStatus.js — seulement UPDATE tickets
const ticket = await updateStatusInDb(ticketId, trimmedStatus, newCout, { forceCout })
return ticket
```

### Nouveau code

```js
// sqlite.js
CREATE TABLE ticket_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  cout REAL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id)
);

export async function insertTicketHistory({ ticketId, fromStatus, toStatus, cout }) {
  await run(
    'INSERT INTO ticket_history (ticket_id, from_status, to_status, cout) VALUES (?, ?, ?, ?)',
    [ticketId, fromStatus, toStatus, cout],
  )
}
```

```js
// updateTicketStatus.js — après UPDATE
await insertTicketHistory({
  ticketId,
  fromStatus: existing.status,
  toStatus: trimmedStatus,
  cout: newCout,
})
```

```jsx
// Kanban.jsx — modal détail
{historique.map((ligne) => (
  <li key={line.id}>
    {ligne.from_status} → {ligne.to_status} ({ligne.created_at})
  </li>
))}
```

---

## Fonctionnalité 17 : Recherche par titre sur le Kanban

**Énoncé type :** champ recherche qui filtre les cartes visibles.

### Ancien code

```jsx
// Kanban.jsx — pas de recherche
<div className="kanban-toolbar">
  <Link to="/frontoffice/create-ticket" ...>
```

### Nouveau code

```jsx
// Kanban.jsx
const [recherche, setRecherche] = useState('')

const filtrerTickets = (tickets) => {
  const q = recherche.trim().toLowerCase()
  if (!q) return tickets
  return tickets.filter((t) => t.titre.toLowerCase().includes(q))
}

<input
  type="search"
  placeholder="Rechercher un ticket…"
  value={recherche}
  onChange={(e) => setRecherche(e.target.value)}
/>

{filtrerTickets(columns[column.status]).map((ticket, index) => (
```

---

## Fonctionnalité 18 : Export CSV depuis le Kanban

**Énoncé type :** bouton pour télécharger un CSV de tous les tickets du board.

### Ancien code

```jsx
// Kanban.jsx — pas d'export
```

### Nouveau code

```jsx
// Kanban.jsx
const handleExportCsv = () => {
  const allTickets = [
    ...columns.New,
    ...columns['In Progress'],
    ...columns.Closed,
  ]
  const lines = [
    'id,titre,status,cout',
    ...allTickets.map((t) =>
      `${t.id},"${t.titre.replace(/"/g, '""')}",${t.status},${t.cout ?? ''}`,
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'kanban-tickets.csv'
  link.click()
  URL.revokeObjectURL(url)
}

<button type="button" className="kanban-add-btn" onClick={handleExportCsv}>
  Exporter CSV
</button>
```

---

## Fonctionnalité 19 : Import CSV — colonne commentaire

**Énoncé type :** le CSV mouvements accepte une colonne `commentaire` à la fermeture.

### Ancien code

```js
// parseKanbanMouvementsCsv.js
export function normalizeMouvementRow(row) {
  return {
    ticketRef: String(row.ticket ?? '').trim(),
    mouvement: normalizeMouvement(row.mouvement),
    valeur: parseValeur(row.valeur),
  }
}
```

### Nouveau code

```js
// parseKanbanMouvementsCsv.js
export function normalizeMouvementRow(row) {
  return {
    ticketRef: String(row.ticket ?? '').trim(),
    mouvement: normalizeMouvement(row.mouvement),
    valeur: parseValeur(row.valeur),
    commentaire: String(row.commentaire ?? '').trim() || null,
  }
}
```

```js
// importKanbanMouvements.js
await updateTicketStatus(ticket.id, targetStatus, cout, reopenAction, row.commentaire)
```

```csv
ticket,mouvement,valeur,commentaire
9,fermeture,150,Intervention terminée
```

---

## Fonctionnalité 20 : Message succès après drag

**Énoncé type :** afficher « Ticket déplacé » 3 secondes après un drag réussi.

### Ancien code

```jsx
// Kanban.jsx — pas de message succès
{error && <p className="kanban-error">{error}</p>}
```

### Nouveau code

```jsx
// Kanban.jsx
const [success, setSuccess] = useState('')

// dans applyStatusMove après succès API
setSuccess('Ticket déplacé avec succès')
setTimeout(() => setSuccess(''), 3000)

{success && <p className="kanban-message">{success}</p>}
{error && <p className="kanban-error">{error}</p>}
```

---

## Fonctionnalité 21 : Afficher le coût dans le modal détail ticket

**Énoncé type :** dans le modal ouvert au clic sur une carte, afficher le coût s'il existe.

### Ancien code

```jsx
// Kanban.jsx — modal sans coût
<p><strong>Statut :</strong> {selectedTicket.status}</p>
<p><strong>Priorité :</strong> {selectedTicket.priority}</p>
```

### Nouveau code

```jsx
// Kanban.jsx
{selectedTicket.cout != null && (
  <p><strong>Coût :</strong> {selectedTicket.cout} €</p>
)}
```

---

## Fonctionnalité 22 : Double confirmation à la fermeture

**Énoncé type :** avant le prompt coût, demander « Êtes-vous sûr ? » avec `window.confirm`.

### Ancien code

```jsx
if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
  const value = window.prompt('Coût obligatoire pour fermer le ticket :')
```

### Nouveau code

```jsx
if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
  if (!window.confirm('Confirmer la fermeture de ce ticket ?')) return
  const value = window.prompt('Coût obligatoire pour fermer le ticket :')
```

---

## Fonctionnalité 23 : Boutons de statut dans le modal (sans drag)

**Énoncé type :** depuis le modal, boutons pour changer de colonne.

### Ancien code

```jsx
<button type="button" onClick={closeModal}>Fermer</button>
```

### Nouveau code

```jsx
<button type="button" onClick={() => handleModalMove('In Progress')}>
  Passer en In Progress
</button>
<button type="button" onClick={() => handleModalMove('Closed')}>
  Fermer le ticket
</button>
```

---

## Fonctionnalité 24 : Interdire In Progress → New

### Ancien code

```jsx
await applyStatusMove({ ticketId, sourceStatus, destStatus, source, destination, cout })
```

### Nouveau code

```jsx
if (sourceStatus === 'In Progress' && destStatus === 'New') {
  setError('Retour à New interdit')
  return
}
```

```js
if (existing.status === 'In Progress' && trimmedStatus === 'New') {
  throw new Error('Retour à New interdit')
}
```

---

## Fonctionnalité 25 : Coût obligatoire seulement si priorité High

### Ancien code

```jsx
if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
  const value = window.prompt('Coût obligatoire pour fermer le ticket :')
```

### Nouveau code

```jsx
const ticket = columns[sourceStatus][source.index]
if (destStatus === 'Closed' && ticket.priority === 'High') {
  const value = window.prompt('Coût obligatoire (priorité High) :')
  cout = Number(value.trim().replace(',', '.'))
}
```

---

## Fonctionnalité 26 : Masquer les tickets Closed sans coût

### Ancien code

```jsx
{columns[column.status].map((ticket, index) => (
```

### Nouveau code

```jsx
const ticketsColonne = column.status === 'Closed'
  ? columns[column.status].filter((t) => t.cout != null)
  : columns[column.status]

{ticketsColonne.map((ticket, index) => (
```

---

## Fonctionnalité 27 : Total des coûts dans l'en-tête Closed

### Ancien code

```jsx
<span className="kanban-column-count">({columns.Closed.length})</span>
```

### Nouveau code

```jsx
const totalCoutClosed = columns.Closed.reduce((s, t) => s + (Number(t.cout) || 0), 0)

<span className="kanban-column-count">
  ({columns.Closed.length}) — {totalCoutClosed} €
</span>
```

---

## Fonctionnalité 28 : Trier par date dans chaque colonne

### Ancien code

```js
groups[column].push(ticket)
```

### Nouveau code

```js
export function sortTicketsByDate(tickets) {
  return [...tickets].sort((a, b) =>
    `${b.date_ticket} ${b.heure_ticket}`.localeCompare(`${a.date_ticket} ${a.heure_ticket}`),
  )
}
groups[column] = sortTicketsByDate(groups[column])
```

---

## Fonctionnalité 29 : Rafraîchir le Kanban automatiquement (30 s)

### Ancien code

```jsx
useEffect(() => { loadData() }, [loadData])
```

### Nouveau code

```jsx
useEffect(() => {
  loadData()
  const interval = setInterval(loadData, 30000)
  return () => clearInterval(interval)
}, [loadData])
```

---

## Fonctionnalité 30 : Bouton « Actualiser » manuel

### Ancien code

```jsx
<div className="kanban-toolbar">
  <Link to="/frontoffice/create-ticket" ...>
```

### Nouveau code

```jsx
<button type="button" className="kanban-add-btn" onClick={loadData} disabled={loading}>
  Actualiser
</button>
```

---

## Fonctionnalité 31 : Lien fiche backoffice depuis le modal

### Ancien code

```jsx
<button type="button" onClick={closeModal}>Fermer</button>
```

### Nouveau code

```jsx
<Link to={`/tickets/${selectedTicket.id}`}>Voir fiche complète</Link>
```

---

## Fonctionnalité 32 : Dashboard — compteur par colonne Kanban

### Ancien code

```js
// pas de stats Kanban sur le dashboard
```

### Nouveau code

```js
export async function countTicketsByStatusGroup() {
  return all('SELECT status, COUNT(*) AS total FROM tickets GROUP BY status')
}
```

```jsx
{stats.map((row) => (
  <div key={row.status}>{row.status} : {row.total}</div>
))}
```

---

## Fonctionnalité 33 : Kanban Settings — icône par colonne

### Ancien code

```js
// kanban_settings : status, label_mg, background_color
```

### Nouveau code

```js
ALTER TABLE kanban_settings ADD COLUMN icon TEXT;
```

```jsx
<h2>
  {columnSettings?.icon} {getColumnLabel(column.status, settingsMap)}
</h2>
```

---

## Fonctionnalité 34 : WIP limit dans Kanban Settings

### Ancien code

```js
CREATE TABLE kanban_settings (status, label_mg, background_color);
```

### Nouveau code

```js
ALTER TABLE kanban_settings ADD COLUMN max_tickets INTEGER;
```

```jsx
if (max && columns[destStatus].length >= Number(max)) {
  setError(`Maximum ${max} tickets en ${destStatus}`)
  return
}
```

---

## Fonctionnalité 35 : Télécharger modèle CSV vide

### Ancien code

```jsx
<input type="file" onChange={gererSelectionFichier} />
```

### Nouveau code

```jsx
const telechargerModele = () => {
  const blob = new Blob(['ticket,mouvement,valeur\n8,ouverture,\n'], { type: 'text/csv' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'modele-mouvement.csv'
  link.click()
}
```

---

## Fonctionnalité 36 : Import CSV — rollback si une ligne échoue

### Ancien code

```js
for (const row of rows) {
  try { await importMouvementRow(row) }
  catch { results.errors += 1 }
}
```

### Nouveau code

```js
const applied = []
try {
  for (const row of rows) {
    const result = await importMouvementRow(row)
    applied.push(result)
  }
} catch (error) {
  for (const move of applied.reverse()) {
    await updateTicketStatus(move.ticket_id, move.from_status, move.cout)
  }
  throw error
}
```

---

## Fonctionnalité 37 : Date de fermeture enregistrée

### Ancien code

```js
UPDATE tickets SET status = ?, cout = ? WHERE id = ?
```

### Nouveau code

```js
ALTER TABLE tickets ADD COLUMN date_fermeture TEXT;

UPDATE tickets SET status = ?, cout = ?, date_fermeture = ? WHERE id = ?
// date_fermeture = new Date().toISOString() si Closed
```

---

## Fonctionnalité 38 : Bordure rouge si priorité High

### Ancien code

```jsx
<article className="kanban-card">
```

### Nouveau code

```jsx
<article className={`kanban-card${ticket.priority === 'High' ? ' kanban-card-high' : ''}`}>
```

```css
.kanban-card-high { border-left: 4px solid #ef4444; }
```

---

## Fonctionnalité 39 : Badge nombre d'assets sur la carte

### Ancien code

```jsx
{ticket.asset_tags.slice(0, 3).map((tag) => ...)}
```

### Nouveau code

```jsx
<span className="kanban-card-assets-count">
  {ticket.asset_tags?.length ?? 0} asset(s)
</span>
```

---

## Fonctionnalité 40 : Kanban mobile — colonnes empilées

### Ancien code

```css
.kanban-board { grid-template-columns: repeat(3, 1fr); }
```

### Nouveau code

```css
@media (max-width: 900px) {
  .kanban-board { grid-template-columns: 1fr; }
}
```

---

## Fonctionnalité 41 : Raison obligatoire pour réouverture

### Ancien code

```jsx
await applyStatusMove({ ..., reopenAction: 'reouverture', cout: additionalCout })
```

### Nouveau code

```jsx
const raison = window.prompt('Raison de la réouverture :')
if (!raison?.trim()) {
  setError('Raison obligatoire')
  return
}
await applyStatusMove({ ..., raison: raison.trim() })
```

```js
ALTER TABLE tickets ADD COLUMN raison_reouverture TEXT;
```

---

## Fonctionnalité 42 : Page statistiques Kanban (backoffice)

### Ancien code

```jsx
<Route path="/kanban-settings" element={<KanbanSettings />} />
```

### Nouveau code

```js
export async function getKanbanStats() {
  return all(`
    SELECT status, COUNT(*) AS total, SUM(COALESCE(cout, 0)) AS cout_total
    FROM tickets GROUP BY status
  `)
}
```

```jsx
<Route path="/kanban-stats" element={<KanbanStats />} />
```

---

## Fichiers à toucher selon le type de sujet

| Type de sujet | Fichiers habituels |
|---------------|-------------------|
| Règle drag (prompt, modale, interdiction) | `Kanban.jsx`, `updateTicketStatus.js` |
| Nouveau champ ticket | `sqlite.js`, `updateTicketStatus.js`, `Kanban.jsx` |
| Import / export CSV | `KanbanImport.jsx`, `import.js`, `parseKanbanMouvementsCsv.js` |
| 4e colonne | `kanbanUtils.js`, `Kanban.jsx`, `Kanban.css`, `updateTicketStatus.js`, `KanbanSettings.jsx` |
| Filtre / recherche / tri | `Kanban.jsx` ou `kanbanUtils.js` (souvent front seul) |
| Historique | nouvelle table sqlite + route API + modal Kanban |

---

## Les 3 recettes déjà dans le projet (à connaître)

| # | Fonctionnalité | Statut |
|---|----------------|--------|
| 1 | Coût à la fermeture | ✅ fait |
| 2 | Réouverture / Annulation | ✅ fait |
| 3 | Import CSV mouvements | ✅ fait |
| 5–42 | Variantes listées ci-dessus | ❌ sujets probables examen |

Tous les sujets suivent le même principe : **ancien code → nouveau code** sur les fichiers Kanban habituels.
