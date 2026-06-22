# GUIDE EXAMEN — NewAPP (React + Node.js + SQLite + API Snipe-IT)

> Aide-mémoire complet basé sur le projet réel. Quand le prof donne un exercice :
> 1. Trouver le scénario le plus proche (Partie 6 ou 7)
> 2. Copier le patron de code
> 3. Adapter les noms
> 4. Redémarrer le backend (`npm run dev:server`) si on a touché au serveur

---

## RAPPELS DE BASE (à lire en premier)

**Lancer les serveurs (2 terminaux) :**
```bash
# Terminal 1 (backend, port 3001)
npm run dev:server
# Terminal 2 (frontend, port 5173)
npm run dev
```

**Règle d'or :** toute modif dans `server/**` → **redémarrer le backend**. Une modif React (`src/**`) se recharge toute seule (HMR).

**Le proxy Vite** (`vite.config.js`) redirige `/api` → `http://localhost:3001`. Donc côté React on appelle toujours `/api/...`.

---

# PARTIE 1 — REACT

## 1.1 Créer une page React

**Principe :** une page = un composant dans `src/pages/` (backoffice) ou `src/frontoffice/` (public), branché dans `src/App.jsx`.

**Fichiers à créer :** `src/pages/MaPage.jsx` (+ `MaPage.css`)
**Fichiers à modifier :** `src/App.jsx`, éventuellement `src/components/BackofficeLayout.jsx` (lien menu)

```jsx
// src/pages/MaPage.jsx
import BackofficeLayout from '../components/BackofficeLayout'
import './MaPage.css'

export default function MaPage() {
  return (
    <BackofficeLayout title="Ma Page">
      <div className="backoffice-content">
        <p>Contenu de ma page</p>
      </div>
    </BackofficeLayout>
  )
}
```

```jsx
// src/App.jsx — ajouter l'import en haut
import MaPage from './pages/MaPage'

// puis dans <Routes>
<Route path="/ma-page" element={<ProtectedRoute><MaPage /></ProtectedRoute>} />
```

**Erreurs fréquentes :** oublier l'`export default` ; oublier d'importer dans `App.jsx` ; mauvais chemin relatif (`../components`).

---

## 1.2 Créer un composant

**Principe :** un composant réutilisable va dans `src/components/`. Il reçoit des `props`.

```jsx
// src/components/Badge.jsx
export default function Badge({ label, color }) {
  return <span style={{ background: color, padding: '2px 8px', borderRadius: 6 }}>{label}</span>
}
```

```jsx
// Utilisation
import Badge from '../components/Badge'
<Badge label="New" color="#dbeafe" />
```

**Erreur fréquente :** destructurer les props mal orthographiées (`{ lable }`).

---

## 1.3 Créer un formulaire (contrôlé)

**Principe :** chaque champ a une valeur dans le `state` + un `onChange`.

```jsx
import { useState } from 'react'

export default function MonForm() {
  const [form, setForm] = useState({ titre: '', priority: 'Medium' })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()           // EMPÊCHE le rechargement de page
    console.log(form)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="titre" value={form.titre} onChange={handleChange} />
      <select name="priority" value={form.priority} onChange={handleChange}>
        <option>Low</option><option>Medium</option><option>High</option>
      </select>
      <button type="submit">Envoyer</button>
    </form>
  )
}
```

**Erreurs fréquentes :** oublier `e.preventDefault()` ; `name` du champ différent de la clé du state ; input non contrôlé (valeur sans `value`).

---

## 1.4 useState

```jsx
const [valeur, setValeur] = useState(initiale)
setValeur(nouvelle)                          // remplace
setValeur((prev) => prev + 1)                // basé sur l'ancienne valeur
setForm((prev) => ({ ...prev, champ: val })) // objet : toujours copier avec ...
```
**Erreur fréquente :** muter directement (`form.titre = 'x'`) → ne re-render pas. Toujours `setX`.

---

## 1.5 useEffect (charger au montage)

```jsx
useEffect(() => {
  chargerLesDonnees()
}, [])   // [] = une seule fois au montage
```
Avec dépendance :
```jsx
useEffect(() => { /* relance quand id change */ }, [id])
```
**Erreurs fréquentes :** oublier le tableau `[]` → boucle infinie ; mettre un state modifié dans l'effet dans ses propres dépendances → boucle.

---

## 1.6 useMemo (mémoriser un calcul coûteux)

```jsx
const ticketsFiltres = useMemo(
  () => tickets.filter((t) => t.status === filtre),
  [tickets, filtre]   // recalcule seulement si ça change
)
```

---

## 1.7 useCallback (mémoriser une fonction)

Utilisé dans le projet pour les fonctions de chargement passées en dépendance d'`useEffect` :
```jsx
const loadTickets = useCallback(async () => {
  const data = await fetchTickets()
  setColumns(groupTicketsByStatus(data.tickets ?? []))
}, [])

useEffect(() => { loadTickets() }, [loadTickets])
```
**Pourquoi :** sans `useCallback`, la fonction est recréée à chaque render → `useEffect` se relance en boucle.

---

## 1.8 Créer un tableau (table HTML)

