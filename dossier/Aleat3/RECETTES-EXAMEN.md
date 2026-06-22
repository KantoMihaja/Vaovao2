# RECETTES EXAMEN — Pas à pas, copier/coller

> Pour chaque exercice : **(A)** la liste exacte des fichiers à ouvrir, **(B)** ce qu'on cherche, **(C)** ce qu'on colle à la place, **(D)** comment tester.
> Règle : si tu touches un fichier dans `server/`, tu redémarres le backend (Ctrl+C puis `npm run dev:server`). Si tu touches `src/`, ça se recharge tout seul.

---

# RECETTE 1 — PAGINATION DES ASSETS

**But :** afficher les assets 10 par 10, avec des boutons « Précédent / Suivant » et « Page 1 / 3 ».

**Méthode la plus simple :** on garde tout le code backend tel quel (il renvoie déjà TOUS les assets). On découpe la liste **dans React**. Donc **un seul fichier à modifier** : `src/frontoffice/AssetsList.jsx` (+ un peu de CSS, optionnel).

### Fichier à ouvrir
```
f:\DOSSIERS6\EVAL4\newapp\src\frontoffice\AssetsList.jsx
```

### Étape 1 — Ajouter 2 imports et une constante

**CHERCHE tout en haut (ligne 1) :**
```jsx
import { useCallback, useEffect, useState } from 'react'
```

**REMPLACE par :**
```jsx
import { useCallback, useEffect, useMemo, useState } from 'react'
```
(on a juste ajouté `useMemo`)

**CHERCHE (vers ligne 14, juste avant `export default function`) :**
```jsx
}

export default function AssetsList() {
```

**REMPLACE par :**
```jsx
}

const PAR_PAGE = 10

export default function AssetsList() {
```

### Étape 2 — Ajouter le state de la page

**CHERCHE (vers ligne 21) :**
```jsx
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
```

**REMPLACE par :**
```jsx
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
```

### Étape 3 — Revenir à la page 1 à chaque nouvelle recherche

**CHERCHE (vers ligne 28) :**
```jsx
    try {
      const data = await fetchAssets(searchCriteria)
      setAssets(data.assets ?? [])
      setTotal(data.total ?? 0)
```

**REMPLACE par :**
```jsx
    try {
      const data = await fetchAssets(searchCriteria)
      setAssets(data.assets ?? [])
      setTotal(data.total ?? 0)
      setPage(1)
```

### Étape 4 — Calculer les assets de la page courante

**CHERCHE (vers ligne 54-57) :**
```jsx
  const handleReset = () => {
    setCriteria(EMPTY_CRITERIA)
    loadAssets(EMPTY_CRITERIA)
  }
```

**REMPLACE par :**
```jsx
  const handleReset = () => {
    setCriteria(EMPTY_CRITERIA)
    loadAssets(EMPTY_CRITERIA)
  }

  const nbPages = Math.max(1, Math.ceil(assets.length / PAR_PAGE))

  const assetsPage = useMemo(() => {
    const debut = (page - 1) * PAR_PAGE
    return assets.slice(debut, debut + PAR_PAGE)
  }, [assets, page])
```

### Étape 5 — Afficher `assetsPage` au lieu de `assets` dans le tableau

**CHERCHE (vers ligne 181) :**
```jsx
              <tbody>
                {assets.map((asset) => (
```

**REMPLACE par :**
```jsx
              <tbody>
                {assetsPage.map((asset) => (
```

### Étape 6 — Ajouter les boutons de pagination sous le tableau

**CHERCHE (vers ligne 193-195) :**
```jsx
              </tbody>
            </table>
          </div>
        )}
```

**REMPLACE par :**
```jsx
              </tbody>
            </table>

            <div className="assets-pagination">
              <button
                type="button"
                className="assets-btn assets-btn-secondary"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Précédent
              </button>

              <span className="assets-page-info">
                Page {page} / {nbPages}
              </span>

              <button
                type="button"
                className="assets-btn assets-btn-secondary"
                disabled={page === nbPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant
              </button>
            </div>
          </div>
        )}
```

### Étape 7 (optionnel) — un peu de style

Ouvre `f:\DOSSIERS6\EVAL4\newapp\src\frontoffice\AssetsList.css`, va tout en bas, colle :
```css
.assets-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
}

.assets-page-info {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-h);
}
```

### Tester
1. Les deux serveurs tournent (`npm run dev` + `npm run dev:server`).
2. Ouvre `http://localhost:5173/frontoffice/assets`.
3. Tu dois voir 10 lignes max + « Page 1 / X » + les boutons.
4. Clique « Suivant » → la page change. « Précédent » désactivé sur la page 1.

### Erreurs fréquentes
- **Rien ne change :** tu as oublié de remplacer `assets.map` par `assetsPage.map` (étape 5).
- **`useMemo is not defined` :** import oublié (étape 1).
- **Boutons toujours grisés :** `nbPages` mal calculé → vérifie l'étape 4.

---

# RECETTE 2 — AJOUTER UNE COLONNE AU TABLEAU DES ASSETS

**But :** afficher une colonne supplémentaire, ex. **Numéro de série** (`serial`).

