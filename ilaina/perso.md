# perso.md — Guide fondamental NewAPP

> Mon document de référence : architecture, chaque fonctionnalité, fichiers, fonctions, API, SQL.  
> Projet : `f:\DOSSIERS6\EVAL4\newapp`

---

## PARTIE 0 — Comprendre l'architecture en 30 secondes

```
NAVIGATEUR (React, port 5173)
    │
    │  axios → /api/...  (proxy Vite → port 3001)
    ▼
BACKEND Express (server/index.js, port 3001)
    │
    ├── routes/*.js          ← reçoit HTTP, appelle le service
    ├── services/**/*.js     ← logique métier
    └── db/
            ├── sqlite.js    ← tickets, coûts, kanban (fichier data/newapp.db)
            └── db.js        ← pool MySQL Snipe-IT
                    └── services/snipeit/  ← API REST Snipe-IT
```

**3 sources de données :**

| Source | Utilisée pour | Fichier connexion |
|--------|---------------|-------------------|
| **SQLite** | Tickets, assets liés, coûts, kanban | `server/db/sqlite.js` |
| **MySQL** | Reset Snipe-IT, requêtes directes | `server/db.js` |
| **API Snipe-IT** | Assets, import CSV assets, stats dashboard assets | `server/services/snipeit/client.js` |

---

## PARTIE 1 — Les 4 couches (fondamental à connaître)

Quand l'examen dit « toucher les tickets », tu passes **toujours** par ces couches :

```
① PAGE React          src/pages/... ou src/frontoffice/...
        ↓ appelle
② CLIENT API          src/api/client.js          (axios)
        ↓ HTTP
③ ROUTE Express       server/routes/....js
        ↓ appelle
④ SERVICE             server/services/....js
        ↓ appelle
⑤ BASE                server/db/sqlite.js  OU  snipeit/client.js  OU  db.js (MySQL)
```

### Couche ② — client.js (pont front → back)

```javascript
// src/api/client.js
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })  // /api → proxy → localhost:3001

export async function fetchTickets() {
  const response = await api.get('/tickets')
  return response.data    // { success, tickets, total }
}
```

### Couche ③ — route (reçoit la requête HTTP)

```javascript
// server/routes/import.js
router.get('/tickets', async (_req, res) => {
  try {
    const tickets = await getAllTickets()   // ← fonction sqlite ou service
    return res.json({ success: true, tickets })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})
```

### Couche ④ — service (règles métier)

```javascript
// server/services/tickets/createTicket.js
export async function createTicket({ titre, priority, assets }) {
  if (!titre) throw new Error('Le titre est obligatoire')
  const ticketId = await insertTicket({ ... })
  for (const tag of assets) await insertTicketAsset(ticketId, tag)
  return getTicketById(ticketId)
}
```

### Couche ⑤ — SQLite (requêtes SQL)

```javascript
// server/db/sqlite.js
export async function getAllTickets() {
  return all('SELECT * FROM tickets ORDER BY id DESC')
}
// run() → INSERT/UPDATE/DELETE
// get() → 1 ligne
// all() → plusieurs lignes
```

### Proxy Vite (pourquoi `/api` marche sans port 3001 dans le navigateur)

```javascript
// vite.config.js
server: {
  proxy: { '/api': { target: 'http://localhost:3001' } }
}
```

Le navigateur appelle `http://localhost:5173/api/tickets` → Vite redirige vers `http://localhost:3001/api/tickets`.

---

## PARTIE 2 — Index de toutes les fonctionnalités

| # | Fonctionnalité | Page / URL | Base de données |
|---|----------------|------------|-----------------|
| 1 | Login backoffice | `/` | localStorage |
| 2 | Dashboard | `/dashboard` | SQLite + Snipe-IT |
| 3 | Liste tickets | `/tickets` | SQLite |
| 4 | Détail ticket | `/tickets/:id` | SQLite |
| 5 | Import tickets CSV | `/tickets/import` | SQLite |
| 6 | Import assets CSV | `/import` | Snipe-IT API |
| 7 | Créer ticket | `/frontoffice/create-ticket` | SQLite + Snipe-IT |
| 8 | Liste assets | `/frontoffice/assets` | Snipe-IT API |
| 9 | Kanban | `/frontoffice/kanban` | SQLite + Snipe-IT |
| 10 | Réglages Kanban | `/kanban-settings` | SQLite |
| 11 | Tableau coûts | `/cost-table` | SQLite |
| 12 | Reset données | `/reset-data` | MySQL + SQLite |

---

## PARTIE 3 — Détail fonctionnalité par fonctionnalité

---

### 1. LOGIN BACKOFFICE

**But :** protéger les pages backoffice avec un code secret.