Patron réel (`AssetsList.jsx`) :
```jsx
<table className="assets-table">
  <thead>
    <tr><th>Asset Tag</th><th>Nom</th><th>Statut</th></tr>
  </thead>
  <tbody>
    {assets.map((a) => (
      <tr key={a.id}>
        <td>{a.asset_tag}</td>
        <td>{a.name}</td>
        <td>{a.status}</td>
      </tr>
    ))}
  </tbody>
</table>
```
**Erreur fréquente :** oublier `key={...}` unique sur chaque `<tr>`.

---

## 1.9 Créer une recherche (1 champ)

```jsx
const [q, setQ] = useState('')
const resultats = items.filter((it) =>
  it.name.toLowerCase().includes(q.toLowerCase())
)
<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" />
```

---

## 1.10 Recherche multicritère (déjà dans le projet)

Côté React (`AssetsList.jsx`) : un objet `criteria` avec plusieurs champs, envoyé au backend.
```jsx
const [criteria, setCriteria] = useState({ asset_tag: '', name: '', category: '' })
const handleChange = (e) => setCriteria((p) => ({ ...p, [e.target.name]: e.target.value }))
const rechercher = async () => {
  const data = await fetchAssets(criteria)  // GET /api/assets?asset_tag=...&name=...
  setAssets(data.assets)
}
```
Côté backend, le filtrage AND insensible à la casse est dans `server/services/assets/listAssets.js` (`filterAssets`).

---

## 1.11 Créer une modal (déjà dans Kanban.jsx)

```jsx
{selected && (
  <div className="modal-overlay" onClick={() => setSelected(null)}>
    <div className="modal" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setSelected(null)}>×</button>
      <h2>{selected.titre}</h2>
    </div>
  </div>
)}
```
```css
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5);
  display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { background: #fff; padding: 1.5rem; border-radius: 12px; max-width: 520px; }
```
**Clé :** `e.stopPropagation()` sur la boîte pour ne pas fermer en cliquant dedans.

---

## 1.12 Alerte succès / erreur

```jsx
const [success, setSuccess] = useState('')
const [error, setError] = useState('')

{success && <p className="alert-success">{success}</p>}
{error && <p className="alert-error">{error}</p>}
```
```css
.alert-success { background: rgba(34,197,94,.12); color: #16a34a; padding: .75rem 1rem; border-radius: 8px; }
.alert-error   { background: rgba(239,68,68,.1);  color: #dc2626; padding: .75rem 1rem; border-radius: 8px; }
```

---

## 1.13 Loader (chargement)

```jsx
const [loading, setLoading] = useState(true)
{loading && <p>Chargement…</p>}
{!loading && <MonContenu />}
```
Patron complet :
```jsx
try { setLoading(true); const d = await fetchX(); setData(d) }
catch (e) { setError(e.response?.data?.message || 'Erreur') }
finally { setLoading(false) }
```

---

## 1.14 React Router

```jsx
// main.jsx : <BrowserRouter> autour de <App/>
// App.jsx :
import { Routes, Route, Navigate } from 'react-router-dom'
<Routes>
  <Route path="/" element={<Login />} />
  <Route path="/tickets/:id" element={<TicketDetail />} />
  <Route path="/x" element={<Navigate to="/y" replace />} />
</Routes>
```
Naviguer / lire un paramètre :
```jsx
import { useNavigate, useParams, Link } from 'react-router-dom'
const navigate = useNavigate(); navigate('/dashboard')
const { id } = useParams()
<Link to="/tickets">Tickets</Link>
```

---

## 1.15 Page protégée (déjà dans le projet)

`src/auth/ProtectedRoute.jsx` :
```jsx
import { Navigate } from 'react-router-dom'
import { isAuthenticated } from './auth'

export default function ProtectedRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/" replace />
}
```
Usage : `<Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>} />`

---

## 1.16 Dashboard (cartes + stats)

Patron : `useEffect` charge des stats, on affiche un total + un tableau par catégorie. Voir `src/pages/Dashboard.jsx` et `server/services/dashboard/`.

---

## 1.17 Kanban + 1.18 Drag & Drop

Librairie : `@hello-pangea/dnd`. Structure (`Kanban.jsx`) :
```jsx
<DragDropContext onDragEnd={handleDragEnd}>
  <Droppable droppableId="New">
    {(provided) => (
      <div ref={provided.innerRef} {...provided.droppableProps}>
        <Draggable draggableId={String(t.id)} index={i}>
          {(p) => <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>…</div>}
        </Draggable>
        {provided.placeholder}
      </div>
    )}
  </Droppable>
</DragDropContext>
```
`handleDragEnd` lit `source.droppableId`, `destination.droppableId`, `draggableId` → appelle `PUT /api/tickets/:id/status`.

---

## 1.19 Sélection multiple (checkbox) — déjà dans CreateTicket.jsx

```jsx
const [selected, setSelected] = useState([])
const toggle = (tag) => setSelected((prev) =>
  prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
)
<input type="checkbox" checked={selected.includes(tag)} onChange={() => toggle(tag)} />
```

---

## 1.20 Pagination

