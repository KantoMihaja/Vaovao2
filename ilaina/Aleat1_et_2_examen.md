# ALÉAT EXAMEN 1 & 2 — Révision complète (NewAPP)

> Documents de révision basés sur **tes deux derniers examens réels**.
> Format identique à `RECETTES-EXAMEN.md` : fichiers exacts, code, pièges, tests.
> Projet : `f:\DOSSIERS6\EVAL4\newapp`

---

# TABLE DES MATIÈRES

1. [Carte du projet (rappel)](#carte-du-projet)
2. [EXAMEN 1 — Coût à la fermeture + Tableau des coûts](#examen-1)
3. [EXAMEN 2 — Réouverture / Annulation (Closed → In Progress)](#examen-2)
4. [Pièges communs aux 2 examens](#pièges-communs)
5. [Check-list avant de rendre](#check-list)

---

# CARTE DU PROJET

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONT (React)                             │
├─────────────────────────────────────────────────────────────────┤
│  Kanban.jsx          → drag & drop, dialogues coût/réouverture  │
│  CostTable.jsx       → page Tableau des coûts (backoffice)       │
│  client.js           → fetchTicketCosts, updateTicketStatus      │
└──────────────────────────────┬──────────────────────────────────┘
                               │ axios → /api/...
┌──────────────────────────────▼──────────────────────────────────┐
│                        BACK (Node/Express)                       │
├─────────────────────────────────────────────────────────────────┤
│  routes/tickets.js           → PUT /tickets/:id/status           │
│                              → GET /ticket-costs                 │
│  services/updateTicketStatus → règles métier coût                │
│  services/ticketCosts.js     → calcul tableau + catégories       │
│  db/sqlite.js                → colonne cout, UPDATE               │
└──────────────────────────────┬──────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────┐
│  SQLite (newapp.db)          │  Snipe-IT API (MySQL)              │
│  tickets.cout                │  assets → category par asset_tag  │
│  ticket_assets               │                                   │
└─────────────────────────────────────────────────────────────────┘
```

**Tables SQLite concernées :**

| Table | Colonnes utiles pour les examens |
|---|---|
| `tickets` | `id`, `status`, `cout` (REAL) |
| `ticket_assets` | `ticket_id`, `asset_tag` |

**Statuts exacts :** `New`, `In Progress`, `Closed` (respecter majuscules et espaces).

---

# EXAMEN 1

## Énoncé résumé

1. Quand un ticket passe à **Closed** → boîte de dialogue **coût** → enregistrer en SQLite.
2. Nouvelle page **Tableau de coût** : `ID ticket | Coût | Asset tag | Category`.
3. **Répartition** : coût total du ticket ÷ nombre d'assets. Total par catégorie = somme des parts.

---

## PARTIE 1.1 — Coût à la fermeture (Kanban → Closed)

### Concept à maîtriser

- Le drag & drop appelle `handleDragEnd` dans `Kanban.jsx`.
- Avant d'envoyer l'API, on intercepte si `destStatus === 'Closed'`.
- `window.prompt` = boîte simple (suffisant pour l'examen).
- Le coût voyage : **Kanban → client.js → route → service → SQLite**.

### Fichiers à toucher (dans l'ordre)

| # | Fichier |
|---|---|
| 1 | `server/db/sqlite.js` |
| 2 | `server/services/tickets/updateTicketStatus.js` |
| 3 | `server/routes/tickets.js` |
| 4 | `src/api/client.js` |
| 5 | `src/frontoffice/Kanban.jsx` |

### Étape A — SQLite : colonne `cout`

**Fichier :** `server/db/sqlite.js`

Dans `CREATE TABLE tickets`, ajouter :
```js
cout REAL,
```

Migration pour bases existantes :
```js
async function ensureTicketCoutColumn() {
  const columns = await all('PRAGMA table_info(tickets)')
  if (!columns.some((c) => c.name === 'cout')) {
    await run('ALTER TABLE tickets ADD COLUMN cout REAL')
  }
}
```
Appeler `await ensureTicketCoutColumn()` dans `createTables()`.

Modifier `updateTicketStatus` :
```js
export async function updateTicketStatus(id, status, cout = null, { forceCout = false } = {}) {
  const sql = forceCout
    ? 'UPDATE tickets SET status = ?, cout = ? WHERE id = ?'
    : 'UPDATE tickets SET status = ?, cout = COALESCE(?, cout) WHERE id = ?'

  const result = await run(sql, [status, cout, Number(id)])
  // ...
}
```

**SQL à retenir :**
```sql
-- Lire le coût d'un ticket
SELECT id, status, cout FROM tickets WHERE id = 1;

-- Mettre à jour statut + coût
UPDATE tickets SET status = 'Closed', cout = 150 WHERE id = 1;
```

### Étape B — Service : coût obligatoire si Closed

**Fichier :** `server/services/tickets/updateTicketStatus.js`

```js
if (trimmedStatus === 'Closed') {
  const closureCost = normalizeCout(cout, { required: true })
  newCout = closureCost
  forceCout = true
}
```

### Étape C — Route

**Fichier :** `server/routes/tickets.js`

```js
const { status, cout } = req.body ?? {}
const ticket = await updateTicketStatus(req.params.id, status, cout)
```

### Étape D — Client API

**Fichier :** `src/api/client.js`

```js
export async function updateTicketStatus(id, status, cout = null) {
  const response = await api.put(`/tickets/${id}/status`, { status, cout })
  return response.data
}
```

### Étape E — Kanban : le prompt

**Fichier :** `src/frontoffice/Kanban.jsx`

Dans `handleDragEnd`, **après** avoir vérifié que source ≠ destination :

```jsx
let cout = null
if (destStatus === 'Closed' && sourceStatus !== 'Closed') {
  const value = window.prompt('Coût obligatoire pour fermer le ticket :')
  if (value === null) return  // annulation utilisateur

  const normalizedValue = value.trim().replace(',', '.')
  cout = Number(normalizedValue)

  if (!normalizedValue || !Number.isFinite(cout) || cout < 0) {
    setError('Coût obligatoire et valide pour fermer le ticket')
    return
  }
}

// puis appeler l'API :
await updateTicketStatus(ticketId, destStatus, cout)
```

### Schéma du flux Examen 1 — partie 1

```
Utilisateur glisse ticket → colonne Closed
         │
         ▼
   window.prompt("Coût ?")
         │
    ┌────┴────┐
    │ Annuler │ → return (ticket reste où il était)
    └────┬────┘
         │ saisit "150"
         ▼
   PUT /api/tickets/5/status  { status: "Closed", cout: 150 }
         │
         ▼
   UPDATE tickets SET status='Closed', cout=150 WHERE id=5
```

### Tester

1. `npm run dev:server` + `npm run dev`
2. Kanban → glisser vers Closed → saisir `150`
3. Vérifier : `curl http://localhost:3001/api/tickets` → le ticket a `"cout": 150`

---

## PARTIE 1.2 — Page « Tableau des coûts »

### Concept à maîtriser

- Nouvelle **page React** = 3 fichiers minimum : composant + route + menu.
- Les données viennent d'une **nouvelle route API** (pas de calcul lourd côté React).
- ⚠️ **Ne pas** utiliser `GET /tickets/costs` → capté par `GET /tickets/:id` dans `import.js`.
- Utiliser **`GET /ticket-costs`** à la place.

### Fichiers à créer / modifier

| Fichier | Action |
|---|---|
| `server/services/tickets/ticketCosts.js` | **CRÉER** — logique calcul |
| `server/routes/tickets.js` | ajouter `GET /ticket-costs` |
| `src/api/client.js` | `fetchTicketCosts()` |
| `src/pages/CostTable.jsx` | **CRÉER** — page tableau |
| `src/pages/CostTable.css` | **CRÉER** — style |
| `src/App.jsx` | route `/cost-table` |
| `src/components/BackofficeLayout.jsx` | lien menu « Coûts » |

### Étape A — Service de calcul

**Fichier :** `server/services/tickets/ticketCosts.js`

```js
export async function getTicketCostTable() {
  const tickets = await getAllTickets()
  const closedTickets = tickets.filter(
    (t) => t.status === 'Closed' && t.cout != null,
  )

  // Map asset_tag → category depuis Snipe-IT
  const categoryByTag = new Map()
  const { assets } = await listAssets({})
  for (const asset of assets) {
    categoryByTag.set(asset.asset_tag, asset.category || '—')
  }

  const rows = []
  const categoryTotals = new Map()

  for (const ticket of closedTickets) {
    const tags = ticket.asset_tags ?? []
    const assetCount = Math.max(tags.length, 1)
    const costPerAsset = Number(ticket.cout) / assetCount

    for (const assetTag of (tags.length ? tags : ['—'])) {
      const category = categoryByTag.get(assetTag) || '—'
      rows.push({ ticket_id: ticket.id, cout: costPerAsset, asset_tag: assetTag, category })
      categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + costPerAsset)
    }
  }

  return { rows, byCategory: [...categoryTotals.entries()].map(([category, total]) => ({ category, total })) }
}
```

### Étape B — Route

```js
router.get('/ticket-costs', async (_req, res) => {
  const data = await getTicketCostTable()
  res.json({ success: true, ...data })
})
```

### Étape C — Page React (structure minimale)

```jsx
export default function CostTable() {
  const [rows, setRows] = useState([])
  const [byCategory, setByCategory] = useState([])

  useEffect(() => {
    fetchTicketCosts().then((d) => {
      setRows(d.rows ?? [])
      setByCategory(d.byCategory ?? [])
    })
  }, [])

  return (
    <BackofficeLayout title="Tableau des coûts">
      <table>
        <thead>
          <tr><th>ID ticket</th><th>Coût</th><th>Asset tag</th><th>Catégorie</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.ticket_id}-${row.asset_tag}`}>
              <td>{row.ticket_id}</td>
              <td>{row.cout}</td>
              <td>{row.asset_tag}</td>
              <td>{row.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </BackofficeLayout>
  )
}
```

### Étape D — Route + menu

**App.jsx :**
```jsx
<Route path="/cost-table" element={<ProtectedRoute><CostTable /></ProtectedRoute>} />
```

**BackofficeLayout.jsx :**
```jsx
<NavLink to="/cost-table">Coûts</NavLink>
```

---

## PARTIE 1.3 — Calcul coût par catégorie (formule)

### Formule officielle (Examen 1)

```
coût_par_asset = cout_ticket / nombre_d_assets_du_ticket

total_catégorie_X = somme de tous les coût_par_asset
                      dont la catégorie Snipe-IT = X
```

### Exemple chiffré complet

**Ticket #7** — coût saisi à la fermeture : **150 €**  
Assets liés : `PC-001` (Desktop), `PC-002` (Desktop), `LAP-001` (Laptop)

| ID ticket | Coût (part) | Asset tag | Catégorie |
|---|---|---|---|
| 7 | 50 | PC-001 | Desktop |
| 7 | 50 | PC-002 | Desktop |
| 7 | 50 | LAP-001 | Laptop |

**Totaux par catégorie :**
| Catégorie | Total |
|---|---|
| Desktop | 100 (50 + 50) |
| Laptop | 50 |

### Diagramme de répartition

```
Ticket #7  cout=150
    │
    ├── asset PC-001 (Desktop)  → 150/3 = 50
    ├── asset PC-002 (Desktop)  → 150/3 = 50
    └── asset LAP-001 (Laptop)  → 150/3 = 50

Agrégation par catégorie :
    Desktop : 50 + 50 = 100
    Laptop  : 50
```

### Cas limites

| Situation | Comportement |
|---|---|
| Ticket fermé sans assets | 1 ligne avec asset `—`, coût = cout_ticket entier |
| Snipe-IT éteint | catégorie affiche `—` (le tableau coûts fonctionne quand même) |
| Ticket pas Closed | n'apparaît pas dans le tableau |
| cout = null | n'apparaît pas dans le tableau |

---

# EXAMEN 2

## Énoncé résumé

Quand **Closed → In Progress** :
1. Modale avec **Réouverture** / **Annulation**
2. **Réouverture** → prompt coût supplémentaire → **addition** au coût existant (100 + 30 = 130)
3. **Annulation** → **supprimer** le coût (`null` en base)

---

## PARTIE 2.1 — Modale à 2 boutons (Closed → In Progress)

### Concept à maîtriser

- `window.confirm` ne suffit pas (2 choix différents avec actions différentes).
- Il faut une **modale React** (`useState` + JSX conditionnel).
- On **n'applique pas** le déplacement tant que l'utilisateur n'a pas choisi.
- On envoie un champ extra `reopenAction` à l'API : `'reouverture'` ou `'annulation'`.

### Fichiers à toucher

| Fichier | Modification |
|---|---|
| `src/frontoffice/Kanban.jsx` | modale + logique drag |
| `src/frontoffice/Kanban.css` | style modale |
| `src/api/client.js` | paramètre `reopenAction` |
| `server/routes/tickets.js` | lire `reopenAction` |
| `server/services/tickets/updateTicketStatus.js` | règles addition / suppression |
| `server/db/sqlite.js` | `forceCout` pour mettre `cout = null` |

### Étape A — Intercepter le drag Closed → In Progress

**Kanban.jsx — dans `handleDragEnd` :**

```jsx
if (sourceStatus === 'Closed' && destStatus === 'In Progress') {
  setReopenModal({
    ticketId,
    sourceStatus,
    destStatus,
    source,
    destination,
    currentCout: columns.Closed[source.index]?.cout ?? null,
  })
  return  // NE PAS déplacer tout de suite
}
```

### Étape B — State modale

```jsx
const [reopenModal, setReopenModal] = useState(null)
```

### Étape C — JSX modale

```jsx
{reopenModal && (
  <div className="kanban-modal-overlay">
    <div className="kanban-modal">
      <h2>Réouverture du ticket</h2>
      <p>Coût actuel : {reopenModal.currentCout ?? '—'}</p>
      <button onClick={handleReopenConfirm}>Réouverture</button>
      <button onClick={handleReopenAnnulation}>Annulation</button>
      <button onClick={() => setReopenModal(null)}>Fermer</button>
    </div>
  </div>
)}
```

### Étape D — Handlers

**Annulation :**
```jsx
const handleReopenAnnulation = async () => {
  const { ticketId, sourceStatus, destStatus, source, destination } = reopenModal
  setReopenModal(null)
  await applyStatusMove({
    ticketId, sourceStatus, destStatus, source, destination,
    reopenAction: 'annulation',
  })
}
```

**Réouverture :**
```jsx
const handleReopenConfirm = async () => {
  const value = window.prompt('Coût à ajouter pour la réouverture :')
  if (value === null) return

  const additionalCout = Number(value.trim().replace(',', '.'))
  if (!Number.isFinite(additionalCout) || additionalCout < 0) {
    setError('Coût valide obligatoire')
    return
  }

  const { ticketId, sourceStatus, destStatus, source, destination } = reopenModal
  setReopenModal(null)
  await applyStatusMove({
    ticketId, sourceStatus, destStatus, source, destination,
    cout: additionalCout,
    reopenAction: 'reouverture',
  })
}
```

---

## PARTIE 2.2 — Logique backend (addition / suppression)

### Service — règles métier

**Fichier :** `server/services/tickets/updateTicketStatus.js`

```js
if (trimmedStatus === 'In Progress' && existing.status === 'Closed') {
  if (trimmedReopenAction === 'annulation') {
    newCout = null
    forceCout = true
  } else if (trimmedReopenAction === 'reouverture') {
    const additionalCost = normalizeCout(cout, { required: true })
    newCout = (Number(existing.cout) || 0) + additionalCost
    forceCout = true
  }
}
```

### Pourquoi `forceCout` ?

Sans `forceCout`, la requête SQL utilise `COALESCE(?, cout)` :
- Si on passe `cout = null` pour annuler → **COALESCE garde l'ancien coût** → bug !
- Avec `forceCout = true` → `UPDATE ... SET cout = ?` → on peut mettre `null`.

```js
// sqlite.js
const sql = forceCout
  ? 'UPDATE tickets SET status = ?, cout = ? WHERE id = ?'
  : 'UPDATE tickets SET status = ?, cout = COALESCE(?, cout) WHERE id = ?'
```

### Schéma du flux Examen 2

```
Closed ──drag──► In Progress
         │
         ▼
   Modale : Réouverture | Annulation
         │
    ┌────┴────────────────┐
    │                       │
 Annulation              Réouverture
    │                       │
    ▼                       ▼
 PUT { reopenAction:     prompt "coût +30"
      'annulation' }          │
    │                       ▼
    ▼               PUT { reopenAction:
 cout = null              'reouverture', cout: 30 }
    │                       │
    └───────────┬───────────┘
                ▼
        status = 'In Progress'
        cout = null  OU  cout = 100+30 = 130
```

### Exemple chiffré Examen 2

| Étape | Action | cout en base | status |
|---|---|---|---|
| 1 | Fermeture ticket | 100 | Closed |
| 2a | Réouverture + saisie 30 | **130** | In Progress |
| **OU** | | | |
| 2b | Annulation | **null** | In Progress |

### Client API

```js
export async function updateTicketStatus(id, status, cout = null, reopenAction = null) {
  const response = await api.put(`/tickets/${id}/status`, {
    status, cout, reopenAction,
  })
  return response.data
}
```

### Tester Examen 2

1. Fermer un ticket avec coût **100**
2. Glisser vers **In Progress**
3. Test A : **Réouverture** + `30` → coût = **130** en base
4. Test B : refaire avec un autre ticket → **Annulation** → coût = **null**

---

# PIÈGES COMMUNS

## Pièges code (Examen 1 & 2)

| Piège | Symptôme | Solution |
|---|---|---|
| Variable `cout` dans le `if` | `cout is not defined` | `let cout = null` **avant** le `if` |
| Fonction JS dans le SQL | `SQLITE_ERROR: near "ensure..."` | sortir l'appel du backtick SQL |
| Route `/tickets/costs` | 404 ou mauvaise réponse | utiliser `/ticket-costs` |
| COALESCE sans forceCout | annulation ne supprime pas le coût | `forceCout = true` quand cout = null |
| Fichier pas sauvé | rien ne change à l'écran | **Ctrl+S** + Ctrl+Shift+R |
| Backend pas redémarré | 404 / ancien code | `npm run dev:server` |
| DB Browser ouvert | `SQLITE_BUSY: database is locked` | fermer DB Browser |

## Pièges métier

| Piège | Détail |
|---|---|
| Statuts mal écrits | `'closed'` ≠ `'Closed'` → erreur 400 |
| Coût avec virgule | `150,50` → remplacer par `.` avant `Number()` |
| Tableau coûts vide | aucun ticket **Closed** avec cout renseigné |
| Répartition | diviser par **nombre d'assets**, pas par nombre de catégories |

## Pièges architecture (NewAPP)

| Piège | Où chercher |
|---|---|
| `GET /tickets` | dans `server/routes/import.js` (PAS tickets.js) |
| `GET /tickets/:id` | dans `import.js` aussi |
| `POST /tickets` | dans `routes/tickets.js` |
| `PUT /tickets/:id/status` | dans `routes/tickets.js` |

---

# STRATÉGIE RAPIDE POUR REFAIRE L'EXAMEN 1 EN 45 MIN

```
Minute 0-10   → sqlite.js (colonne cout) + updateTicketStatus service + route PUT
Minute 10-15  → client.js + prompt Kanban (Closed)
Minute 15-25  → ticketCosts.js + route GET /ticket-costs
Minute 25-40  → CostTable.jsx + route App + menu
Minute 40-45  → tests curl + Kanban + page Coûts
```

---

# STRATÉGIE RAPIDE POUR REFAIRE L'EXAMEN 2 EN 30 MIN

```
Minute 0-5    → service backend (reopenAction + forceCout)
Minute 5-10   → route + client.js (reopenAction)
Minute 10-25  → Kanban modale + handlers
Minute 25-30  → tests Réouverture (130) + Annulation (null)
```

---

# CHECK-LIST AVANT DE RENDRE

- [ ] Fichiers sauvegardés (Ctrl+S, aucun point • dans les onglets)
- [ ] Backend redémarré après modifs `server/`
- [ ] DB Browser **fermé** (éviter SQLITE_BUSY)
- [ ] Test fermeture avec coût → visible en base
- [ ] Test tableau coûts → lignes + totaux catégorie
- [ ] Test Réouverture → addition coût (100+30=130)
- [ ] Test Annulation → cout = null
- [ ] Aucune erreur rouge F12 ni terminal backend
- [ ] `curl http://localhost:3001/api/ticket-costs` renvoie du JSON

---

# FICHIERS DU PROJET (référence rapide)

| Fichier | Rôle Examen 1 | Rôle Examen 2 |
|---|---|---|
| `server/db/sqlite.js` | colonne cout | forceCout |
| `server/services/tickets/updateTicketStatus.js` | validation Closed | reopenAction |
| `server/services/tickets/ticketCosts.js` | tableau coûts | — |
| `server/routes/tickets.js` | PUT + GET costs | reopenAction |
| `src/api/client.js` | fetch + update | reopenAction |
| `src/frontoffice/Kanban.jsx` | prompt Closed | modale réouverture |
| `src/pages/CostTable.jsx` | page tableau | — |
| `src/App.jsx` | route /cost-table | — |
| `src/components/BackofficeLayout.jsx` | menu Coûts | — |