| Couche | Fichier | Fonction / élément |
|--------|---------|-------------------|
| Page | `src/pages/Login.jsx` | formulaire code |
| Auth | `src/auth/auth.js` | `login()`, `logout()`, `isAuthenticated()` |
| Garde | `src/auth/ProtectedRoute.jsx` | redirige vers `/` si pas connecté |
| Routes | `src/App.jsx` | `<ProtectedRoute>` autour des pages backoffice |

**Pas d'API backend** — tout est en `localStorage` (`AUTH_KEY`).

```javascript
// src/auth/auth.js
export const SECRET_CODE = '123456'
export function login(code) {
  if (code === SECRET_CODE) {
    localStorage.setItem(AUTH_KEY, 'true')
    return true
  }
  return false
}
```

**Si examen demande login :** toucher `Login.jsx` + `auth.js` + éventuellement `ProtectedRoute.jsx`.

---

### 2. DASHBOARD

**But :** afficher stats assets (Snipe-IT) + stats tickets (SQLite).

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/Dashboard.jsx` | `useEffect` → charge les 2 stats |
| Client | `src/api/client.js` | `fetchDashboardAssets()`, `fetchDashboardTickets()` |
| Routes | `server/routes/dashboard.js` | `GET /dashboard/assets`, `GET /dashboard/tickets` |
| Service assets | `server/services/dashboard/assetStats.js` | `getAssetDashboardStats()` |
| Service tickets | `server/services/dashboard/ticketStats.js` | `getTicketDashboardStats()` |
| Snipe-IT | `server/services/snipeit/client.js` | `createSnipeItClient()`, `fetchAllRows()` |
| SQLite | `server/db/sqlite.js` | `get()`, `all()` |

**Flux assets :**
```
Dashboard.jsx
  → fetchDashboardAssets()
  → GET /api/dashboard/assets
  → assetStats.js → client Snipe-IT GET /hardware (toutes les pages)
  → compte par category.name
```

**Flux tickets :**
```
Dashboard.jsx
  → fetchDashboardTickets()
  → GET /api/dashboard/tickets
  → ticketStats.js
```

**SQL tickets :**
```sql
SELECT COUNT(*) AS total FROM tickets;

SELECT status AS name, COUNT(*) AS count
FROM tickets
GROUP BY status
ORDER BY count DESC;
```

**curl :**
```bash
curl http://localhost:3001/api/dashboard/assets
curl http://localhost:3001/api/dashboard/tickets
```

---

### 3. LISTE DES TICKETS

**But :** voir tous les tickets SQLite en cartes.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/TicketList.jsx` | `fetchTickets()` dans `useEffect` |
| Client | `src/api/client.js` | `fetchTickets()` |
| Route | `server/routes/import.js` | `GET /tickets` ⚠️ |
| SQLite | `server/db/sqlite.js` | `getAllTickets()` |

> ⚠️ **`GET /tickets` est dans `import.js`**, pas dans `tickets.js`.

**Flux complet :**
```
TicketList.jsx
  → fetchTickets()
  → api.get('/tickets')
  → import.js router.get('/tickets')
  → getAllTickets()
  → SELECT * FROM tickets
  → pour chaque ticket : SELECT asset_tag FROM ticket_assets
  → JSON { success, total, tickets[] }
```

**SQL :**
```sql
SELECT * FROM tickets ORDER BY id DESC;

SELECT asset_tag FROM ticket_assets WHERE ticket_id = ? ORDER BY asset_tag;
```

**curl :**
```bash
curl http://localhost:3001/api/tickets
```

**Si examen :** modifier affichage → `TicketList.jsx` ; ajouter filtre → route + `getAllTickets` avec WHERE ; nouvelle colonne → `sqlite.js` + migration.

---

### 4. DÉTAIL D'UN TICKET

**But :** fiche complète d'un ticket par son `id`.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/TicketDetail.jsx` | `useParams().id` → `fetchTicketById(id)` |
| Client | `src/api/client.js` | `fetchTicketById(id)` |
| Route | `server/routes/import.js` | `GET /tickets/:id` |
| SQLite | `server/db/sqlite.js` | `getTicketById(id)` |

**Flux :**
```
/tickets/5  →  TicketDetail.jsx id=5
  → fetchTicketById(5)
  → GET /api/tickets/5
  → getTicketById(5)
  → SELECT * FROM tickets WHERE id=5 + assets
```

**SQL :**
```sql
SELECT * FROM tickets WHERE id = ?;

SELECT asset_tag FROM ticket_assets WHERE ticket_id = ?;
```

**curl :**
```bash
curl http://localhost:3001/api/tickets/1
```

---

### 5. IMPORT TICKETS CSV