```jsx
const [page, setPage] = useState(1)
const PAR_PAGE = 10
const pageItems = items.slice((page-1)*PAR_PAGE, page*PAR_PAGE)
const nbPages = Math.ceil(items.length / PAR_PAGE)
<button disabled={page===1} onClick={() => setPage(p=>p-1)}>Préc.</button>
<span>{page}/{nbPages}</span>
<button disabled={page===nbPages} onClick={() => setPage(p=>p+1)}>Suiv.</button>
```

---

## 1.21 Système de tri

```jsx
const [sortKey, setSortKey] = useState('name')
const [asc, setAsc] = useState(true)
const sorted = [...items].sort((a, b) => {
  const r = String(a[sortKey]).localeCompare(String(b[sortKey]))
  return asc ? r : -r
})
<th onClick={() => { setSortKey('name'); setAsc(a => !a) }}>Nom</th>
```

---

## 1.22-1.24 Menu / Sidebar / Layout

Voir `src/components/BackofficeLayout.jsx` (sidebar + nav) et `FrontofficeLayout.jsx` (header + nav). Un layout enveloppe `children`.
```jsx
export default function MonLayout({ title, children }) {
  return (<div className="layout"><h1>{title}</h1>{children}</div>)
}
```

---

## 1.25 Page détail (avec :id)

```jsx
import { useParams } from 'react-router-dom'
const { id } = useParams()
useEffect(() => { fetchTicketById(id).then(d => setTicket(d.ticket)) }, [id])
```

## 1.26 Page liste

`fetchX()` dans `useEffect`, `.map()` pour afficher. Voir `TicketList.jsx`, `AssetsList.jsx`.

---

## 1.27 Formulaire dynamique (champs ajoutables)

```jsx
const [lignes, setLignes] = useState([''])
const ajouter = () => setLignes((p) => [...p, ''])
const modifier = (i, v) => setLignes((p) => p.map((x, idx) => idx === i ? v : x))
{lignes.map((l, i) => <input key={i} value={l} onChange={(e) => modifier(i, e.target.value)} />)}
<button onClick={ajouter}>+ Ajouter</button>
```

---

## 1.28 Upload CSV (déjà dans Import.jsx)

```jsx
import Papa from 'papaparse'
const handleFile = (e) => {
  const file = e.target.files[0]
  Papa.parse(file, { header: true, skipEmptyLines: true,
    complete: (res) => setPreview(res.data) })
}
<input type="file" accept=".csv" onChange={handleFile} />
```
Envoi au backend : `FormData` + `multipart/form-data` (voir `importAssetsCsv` dans `client.js`).

---

# PARTIE 2 — APPELS API (React + Node)

## 2.1 Installer Axios
```bash
npm install axios
```

## 2.2 Configurer Axios (src/api/client.js)
```js
import axios from 'axios'
const api = axios.create({ baseURL: '/api' })   // proxy Vite → 3001
export default api
```

## 2.3-2.6 GET / POST / PUT / DELETE côté React
```js
export async function fetchTickets()        { return (await api.get('/tickets')).data }
export async function fetchTicketById(id)   { return (await api.get(`/tickets/${id}`)).data }
export async function createTicket(payload) { return (await api.post('/tickets', payload)).data }
export async function updateTicketStatus(id, status) {
  return (await api.put(`/tickets/${id}/status`, { status })).data
}
export async function deleteTicket(id)      { return (await api.delete(`/tickets/${id}`)).data }
```

## 2.7 Gestion des erreurs (React)
```js
try { const d = await createTicket(payload) }
catch (e) { setError(e.response?.data?.message || 'Erreur') }
```

## 2.8 Gestion du loading
Voir 1.13 (`loading` + `try/finally`).

## 2.9 Variables d'environnement (backend)
Fichier `.env` → lu dans `server/config.js` via `import 'dotenv/config'`.
```
SNIPEIT_API_URL=http://127.0.0.1:8000/api/v1
SNIPEIT_API_TOKEN=xxx
```
**Jamais** de token côté React. Le token reste sur le serveur.

## 2.10 Gestion des tokens (Snipe-IT) — server/services/snipeit/client.js
```js
export function createSnipeItClient() {
  return axios.create({
    baseURL: config.snipeIt.apiUrl,
    headers: { Authorization: `Bearer ${config.snipeIt.apiToken}`, Accept: 'application/json' },
    timeout: 60000,
  })
}
```

## 2.11 Intercepteurs Axios
```js
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) console.warn('Non autorisé')
    return Promise.reject(err)
  }
)
```

---

## EXEMPLES CONCRETS API SNIPE-IT (React + Node)

> Côté React on appelle **toujours** notre backend (`/api/...`). Le backend appelle Snipe-IT. **React ne touche jamais Snipe-IT directement.**

### GET /hardware (lister assets)
**Node — service** (`server/services/...`) :
```js
import { createSnipeItClient, fetchAllRows } from '../snipeit/client.js'
export async function listHardware() {
  const client = createSnipeItClient()
  return fetchAllRows(client, '/hardware')   // gère la pagination
}
```
**Node — route :**
```js
router.get('/assets', async (req, res) => {
  const assets = await listHardware()
  res.json({ success: true, assets })
})
```
**React :** `const d = await api.get('/assets')`

