# PRÉPARATION PROCHAIN EXAMEN — NewAPP (DSP4)

> Analyse des examens passés + sujets probables pour le prochain.
> Format identique à `RECETTES-EXAMEN.md` et `Aleat1_et_2_examen.md`.
> Projet : `f:\DOSSIERS6\EVAL4\newapp`

---

# TABLE DES MATIÈRES

1. [Analyse des examens précédents](#analyse-des-examens-précédents)
2. [Ce que les profs testent vraiment](#ce-que-les-profs-testent)
3. [Liste des sujets probables (TOP 15)](#top-15-sujets-probables)
4. [Fiches détaillées par sujet probable](#fiches-détaillées)
5. [Plan de révision 48h avant l'examen](#plan-révision-48h)
6. [Arbre de décision « le prof me demande X »](#arbre-décision)

---

# ANALYSE DES EXAMENS PRÉCÉDENTS

## Examen 1 — Thème : **Coût + reporting**

| Demande | Compétences testées |
|---|---|
| Dialogue coût à la fermeture | Kanban drag, prompt, validation front |
| Enregistrement SQLite | ALTER TABLE, UPDATE, chaîne API complète |
| Nouvelle page tableau | Route React, composant, menu backoffice |
| Calcul par catégorie | JOIN logique tickets ↔ assets Snipe-IT, division |

**Pattern :** une **nouvelle donnée** (`cout`) + une **nouvelle page** qui **agrège** des données SQLite + Snipe-IT.

## Examen 2 — Thème : **Règles métier conditionnelles**

| Demande | Compétences testées |
|---|---|
| Modale 2 boutons | State React, JSX conditionnel |
| Addition coût | Logique backend (lire ancien + additionner) |
| Suppression coût | forceCout / UPDATE avec NULL |
| Transition Closed → In Progress | Intercepter un drag spécifique |

**Pattern :** une **règle métier** déclenchée par un **changement de statut précis**, avec **deux branches** (if/else).

## Synthèse : ce qui revient TOUJOURS

```
┌────────────────────────────────────────────────────────────┐
│  1. Modifier le comportement du KANBAN (drag & drop)       │
│  2. Stocker une nouvelle info en SQLite (colonne/table)    │
│  3. Créer ou modifier une PAGE (front ou backoffice)       │
│  4. Créer ou modifier une ROUTE API                        │
│  5. Valider côté backend (pas seulement le front)          │
└────────────────────────────────────────────────────────────┘
```

## Ce qui n'a PAS encore été testé en examen (mais dans le cahier des charges)

| Fonctionnalité du projet | Testé en exam ? |
|---|---|
| Coût à la fermeture | ✅ Examen 1 |
| Tableau coûts | ✅ Examen 1 |
| Réouverture / Annulation | ✅ Examen 2 |
| Ajouter un champ au ticket (téléphone, email…) | ❌ très probable |
| Supprimer un ticket | ❌ probable |
| Filtrer tickets (statut, priorité) | ❌ probable |
| Pagination assets ou tickets | ❌ probable |
| Modifier un ticket existant | ❌ probable |
| Commentaire obligatoire à la fermeture | ❌ probable (variante coût) |
| Export CSV des coûts | ❌ possible |
| Dashboard : nouveau compteur | ❌ probable |
| Reset efface aussi les tickets | ✅ fait dans le projet |
| Kanban : 4e statut | ❌ possible |
| Validation titre min X caractères | ❌ probable |
| Recherche assets nouveau critère | ❌ possible |

---

# CE QUE LES PROFS TESTENT

## La grille de compétences implicite

| Niveau | Ce qu'ils vérifient | Exemple |
|---|---|---|
| **Front React** | useState, useEffect, formulaire, affichage conditionnel | modale, prompt, filtre |
| **Routing** | App.jsx + menu | nouvelle page backoffice |
| **API client** | axios, client.js | fetchX, createX, updateX |
| **Route Express** | Router, req.body, res.status | GET/POST/PUT/DELETE |
| **Service** | logique métier, validation | createTicket, updateTicketStatus |
| **SQLite** | CREATE/ALTER, INSERT/UPDATE/SELECT | colonne cout, GROUP BY |
| **Snipe-IT** | listAssets, mapAssetRow | category par asset_tag |
| **Intégration** | chaîne complète bout en bout | form → API → DB → affichage |

## Temps estimé par type de sujet

| Type | Durée réaliste | Fichiers |
|---|---|---|
| Ajouter un champ ticket | 30-45 min | 5 fichiers |
| Filtre côté React | 10-15 min | 1 fichier |
| Nouvelle page + API | 40-60 min | 6-8 fichiers |
| Règle Kanban (dialogue) | 25-40 min | 3-4 fichiers |
| Suppression ticket | 20-30 min | 4 fichiers |
| Stats dashboard GROUP BY | 25-35 min | 4 fichiers |

---

# TOP 15 SUJETS PROBABLES

Classés par probabilité décroissante :

| # | Sujet probable | Probabilité | Similaire à |
|---|---|---|---|
| 1 | Ajouter un champ au ticket (téléphone, email, urgence…) | ⭐⭐⭐⭐⭐ | Examen 1 (cout) |
| 2 | Commentaire obligatoire à la fermeture (variante coût) | ⭐⭐⭐⭐⭐ | Examen 1 |
| 3 | Filtrer/rechercher les tickets (statut, priorité) | ⭐⭐⭐⭐ | — |
| 4 | Supprimer un ticket avec confirmation | ⭐⭐⭐⭐ | — |
| 5 | Modifier un ticket (éditer titre/description) | ⭐⭐⭐⭐ | Ajouter champ |
| 6 | Pagination liste tickets ou assets | ⭐⭐⭐⭐ | RECETTE 1 |
| 7 | Dashboard : compteur tickets par priorité | ⭐⭐⭐ | GROUP BY |
| 8 | Export CSV du tableau coûts | ⭐⭐⭐ | Examen 1 + export |
| 9 | Coût minimum/maximum à la fermeture | ⭐⭐⭐ | Examen 1 + validation |
| 10 | Kanban : boîte dialogue pour autre transition (New→Closed) | ⭐⭐⭐ | Examen 2 |
| 11 | Afficher coût sur fiche ticket + liste | ⭐⭐⭐ | Examen 1 |
| 12 | Tri colonnes tableau coûts ou tickets | ⭐⭐⭐ | RECETTE 3 |
| 13 | Ajouter colonne serial au tableau assets | ⭐⭐⭐ | RECETTE 2 |
| 14 | Ticket sans asset : interdire ou autoriser | ⭐⭐ | createTicket |
| 15 | Historique des changements de statut (nouvelle table) | ⭐⭐ | table SQLite |

---

# FICHES DÉTAILLÉES

---

## SUJET PROBABLE 1 — Ajouter un champ au ticket

### Énoncé type
> « Ajoutez un champ **Téléphone du demandeur** lors de la création d'un ticket. Affichez-le sur la fiche ticket. »

### Concepts à maîtriser
- Formulaire contrôlé React (`name`, `value`, `onChange`)
- Propagation données : form → API → service → INSERT
- Migration SQLite `ALTER TABLE` (sans perdre les données)
- `SELECT *` renvoie automatiquement la nouvelle colonne

### Tables modifiées
```sql
ALTER TABLE tickets ADD COLUMN telephone TEXT;
```

### Composants React
| Fichier | Modification |
|---|---|
| `src/frontoffice/CreateTicket.jsx` | input + EMPTY_FORM |
| `src/pages/TicketDetail.jsx` | afficher telephone |
| `src/pages/TicketList.jsx` | (optionnel) afficher dans la carte |

### API
| Méthode | URL | Body |
|---|---|---|
| POST | `/api/tickets` | `{ ..., telephone }` |

### Fichiers backend
1. `server/db/sqlite.js` — migration + insertTicket
2. `server/services/tickets/createTicket.js` — accepter telephone
3. `server/routes/tickets.js` — passer telephone

### Requêtes SQL
```sql
INSERT INTO tickets (..., telephone) VALUES (..., ?);
SELECT id, titre, telephone FROM tickets WHERE id = 1;
```

### Pièges
- Oublier un maillon de la chaîne (5 fichiers !)
- `table tickets has no column named telephone` → backend pas redémarré
- Colonne vide partout → oubli dans insertTicket

### Stratégie rapide (30 min)
```
1. sqlite.js : ALTER TABLE + insertTicket (5 min)
2. createTicket.js + routes/tickets.js (5 min)
3. CreateTicket.jsx : EMPTY_FORM + input + payload (10 min)
4. TicketDetail.jsx : afficher (5 min)
5. Test création + fiche (5 min)
```

---

## SUJET PROBABLE 2 — Commentaire obligatoire à la fermeture

### Énoncé type
> « Quand un ticket passe à Closed, demandez un **commentaire** obligatoire et enregistrez-le. »

### Concepts
- Identique à Examen 1 (coût) mais champ TEXT au lieu de REAL
- Même flux Kanban → prompt → API → SQLite

### Tables
```sql
ALTER TABLE tickets ADD COLUMN commentaire TEXT;
```

### Composants
- `src/frontoffice/Kanban.jsx` — prompt commentaire au lieu de coût
- `src/pages/TicketDetail.jsx` — afficher commentaire

### API
```js
PUT /api/tickets/:id/status  { status: "Closed", commentaire: "..." }
```

### Différence avec coût
| | Coût | Commentaire |
|---|---|---|
| Type SQLite | REAL | TEXT |
| Validation | Number, >= 0 | String non vide |
| Normalisation | replace `,` par `.` | trim() |

### Pièges
- Copier la validation Number() pour un texte
- Oublier de renommer `cout` → `commentaire` partout

### Stratégie rapide
> Copie la recette Examen 1 (`Aleat1_et_2_examen.md`) et remplace `cout` par `commentaire`, REAL par TEXT, validation Number par trim.

---

## SUJET PROBABLE 3 — Filtrer les tickets

### Énoncé type
> « Ajoutez un filtre par statut et par priorité sur la liste des tickets. »

### Concepts
- Filtrage **côté React** (tickets déjà chargés via fetchTickets)
- `.filter()` sur un tableau
- `<select>` contrôlé

### Tables
Aucune modification SQLite.

### Composants
- `src/pages/TicketList.jsx` uniquement

### Code minimal
```jsx
const [filtreStatut, setFiltreStatut] = useState('Tous')
const [filtrePriorite, setFiltrePriorite] = useState('Toutes')

// JSX
<select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
  <option value="Tous">Tous</option>
  <option value="New">New</option>
  <option value="In Progress">In Progress</option>
  <option value="Closed">Closed</option>
</select>

// Affichage
{tickets
  .filter((t) => filtreStatut === 'Tous' || t.status === filtreStatut)
  .filter((t) => filtrePriorite === 'Toutes' || t.priority === filtrePriorite)
  .map((ticket) => (...))}
```

### Pièges
- Parenthèses mal fermées après double `.filter().map()`
- Comparer `'closed'` au lieu de `'Closed'`

### Stratégie rapide (10 min)
1 seul fichier, pas de backend.

---

## SUJET PROBABLE 4 — Supprimer un ticket

### Énoncé type
> « Ajoutez un bouton Supprimer sur la fiche ticket avec confirmation. »

### Concepts
- DELETE HTTP
- `DELETE FROM tickets` + CASCADE sur ticket_assets
- `window.confirm` avant suppression

### Tables
```sql
DELETE FROM tickets WHERE id = ?;
-- ticket_assets supprimés automatiquement (ON DELETE CASCADE)
```

### Composants
- `src/pages/TicketDetail.jsx` — bouton + navigate('/tickets')

### API
| Méthode | URL |
|---|---|
| DELETE | `/api/tickets/:id` |

### Fichiers
1. `server/db/sqlite.js` — `deleteTicket(id)`
2. `server/routes/tickets.js` — `router.delete`
3. `src/api/client.js` — `deleteTicket(id)`
4. `src/pages/TicketDetail.jsx` — bouton

### Code backend
```js
export async function deleteTicket(id) {
  const result = await run('DELETE FROM tickets WHERE id = ?', [Number(id)])
  return result.changes > 0
}
```

### Pièges
- Route DELETE dans tickets.js mais GET dans import.js (normal)
- Oublier import deleteTicket dans TicketDetail

### Stratégie rapide (20 min)
Voir RECETTE 8 dans `RECETTES-EXAMEN.md`.

---

## SUJET PROBABLE 5 — Modifier un ticket

### Énoncé type
> « Permettez de modifier le titre et la description d'un ticket depuis la fiche. »

### Concepts
- Formulaire d'édition (mode lecture / mode édition)
- PUT avec id
- UPDATE SQL

### Tables
```sql
UPDATE tickets SET titre = ?, description = ? WHERE id = ?;
```

### Composants
- `src/pages/TicketDetail.jsx` — formulaire édition

### API
| Méthode | URL | Body |
|---|---|---|
| PUT | `/api/tickets/:id` | `{ titre, description }` |

### Fichiers
1. `server/db/sqlite.js` — `updateTicket(id, data)`
2. `server/routes/tickets.js` — `router.put('/tickets/:id')`
3. `src/api/client.js` — `updateTicket(id, payload)`
4. `src/pages/TicketDetail.jsx` — form + bouton Enregistrer

### Pièges
- Confondre PUT `/tickets/:id` (modifier ticket) et PUT `/tickets/:id/status` (changer statut)

### Stratégie rapide (35 min)
```
1. sqlite updateTicket (5 min)
2. route PUT (5 min)
3. client.js (2 min)
4. TicketDetail form (20 min)
5. test (3 min)
```

---

## SUJET PROBABLE 6 — Pagination

### Énoncé type
> « Paginez la liste des tickets : 10 par page avec Précédent/Suivant. »

### Concepts
- `useState(page)` + `slice()` ou pagination backend
- Méthode simple : slice côté React (RECETTE 1)

### Tables
Aucune (front only) ou `LIMIT/OFFSET` si pagination backend.

### Composants
- `src/pages/TicketList.jsx` ou `src/frontoffice/AssetsList.jsx`

### SQL (si pagination backend)
```sql
SELECT * FROM tickets ORDER BY id DESC LIMIT 10 OFFSET 20;
-- page 3, 10 par page → OFFSET = (3-1)*10 = 20
```

### Pièges
- Afficher `tickets` au lieu de `ticketsPage`
- Oublier `useMemo` import

### Stratégie rapide (15 min)
Copier RECETTE 1 en remplaçant AssetsList par TicketList.

---

## SUJET PROBABLE 7 — Dashboard : stats par priorité

### Énoncé type
> « Sur le dashboard, affichez le nombre de tickets par priorité (Low, Medium, High). »

### Concepts
- `GROUP BY` en SQLite
- Nouvelle route API + affichage Dashboard

### Tables
Aucune modification, requête seulement :
```sql
SELECT priority, COUNT(*) AS total FROM tickets GROUP BY priority;
```

### Composants
- `src/pages/Dashboard.jsx`

### API
| Méthode | URL | ⚠️ Nommer |
|---|---|---|
| GET | `/api/ticket-stats/priority` | PAS `/tickets/stats/...` |

### Fichiers
1. `server/db/sqlite.js` — `countTicketsByPriority()`
2. `server/routes/tickets.js` — GET (avant ou nom unique)
3. `src/api/client.js` — fetch
4. `src/pages/Dashboard.jsx` — afficher

### Pièges
- Route `/tickets/stats` captée par `/tickets/:id` dans import.js

### Stratégie rapide (25 min)
Voir RECETTE 13 dans `RECETTES-EXAMEN.md`.

---

## SUJET PROBABLE 8 — Export CSV coûts

### Énoncé type
> « Ajoutez un bouton Exporter CSV sur la page Tableau des coûts. »

### Concepts
- Réutiliser `getTicketCostTable()` existant
- Générer CSV côté backend ou front
- Téléchargement fichier (`Blob`, `URL.createObjectURL`)

### Composants
- `src/pages/CostTable.jsx` — bouton Export

### API (option A — backend)
```js
router.get('/ticket-costs/export', async (_req, res) => {
  const { rows } = await getTicketCostTable()
  const csv = ['ticket_id;cout;asset_tag;category', ...rows.map(r => `${r.ticket_id};${r.cout};${r.asset_tag};${r.category}`)].join('\n')
  res.setHeader('Content-Type', 'text/csv')
  res.send(csv)
})
```

### API (option B — front only)
```jsx
const exportCsv = () => {
  const header = 'ticket_id;cout;asset_tag;category\n'
  const body = rows.map(r => `${r.ticket_id};${r.cout};${r.asset_tag};${r.category}`).join('\n')
  const blob = new Blob([header + body], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'couts.csv'
  a.click()
}
```

### Stratégie rapide (15 min)
Option B (front only) = plus rapide en examen.

---

## SUJET PROBABLE 9 — Validation coût min/max

### Énoncé type
> « Le coût à la fermeture doit être entre 10 et 10000. »

### Concepts
- Validation backend (obligatoire) + front (confort)

### Fichiers
- `server/services/tickets/updateTicketStatus.js`

### Code
```js
if (closureCost < 10 || closureCost > 10000) {
  throw new Error('Le coût doit être entre 10 et 10000')
}
```

### Pièges
- Validation seulement front → le prof teste avec curl

### Stratégie rapide (5 min)
2 lignes dans le service existant.

---

## SUJET PROBABLE 10 — Dialogue sur autre transition Kanban

### Énoncé type
> « Quand un ticket passe de New directement à Closed, demandez une raison. »

### Concepts
- Même pattern que Examen 1/2 : intercepter `sourceStatus` + `destStatus` spécifiques
- Peut être prompt ou modale

### Code Kanban
```jsx
if (sourceStatus === 'New' && destStatus === 'Closed') {
  const raison = window.prompt('Raison de fermeture directe :')
  if (!raison?.trim()) return
  // passer raison à l'API...
}
```

### Tables
```sql
ALTER TABLE tickets ADD COLUMN raison_fermeture TEXT;
```

### Stratégie rapide
Copier le pattern Examen 1 en changeant la condition de transition.

---

## SUJET PROBABLE 11 — Afficher coût partout

### Énoncé type
> « Affichez le coût sur la fiche ticket, la liste tickets et la modale Kanban. »

### Concepts
- Affichage conditionnel : `{ticket.cout != null && <p>Coût : {ticket.cout}</p>}`
- Pas de backend si cout existe déjà

### Composants
- `src/pages/TicketDetail.jsx`
- `src/pages/TicketList.jsx`
- `src/frontoffice/Kanban.jsx` (modale détail)

### Stratégie rapide (10 min)
3 fichiers, JSX seulement.

---

## SUJET PROBABLE 12 — Tri colonnes

### Énoncé type
> « Permettez de trier le tableau des coûts en cliquant sur une colonne. »

### Concepts
- `useState(triCol, triAsc)` + `.sort()` + onClick sur `<th>`

### Composants
- `src/pages/CostTable.jsx`

### Code
```jsx
const [triCol, setTriCol] = useState('ticket_id')
const [triAsc, setTriAsc] = useState(true)

const rowsTries = [...rows].sort((a, b) => {
  const r = String(a[triCol]).localeCompare(String(b[triCol]))
  return triAsc ? r : -r
})
```

### Stratégie rapide (10 min)
RECETTE 3 adaptée à CostTable.

---

## SUJET PROBABLE 13 — Colonne serial assets

### Énoncé type
> « Ajoutez la colonne Numéro de série au tableau des assets. »

### Fichiers
1. `server/services/assets/listAssets.js` — mapAssetRow + serial
2. `src/frontoffice/AssetsList.jsx` — th + td

### Stratégie rapide (10 min)
RECETTE 2 dans `RECETTES-EXAMEN.md`.

---

## SUJET PROBABLE 14 — Historique statuts (table dédiée)

### Énoncé type
> « Enregistrez chaque changement de statut dans une table historique. »

### Tables (nouvelle)
```sql
CREATE TABLE ticket_status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER NOT NULL,
  old_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  changed_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);
```

### Concepts
- INSERT dans historique à chaque updateTicketStatus
- Nouvelle route GET `/tickets/:id/history`

### Fichiers
1. `server/db/sqlite.js` — createTable + insertHistory
2. `server/services/tickets/updateTicketStatus.js` — insert après update
3. `server/routes/tickets.js` — GET history
4. `src/pages/TicketDetail.jsx` — afficher historique

### Pièges
- Oublier FOREIGN KEY + CASCADE
- Route history vs route :id (ordre des routes)

### Stratégie rapide (45 min)
Sujet le plus long — garde-le pour la fin si le prof le propose.

---

# PLAN RÉVISION 48H

## J-2 (2h)

| Durée | Action |
|---|---|
| 30 min | Relire `Aleat1_et_2_examen.md` en entier |
| 30 min | Refaire de mémoire la chaîne « ajouter un champ ticket » (5 fichiers) |
| 30 min | Refaire le flux Kanban Closed (prompt + API) sans regarder |
| 30 min | Refaire le flux Réouverture/Annulation sans regarder |

## J-1 (2h)

| Durée | Action |
|---|---|
| 20 min | RECETTE 8 (supprimer ticket) |
| 20 min | RECETTE 12 (filtrer tickets) |
| 20 min | RECETTE 13 (stats GROUP BY) |
| 20 min | RECETTE 1 (pagination) |
| 20 min | Tester curl : `/api/tickets`, `/api/ticket-costs`, PUT status |
| 20 min | Carte architecture : quel fichier pour quoi |

## Jour J (avant l'exam)

```
□ npm run dev:server fonctionne
□ npm run dev fonctionne
□ DB Browser FERMÉ
□ RECETTES-EXAMEN.md + Aleat1_et_2_examen.md ouverts
□ Je sais où est GET /tickets (import.js)
□ Je sais faire voyager une donnée sur 5 fichiers
```

---

# ARBRE DE DÉCISION

```
Le prof demande...
│
├─ "Quand le statut change..." ──────────────► Kanban.jsx + updateTicketStatus.js
│   ├─ "...demander une info" ───────────────► + colonne SQLite + prompt/modale
│   ├─ "...additionner" ─────────────────────► lire existing.cout + additionner
│   └─ "...supprimer une info" ──────────────► forceCout = true, cout = null
│
├─ "Nouvelle page..." ───────────────────────► X.jsx + App.jsx + BackofficeLayout
│   └─ "...avec des données" ────────────────► + route API + service + client.js
│
├─ "Ajouter un champ..." ─────────────────────► 5 fichiers (sqlite, service, route, form, detail)
│
├─ "Filtrer / trier / paginer..." ───────────► 1 fichier React (souvent)
│
├─ "Supprimer..." ───────────────────────────► DELETE route + sqlite + bouton confirm
│
├─ "Compter / statistiques..." ───────────────► GROUP BY sqlite + route + dashboard
│
├─ "Tableau avec catégorie asset..." ────────► ticketCosts pattern (SQLite + Snipe-IT)
│
└─ "Export CSV..." ──────────────────────────► Blob front OU route CSV backend
```

---

# RAPPEL ARCHITECTURE (à avoir sous les yeux)

```
GET  /api/tickets           → routes/import.js      ⚠️
GET  /api/tickets/:id       → routes/import.js      ⚠️
POST /api/tickets           → routes/tickets.js
PUT  /api/tickets/:id/status → routes/tickets.js
GET  /api/ticket-costs      → routes/tickets.js
GET  /api/assets            → routes/assets.js
GET  /api/kanban/settings   → routes/kanban.js
DELETE /api/reset           → routes/reset.js
```

```
SQLite tables :
  tickets          (id, status, cout, titre, priority, ...)
  ticket_assets    (ticket_id, asset_tag)
  kanban_settings  (status, label_mg, background_color)
```

```
Pages frontoffice (public) :
  /frontoffice/assets
  /frontoffice/kanban
  /frontoffice/create-ticket

Pages backoffice (protégées) :
  /dashboard
  /tickets
  /tickets/:id
  /cost-table
  /kanban-settings
  /import
  /reset-data
```

---

# EN CAS DE PANIQUE PENDANT L'EXAMEN

1. **Lis l'énoncé** → identifie : Kanban ? Nouvelle page ? Nouveau champ ? Stats ?
2. **Ouvre l'arbre de décision** ci-dessus
3. **Liste les fichiers** avant de coder
4. **Backend d'abord** (sqlite → service → route) puis **front** (client → composant)
5. **Teste avec curl** avant d'aller sur le navigateur
6. **Ctrl+S** après chaque fichier
7. Si bloqué 10 min → fais la version **front only** (mock) puis branche l'API

---

# LIENS ENTRE DOCUMENTS

| Document | Usage |
|---|---|
| `RECETTES-EXAMEN.md` | recettes pas-à-pas générales (1 à 18) |
| `Aleat1_et_2_examen.md` | révision examens 1 et 2 (coûts) |
| `Preparation_Prochain_Examen.md` | ce fichier — anticipation |
| `GUIDE-EXAMEN.md` | théorie React/Node/SQLite/Snipe-IT |
| `demarrage-serveurs.txt` | lancer les serveurs |