**But :** charger des tickets depuis un fichier CSV dans SQLite.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/TicketImport.jsx` | upload fichier → `importTicketsCsv(file)` |
| Client | `src/api/client.js` | `importTicketsCsv(file)` → FormData |
| Route | `server/routes/import.js` | `POST /import-tickets` + multer |
| Parse | `server/services/import/parseTicketsCsv.js` | `parseTicketsCsvBuffer()` |
| Service | `server/services/import/importTickets.js` | `importTicketsFromCsv()` |
| SQLite | `server/db/sqlite.js` | `ticketExists()`, `insertTicket()`, `insertTicketAsset()` |

**Flux :**
```
TicketImport.jsx  (fichier CSV)
  → FormData append 'file'
  → POST /api/import-tickets
  → multer → buffer
  → parseTicketsCsvBuffer()
  → pour chaque ligne :
       ticketExists(num) ? skip
       sinon insertTicket() + insertTicketAsset() pour chaque asset
```

**SQL :**
```sql
SELECT id FROM tickets WHERE external_ticket_number = ?;

INSERT INTO tickets (external_ticket_number, date_ticket, heure_ticket,
  titre, description, status, priority) VALUES (?, ?, ?, ?, ?, ?, ?);

INSERT INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?);
```

**curl :**
```bash
curl -X POST http://localhost:3001/api/import-tickets -F "file=@tickets.csv"
```

---

### 6. IMPORT ASSETS CSV

**But :** créer des assets dans Snipe-IT via CSV.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/Import.jsx` | preview CSV + `importAssetsCsv(file)` |
| Client | `src/api/client.js` | `importAssetsCsv(file)` |
| Route | `server/routes/import.js` | `POST /import-assets` |
| Parse | `server/services/import/parseCsv.js` | `parseCsvBuffer()`, validation |
| Service | `server/services/import/importAssets.js` | `importAssetsFromCsv()` |
| Résolveur | `server/services/snipeit/entityResolver.js` | findOrCreate category, model… |
| Snipe-IT | `server/services/snipeit/client.js` | POST vers API Snipe-IT |

**Flux :**
```
Import.jsx
  → POST /api/import-assets
  → parseCsvBuffer
  → pour chaque ligne : entityResolver trouve/crée catégorie, modèle…
  → POST asset vers Snipe-IT API
```

**Pas de SQL SQLite** — tout passe par l'API Snipe-IT (MySQL en arrière-plan côté Snipe-IT).

**curl :**
```bash
curl -X POST http://localhost:3001/api/import-assets -F "file=@assets.csv"
```

**Prérequis :** `SNIPEIT_API_TOKEN` dans `.env`.

---

### 7. CRÉER UN TICKET (FrontOffice)

**But :** formulaire web pour créer un ticket avec assets sélectionnés.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/frontoffice/CreateTicket.jsx` | formulaire + sélection assets |
| Client | `src/api/client.js` | `fetchAssets()`, `createTicket(payload)` |
| Route assets | `server/routes/assets.js` | `GET /assets` |
| Route ticket | `server/routes/tickets.js` | `POST /tickets` |
| Service | `server/services/tickets/createTicket.js` | `createTicket()` |
| SQLite | `server/db/sqlite.js` | `insertTicket()`, `insertTicketAsset()`, `getTicketById()` |

**Flux :**
```
CreateTicket.jsx
  → fetchAssets() pour la liste à cocher
  → handleSubmit → createTicket({ titre, description, priority, assets: ['PC-001'] })
  → POST /api/tickets
  → createTicket.js valide + insertTicket + insertTicketAsset
  → status = 'New' automatiquement
```

**SQL :**
```sql
INSERT INTO tickets (...) VALUES (...);   -- external_ticket_number = 'WEB-' + timestamp

INSERT INTO ticket_assets (ticket_id, asset_tag) VALUES (?, ?);
```

**curl :**
```bash
curl -X POST http://localhost:3001/api/tickets \
  -H "Content-Type: application/json" \
  -d "{\"titre\":\"Panne\",\"description\":\"...\",\"priority\":\"High\",\"assets\":[\"PC-001\"]}"
```

**Validations service :** titre obligatoire, priorité ∈ `Low|Medium|High`, au moins 1 asset.

---

### 8. LISTE DES ASSETS (FrontOffice)

**But :** chercher/filtrer les assets Snipe-IT.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/frontoffice/AssetsList.jsx` | formulaire critères + tableau |
| Client | `src/api/client.js` | `fetchAssets(criteria)` |
| Route | `server/routes/assets.js` | `GET /assets` |
| Service | `server/services/assets/listAssets.js` | `listAssets()`, `filterAssets()`, `mapAssetRow()` |
| Snipe-IT | `server/services/snipeit/client.js` | `fetchAllRows(client, '/hardware')` |

**Flux :**
```
AssetsList.jsx
  → fetchAssets({ category: 'Desktop', status: 'Deployed' })
  → GET /api/assets?category=Desktop&status=Deployed
  → listAssets() charge TOUS les assets Snipe-IT
  → filterAssets() filtre en mémoire (AND sur chaque critère)
```