### GET /hardware/{id}
```js
// Node
router.get('/assets/:id', async (req, res) => {
  const client = createSnipeItClient()
  const r = await client.get(`/hardware/${req.params.id}`)
  res.json({ success: true, asset: r.data })
})
// React
await api.get(`/assets/${id}`)
```

### POST /hardware (créer)
```js
// Node
router.post('/assets', async (req, res) => {
  const client = createSnipeItClient()
  const r = await client.post('/hardware', {
    asset_tag: req.body.asset_tag,
    model_id: req.body.model_id,
    status_id: req.body.status_id,
    name: req.body.name,
  })
  res.status(201).json({ success: true, payload: r.data })
})
// React
await api.post('/assets', { asset_tag: 'PC-010', model_id: 1, status_id: 2, name: 'Poste X' })
```

### PUT /hardware/{id} (modifier)
```js
router.put('/assets/:id', async (req, res) => {
  const client = createSnipeItClient()
  const r = await client.put(`/hardware/${req.params.id}`, req.body)
  res.json({ success: true, payload: r.data })
})
```

### DELETE /hardware/{id}
```js
router.delete('/assets/:id', async (req, res) => {
  const client = createSnipeItClient()
  await client.delete(`/hardware/${req.params.id}`)
  res.json({ success: true })
})
```

### Users (mêmes patrons)
```js
client.get('/users')                       // GET /users
client.get(`/users/${id}`)                 // GET /users/{id}
client.post('/users', { first_name, last_name, username, email, password, password_confirmation })
client.put(`/users/${id}`, { ... })
client.delete(`/users/${id}`)
```

### Categories / Companies / Departments
```js
client.get('/categories');   client.post('/categories', { name, category_type: 'asset' })
client.get('/companies');    client.post('/companies', { name })
client.get('/departments');  client.post('/departments', { name, company_id })
```
> Voir `server/services/snipeit/entityResolver.js` pour les patrons réels `findOrCreate*`.

**Erreurs fréquentes API Snipe-IT :**
- `403/401` : token absent/incorrect (`SNIPEIT_API_TOKEN`).
- Snipe-IT renvoie souvent `{ status: 'error', messages: {...} }` même en HTTP 200 → vérifier `messages`. Helper : `extractApiError(error)`.
- POST hardware exige `model_id` et `status_id` (des IDs, pas des noms).

---

# PARTIE 3 — NODE.JS / EXPRESS

**Architecture du projet :**
```
server/
  index.js              ← démarre Express, monte les routes
  config.js             ← variables .env
  db.js                 ← pool MySQL (Snipe-IT reset)
  db/sqlite.js          ← connexion + requêtes SQLite
  routes/               ← définition des endpoints (controllers)
  services/             ← logique métier
  constants/            ← données figées
```

## 3.1 Serveur Express (server/index.js)
```js
import express from 'express'
import cors from 'cors'
const app = express()
app.use(cors())
app.use(express.json())          // OBLIGATOIRE pour lire req.body JSON
app.use('/api', monRouter)
app.listen(3001, () => console.log('Backend sur http://localhost:3001'))
```

## 3.2-3.5 Routes GET/POST/PUT/DELETE
```js
import { Router } from 'express'
const router = Router()
router.get('/items', (req, res) => res.json({ ok: true }))
router.get('/items/:id', (req, res) => res.json({ id: req.params.id }))
router.post('/items', (req, res) => { const body = req.body; res.status(201).json(body) })
router.put('/items/:id', (req, res) => res.json({ updated: req.params.id }))
router.delete('/items/:id', (req, res) => res.json({ deleted: req.params.id }))
export default router
```

## 3.6 Organiser les routes
Créer `server/routes/xxx.js`, puis dans `index.js` :
```js
import xxxRouter from './routes/xxx.js'
app.use('/api', xxxRouter)
```

## 3.7 Controllers / 3.8 Services
Convention du projet : la **route** valide l'entrée + renvoie le JSON ; le **service** fait la logique (DB / Snipe-IT).
```js
// route
router.post('/tickets', async (req, res) => {
  try { const t = await createTicket(req.body); res.status(201).json({ success: true, ticket: t }) }
  catch (e) { res.status(400).json({ success: false, message: e.message }) }
})
// service (server/services/tickets/createTicket.js)
export async function createTicket({ titre, priority, assets }) { /* validation + INSERT */ }
```

## 3.9 Middlewares
```js
// log simple
app.use((req, res, next) => { console.log(req.method, req.url); next() })
```

## 3.10-3.11 Axios backend + Snipe-IT
Voir Partie 2 (`createSnipeItClient`).

## 3.12 Gérer les erreurs
```js
try { ... } catch (e) {
  console.error(e)
  res.status(500).json({ success: false, message: e.message })
}
```

## 3.13-3.14 Middleware d'authentification / protection
```js
// server/middlewares/auth.js
export function requireSecret(req, res, next) {
  if (req.headers['x-secret'] !== process.env.RESET_SECRET_CODE)
    return res.status(401).json({ success: false, message: 'Non autorisé' })
  next()
}
// usage : router.delete('/reset', requireSecret, handler)
```