### Fichiers à toucher
1. `server/services/assets/listAssets.js` (pour renvoyer le champ)
2. `src/frontoffice/AssetsList.jsx` (pour l'afficher)

### Étape 1 — Backend : renvoyer le champ

Ouvre `f:\DOSSIERS6\EVAL4\newapp\server\services\assets\listAssets.js`.

**CHERCHE la fonction `mapAssetRow` :**
```js
  return {
    id: asset.id,
    asset_tag: asset.asset_tag ?? '',
    name: asset.name ?? '',
```

**REMPLACE par :**
```js
  return {
    id: asset.id,
    asset_tag: asset.asset_tag ?? '',
    serial: asset.serial ?? '',
    name: asset.name ?? '',
```

> ⚠️ Tu as modifié `server/` → **redémarre le backend**.

### Étape 2 — Frontend : ajouter l'entête `<th>`

Ouvre `src/frontoffice/AssetsList.jsx`.

**CHERCHE :**
```jsx
                  <th>Asset Tag</th>
                  <th>Nom</th>
```

**REMPLACE par :**
```jsx
                  <th>Asset Tag</th>
                  <th>Série</th>
                  <th>Nom</th>
```

### Étape 3 — Frontend : ajouter la cellule `<td>`

**CHERCHE :**
```jsx
                    <td>{asset.asset_tag || '—'}</td>
                    <td>{asset.name || '—'}</td>
```

**REMPLACE par :**
```jsx
                    <td>{asset.asset_tag || '—'}</td>
                    <td>{asset.serial || '—'}</td>
                    <td>{asset.name || '—'}</td>
```

### Tester
Recharge `/frontoffice/assets` → la colonne « Série » apparaît.

### Erreur fréquente
- Colonne vide partout : le backend n'a pas été redémarré, ou le champ Snipe-IT s'appelle autrement.

---

# RECETTE 3 — AJOUTER UN TRI EN CLIQUANT SUR UNE COLONNE

**But :** cliquer sur l'entête « Nom » trie les assets A→Z, reclic = Z→A.

### Fichier : `src/frontoffice/AssetsList.jsx`

### Étape 1 — State du tri

**CHERCHE :**
```jsx
  const [page, setPage] = useState(1)
```
**REMPLACE par :**
```jsx
  const [page, setPage] = useState(1)
  const [triCol, setTriCol] = useState('asset_tag')
  const [triAsc, setTriAsc] = useState(true)
```
> (si tu n'as pas fait la recette pagination, cherche plutôt `const [error, setError] = useState('')` et colle ces 3 lignes juste après)

### Étape 2 — Fonction de tri

**CHERCHE :**
```jsx
  const handleReset = () => {
    setCriteria(EMPTY_CRITERIA)
    loadAssets(EMPTY_CRITERIA)
  }
```
**REMPLACE par :**
```jsx
  const handleReset = () => {
    setCriteria(EMPTY_CRITERIA)
    loadAssets(EMPTY_CRITERIA)
  }

  const trierPar = (col) => {
    if (col === triCol) {
      setTriAsc((v) => !v)
    } else {
      setTriCol(col)
      setTriAsc(true)
    }
  }

  const assetsTries = [...assets].sort((a, b) => {
    const r = String(a[triCol] ?? '').localeCompare(String(b[triCol] ?? ''))
    return triAsc ? r : -r
  })
```

### Étape 3 — Rendre l'entête cliquable + afficher `assetsTries`

**CHERCHE :**
```jsx
                  <th>Asset Tag</th>
                  <th>Nom</th>
```
**REMPLACE par :**
```jsx
                  <th onClick={() => trierPar('asset_tag')} style={{ cursor: 'pointer' }}>
                    Asset Tag {triCol === 'asset_tag' ? (triAsc ? '▲' : '▼') : ''}
                  </th>
                  <th onClick={() => trierPar('name')} style={{ cursor: 'pointer' }}>
                    Nom {triCol === 'name' ? (triAsc ? '▲' : '▼') : ''}
                  </th>
```

**CHERCHE :**
```jsx
                {assets.map((asset) => (
```
**REMPLACE par :**
```jsx
                {assetsTries.map((asset) => (
```
> (Si tu as fait la pagination, remplace plutôt la ligne du `slice` pour trier d'abord. Sinon garde simple : tri seul.)

### Tester
Clique sur « Nom » → tri A→Z avec ▲, reclic → ▼.

---

# RECETTE 4 — SUPPRIMER UN TICKET (avec confirmation)

**But :** un bouton « Supprimer » sur chaque ticket → confirmation → suppression en base.

### Fichiers à toucher
1. `server/db/sqlite.js` (requête DELETE)
2. `server/routes/tickets.js` (route DELETE)
3. `src/api/client.js` (fonction front)
4. `src/pages/TicketList.jsx` (bouton)

### Étape 1 — SQLite : fonction de suppression

Ouvre `server/db/sqlite.js`. **CHERCHE :**
```js
export { run, get, all }
```
**REMPLACE par :**
```js
export async function deleteTicket(id) {
  const result = await run('DELETE FROM tickets WHERE id = ?', [Number(id)])
  return result.changes > 0
}

export { run, get, all }
```
> `ticket_assets` est supprimé automatiquement grâce à `ON DELETE CASCADE`.

### Étape 2 — Route DELETE

Ouvre `server/routes/tickets.js`. **CHERCHE en haut :**
```js
import { createTicket } from '../services/tickets/createTicket.js'
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
```
**REMPLACE par :**
```js
import { createTicket } from '../services/tickets/createTicket.js'
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
import { deleteTicket } from '../db/sqlite.js'
```

**CHERCHE :**
```js
export default router
```
**REMPLACE par :**
```js
router.delete('/tickets/:id', async (req, res) => {
  try {
    const ok = await deleteTicket(req.params.id)
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Ticket introuvable' })
    }
    return res.json({ success: true, message: 'Ticket supprimé' })
  } catch (error) {
    console.error('Erreur suppression ticket:', error)
    return res.status(500).json({ success: false, message: error.message })
  }
})

export default router
```
> ⚠️ Backend modifié → **redémarre-le**.

### Étape 3 — Fonction front

Ouvre `src/api/client.js`. **CHERCHE :**
```js
export default api
```
**REMPLACE par :**
```js
export async function deleteTicket(id) {
  const response = await api.delete(`/tickets/${id}`)
  return response.data
}

export default api
```

### Étape 4 — Bouton dans la liste

Ouvre `src/pages/TicketList.jsx`. **CHERCHE en haut :**
```jsx
import { fetchTickets } from '../api/client'
```
**REMPLACE par :**
```jsx
import { fetchTickets, deleteTicket } from '../api/client'
```

Ajoute une fonction dans le composant (juste après le `useEffect` de chargement) :
```jsx
  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce ticket ?')) return
    try {
      await deleteTicket(id)
      setTickets((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la suppression')
    }
  }
```

Puis ajoute un bouton dans le rendu de chaque ticket :
```jsx
<button type="button" onClick={() => handleDelete(ticket.id)}>Supprimer</button>
```

### Tester
1. `curl -X DELETE http://localhost:3001/api/tickets/1` doit renvoyer `{"success":true,...}`.
2. Dans `/tickets`, clique « Supprimer » → confirme → le ticket disparaît.

### Erreurs fréquentes
- `deleteTicket is not a function` : import oublié (étape 4 ou 3).
- 404 : backend pas redémarré.

---

# RECETTE 5 — AJOUTER UNE PAGE COMPLÈTE (de zéro)

**But :** une nouvelle page backoffice « À propos » accessible dans le menu.

### Étape 1 — Créer le fichier de la page
Crée `f:\DOSSIERS6\EVAL4\newapp\src\pages\APropos.jsx` et colle :
```jsx
import BackofficeLayout from '../components/BackofficeLayout'

export default function APropos() {
  return (
    <BackofficeLayout title="À propos">
      <div className="backoffice-content">
        <p>NewAPP — application de gestion de parc reliée à Snipe-IT.</p>
      </div>
    </BackofficeLayout>
  )
}
```

### Étape 2 — Brancher la route
Ouvre `src/App.jsx`. **CHERCHE en haut (avec les autres imports) :**
```jsx
import ResetData from './pages/ResetData'
```
**REMPLACE par :**
```jsx
import ResetData from './pages/ResetData'
import APropos from './pages/APropos'
```

**CHERCHE (la route reset par exemple) :**
```jsx
      <Route
        path="/reset-data"
        element={
          <ProtectedRoute>
            <ResetData />
          </ProtectedRoute>
        }
      />
```
**Colle juste APRÈS :**
```jsx
      <Route
        path="/a-propos"
        element={
          <ProtectedRoute>
            <APropos />
          </ProtectedRoute>
        }
      />
```

### Étape 3 — Lien dans le menu
Ouvre `src/components/BackofficeLayout.jsx`. **CHERCHE :**
```jsx
          <NavLink to="/reset-data">Reset Data</NavLink>
```
**REMPLACE par :**
```jsx
          <NavLink to="/reset-data">Reset Data</NavLink>
          <NavLink to="/a-propos">À propos</NavLink>
```

### Tester
Recharge, clique « À propos » dans le menu → la page s'affiche.

---

# RECETTE 6 — AJOUTER UNE API + L'AFFICHER (chaîne complète)

**But :** une stat « nombre de tickets High » sur une page.

### Étape 1 — SQLite : la requête
Ouvre `server/db/sqlite.js`. **CHERCHE :**
```js
export { run, get, all }
```
**REMPLACE par :**
```js
export async function countHighTickets() {
  const row = await get("SELECT COUNT(*) AS total FROM tickets WHERE priority = 'High'")
  return row?.total ?? 0
}

export { run, get, all }
```

### Étape 2 — Route
Ouvre `server/routes/tickets.js`. Ajoute en haut l'import :
```js
import { countHighTickets } from '../db/sqlite.js'
```
**CHERCHE :**
```js
export default router
```
**REMPLACE par :**
```js
router.get('/tickets/stats/high', async (_req, res) => {
  try {
    const total = await countHighTickets()
    res.json({ success: true, total })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

export default router
```
> ⚠️ Redémarre le backend. Teste : `curl http://localhost:3001/api/tickets/stats/high`

### Étape 3 — Fonction front
Ouvre `src/api/client.js`. Avant `export default api`, colle :
```js
export async function fetchHighTickets() {
  const response = await api.get('/tickets/stats/high')
  return response.data
}
```

### Étape 4 — Afficher (n'importe quelle page)
```jsx
import { useEffect, useState } from 'react'
import { fetchHighTickets } from '../api/client'

const [high, setHigh] = useState(0)
useEffect(() => { fetchHighTickets().then((d) => setHigh(d.total)) }, [])

<p>Tickets prioritaires (High) : {high}</p>
```

---

# RECETTE 7 — AJOUTER UNE COLONNE EN BASE SQLITE

**But :** stocker un nouveau champ, ex. `commentaire` sur les tickets.

### Fichier : `server/db/sqlite.js`

### Méthode A (base vide / on peut repartir de zéro)
**CHERCHE le `CREATE TABLE tickets` :**
```js
      priority TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
```
**REMPLACE par :**
```js
      priority TEXT NOT NULL,
      commentaire TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
```
Puis **supprime le fichier** `data/newapp.db` (il sera recréé au prochain démarrage avec la nouvelle colonne).

### Méthode B (garder les données existantes) — recommandée
**CHERCHE la fin de `createTables` :**
```js
  await seedKanbanSettings()
}
```
**REMPLACE par :**
```js
  await seedKanbanSettings()
  await migrateTickets()
}

async function migrateTickets() {
  const cols = await all('PRAGMA table_info(tickets)')
  if (!cols.some((c) => c.name === 'commentaire')) {
    await run('ALTER TABLE tickets ADD COLUMN commentaire TEXT')
  }
}
```
> ⚠️ Redémarre le backend. La colonne est ajoutée sans perdre les données.

### Tester
```
node-> ou DB Browser : la table tickets a maintenant la colonne commentaire
```

---

# AIDE-MÉMOIRE : "QUELS FICHIERS POUR QUEL TYPE D'EXERCICE ?"

| L'exercice parle de… | Fichiers à ouvrir |
|---|---|
| Affichage / bouton / couleur | la page concernée dans `src/pages/` ou `src/frontoffice/` (+ son `.css`) |
| Champ de formulaire | la page du formulaire + (si sauvegardé) backend + SQLite |
| Nouvelle donnée stockée localement | `server/db/sqlite.js` (table/colonne) |
| Nouvelle URL d'API | `server/routes/*.js` + `server/index.js` + `src/api/client.js` |
| Logique de calcul backend | `server/services/...` |
| Données Snipe-IT (assets, users…) | `server/services/snipeit/client.js` + une route + `client.js` |
| Nouvelle page | `src/pages/X.jsx` + `src/App.jsx` + `BackofficeLayout.jsx` |
| Kanban (statut, couleur, malgache) | `kanbanUtils.js`, `Kanban.jsx`, `kanbanSettings.js`, `sqlite.js` |

# LES 3 COMMANDES À RETENIR
```bash
npm run dev          # frontend  (port 5173)
npm run dev:server   # backend   (port 3001) — relancer après chaque modif server/
npm install <paquet> # installer une librairie
```

# LE RÉFLEXE QUAND "ÇA MARCHE PAS"
1. **Erreur 404 sur /api/...** → backend pas (re)démarré.
2. **`X is not a function`** → un `import` oublié.
3. **`X is not defined`** → un import de hook oublié (`useMemo`, etc.).
4. **req.body vide côté backend** → vérifier `app.use(express.json())` (déjà présent).
5. **Tableau ne change pas** → tu affiches l'ancienne variable, pas la nouvelle (ex: `assets` au lieu de `assetsPage`).
6. **Toujours tester l'API seule** : `curl http://localhost:3001/api/...`

---

# ⚠️ RAPPEL ARCHITECTURE TICKETS (à lire avant les recettes tickets)

Où est quoi, dans TON projet (vérifié) :

| Élément | Fichier |
|---|---|
| Table SQLite `tickets` + `ticket_assets` | `server/db/sqlite.js` (fonction `createTables`) |
| Lire tous les tickets / un ticket | route **`server/routes/import.js`** (`GET /tickets`, `GET /tickets/:id`) ⚠️ pas dans tickets.js ! |
| Créer un ticket / changer le statut | `server/routes/tickets.js` (`POST /tickets`, `PUT /tickets/:id/status`) |
| Logique création | `server/services/tickets/createTicket.js` |
| Logique changement statut | `server/services/tickets/updateTicketStatus.js` |
| Fonctions SQL tickets | `server/db/sqlite.js` (`insertTicket`, `getAllTickets`, `getTicketById`, `updateTicketStatus`…) |
| Appels front | `src/api/client.js` (`fetchTickets`, `fetchTicketById`, `createTicket`, `updateTicketStatus`) |
| Liste tickets (backoffice) | `src/pages/TicketList.jsx` |
| Fiche ticket (backoffice) | `src/pages/TicketDetail.jsx` |
| Créer ticket (frontoffice) | `src/frontoffice/CreateTicket.jsx` |
| Kanban (frontoffice) | `src/frontoffice/Kanban.jsx` |

> 🔴 **Piège n°1 :** le `GET /tickets` est dans `routes/import.js`, PAS dans `routes/tickets.js`. Si on te demande de modifier la lecture des tickets, ouvre **import.js**.

Colonnes de la table `tickets` : `id`, `external_ticket_number`, `date_ticket`, `heure_ticket`, `titre`, `description`, `status`, `priority`, `created_at`.
Statuts autorisés : `New`, `In Progress`, `Closed`. Priorités : `Low`, `Medium`, `High`.

---

# RECETTE 8 — SUPPRIMER UN TICKET (chaîne complète, version tickets.js)

**But :** bouton « Supprimer » sur la fiche `TicketDetail` → confirmation → suppression en base → retour à la liste.

### Fichiers à toucher
1. `server/db/sqlite.js`
2. `server/routes/tickets.js`
3. `src/api/client.js`
4. `src/pages/TicketDetail.jsx`

### Étape 1 — SQLite : fonction `deleteTicket`
Ouvre `server/db/sqlite.js`. **CHERCHE tout en bas :**
```js
export { run, get, all }
```
**REMPLACE par :**
```js
export async function deleteTicket(id) {
  const result = await run('DELETE FROM tickets WHERE id = ?', [Number(id)])
  return result.changes > 0
}

export { run, get, all }
```
> Les lignes de `ticket_assets` partent toutes seules grâce à `ON DELETE CASCADE` + `PRAGMA foreign_keys = ON` (déjà actifs dans ton projet).

### Étape 2 — Route DELETE
Ouvre `server/routes/tickets.js`. **CHERCHE en haut :**
```js
import { createTicket } from '../services/tickets/createTicket.js'
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
```
**REMPLACE par :**
```js
import { createTicket } from '../services/tickets/createTicket.js'
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
import { deleteTicket } from '../db/sqlite.js'
```

**CHERCHE :**
```js
export default router
```
**REMPLACE par :**
```js
router.delete('/tickets/:id', async (req, res) => {
  try {
    const ok = await deleteTicket(req.params.id)
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Ticket introuvable' })
    }
    return res.json({ success: true, message: 'Ticket supprimé' })
  } catch (error) {
    console.error('Erreur suppression ticket:', error)
    return res.status(500).json({ success: false, message: error.message })
  }
})

export default router
```
> ⚠️ Backend modifié → **redémarre-le** (Ctrl+C puis `npm run dev:server`).

### Étape 3 — Fonction front
Ouvre `src/api/client.js`. **CHERCHE :**
```js
export async function fetchKanbanSettings() {
```
**Colle JUSTE AVANT :**
```js
export async function deleteTicket(id) {
  const response = await api.delete(`/tickets/${id}`)
  return response.data
}

```

### Étape 4 — Bouton sur la fiche
Ouvre `src/pages/TicketDetail.jsx`. **CHERCHE en haut :**
```jsx
import { Link, useParams } from 'react-router-dom'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTicketById } from '../api/client'
```
**REMPLACE par :**
```jsx
import { Link, useParams, useNavigate } from 'react-router-dom'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTicketById, deleteTicket } from '../api/client'
```

**CHERCHE :**
```jsx
  const { id } = useParams()
  const [ticket, setTicket] = useState(null)
```
**REMPLACE par :**
```jsx
  const { id } = useParams()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState(null)
```

**CHERCHE :**
```jsx
        <Link to="/tickets" className="ticket-back-link">← Retour à la liste</Link>
```
**REMPLACE par :**
```jsx
        <Link to="/tickets" className="ticket-back-link">← Retour à la liste</Link>
        {ticket && (
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm('Supprimer ce ticket ?')) return
              await deleteTicket(id)
              navigate('/tickets')
            }}
            style={{ marginLeft: '1rem', cursor: 'pointer' }}
          >
            Supprimer ce ticket
          </button>
        )}
```

### Tester
1. API seule : `curl -X DELETE http://localhost:3001/api/tickets/1`
2. Ouvre une fiche ticket → clique « Supprimer » → confirme → tu reviens à la liste, le ticket a disparu.

### Aléas à prévoir
- **404 :** backend pas redémarré, ou id inexistant.
- **`deleteTicket is not a function` :** import oublié (étape 3 ou 4).
- **Le ticket revient après refresh :** tu as supprimé côté écran seulement ; vérifie que l'appel `await deleteTicket(id)` est bien là.

---

# RECETTE 9 — CHANGER LE STATUT D'UN TICKET AVEC UN MENU DÉROULANT

**But :** sur la fiche ticket, un `<select>` New / In Progress / Closed qui met à jour le statut en base immédiatement.

> Bonne nouvelle : la route `PUT /tickets/:id/status` et `updateTicketStatus` **existent déjà**. On n'a QUE le front à faire.

### Fichier : `src/pages/TicketDetail.jsx`

**CHERCHE :**
```jsx
import { fetchTicketById } from '../api/client'
```
**REMPLACE par :**
```jsx
import { fetchTicketById, updateTicketStatus } from '../api/client'
```

**CHERCHE le bloc des badges :**
```jsx
              <div className="ticket-fiche-badges">
                <span className={`ticket-badge ${statusClass(ticket.status)}`}>
                  {ticket.status}
                </span>
```
**REMPLACE par :**
```jsx
              <div className="ticket-fiche-badges">
                <select
                  value={ticket.status}
                  onChange={async (e) => {
                    const data = await updateTicketStatus(ticket.id, e.target.value)
                    setTicket(data.ticket)
                  }}
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
```

### Tester
Change le statut dans le menu → le badge se met à jour, et si tu rafraîchis (F5) le nouveau statut est conservé (preuve que c'est bien en base).

### Aléas
- **400 « Statut invalide » :** la valeur envoyée n'est pas exactement `New` / `In Progress` / `Closed` (attention aux majuscules/espaces).
- **Rien ne se sauvegarde :** tu as oublié `await` ou tu n'as pas redémarré le backend (mais ici il n'y a pas eu de modif backend, donc c'est juste l'import).

---

# RECETTE 10 — AJOUTER UN CHAMP AU FORMULAIRE DE CRÉATION DE TICKET

**But :** ajouter un champ **« Téléphone du demandeur »** (`telephone`) enregistré en base.

### Fichiers à toucher (la chaîne complète, 5 fichiers)
1. `server/db/sqlite.js` (colonne + INSERT)
2. `server/services/tickets/createTicket.js` (récupérer le champ)
3. `server/routes/tickets.js` (passer le champ)
4. `src/api/client.js` — rien à changer (le payload passe tel quel)
5. `src/frontoffice/CreateTicket.jsx` (input)

### Étape 1 — Colonne en base (migration sans perte)
Ouvre `server/db/sqlite.js`. **CHERCHE :**
```js
  await seedKanbanSettings()
}
```
**REMPLACE par :**
```js
  await seedKanbanSettings()
  await migrateTicketColumns()
}

async function migrateTicketColumns() {
  const cols = await all('PRAGMA table_info(tickets)')
  if (!cols.some((c) => c.name === 'telephone')) {
    await run('ALTER TABLE tickets ADD COLUMN telephone TEXT')
  }
}
```

**Puis CHERCHE la fonction `insertTicket` :**
```js
    `INSERT INTO tickets (
      external_ticket_number, date_ticket, heure_ticket,
      titre, description, status, priority
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      ticket.external_ticket_number,
      ticket.date_ticket,
      ticket.heure_ticket,
      ticket.titre,
      ticket.description,
      ticket.status,
      ticket.priority,
    ],
```
**REMPLACE par :**
```js
    `INSERT INTO tickets (
      external_ticket_number, date_ticket, heure_ticket,
      titre, description, status, priority, telephone
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ticket.external_ticket_number,
      ticket.date_ticket,
      ticket.heure_ticket,
      ticket.titre,
      ticket.description,
      ticket.status,
      ticket.priority,
      ticket.telephone ?? '',
    ],
```
> ⚠️ Redémarre le backend.

### Étape 2 — Service : accepter et passer `telephone`
Ouvre `server/services/tickets/createTicket.js`. **CHERCHE :**
```js
export async function createTicket({ titre, description, priority, assets }) {
```
**REMPLACE par :**
```js
export async function createTicket({ titre, description, priority, assets, telephone }) {
```

**CHERCHE :**
```js
  const ticketId = await insertTicket({
    external_ticket_number: `WEB-${Date.now()}`,
    date_ticket: formatDate(now),
    heure_ticket: formatHeure(now),
    titre: trimmedTitle,
    description: trimmedDescription,
    status: 'New',
    priority: trimmedPriority,
  })
```
**REMPLACE par :**
```js
  const ticketId = await insertTicket({
    external_ticket_number: `WEB-${Date.now()}`,
    date_ticket: formatDate(now),
    heure_ticket: formatHeure(now),
    titre: trimmedTitle,
    description: trimmedDescription,
    status: 'New',
    priority: trimmedPriority,
    telephone: String(telephone ?? '').trim(),
  })
```

### Étape 3 — Route : transmettre `telephone`
Ouvre `server/routes/tickets.js`. **CHERCHE :**
```js
    const { titre, description, priority, assets } = req.body ?? {}

    const ticket = await createTicket({
      titre,
      description,
      priority,
      assets,
    })
```
**REMPLACE par :**
```js
    const { titre, description, priority, assets, telephone } = req.body ?? {}

    const ticket = await createTicket({
      titre,
      description,
      priority,
      assets,
      telephone,
    })
```

### Étape 4 — Le formulaire (front)
Ouvre `src/frontoffice/CreateTicket.jsx`. **CHERCHE :**
```jsx
const EMPTY_FORM = {
  titre: '',
  description: '',
  priority: 'Medium',
}
```
**REMPLACE par :**
```jsx
const EMPTY_FORM = {
  titre: '',
  description: '',
  priority: 'Medium',
  telephone: '',
}
```

**CHERCHE le champ Description (le `<label>` complet) et colle un nouveau label juste après :**
```jsx
            <label>
              Téléphone
              <input
                type="text"
                name="telephone"
                value={form.telephone}
                onChange={handleChange}
                placeholder="Ex : 034 00 000 00"
              />
            </label>
```

**Enfin, CHERCHE l'envoi :**
```jsx
      const data = await createTicket({
        titre: form.titre,
        description: form.description,
        priority: form.priority,
        assets: selectedTags,
      })
```
**REMPLACE par :**
```jsx
      const data = await createTicket({
        titre: form.titre,
        description: form.description,
        priority: form.priority,
        assets: selectedTags,
        telephone: form.telephone,
      })
```

### Tester
Crée un ticket avec un téléphone → vérifie dans la fiche (recette 11 pour l'afficher) ou dans la base (`data/newapp.db`).

### Aléas à prévoir (TRÈS fréquents ici)
- **La colonne n'existe pas / `SQLITE_ERROR: table tickets has no column named telephone` :** tu as modifié `insertTicket` mais la migration (étape 1) ne s'est pas exécutée → backend pas redémarré, **ou** tu utilises une vieille base. Solution simple si tu peux tout perdre : ferme le backend, supprime `data/newapp.db`, relance.
- **Le champ arrive vide en base :** tu as oublié de le passer dans la route (étape 3) ou dans le service (étape 2). La donnée doit voyager : formulaire → client → route → service → insertTicket. Si un maillon manque, c'est vide.
- **`form.telephone is undefined` :** tu as oublié de l'ajouter à `EMPTY_FORM`.

---

# RECETTE 11 — AFFICHER LE NOUVEAU CHAMP SUR LA FICHE TICKET

**But :** montrer `telephone` (ou tout champ déjà en base) dans `TicketDetail`.

### Fichier : `src/pages/TicketDetail.jsx`
**CHERCHE :**
```jsx
              <div className="ticket-fiche-field">
                <span className="ticket-fiche-label">ID interne</span>
                <span className="ticket-fiche-value">{ticket.id}</span>
              </div>
```
**Colle JUSTE APRÈS :**
```jsx
              <div className="ticket-fiche-field">
                <span className="ticket-fiche-label">Téléphone</span>
                <span className="ticket-fiche-value">{ticket.telephone || '—'}</span>
              </div>
```
> Pas besoin de toucher le backend : `getTicketById` fait `SELECT *`, donc le champ est déjà renvoyé.

### Aléas
- **Affiche toujours « — » :** la donnée est vide en base (le champ n'a pas été enregistré à la création — revoir recette 10), ou tu regardes un ancien ticket créé avant l'ajout de la colonne.

---

# RECETTE 12 — FILTRER / RECHERCHER LES TICKETS PAR STATUT

**But :** un menu déroulant en haut de `TicketList` pour n'afficher que les tickets d'un statut.

> Le plus simple : filtrer **côté React** (les tickets sont déjà tous chargés). 1 seul fichier.

### Fichier : `src/pages/TicketList.jsx`
**CHERCHE :**
```jsx
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
```
**REMPLACE par :**
```jsx
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filtreStatut, setFiltreStatut] = useState('Tous')
```

**CHERCHE :**
```jsx
        {loading && <p className="tickets-empty">Chargement…</p>}
```
**Colle JUSTE AVANT :**
```jsx
        <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
          <option value="Tous">Tous les statuts</option>
          <option value="New">New</option>
          <option value="In Progress">In Progress</option>
          <option value="Closed">Closed</option>
        </select>

```

**CHERCHE :**
```jsx
        {!loading && tickets.length > 0 && (
          <div className="tickets-cards">
            {tickets.map((ticket) => (
```
**REMPLACE par :**
```jsx
        {!loading && tickets.length > 0 && (
          <div className="tickets-cards">
            {tickets
              .filter((t) => filtreStatut === 'Tous' || t.status === filtreStatut)
              .map((ticket) => (
```
> ⚠️ Tu as ouvert une parenthèse `.map((ticket) => (` : vérifie qu'à la fin du `.map` la fermeture `))` existe toujours (elle est déjà dans le code, ne la double pas).

### Tester
Choisis « Closed » → seuls les tickets fermés restent affichés.

### Aléas
- **Erreur de parenthèses / écran blanc :** en passant de `.map(` à `.filter(...).map(`, on ajoute un niveau. Vérifie bien que le bloc se termine toujours par `))}` (la console du navigateur, F12, te montre la ligne fautive).
- **Le filtre ne fait rien :** tu compares mal (`t.status` doit valoir exactement `New`, etc.).

---

# RECETTE 13 — COMPTER LES TICKETS PAR STATUT (stat backend → dashboard)

**But :** afficher « New: 3 · In Progress: 1 · Closed: 5 ».

### Étape 1 — SQLite : la requête GROUP BY
Ouvre `server/db/sqlite.js`. **CHERCHE :**
```js
export async function countTickets() {
  const row = await get('SELECT COUNT(*) AS total FROM tickets')
  return row?.total ?? 0
}
```
**Colle JUSTE APRÈS :**
```js
export async function countTicketsByStatus() {
  return all('SELECT status, COUNT(*) AS total FROM tickets GROUP BY status')
}
```

### Étape 2 — Route
Ouvre `server/routes/tickets.js`. **CHERCHE en haut :**
```js
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
```
**REMPLACE par :**
```js
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
import { countTicketsByStatus } from '../db/sqlite.js'
```
**CHERCHE :**
```js
export default router
```
**REMPLACE par :**
```js
router.get('/tickets/stats/status', async (_req, res) => {
  try {
    const rows = await countTicketsByStatus()
    res.json({ success: true, stats: rows })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

export default router
```
> ⚠️ Redémarre le backend. Teste : `curl http://localhost:3001/api/tickets/stats/status`

### Étape 3 — Front
Ouvre `src/api/client.js`, colle avant `export default api` :
```js
export async function fetchTicketStats() {
  const response = await api.get('/tickets/stats/status')
  return response.data
}
```
Puis dans n'importe quelle page :
```jsx
import { useEffect, useState } from 'react'
import { fetchTicketStats } from '../api/client'

const [stats, setStats] = useState([])
useEffect(() => { fetchTicketStats().then((d) => setStats(d.stats ?? [])) }, [])

<ul>
  {stats.map((s) => <li key={s.status}>{s.status} : {s.total}</li>)}
</ul>
```

### Aléas
- **`/tickets/stats/status` renvoie l'erreur du `GET /tickets/:id` :** ordre des routes ! Si tu mets `router.get('/tickets/:id')` AVANT `/tickets/stats/status`, Express croit que `stats` est un `:id`. Dans ton projet le `:id` est dans `import.js` (chargé avant `tickets.js` dans `index.js`), donc `/tickets/stats/status` risque d'être capté par `/tickets/:id`. **Solution :** nomme l'URL autrement, ex. `/ticket-stats`, pour éviter le conflit.

---

# RECETTE 14 — TRIER LES TICKETS (plus récent / plus ancien)

**But :** les tickets sont déjà triés `ORDER BY id DESC` (plus récent d'abord) dans `getAllTickets`. Pour inverser :

### Option A — côté base (`server/db/sqlite.js`)
**CHERCHE :**
```js
  const tickets = await all('SELECT * FROM tickets ORDER BY id DESC')
```
**REMPLACE par (plus ancien d'abord) :**
```js
  const tickets = await all('SELECT * FROM tickets ORDER BY id ASC')
```
> ⚠️ Redémarre le backend.

### Option B — côté React (bouton inverser) dans `TicketList.jsx`
```jsx
const [recentDabord, setRecentDabord] = useState(true)
// bouton :
<button type="button" onClick={() => setRecentDabord((v) => !v)}>Inverser l'ordre</button>
// à l'affichage : remplace tickets.map(...) par :
[...tickets].sort((a, b) => recentDabord ? b.id - a.id : a.id - b.id).map(...)
```

---

# RECETTE 15 — VALIDER UN CHAMP (ex : titre min. 5 caractères)

**But :** refuser un ticket dont le titre fait moins de 5 caractères, AVEC un message clair.

### Backend (la vraie sécurité) — `server/services/tickets/createTicket.js`
**CHERCHE :**
```js
  if (!trimmedTitle) {
    throw new Error('Le titre est obligatoire')
  }
```
**REMPLACE par :**
```js
  if (!trimmedTitle) {
    throw new Error('Le titre est obligatoire')
  }

  if (trimmedTitle.length < 5) {
    throw new Error('Le titre doit faire au moins 5 caractères')
  }
```
Puis dans `server/routes/tickets.js`, ajoute le message à la liste qui renvoie 400 :
**CHERCHE :**
```js
    const isValidationError = [
      'Le titre est obligatoire',
      'La priorité est obligatoire',
```
**REMPLACE par :**
```js
    const isValidationError = [
      'Le titre est obligatoire',
      'Le titre doit faire au moins 5 caractères',
      'La priorité est obligatoire',
```
> ⚠️ Redémarre le backend. Le front affiche déjà `err.response.data.message`, donc le message s'affichera tout seul.

### Aléas
- **Le message s'affiche en « 500 » au lieu d'un message clair :** tu as oublié d'ajouter le texte dans la liste `isValidationError` → il tombe dans le `else` 500.

---

# RECETTE 16 — IMPORT CSV : changer/ajouter une colonne attendue

**But :** comprendre où toucher quand le prof change le format du CSV de tickets.

### Fichiers
- Parsing du CSV tickets : `server/services/import/parseTicketsCsv.js`
- Logique d'import : `server/services/import/importTickets.js`
- Route : `server/routes/import.js` (`POST /import-tickets`, déjà branchée avec Multer)

### Démarche (générique)
1. Ouvre `parseTicketsCsv.js` → c'est là que chaque ligne du CSV devient un objet (`{ titre, description, ... }`). Ajoute/renomme la colonne lue ici.
2. Si la nouvelle donnée doit être stockée, propage-la jusqu'à `insertTicket` (comme recette 10).
3. Multer est **déjà configuré** (mémoire, 10 Mo, `.csv` only) — tu n'as PAS besoin d'y toucher.

### Aléas à prévoir (import = zone à pièges)
- **« Seuls les fichiers CSV sont acceptés » :** le fichier ne finit pas par `.csv`.
- **Colonnes décalées :** séparateur `;` vs `,` → vérifie dans `parseCsv.js` quel séparateur est utilisé.
- **Doublons rejetés :** `external_ticket_number` est `UNIQUE` → réimporter le même fichier lève une erreur d'unicité. C'est voulu (anti-doublon).
- **Accents cassés (Ã©) :** problème d'encodage du CSV (UTF-8 attendu).

---

# RECETTE 17 — AJOUTER UN LIEN « Créer un ticket » DANS LE MENU FRONTOFFICE

**But :** rendre la page `CreateTicket` accessible depuis la navigation publique.

### Fichier : `src/components/FrontofficeLayout.jsx`
Ajoute un `<NavLink to="/frontoffice/create-ticket">Créer un ticket</NavLink>` dans la barre de navigation (à côté des liens existants).
> La route existe déjà dans `App.jsx` (`/frontoffice/create-ticket`), donc rien d'autre à faire.

---

# RECETTE 18 — COÛT À LA FERMETURE KANBAN + TABLEAU DES COÛTS (examen complet)

**But (3 parties liées) :**
1. Quand on glisse un ticket vers **Closed** sur le Kanban → boîte de dialogue pour saisir le **coût** → enregistré en SQLite.
2. Nouvelle page backoffice **Tableau des coûts** : colonnes `ID ticket | Coût | Asset tag | Catégorie`.
3. **Répartition** : le coût total du ticket est divisé par le nombre d'assets du ticket.  
   Exemple : ticket **150** avec **3 assets** → **3 lignes à 50** chacune. Le total par catégorie = somme de ces parts.

**Fichiers à toucher (dans l'ordre) :**
| # | Fichier | Rôle |
|---|---|---|
| 1 | `server/db/sqlite.js` | colonne `cout` + UPDATE |
| 2 | `server/services/tickets/updateTicketStatus.js` | validation coût si Closed |
| 3 | `server/routes/tickets.js` | route PUT statut + route GET coûts |
| 4 | `server/services/tickets/ticketCosts.js` | **nouveau** — calcul tableau + totaux catégorie |
| 5 | `src/api/client.js` | `updateTicketStatus` + `fetchTicketCosts` |
| 6 | `src/frontoffice/Kanban.jsx` | `window.prompt` au drop vers Closed |
| 7 | `src/pages/CostTable.jsx` | **nouveau** — page tableau |
| 8 | `src/pages/CostTable.css` | **nouveau** — style |
| 9 | `src/App.jsx` | route `/cost-table` |
| 10 | `src/components/BackofficeLayout.jsx` | lien menu « Coûts » |

> ⚠️ **Piège route :** n'utilise PAS `GET /tickets/costs` (capté par `GET /tickets/:id` dans `import.js`). Utilise **`GET /ticket-costs`**.

---

## PARTIE A — SQLite : colonne `cout`

### Fichier : `server/db/sqlite.js`

**CHERCHE dans `CREATE TABLE tickets` :**
```js
      priority TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
```
**REMPLACE par :**
```js
      priority TEXT NOT NULL,
      cout REAL,
      created_at TEXT DEFAULT (datetime('now'))
```

**CHERCHE (juste après le `CREATE TABLE tickets`, avant `ticket_assets`) :**
```js
  await run(`
    CREATE TABLE IF NOT EXISTS ticket_assets (
```
**Colle JUSTE AVANT :**
```js
  await ensureTicketCoutColumn()

```

**CHERCHE (après la fonction `createTables`, avant `DEFAULT_KANBAN_SETTINGS`) :**
```js
const DEFAULT_KANBAN_SETTINGS = [
```
**Colle JUSTE AVANT :**
```js
async function ensureTicketCoutColumn() {
  const columns = await all('PRAGMA table_info(tickets)')
  const names = columns.map((column) => column.name)

  if (!names.includes('cout')) {
    await run('ALTER TABLE tickets ADD COLUMN cout REAL')
  }
}

```

**CHERCHE la fonction `updateTicketStatus` :**
```js
export async function updateTicketStatus(id, status) {
  const result = await run('UPDATE tickets SET status = ? WHERE id = ?', [
    status,
    Number(id),
  ])
```
**REMPLACE par :**
```js
export async function updateTicketStatus(id, status, cout = null) {
  const result = await run(
    'UPDATE tickets SET status = ?, cout = COALESCE(?, cout) WHERE id = ?',
    [status, cout, Number(id)],
  )
```
> `COALESCE(?, cout)` = si on ne passe pas de coût (déplacement New ↔ In Progress), on garde l'ancien coût.

---

## PARTIE B — Service : valider le coût si Closed

### Fichier : `server/services/tickets/updateTicketStatus.js`

**REMPLACE tout le fichier par :**
```js
import { updateTicketStatus as updateStatusInDb } from '../../db/sqlite.js'

export const ALLOWED_KANBAN_STATUSES = ['New', 'In Progress', 'Closed']

function normalizeCout(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null
  }

  const normalized = String(value).trim().replace(',', '.')
  const cost = Number(normalized)

  if (!Number.isFinite(cost) || cost < 0) {
    throw new Error('Coût invalide pour fermer le ticket')
  }

  return cost
}

export async function updateTicketStatus(ticketId, status, cout = null) {
  const trimmedStatus = String(status ?? '').trim()
  const normalizedCout = normalizeCout(cout)

  if (!ALLOWED_KANBAN_STATUSES.includes(trimmedStatus)) {
    throw new Error(`Statut invalide. Valeurs acceptées : ${ALLOWED_KANBAN_STATUSES.join(', ')}`)
  }

  if (trimmedStatus === 'Closed' && normalizedCout === null) {
    throw new Error('Coût obligatoire pour fermer le ticket')
  }

  const ticket = await updateStatusInDb(
    ticketId,
    trimmedStatus,
    trimmedStatus === 'Closed' ? normalizedCout : null,
  )

  if (!ticket) {
    throw new Error('Ticket introuvable')
  }

  return ticket
}
```

---

## PARTIE C — Routes API

### Fichier : `server/routes/tickets.js`

**CHERCHE en haut :**
```js
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
```
**REMPLACE par :**
```js
import { updateTicketStatus } from '../services/tickets/updateTicketStatus.js'
import { getTicketCostTable } from '../services/tickets/ticketCosts.js'
```

**CHERCHE (juste après `const router = Router()`) :**
```js
router.put('/tickets/:id/status', async (req, res) => {
```
**Colle JUSTE AVANT :**
```js
router.get('/ticket-costs', async (_req, res) => {
  try {
    const data = await getTicketCostTable()
    return res.json({ success: true, ...data })
  } catch (error) {
    console.error('Erreur tableau des coûts:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la lecture du tableau des coûts',
    })
  }
})

```

**CHERCHE dans la route PUT :**
```js
    const { status } = req.body ?? {}

    const ticket = await updateTicketStatus(req.params.id, status)
```
**REMPLACE par :**
```js
    const { status, cout } = req.body ?? {}

    const ticket = await updateTicketStatus(req.params.id, status, cout)
```

**CHERCHE la liste des erreurs 400 :**
```js
    const isValidationError = error.message?.includes('Statut invalide')
      || error.message?.includes('Ticket introuvable')
```
**REMPLACE par :**
```js
    const isValidationError = error.message?.includes('Statut invalide')
      || error.message?.includes('Ticket introuvable')
      || error.message?.includes('Coût')
```

> ⚠️ Redémarre le backend après ces modifs.

---

## PARTIE D — Service calcul tableau (nouveau fichier)

### Crée : `server/services/tickets/ticketCosts.js`

**Colle tout le fichier :**
```js
import { getAllTickets } from '../../db/sqlite.js'
import { listAssets } from '../assets/listAssets.js'

export async function getTicketCostTable() {
  const tickets = await getAllTickets()
  const closedTickets = tickets.filter(
    (ticket) => ticket.status === 'Closed' && ticket.cout != null,
  )

  const categoryByTag = new Map()

  try {
    const { assets } = await listAssets({})
    for (const asset of assets) {
      if (asset.asset_tag) {
        categoryByTag.set(asset.asset_tag, asset.category || '—')
      }
    }
  } catch (error) {
    console.warn('Snipe-IT indisponible pour les catégories:', error.message)
  }

  const rows = []
  const categoryTotals = new Map()

  for (const ticket of closedTickets) {
    const tags = ticket.asset_tags ?? []
    const assetCount = Math.max(tags.length, 1)
    const costPerAsset = Number(ticket.cout) / assetCount
    const tagsToUse = tags.length > 0 ? tags : ['—']

    for (const assetTag of tagsToUse) {
      const category = categoryByTag.get(assetTag) || '—'

      rows.push({
        ticket_id: ticket.id,
        cout: costPerAsset,
        asset_tag: assetTag,
        category,
      })

      categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + costPerAsset)
    }
  }

  const byCategory = [...categoryTotals.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)

  return { rows, byCategory, totalRows: rows.length }
}
```

**Logique à retenir pour l'examen :**
```
coût_par_asset = cout_ticket / nombre_d_assets
total_catégorie = somme de tous les coût_par_asset de cette catégorie
```

---

## PARTIE E — Client API (front)

### Fichier : `src/api/client.js`

**CHERCHE :**
```js
export async function updateTicketStatus(id, status) {
  const response = await api.put(`/tickets/${id}/status`, { status })
  return response.data
}
```
**REMPLACE par :**
```js
export async function updateTicketStatus(id, status, cout = null) {
  const response = await api.put(`/tickets/${id}/status`, { status, cout })
  return response.data
}
```

**Colle AVANT `export default api` :**
```js
export async function fetchTicketCosts() {
  const response = await api.get('/ticket-costs')
  return response.data
}

```

---

## PARTIE F — Kanban : boîte de dialogue au drop vers Closed

### Fichier : `src/frontoffice/Kanban.jsx`

**CHERCHE au début de `handleDragEnd` (après `const destStatus = ...`) :**
```jsx
    if (sourceStatus === destStatus && source.index === destination.index) {
      return
    }

    const ticketId = Number(draggableId)
```
**REMPLACE par :**
```jsx
    if (sourceStatus === destStatus && source.index === destination.index) {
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

    const ticketId = Number(draggableId)
```

**CHERCHE :**
```jsx
      const updated = { ...moved, status: destStatus }
```
**REMPLACE par :**
```jsx
      const updated = { ...moved, status: destStatus, cout }
```

**CHERCHE :**
```jsx
        await updateTicketStatus(ticketId, destStatus)
```
**REMPLACE par :**
```jsx
        await updateTicketStatus(ticketId, destStatus, cout)
```

> 🔴 **Erreur classique :** déclarer `const cout` **dans** le `if` puis l'utiliser plus bas → `cout is not defined`. Il faut `let cout = null` **avant** le `if`.

---

## PARTIE G — Page Tableau des coûts (nouveau)

### Crée : `src/pages/CostTable.jsx`

**Colle tout le fichier :**
```jsx
import { useEffect, useState } from 'react'
import BackofficeLayout from '../components/BackofficeLayout'
import { fetchTicketCosts } from '../api/client'
import './CostTable.css'

function formatMoney(value) {
  return Number(value).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export default function CostTable() {
  const [rows, setRows] = useState([])
  const [byCategory, setByCategory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadCosts = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await fetchTicketCosts()
        setRows(data.rows ?? [])
        setByCategory(data.byCategory ?? [])
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger le tableau des coûts')
      } finally {
        setLoading(false)
      }
    }
    loadCosts()
  }, [])

  return (
    <BackofficeLayout title="Tableau des coûts">
      <div className="backoffice-content cost-table-page">
        <p className="cost-table-description">
          Coûts des tickets fermés. Le montant est réparti entre les assets du ticket
          (ex. 150 € / 3 assets = 50 € par ligne).
        </p>

        {loading && <p className="cost-table-message">Chargement…</p>}
        {error && <p className="cost-table-error">{error}</p>}

        {!loading && !error && byCategory.length > 0 && (
          <section className="cost-table-section">
            <h2>Total par catégorie</h2>
            <div className="cost-table-wrapper">
              <table className="cost-table">
                <thead>
                  <tr>
                    <th>Catégorie</th>
                    <th>Total coût</th>
                  </tr>
                </thead>
                <tbody>
                  {byCategory.map((item) => (
                    <tr key={item.category}>
                      <td>{item.category}</td>
                      <td>{formatMoney(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!loading && !error && rows.length === 0 && (
          <p className="cost-table-message">
            Aucun ticket fermé avec coût. Fermez un ticket depuis le Kanban.
          </p>
        )}

        {!loading && !error && rows.length > 0 && (
          <section className="cost-table-section">
            <h2>Détail par ticket et asset</h2>
            <div className="cost-table-wrapper">
              <table className="cost-table">
                <thead>
                  <tr>
                    <th>ID ticket</th>
                    <th>Coût</th>
                    <th>Asset tag</th>
                    <th>Catégorie</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={`${row.ticket_id}-${row.asset_tag}`}>
                      <td>{row.ticket_id}</td>
                      <td>{formatMoney(row.cout)}</td>
                      <td>{row.asset_tag}</td>
                      <td>{row.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </BackofficeLayout>
  )
}
```

### Crée : `src/pages/CostTable.css`

Copie le style depuis `AssetsList.css` ou `Tickets.css` (table avec en-tête violet). Le fichier existe déjà dans le projet — ouvre-le et copie-le tel quel.

---

## PARTIE H — Route + menu

### Fichier : `src/App.jsx`

**CHERCHE :**
```jsx
import Kanban from './frontoffice/Kanban'
```
**REMPLACE par :**
```jsx
import Kanban from './frontoffice/Kanban'
import CostTable from './pages/CostTable'
```

**Colle une route (à côté des autres routes backoffice) :**
```jsx
      <Route
        path="/cost-table"
        element={
          <ProtectedRoute>
            <CostTable />
          </ProtectedRoute>
        }
      />
```

### Fichier : `src/components/BackofficeLayout.jsx`

**CHERCHE :**
```jsx
          <NavLink to="/tickets">Tickets</NavLink>
```
**REMPLACE par :**
```jsx
          <NavLink to="/tickets">Tickets</NavLink>
          <NavLink to="/cost-table">Coûts</NavLink>
```

---

## PARTIE I — Tester (procédure rapide)

1. Backend + front démarrés (`npm run dev:server` + `npm run dev`).
2. **API seule :** `curl http://localhost:3001/api/ticket-costs` → `{ "success": true, "rows": [], ... }`
3. Kanban → glisse un ticket vers **Closed** → saisis `150` → le ticket reste fermé.
4. Backoffice → **Coûts** → tu vois les lignes (150 / nb assets) + totaux par catégorie.
5. Vérifie SQLite : table `tickets`, colonne `cout` remplie.

**Exemple chiffré pour l'oral :**
| Ticket | Coût saisi | Assets | Lignes affichées |
|---|---|---|---|
| #1 | 150 | PC-001, PC-002, PC-003 | 3 lignes à 50 € |
| #2 | 80 | LAP-001 | 1 ligne à 80 € |
| Total catégorie « Desktop » | | | somme des lignes Desktop |

---

## Aléas spécifiques à cette recette

| Symptôme | Cause | Solution |
|---|---|---|
| `cout is not defined` dans Kanban | variable déclarée dans le `if` | `let cout = null` avant le `if` |
| `SQLITE_ERROR: near "ensureTicket..."` | fonction JS collée **dans** le SQL | sortir l'appel du backtick `` ` `` |
| `UPDATE ... closure_cost WHERE` (SQL cassé) | oubli de `= ?` | `SET status = ?, cout = COALESCE(?, cout)` |
| Tableau coûts vide | aucun ticket Closed avec cout | fermer un ticket via Kanban avec un montant |
| Catégorie affiche « — » | Snipe-IT éteint ou asset inconnu | normal si API Snipe-IT inaccessible |
| Route `/tickets/costs` → 404 ou mauvaise réponse | conflit avec `/tickets/:id` | utiliser `/ticket-costs` |
| Coût pas sauvé | `cout` pas passé dans la chaîne | formulaire → client → route → service → sqlite (5 maillons) |
| Backend crash au démarrage | accolade mal fermée dans sqlite.js | relis `createTables()` et `getKanbanSettings()` |

---

## Schéma de la chaîne (à dessiner si le prof demande)

```
Kanban (prompt cout)
    ↓ updateTicketStatus(id, status, cout)
client.js  →  PUT /api/tickets/:id/status  { status, cout }
    ↓
routes/tickets.js  →  updateTicketStatus service
    ↓
sqlite.js  →  UPDATE tickets SET status, cout

Page Coûts
    ↓ fetchTicketCosts()
client.js  →  GET /api/ticket-costs
    ↓
ticketCosts.js  →  tickets Closed + assets Snipe-IT
    ↓
rows[] + byCategory[]
```

---

# ====================================================
# 🚨 LES ALÉAS À PRÉVOIR (la liste qui sauve l'examen)
# ====================================================

## A. Aléas « ça ne change pas à l'écran »
1. **Fichier pas enregistré (Ctrl+S).** L'onglet montre un point • → le disque a l'ancienne version, Vite sert l'ancienne version. *(C'est l'incident qu'on vient de vivre avec la pagination.)*
2. **Serveur frontend éteint.** Si `npm run dev` ne tourne pas, le navigateur reste figé. Relance-le.
3. **Cache navigateur.** Fais **Ctrl + Shift + R**.
4. **Tu édites le mauvais fichier / mauvais dossier** (ex. une copie). Vérifie le chemin en haut de l'onglet.
5. **Tu affiches encore l'ancienne variable** (ex. `assets` au lieu de la version filtrée/paginée).

## B. Aléas backend
6. **Modif dans `server/` sans redémarrage.** Toujours Ctrl+C + `npm run dev:server` après une modif backend.
7. **404 sur `/api/...`** → la route n'existe pas ou backend éteint. Teste avec `curl`.
8. **Conflit de routes** (ex. `/tickets/stats` capté par `/tickets/:id`). Mets les routes « fixes » avant les routes `:param`, ou nomme-les autrement.
9. **`req.body` vide** → `Content-Type` mal envoyé. Pour du JSON, axios le fait tout seul ; pour un upload, garde `multipart/form-data`.
10. **Le `GET /tickets` est dans `import.js`**, pas dans `tickets.js` → cherche au bon endroit.

## C. Aléas SQLite
11. **`table X has no column named Y`** → la colonne n'a pas été créée (migration non lancée / vieille base). Supprime `data/newapp.db` si tu peux repartir de zéro, sinon utilise `ALTER TABLE`.
12. **`UNIQUE constraint failed`** → tu insères une valeur déjà présente (ex. `external_ticket_number`). Normal pour les doublons.
13. **`FOREIGN KEY constraint failed`** → tu insères un `ticket_assets` avec un `ticket_id` qui n'existe pas.
14. **La suppression en cascade ne marche pas** → vérifie que `PRAGMA foreign_keys = ON` est exécuté (il l'est déjà dans `initSqlite`).
15. **DB Browser n'affiche pas les nouvelles données** → clique « Refresh » ou rouvre le fichier (le backend garde le fichier ouvert).

## D. Aléas React / JSX
16. **`X is not defined`** → import de hook oublié (`useMemo`, `useNavigate`…).
17. **Écran blanc + erreur dans la console (F12)** → souvent une parenthèse/accolade JSX mal fermée. Lis le numéro de ligne.
18. **`Each child should have a unique key`** → ajoute `key={...}` dans un `.map`.
19. **État qui ne se met pas à jour** → tu as muté un tableau au lieu d'en créer un nouveau (`[...prev]`).
20. **`Cannot read properties of undefined`** → la donnée n'est pas encore chargée ; protège avec `ticket && (...)` ou `data?.champ`.

## E. Aléas Snipe-IT / assets
21. **Liste d'assets vide** → token Snipe-IT (`SNIPEIT_API_TOKEN`) manquant dans `.env`, ou Snipe-IT éteint.
22. **Recherche par département ne renvoie rien** → le champ peut être vide côté Snipe-IT même si l'asset existe (déjà rencontré dans ce projet).
23. **401/403 sur l'API Snipe-IT** → token invalide ou expiré.

## F. Réflexe « débogage en 4 temps » (à appliquer à CHAQUE bug)
1. **Où ça casse ?** Front (console F12) ou back (terminal du backend) ?
2. **L'API seule marche ?** `curl http://localhost:3001/api/...`
3. **La donnée arrive-t-elle ?** Ajoute un `console.log(...)` juste avant l'endroit suspect.
4. **Le fichier est-il sauvé + le serveur relancé ?** (90% des cas).

# CHECK-LIST AVANT DE RENDRE
- [ ] Tous les fichiers sauvegardés (aucun point • dans les onglets).
- [ ] Backend relancé après les modifs `server/`.
- [ ] Testé dans le navigateur avec Ctrl+Shift+R.
- [ ] Testé l'API au moins une fois avec `curl`.
- [ ] Aucune erreur rouge dans la console (F12) ni dans le terminal backend.