**Pas de SQL direct** — filtre JavaScript sur données Snipe-IT.

**Pagination (pattern examen, commenté dans le fichier) :**
```javascript
const PAR_PAGE = 10
const itemsPage = assets.slice((page-1)*PAR_PAGE, page*PAR_PAGE)
```

**curl :**
```bash
curl "http://localhost:3001/api/assets?category=Desktop"
```

---

### 9. KANBAN (la plus grosse fonctionnalité)

**But :** tableau drag & drop, changer statut, saisir coûts, réouverture.

| Couche | Fichier | Fonction / rôle |
|--------|---------|-----------------|
| Page | `src/frontoffice/Kanban.jsx` | drag, prompts, modales, appels API |
| Utils | `src/frontoffice/kanbanUtils.js` | `KANBAN_COLUMNS`, `groupTicketsByStatus()` |
| Client | `src/api/client.js` | `fetchTickets()`, `updateTicketStatus()`, `fetchKanbanSettings()` |
| Route tickets | `server/routes/tickets.js` | `PUT /tickets/:id/status` |
| Route kanban | `server/routes/kanban.js` | `GET /kanban/settings` |
| Service statut | `server/services/tickets/updateTicketStatus.js` | `updateTicketStatus()` |
| Service coûts | `server/services/tickets/syncTicketCostLines.js` | `syncClosureCostLines()`, `syncReopenCostLines()` |
| SQLite | `server/db/sqlite.js` | `updateTicketStatus()`, `insertTicketCostLine()`, etc. |
| Settings | `server/services/kanban/kanbanSettings.js` | `listKanbanSettings()` |

#### 9a. Charger le Kanban

```
Kanban.jsx useEffect
  → Promise.all([ fetchTickets(), fetchKanbanSettings() ])
  → groupTicketsByStatus(tickets) → { New: [], 'In Progress': [], Closed: [] }
```

#### 9b. Drag simple (New → In Progress, etc.)

```
handleDragEnd
  → applyStatusMove({ ticketId, sourceStatus, destStatus, cout: null })
  → updateTicketStatus(id, destStatus)
  → PUT /api/tickets/:id/status  { status: 'In Progress' }
  → updateTicketStatus.js → UPDATE tickets SET status=?
```

#### 9c. Fermeture (→ Closed) — window.prompt

```
handleDragEnd : destStatus === 'Closed'
  → window.prompt('Coût obligatoire...')
  → si annulé (null) → return, rien ne se passe
  → applyStatusMove({ cout: 100 })
  → PUT { status: 'Closed', cout: 100 }
  → updateTicketStatus.js :
       newCout = 100
       UPDATE tickets SET status='Closed', cout=100
       syncClosureCostLines(ticketId, 100)
  → syncTicketCostLines.js :
       delete lignes type 'cout'
       répartit 100 ÷ nb assets → INSERT ticket_costs (même groupe, même timestamp)
```

**SQL fermeture :**
```sql
UPDATE tickets SET status = 'Closed', cout = 100 WHERE id = ?;

DELETE FROM ticket_costs WHERE id_ticket = ? AND id_type_cout = 1;

INSERT INTO ticket_costs (id_ticket, cout, id_item, category, id_type_cout, groupe, enregistre_le)
VALUES (?, ?, ?, ?, ?, ?, ?);
```

#### 9d. Réouverture (Closed → In Progress) — modale React

```
handleDragEnd : source Closed, dest In Progress
  → setReopenModal({ ticketId, ... })   ← PAS d'appel API tout de suite

Bouton "Réouverture" :
  → window.prompt('Coût à ajouter...')
  → PUT { status: 'In Progress', cout: 30, reopenAction: 'reouverture' }
  → tickets.cout = ancien + 30
  → syncReopenCostLines → INSERT lignes type 'reouverture'

Bouton "Annulation" :
  → PUT { status: 'In Progress', reopenAction: 'annulation' }
  → tickets.cout = NULL
  → DELETE FROM ticket_costs WHERE id_ticket = ?
```

#### 9e. Modale détail (clic carte)

```
handleTicketClick(ticket) → setSelectedTicket(ticket)
  → affichage description, priorité, assets, cout
  → pas d'API (données déjà en mémoire)
```

#### Boîtes de dialogue Kanban — récap

| Moment | Type | Fichier |
|--------|------|---------|
| Fermeture | `window.prompt` | Kanban.jsx `handleDragEnd` |
| Réouverture coût | `window.prompt` | Kanban.jsx `handleReopenConfirm` |
| Choix réouverture/annulation | Modale React | Kanban.jsx `reopenModal` |
| Détail ticket | Modale React | Kanban.jsx `selectedTicket` |

**curl statut :**
```bash
curl -X PUT http://localhost:3001/api/tickets/1/status \
  -H "Content-Type: application/json" \
  -d "{\"status\":\"Closed\",\"cout\":100}"
```