## 3.15 Upload Multer (déjà dans import.js)
```js
import multer from 'multer'
const upload = multer({ storage: multer.memoryStorage() })
router.post('/import', upload.single('file'), (req, res) => {
  const buffer = req.file.buffer   // contenu du CSV
})
```

## 3.16 Lecture CSV
Le projet utilise `papaparse` (front) et un parseur côté back (`server/services/import/parseCsv.js`). Avec `csv-parser` :
```js
import { Readable } from 'stream'
import csv from 'csv-parser'
const rows = []
Readable.from(buffer).pipe(csv()).on('data', (r) => rows.push(r)).on('end', () => { /* rows */ })
```

## 3.17 API REST complète (CRUD) — squelette
```js
const router = Router()
router.get('/things', list)
router.get('/things/:id', getOne)
router.post('/things', create)
router.put('/things/:id', update)
router.delete('/things/:id', remove)
export default router
```

---

# PARTIE 4 — SQLITE

## 4.1 Installation
```bash
npm install sqlite3
```

## 4.2 Connexion (server/db/sqlite.js)
```js
import sqlite3 from 'sqlite3'
const db = new sqlite3.Database('./data/newapp.db')
```
Helpers promisifiés du projet : `run(sql, params)`, `get(sql, params)`, `all(sql, params)`.

## 4.4 Créer une table
```sql
CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
```
Dans Node : `await run(`CREATE TABLE IF NOT EXISTS ...`)` à l'intérieur de `createTables()`.

## 4.5 INSERT
```js
const r = await run('INSERT INTO tickets (titre, status) VALUES (?, ?)', ['PC HS', 'New'])
const id = r.lastID
```

## 4.6 SELECT
```js
const un  = await get('SELECT * FROM tickets WHERE id = ?', [id])
const tous = await all('SELECT * FROM tickets ORDER BY id DESC')
```

## 4.7 UPDATE
```js
await run('UPDATE tickets SET status = ? WHERE id = ?', ['Closed', id])
```

## 4.8 DELETE
```js
await run('DELETE FROM tickets WHERE id = ?', [id])
```

## 4.9 Jointures
```sql
SELECT t.*, ta.asset_tag
FROM tickets t
LEFT JOIN ticket_assets ta ON ta.ticket_id = t.id
WHERE t.id = ?;
```

## 4.10 Relations (clé étrangère)
```sql
CREATE TABLE ticket_assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER NOT NULL,
  asset_tag TEXT NOT NULL,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  UNIQUE(ticket_id, asset_tag)
);
```
+ `await run('PRAGMA foreign_keys = ON')`.

## 4.11 Index
```sql
CREATE INDEX IF NOT EXISTS idx_ticket_assets_ticket ON ticket_assets(ticket_id);
```

## 4.12 Transactions
```js
await run('BEGIN')
try { await run('INSERT ...'); await run('INSERT ...'); await run('COMMIT') }
catch (e) { await run('ROLLBACK'); throw e }
```

### Tables du projet (réelles)
- `tickets(id, external_ticket_number, date_ticket, heure_ticket, titre, description, status, priority, created_at)`
- `ticket_assets(id, ticket_id, asset_tag)`
- `kanban_settings(status, label_mg, background_color)`

### Exemple à ajouter : `ticket_history`
```sql
CREATE TABLE IF NOT EXISTS ticket_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER NOT NULL,
  ancien_statut TEXT,
  nouveau_statut TEXT,
  date_changement TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);
```
**Où exécuter :** les `CREATE TABLE` vont dans `createTables()` de `server/db/sqlite.js` ; les `INSERT/SELECT/...` dans des fonctions exportées appelées par les services.

---

# PARTIE 5 — PROJET NewAPP + SNIPE-IT (rappel de l'existant)

| Fonctionnalité | Où c'est | Source données |
|---|---|---|
| Auth code secret | `src/auth/auth.js`, `Login.jsx` | localStorage (`123456`) |
| Protection pages | `src/auth/ProtectedRoute.jsx` | — |
| Import Assets CSV | `Import.jsx` → `POST /api/import-assets` → `importAssets.js` | Snipe-IT |
| Import Tickets CSV | `TicketImport.jsx` → `POST /api/import-tickets` | SQLite |
| Reset données | `ResetData.jsx` → `DELETE /api/reset` | MySQL Snipe-IT |
| Dashboard Assets | `Dashboard.jsx` → `GET /api/dashboard/assets` | Snipe-IT `/hardware` |
| Dashboard Tickets | `GET /api/dashboard/tickets` | SQLite |
| Recherche multicritère | `AssetsList.jsx` → `GET /api/assets` | Snipe-IT |
| Création ticket + assets | `CreateTicket.jsx` → `POST /api/tickets` | SQLite (tickets + ticket_assets) |
| Kanban + Drag&Drop | `Kanban.jsx` → `PUT /api/tickets/:id/status` | SQLite |
| Couleurs + malgache | `KanbanSettings.jsx` → `GET/PUT /api/kanban/settings` | SQLite `kanban_settings` |

**Département** : Snipe-IT ne le met pas sur `/hardware`, il est sur l'utilisateur assigné → `listAssets.js` croise `/hardware` + `/users`.