**Statuts exacts :** `New`, `In Progress`, `Closed` (sensible à la casse).

---

### 10. RÉGLAGES KANBAN

**But :** personnaliser couleurs colonnes + libellés malgaches.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/KanbanSettings.jsx` | formulaire 3 colonnes |
| Client | `src/api/client.js` | `fetchKanbanSettings()`, `saveKanbanSettings()` |
| Route | `server/routes/kanban.js` | `GET/PUT /kanban/settings` |
| Service | `server/services/kanban/kanbanSettings.js` | `listKanbanSettings()`, `updateKanbanSettings()` |
| SQLite | `server/db/sqlite.js` | `getKanbanSettings()`, `updateKanbanSettings()` |

**SQL :**
```sql
SELECT status, label_mg, background_color FROM kanban_settings ORDER BY status;

UPDATE kanban_settings SET label_mg = ?, background_color = ? WHERE status = ?;
```

**Table :**
```
kanban_settings (status PK, label_mg, background_color)
  New          → Vaovao      → #dbeafe
  In Progress  → Efa manao   → #fef3c7
  Closed       → Vita        → #dcfce7
```

---

### 11. TABLEAU DES COÛTS

**But :** voir coûts par catégorie (pivot) et par ticket (lignes).

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/CostTable.jsx` | 2 tableaux |
| Client | `src/api/client.js` | `fetchTicketCosts()` |
| Route | `server/routes/tickets.js` | `GET /ticket-costs` ⚠️ |
| Service | `server/services/tickets/ticketCosts.js` | `getTicketCostTable()` |
| SQLite | `server/db/sqlite.js` | `getAllTicketCostLines()`, `getTicketCostsByCategory()` |

> ⚠️ Route = **`/ticket-costs`** (PAS `/tickets/costs` → conflit avec `/tickets/:id`).

**Flux :**
```
CostTable.jsx
  → GET /api/ticket-costs
  → getTicketCostTable()
      byTicket  ← getAllTicketCostLines()     colonnes : id, id_ticket, type_cout, cout, id_item, category
      byCategory ← getTicketCostsByCategory() colonnes : category, cout_saisi, reouverture
```

**SQL pivot (CASE WHEN — lignes → colonnes) :**
```sql
SELECT
  COALESCE(tc.category, '—') AS category,
  SUM(CASE WHEN tco.libelle = 'cout' THEN tc.cout ELSE 0 END) AS cout_saisi,
  SUM(CASE WHEN tco.libelle = 'reouverture' THEN tc.cout ELSE 0 END) AS reouverture
FROM ticket_costs tc
INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
GROUP BY COALESCE(tc.category, '—');
```

**SQL lignes ticket :**
```sql
SELECT tc.*, tco.libelle AS type_cout
FROM ticket_costs tc
INNER JOIN type_cout tco ON tco.id = tc.id_type_cout
ORDER BY tc.enregistre_le ASC, tc.groupe ASC;
```

**Dernier coût (backend, pas affiché) :**
```sql
SELECT * FROM ticket_costs
WHERE id_ticket = ?
  AND enregistre_le = (SELECT MAX(enregistre_le) FROM ticket_costs WHERE id_ticket = ?);
```

Fonctions : `getLastCostForTicket()`, `getLastCostLinesForTicket()` dans `sqlite.js`.

---

### 12. RESET DONNÉES

**But :** vider Snipe-IT (métier) + tickets SQLite, garder superadmin.

| Couche | Fichier | Fonction |
|--------|---------|----------|
| Page | `src/pages/ResetData.jsx` | `window.confirm` + `resetSnipeItData(code)` |
| Auth | `src/auth/auth.js` | `RESET_SECRET_CODE` |
| Client | `src/api/client.js` | `resetSnipeItData(code)` → DELETE |
| Route | `server/routes/reset.js` | `DELETE /reset` |
| Service | `server/services/resetData.js` | `resetSnipeItData()` |
| Constantes | `server/constants/resetTables.js` | tables à vider / protéger |
| SQLite | `server/db/sqlite.js` | `clearTickets()` |
| MySQL | `server/db.js` | `pool.query()` |

**Flux :**
```
ResetData.jsx
  → window.confirm('ATTENTION...')
  → DELETE /api/reset  { code: '123456' }
  → vérifie code === config.resetSecretCode
  → resetData.js : DELETE tables MySQL Snipe-IT (sauf SAFE_TABLES)
  → clearTickets() : DELETE ticket_costs, ticket_assets, tickets
```

**SQL SQLite reset :**
```sql
DELETE FROM ticket_costs;
DELETE FROM ticket_assets;
DELETE FROM tickets;
```

**Dialogue :** `window.confirm` (pas prompt).

---

## PARTIE 4 — Schéma SQLite complet

```
┌─────────────────┐       ┌──────────────────┐
│     tickets     │       │   ticket_assets  │
├─────────────────┤       ├──────────────────┤
│ id (PK)         │──┐    │ id (PK)          │
│ external_ticket │  └───→│ ticket_id (FK)   │
│ date_ticket     │       │ asset_tag        │
│ heure_ticket    │       └──────────────────┘
│ titre           │
│ description     │       ┌──────────────────┐
│ status          │       │   ticket_costs   │
│ priority        │       ├──────────────────┤
│ cout            │──┐    │ id (PK)          │
│ created_at      │  └───→│ id_ticket (FK)   │
└─────────────────┘       │ cout             │
                          │ id_item          │
┌─────────────────┐       │ category         │
│   type_cout     │       │ id_type_cout(FK) │──→ type_cout.id
├─────────────────┤       │ groupe           │
│ id (PK)         │←──────│ enregistre_le    │
│ libelle         │       └──────────────────┘
│  'cout'         │
│  'reouverture'  │       ┌──────────────────┐
└─────────────────┘       │ kanban_settings  │
                          ├──────────────────┤
                          │ status (PK)      │
                          │ label_mg         │
                          │ background_color │
                          └──────────────────┘
```

---

## PARTIE 5 — Toutes les routes API (tableau unique)

| Méthode | URL | Route fichier | Service / SQLite | Page qui l'utilise |
|---------|-----|---------------|------------------|-------------------|
| GET | `/api/health` | index.js | MySQL pool | — |
| GET | `/api/tickets` | import.js | `getAllTickets()` | TicketList, Kanban |
| GET | `/api/tickets/:id` | import.js | `getTicketById()` | TicketDetail |
| POST | `/api/tickets` | tickets.js | `createTicket()` | CreateTicket |
| PUT | `/api/tickets/:id/status` | tickets.js | `updateTicketStatus()` | Kanban |
| GET | `/api/ticket-costs` | tickets.js | `getTicketCostTable()` | CostTable |
| GET | `/api/assets` | assets.js | `listAssets()` | AssetsList, CreateTicket |
| GET | `/api/dashboard/assets` | dashboard.js | `getAssetDashboardStats()` | Dashboard |
| GET | `/api/dashboard/tickets` | dashboard.js | `getTicketDashboardStats()` | Dashboard |
| GET | `/api/kanban/settings` | kanban.js | `listKanbanSettings()` | Kanban, KanbanSettings |
| PUT | `/api/kanban/settings` | kanban.js | `updateKanbanSettings()` | KanbanSettings |
| POST | `/api/import-assets` | import.js | `importAssetsFromCsv()` | Import |
| POST | `/api/import-tickets` | import.js | `importTicketsFromCsv()` | TicketImport |
| DELETE | `/api/reset` | reset.js | `resetSnipeItData()` | ResetData |

---

## PARTIE 6 — Toutes les fonctions SQLite exportées

| Fonction | Rôle | SQL principal |
|----------|------|---------------|
| `initSqlite()` | démarre DB, crée tables, migrations | CREATE TABLE, PRAGMA |
| `getAllTickets()` | liste + assets | SELECT tickets + ticket_assets |
| `getTicketById(id)` | un ticket + assets | SELECT WHERE id=? |
| `insertTicket(data)` | créer ticket | INSERT INTO tickets |
| `insertTicketAsset(ticketId, tag)` | lier asset | INSERT INTO ticket_assets |
| `ticketExists(num)` | doublon import | SELECT external_ticket_number |
| `updateTicketStatus(id, status, cout)` | changer statut | UPDATE tickets |
| `countTickets()` | comptage | COUNT(*) |
| `getKanbanSettings()` | lire réglages | SELECT kanban_settings |
| `updateKanbanSettings(arr)` | sauver réglages | UPDATE kanban_settings |
| `clearTickets()` | reset SQLite | DELETE × 3 tables |
| `getTypeCoutId(libelle)` | id type coût | SELECT type_cout |
| `buildCostTimestamp()` | horodatage | `datetime('now')` |
| `getNextCostGroup(id_ticket)` | numéro groupe | MAX(groupe)+1 |
| `insertTicketCostLine(...)` | une ligne coût | INSERT ticket_costs |
| `deleteTicketCostLines(id)` | tout supprimer | DELETE ticket_costs |
| `deleteTicketCostLinesByType(id, type)` | supprimer un type | DELETE WHERE type |
| `getAllTicketCostLines()` | toutes lignes + JOIN | SELECT + JOIN type_cout |
| `getTicketCostsByCategory()` | pivot CASE WHEN | GROUP BY category |
| `getLastCostForTicket(id)` | dernier coût | MAX(enregistre_le) |
| `run / get / all` | helpers bas niveau | tout SQL |

---