---

# PARTIE 6 — 50+ SCÉNARIOS D'ÉVALUATION

> Format : **Objectif · Fichiers · Code · Où · Procédure**

### S1 — Ajouter un champ texte à un formulaire
- **Fichiers :** la page du form (ex `CreateTicket.jsx`)
- **Code :** ajouter dans le state `{ ..., nouveauChamp: '' }` + un `<input name="nouveauChamp" value=… onChange=…>`
- **Procédure :** si le champ doit être sauvé → voir S2 (colonne SQLite) + S7 (API).

### S2 — Ajouter une colonne SQLite
- **Fichier :** `server/db/sqlite.js`
- **Code :** dans `createTables()`, ajouter la colonne au `CREATE TABLE`. Pour une base **déjà créée**, ajouter une migration :
```js
async function migrate() {
  const cols = await all("PRAGMA table_info(tickets)")
  if (!cols.some(c => c.name === 'telephone'))
    await run('ALTER TABLE tickets ADD COLUMN telephone TEXT')
}
// appeler migrate() après createTables() dans initSqlite()
```
- **Procédure :** redémarrer le backend. (Sinon supprimer `data/newapp.db` pour repartir à zéro.)

### S3 — Ajouter un bouton
- **Fichier :** la page concernée
- **Code :** `<button onClick={maFonction}>Mon action</button>`

### S4 — Ajouter un filtre
- **React :** un `<select>` lié à un state ; filtrer la liste ou l'envoyer en query.
- **Backend (si filtré côté serveur) :** ajouter la clé dans `SEARCH_PARAMS` (`routes/assets.js`) et dans `filterAssets` (`listAssets.js`).

### S5 — Ajouter une recherche
Voir 1.9 / 1.10.

### S6 — Ajouter une page
Voir 1.1 (créer page + route + lien menu).

### S7 — Ajouter une API
- **Fichiers :** `server/routes/xxx.js` (route) + `services/...` (logique) + `index.js` (`app.use`) + `src/api/client.js` (fonction front)
- **Procédure :** redémarrer le backend, tester avec `curl`.

### S8 — Ajouter une statistique au dashboard
- **Backend :** nouvelle fonction service (ex `COUNT` SQLite ou agrégat Snipe-IT) + route `GET /api/dashboard/xxx`.
- **React :** `fetchDashboardXxx()` + carte d'affichage dans `Dashboard.jsx`.
```js
// service
export async function getHighPriorityCount() {
  const r = await get("SELECT COUNT(*) AS n FROM tickets WHERE priority='High'")
  return r.n
}
```

### S9 — Ajouter une modal
Voir 1.11.

### S10 — Ajouter une validation
- **React :** `required`, `pattern`, ou test avant envoi (`if (!form.titre) { setError('Titre requis'); return }`)
- **Backend :** `if (!titre?.trim()) throw new Error('Titre obligatoire')` (voir `createTicket.js`).

### S11 — Confirmation de suppression
```jsx
const supprimer = async (id) => {
  if (!window.confirm('Supprimer ce ticket ?')) return
  await deleteTicket(id); recharger()
}
```

### S12 — Export CSV
```js
function exportCsv(rows) {
  const header = Object.keys(rows[0]).join(',')
  const lignes = rows.map(r => Object.values(r).join(','))
  const blob = new Blob([[header, ...lignes].join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = 'export.csv'; a.click()
}
```

### S13 — Pièce jointe (upload)
Voir 3.15 (Multer) + 1.28. Stocker le nom de fichier dans une colonne SQLite.

### S14 — Ajouter un historique
Table `ticket_history` (Partie 4). Dans `updateTicketStatus`, insérer une ligne avant l'UPDATE :
```js
await run('INSERT INTO ticket_history (ticket_id, ancien_statut, nouveau_statut) VALUES (?,?,?)',
  [id, ancien, nouveau])
```

### S15 — Ajouter un nouveau statut Kanban
- `src/frontoffice/kanbanUtils.js` : ajouter à `KANBAN_STATUSES`, `KANBAN_COLUMNS`, `DEFAULT_KANBAN_SETTINGS`, et `normalizeKanbanStatus`.
- `server/services/kanban/kanbanSettings.js` : ajouter à `KANBAN_STATUS_ORDER`.
- `server/services/tickets/updateTicketStatus.js` : ajouter à `ALLOWED_KANBAN_STATUSES`.
- `server/db/sqlite.js` : ajouter une ligne dans `DEFAULT_KANBAN_SETTINGS` (seed).
- `Kanban.jsx` : le `setColumns` qui liste `New/In Progress/Closed` doit inclure le nouveau.

### S16 — Ajouter/changer une couleur Kanban
Déjà disponible via la page Backoffice `/kanban-settings` (sélecteur de couleur). Aucune modif code.

### S17 — Afficher le nombre de tickets par priorité (dashboard) — voir S8.

### S18 — Trier les assets par nom — voir 1.21.

### S19 — Paginer la liste des assets — voir 1.20.

### S20 — Rendre une page publique (sans login) — retirer `<ProtectedRoute>` autour de la route dans `App.jsx`.