## PARTIE 7 — Fondamentaux React (patterns du projet)

### Charger des données au montage

```javascript
const [items, setItems] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')

useEffect(() => {
  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchXXX()
      setItems(data.items ?? [])
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }
  load()
}, [])
```

### Formulaire contrôlé

```javascript
const [form, setForm] = useState({ titre: '', priority: 'Medium' })

const handleChange = (e) => {
  setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
}

const handleSubmit = async (e) => {
  e.preventDefault()
  await createTicket(form)
}
```

### Paramètre URL (`/tickets/:id`)

```javascript
import { useParams } from 'react-router-dom'
const { id } = useParams()
fetchTicketById(id)
```

### Ajouter une route

```jsx
// src/App.jsx
<Route path="/ma-page" element={<ProtectedRoute><MaPage /></ProtectedRoute>} />

// src/components/BackofficeLayout.jsx
<NavLink to="/ma-page">Ma page</NavLink>
```

---

## PARTIE 8 — Fondamentaux SQL (quand utiliser quoi)

| Besoin | Commande |
|--------|----------|
| Lire plusieurs lignes | `SELECT ...` → `all()` |
| Lire 1 ligne | `SELECT ... LIMIT 1` → `get()` |
| Insérer | `INSERT INTO ...` → `run()` → `lastID` |
| Modifier | `UPDATE ... WHERE` → `run()` → `changes` |
| Supprimer | `DELETE FROM ... WHERE` → `run()` |
| Compter | `SELECT COUNT(*) AS total` |
| Grouper | `GROUP BY colonne` |
| Pivoter lignes→colonnes | `SUM(CASE WHEN ... THEN ... ELSE 0 END)` |
| Joindre tables | `INNER JOIN ... ON` |
| Ajouter colonne (migration) | `PRAGMA table_info` puis `ALTER TABLE ADD COLUMN` |
| Éviter conflit verrou | `PRAGMA journal_mode=WAL; PRAGMA busy_timeout=10000` |

### Paramètres SQL (toujours `?`, jamais concaténer)

```javascript
await get('SELECT * FROM tickets WHERE id = ?', [Number(id)])
await run('INSERT INTO tickets (titre) VALUES (?)', [titre])
```

---

## PARTIE 9 — Boîtes de dialogue (tous les types du projet)

| Type | Fonction JS | Retour si Annuler | Utilisé où |
|------|-------------|-------------------|------------|
| Saisie texte | `window.prompt(msg)` | `null` | Kanban fermeture, réouverture |
| Confirmation | `window.confirm(msg)` | `false` | ResetData |
| Modale React | `useState` + JSX overlay | fermer state | Kanban réouverture, détail ticket |

### Pattern prompt (coût)

```javascript
const value = window.prompt('Coût obligatoire :')
if (value === null) return                    // annulé

const normalized = value.trim().replace(',', '.')
const cout = Number(normalized)
if (!normalized || !Number.isFinite(cout) || cout < 0) {
  setError('Coût invalide')
  return
}
// OK → appeler API avec cout
```

### Pattern modale React

```javascript
const [modal, setModal] = useState(null)

{modal && (
  <div className="overlay" onClick={() => setModal(null)}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <button onClick={handleAction}>Confirmer</button>
    </div>
  </div>
)}
```

---

## PARTIE 10 — Comment ajouter une nouvelle fonctionnalité (méthode examen)

### Exemple : « Ajouter une page qui liste les tickets Closed »

**Étape 1 — SQL** (`sqlite.js`) :
```javascript
export async function getClosedTickets() {
  return all("SELECT * FROM tickets WHERE status = 'Closed' ORDER BY id DESC")
}
```

**Étape 2 — Service** (`server/services/tickets/closedTickets.js`) :
```javascript
import { getClosedTickets } from '../../db/sqlite.js'
export async function listClosedTickets() {
  return getClosedTickets()
}
```

**Étape 3 — Route** (`server/routes/tickets.js`) :
```javascript
router.get('/tickets-closed', async (_req, res) => {
  const tickets = await listClosedTickets()
  return res.json({ success: true, tickets })
})
```

**Étape 4 — Client** (`src/api/client.js`) :
```javascript
export async function fetchClosedTickets() {
  const response = await api.get('/tickets-closed')
  return response.data
}
```

**Étape 5 — Page** (`src/pages/ClosedTickets.jsx`) :
```javascript
useEffect(() => { fetchClosedTickets().then(d => setTickets(d.tickets)) }, [])
```

**Étape 6 — Route React** (`App.jsx`) + menu (`BackofficeLayout.jsx`).

**Étape 7 — Tester :**
```bash
curl http://localhost:3001/api/tickets-closed
```

---

## PARTIE 11 — Si l'examen dit « toucher X », où aller ?