### S21 — Ajouter un lien dans la sidebar — `BackofficeLayout.jsx`, ajouter `<NavLink to="/x">X</NavLink>`.

### S22 — Ajouter un onglet FrontOffice — `FrontofficeLayout.jsx` + route dans `App.jsx`.

### S23 — Afficher le détail d'un asset (modal/page) — `GET /api/assets/:id` (Snipe-IT `/hardware/{id}`) + affichage.

### S24 — Filtrer les tickets par statut côté backend — `GET /api/tickets?status=New` : dans la route, `if (req.query.status) ... WHERE status = ?`.

### S25 — Compter les assets par entreprise — agrégat sur `/hardware` groupé par `company.name` (cf. `assetStats.js`).

### S26 — Ajouter un champ "assigné à" sur le ticket — colonne SQLite (S2) + champ form (S1) + API (S7).

### S27 — Marquer un ticket comme urgent — colonne booléenne `urgent INTEGER DEFAULT 0` + checkbox.

### S28 — Empêcher la création sans asset — validation backend (déjà fait dans `createTicket.js`).

### S29 — Afficher la date de création formatée — `created_at` est déjà stocké ; formater côté React.

### S30 — Ajouter un bouton "Rafraîchir" — appelle la fonction `load...()`.

### S31 — Ajouter une recherche par asset_tag dans le Kanban — filtrer `columns` avant affichage.

### S32 — Supprimer un ticket — route `DELETE /api/tickets/:id` + `run('DELETE FROM tickets WHERE id=?')` (ON DELETE CASCADE supprime `ticket_assets`).

### S33 — Modifier un ticket — `PUT /api/tickets/:id` + `UPDATE tickets SET titre=?, description=?, priority=? WHERE id=?`.

### S34 — Ajouter un compteur total dans le header — état global ou prop.

### S35 — Changer la langue d'un libellé — `kanban_settings.label_mg` (déjà géré) ou texte en dur.

### S36 — Valider un format email — `pattern="[^@]+@[^@]+\.[^@]+"` ou regex backend.

### S37 — Ajouter un statut "loading" sur un bouton — `disabled={submitting}` + texte conditionnel.

### S38 — Désactiver le bouton si form invalide — `disabled={!form.titre}`.

### S39 — Afficher un message si liste vide — `{items.length === 0 && <p>Aucun élément</p>}`.

### S40 — Ajouter un total filtré — `resultats.length`.

### S41 — Créer un asset depuis React — `POST /api/assets` → Snipe-IT `POST /hardware` (voir Partie 2).

### S42 — Créer un utilisateur Snipe-IT — `POST /api/users` → `/users`.

### S43 — Créer une catégorie — `POST /api/categories` → `/categories` (`category_type: 'asset'`).

### S44 — Lister les départements — `GET /api/departments` → `/departments`.

### S45 — Afficher les assets d'un utilisateur — Snipe-IT `GET /users/{id}/assets`.

### S46 — Ajouter un filtre par priorité dans le Kanban — `<select>` + filtre sur `columns`.

### S47 — Persister le tri choisi — `localStorage.setItem('sortKey', key)`.

### S48 — Ajouter un badge couleur selon priorité — fonction `priorityClass()` (déjà dans Kanban.jsx).

### S49 — Compter tickets par mois — `SELECT substr(created_at,1,7) AS mois, COUNT(*) ... GROUP BY mois`.

### S50 — Ajouter un champ "commentaire" au ticket — colonne SQLite + textarea.

### S51 — Protéger une route API par code — middleware (3.13).

### S52 — Ajouter un endpoint de santé — `app.get('/api/health', ...)` (déjà présent).

### S53 — Afficher le nombre d'assets associés sur la carte ticket — `ticket.asset_tags.length`.

### S54 — Réordonner les colonnes Kanban — changer l'ordre de `KANBAN_COLUMNS`.

---

# PARTIE 7 — FAQ "Si le prof demande…"

### « Ajouter un téléphone sur l'utilisateur »
1. **SQLite :** si l'utilisateur est stocké en local → `ALTER TABLE ... ADD COLUMN telephone TEXT` (S2). Si c'est l'utilisateur **Snipe-IT** → pas de SQLite, on passe le champ à l'API.
2. **Backend :** route `POST/PUT /api/users` qui transmet `phone` à Snipe-IT : `client.post('/users', { ..., phone })`.
3. **React :** ajouter `<input name="phone">` dans le form + l'inclure dans le payload.
4. **Tests :** créer/modifier un user, vérifier dans Snipe-IT (People → Users).

### « Ajouter une colonne au tableau des assets »
1. **React :** `AssetsList.jsx` → ajouter un `<th>` et un `<td>{a.champ}</td>`.
2. **Backend :** `mapAssetRow` dans `listAssets.js` → ajouter `champ: asset.xxx`.
3. **Tests :** recharger `/frontoffice/assets`.

### « Ajouter un statut au Kanban » → voir S15.

### « Stocker la couleur en base » → déjà fait (`kanban_settings`, page `/kanban-settings`).

### « Ajouter un filtre par entreprise »
1. **React :** champ dans `criteria`.
2. **Backend :** `SEARCH_PARAMS` + `filterAssets` (déjà `company` existe → s'inspirer).

### « Empêcher de supprimer le superadmin »
- Déjà géré dans `resetData.js` (id=1 protégé). Patron : `WHERE id != ?`.

### « Ajouter une validation côté serveur »
- Dans le service, `if (condition) throw new Error('msg')` ; la route renvoie `400`.

### « Afficher un loader pendant le chargement » → 1.13.

### « Créer une nouvelle table liée aux tickets »
1. `CREATE TABLE ... FOREIGN KEY(ticket_id) REFERENCES tickets(id) ON DELETE CASCADE` dans `createTables()`.
2. Fonctions `insert/get/all` dans `sqlite.js`.
3. Service + route.

### « Traduire un statut en malgache » → `kanban_settings.label_mg` (déjà), ou map en dur.

### « Importer un autre type de CSV »
- Copier le patron `import.js` + `parseCsv.js` + `importXxx.js`, nouvelle route `POST /api/import-xxx`.

---

# PARTIE 8 — ARBORESCENCES

### React seul
```
src/
  main.jsx        ← createRoot + BrowserRouter
  App.jsx         ← Routes
  pages/
  components/
  api/client.js
  index.css
```

### Node seul
```
server/
  index.js
  routes/
  services/
  config.js
```

### React + Node + SQLite (NewAPP réel)
```
newapp/
  index.html
  vite.config.js          ← proxy /api → 3001
  package.json
  .env
  data/newapp.db          ← SQLite
  src/
    main.jsx  App.jsx
    api/client.js
    auth/ (auth.js, ProtectedRoute.jsx)
    components/ (BackofficeLayout, FrontofficeLayout)
    pages/ (Login, Dashboard, Import, TicketList, TicketDetail,
            TicketImport, ResetData, KanbanSettings, SnipeItSync)
    frontoffice/ (AssetsList, CreateTicket, Kanban, kanbanUtils.js)
  server/
    index.js  config.js  db.js
    db/sqlite.js
    routes/ (reset, import, dashboard, assets, tickets, kanban, snipeit)
    services/
      snipeit/ (client.js, entityResolver.js, dataSummary.js)
      dashboard/ (assetStats.js, ticketStats.js)
      import/ (parseCsv.js, parseTicketsCsv.js, importAssets.js, importTickets.js)
      tickets/ (createTicket.js, updateTicketStatus.js)
      kanban/ (kanbanSettings.js)
    constants/ (resetTables.js)
```

---

# PARTIE 9 — FICHES MÉMO ULTRA-RAPIDES

```jsx
// useState
const [v, setV] = useState(0); setV(v+1)

// useEffect (au montage)
useEffect(() => { load() }, [])

// Axios GET / POST (React, via /api)
const d = (await api.get('/tickets')).data
await api.post('/tickets', { titre, priority, assets })
await api.put(`/tickets/${id}/status`, { status })
await api.delete(`/tickets/${id}`)

// Express route
router.get('/x', (req, res) => res.json({ ok: true }))
router.post('/x', (req, res) => { const b = req.body; res.status(201).json(b) })

// monter une route : index.js
app.use('/api', monRouter)

// SQLite
const r = await run('INSERT INTO t (a) VALUES (?)', [x]); r.lastID
const row  = await get('SELECT * FROM t WHERE id=?', [id])
const rows = await all('SELECT * FROM t')
await run('UPDATE t SET a=? WHERE id=?', [x, id])
await run('DELETE FROM t WHERE id=?', [id])

// React Router
<Route path="/x/:id" element={<Page/>} />
const { id } = useParams(); const navigate = useNavigate()

// Drag & Drop (@hello-pangea/dnd)
<DragDropContext onDragEnd={fn}><Droppable><Draggable/></Droppable></DragDropContext>

// Snipe-IT (backend)
const client = createSnipeItClient()
await client.get('/hardware'); await client.post('/hardware', payload)
```

**Snipe-IT — endpoints clés**
```
GET/POST/PUT/DELETE  /hardware  /hardware/{id}
GET/POST/PUT/DELETE  /users     /users/{id}     /users/{id}/assets
GET/POST             /categories  /companies  /departments  /statuslabels  /models  /manufacturers
Header : Authorization: Bearer <SNIPEIT_API_TOKEN>
```

---

# CHECKLIST RÉFLEXE PENDANT L'EXAMEN

1. **Front ou back ?** Front → `src/`. Back → `server/` (+ redémarrer).
2. **Nouvelle donnée stockée ?** → colonne/table SQLite (`sqlite.js`) **ou** champ Snipe-IT (API).
3. **Nouvelle API ?** route + service + `app.use` + fonction `client.js`.
4. **Toujours :** `app.use(express.json())` pour lire `req.body`.
5. **Toujours :** `key={}` dans les `.map()`.
6. **Toujours :** `e.preventDefault()` dans `onSubmit`.
7. **Tester** avec `curl http://localhost:3001/api/...` avant de blâmer React.
8. **404 sur /api ?** → backend pas redémarré.
9. **req.body vide ?** → `express.json()` manquant ou `Content-Type` absent.
10. **CORS ?** → `app.use(cors())` (déjà présent).
```
```