| Sujet examen | Fichiers à ouvrir en priorité |
|--------------|-------------------------------|
| **Ticket** (liste, détail, créer) | `sqlite.js`, `import.js` ou `tickets.js`, `createTicket.js`, page concernée, `client.js` |
| **Statut Kanban** | `Kanban.jsx`, `updateTicketStatus.js`, `tickets.js` route PUT |
| **Coût fermeture** | `Kanban.jsx` (prompt), `updateTicketStatus.js`, `syncTicketCostLines.js`, `sqlite.js` ticket_costs |
| **Coût tableau** | `ticketCosts.js`, `CostTable.jsx`, `sqlite.js` CASE WHEN |
| **Dernier coût / groupe** | `sqlite.js` getLastCost*, `syncTicketCostLines.js` |
| **Asset liste** | `AssetsList.jsx`, `listAssets.js`, `assets.js` route |
| **Asset import CSV** | `Import.jsx`, `importAssets.js`, `entityResolver.js` |
| **Dashboard** | `Dashboard.jsx`, `assetStats.js`, `ticketStats.js` |
| **Kanban couleurs** | `KanbanSettings.jsx`, `kanbanSettings.js`, `sqlite.js` kanban_settings |
| **Pagination** | page front uniquement (`useMemo` + `slice`) |
| **Nouvelle colonne DB** | `sqlite.js` CREATE + `ensureXXXColumn()` migration |
| **Nouvelle route API** | `routes/xxx.js` + `index.js` + `client.js` |
| **Reset** | `resetData.js`, `reset.js`, `clearTickets()` |
| **Dialogue saisie** | `window.prompt` dans la page |
| **Dialogue choix** | modale React `useState` |

---

## PARTIE 12 — Pièges et rappels

| Piège | Solution |
|-------|----------|
| `GET /tickets` est dans `import.js` | ne pas chercher dans `tickets.js` |
| `/tickets/costs` ne marche pas | utiliser `/ticket-costs` |
| Statut `in progress` refusé | exactement `In Progress` |
| Modifs invisibles | Ctrl+S + redémarrer backend |
| SQLITE_BUSY | fermer DB Browser |
| 404 /api | backend pas lancé (`npm run dev:server`) |
| Import assets 503 | token Snipe-IT manquant |
| Prompt annulé | `value === null` → return sans API |
| Variable hors scope | déclarer `let cout = null` avant les `if` |
| Route capturée par `:id` | mettre routes spécifiques AVANT `/tickets/:id` |

---

## PARTIE 13 — Démarrage

```powershell
# Terminal 1
cd f:\DOSSIERS6\EVAL4\newapp
npm run dev:server

# Terminal 2
npm run dev

# Navigateur
http://localhost:5173
```

---

## PARTIE 14 — Arborescence des fichiers importants

```
newapp/
├── src/
│   ├── App.jsx                      ← routes React
│   ├── api/client.js                ← TOUS les appels API front
│   ├── auth/auth.js                 ← login localStorage
│   ├── components/
│   │   ├── BackofficeLayout.jsx     ← menu backoffice
│   │   └── FrontofficeLayout.jsx    ← menu frontoffice
│   ├── pages/                       ← pages backoffice
│   │   ├── Dashboard.jsx
│   │   ├── TicketList.jsx
│   │   ├── TicketDetail.jsx
│   │   ├── TicketImport.jsx
│   │   ├── Import.jsx
│   │   ├── CostTable.jsx
│   │   ├── KanbanSettings.jsx
│   │   └── ResetData.jsx
│   └── frontoffice/                 ← pages frontoffice
│       ├── Kanban.jsx
│       ├── CreateTicket.jsx
│       ├── AssetsList.jsx
│       └── kanbanUtils.js
├── server/
│   ├── index.js                     ← démarre Express, branche routes
│   ├── config.js                    ← .env
│   ├── db.js                        ← MySQL pool
│   ├── db/sqlite.js                 ← TOUT le SQLite
│   ├── routes/
│   │   ├── import.js                ← GET /tickets, import CSV
│   │   ├── tickets.js               ← POST /tickets, PUT status, GET /ticket-costs
│   │   ├── assets.js
│   │   ├── dashboard.js
│   │   ├── kanban.js
│   │   └── reset.js
│   └── services/
│       ├── tickets/
│       │   ├── createTicket.js
│       │   ├── updateTicketStatus.js
│       │   ├── syncTicketCostLines.js
│       │   └── ticketCosts.js
│       ├── assets/listAssets.js
│       ├── dashboard/
│       ├── kanban/kanbanSettings.js
│       ├── import/
│       ├── resetData.js
│       └── snipeit/
└── data/newapp.db                   ← base SQLite (ne pas ouvrir pendant l'examen)
```

---

*Ce document couvre chaque fonctionnalité avec ses fichiers, fonctions, flux API et SQL. Compléter `todo.md` le jour J avec l'énoncé précis.*
