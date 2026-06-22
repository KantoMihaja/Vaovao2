# Import Kanban par CSV — Documentation pédagogique

Ce document explique comment remplacer le drag & drop du Kanban par un **import CSV de mouvements**, en réutilisant la même logique métier que le Kanban classique (`updateTicketStatus`).

---

## 1. Objectif

Au lieu de glisser-déposer les cartes sur le Kanban, l'utilisateur importe un fichier CSV avec 3 colonnes :

| Colonne     | Rôle |
|-------------|------|
| `ticket`    | Id SQLite du ticket (ex. `8`, `9`, `10`) |
| `mouvement` | Action à appliquer (`ouverture`, `fermeture`, `reouverture`, `annulation`, ou statut Kanban) |
| `valeur`    | Coût si fermeture ou réouverture |

**Exemple de fichier `mouvement.csv` :**

```csv
ticket,mouvement,valeur
8,ouverture,
9,fermeture,150
10,reouverture,30
```

**Principe :** chaque ligne du CSV appelle la même fonction backend que le drag & drop Kanban → `updateTicketStatus()`.

---

## 2. Fichiers créés ou modifiés

| Fichier | Rôle |
|---------|------|
| `src/frontoffice/KanbanImport.jsx` | Page React : sélection CSV, aperçu tableau, import |
| `src/frontoffice/Kanban.css` | Styles aperçu + résultats |
| `src/api/client.js` | Fonction `importMouvementKanbanCsv()` |
| `src/App.jsx` | Route `/frontoffice/kanban/import` |
| `server/routes/import.js` | Route `POST /api/import-kanban-mouvements` |
| `server/services/import/parseKanbanMouvementsCsv.js` | Parse et normalise le CSV |
| `server/services/import/importKanbanMouvements.js` | Applique les mouvements ligne par ligne |

**Fichier réutilisé sans modification :**

- `server/services/tickets/updateTicketStatus.js` — logique fermeture / réouverture / coûts

---

## 3. Flux complet

```
Utilisateur sélectionne mouvement.csv
        ↓
React (PapaParse) → aperçu tableau avant import
        ↓
Clic « Importer les mouvements »
        ↓
POST /api/import-kanban-mouvements  (FormData + fichier)
        ↓
parseKanbanMouvementsCsvBuffer()  → lignes normalisées
        ↓
importKanbanMouvementsFromCsv()   → pour chaque ligne :
        ↓
updateTicketStatus(id, status, cout, reopenAction)
        ↓
SQLite tickets + ticket_costs mis à jour
        ↓
Réponse JSON : updated / skipped / errors + détails par ligne
```

---

## 4. Étape 1 — Page React `KanbanImport.jsx`

### Avant

Le fichier n'existait pas. Le Kanban ne proposait que le drag & drop.

### Après

Page complète avec :
- sélection du fichier CSV
- **aperçu tableau** avant import (PapaParse, comme `TicketImport.jsx`)
- envoi au backend
- affichage du résultat (mis à jour / ignorés / erreurs par ligne)

```jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Papa from 'papaparse'
import FrontofficeLayout from '../components/FrontofficeLayout'
import { importMouvementKanbanCsv } from '../api/client'
import './Kanban.css'

const EXPECTED_COLUMNS = ['ticket', 'mouvement', 'valeur']

function normalizeHeader(header) {
  return header.replace(/^\uFEFF/, '').trim().toLowerCase()
}

function parseCsvFile(selectedFile) {
  return new Promise((resolve, reject) => {
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      transformHeader: normalizeHeader,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors[0].message))
          return
        }
        const rows = results.data.filter((row) =>
          Object.values(row).some((value) => String(value ?? '').trim() !== ''),
        )
        if (rows.length === 0) {
          reject(new Error('Le fichier CSV ne contient aucune ligne de données'))
          return
        }
        const headers = results.meta.fields ?? Object.keys(rows[0])
        resolve({ headers, rows })
      },
      error: (err) => reject(err),
    })
  })
}

export default function KanbanImport() {
  const [fichierCsv, setFichierCsv] = useState(null)
  const [apercu, setApercu] = useState(null)
  const [importing, setImporting] = useState(false)
  const [resultatImport, setResultatImport] = useState(null)

  const gererSelectionFichier = async (event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setFichierCsv(selectedFile)
    setApercu(null)
    if (!selectedFile) return
    const parsed = await parseCsvFile(selectedFile)
    setApercu(parsed)
  }

  const gererImportCsv = async (event) => {
    event.preventDefault()
    const data = await importMouvementKanbanCsv(fichierCsv)
    setResultatImport(data)
  }

  return (
    <FrontofficeLayout title="Import Mouvement">
      {/* input file + aperçu tableau + bouton import + résultats */}
    </FrontofficeLayout>
  )
}
```

**Extrait JSX — aperçu tableau :**

```jsx
{apercu && (
  <div className="kanban-import-preview">
    <h3>Aperçu du CSV</h3>
    <table className="kanban-import-table">
      <thead>
        <tr>
          <th>#</th>
          {apercu.headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {apercu.rows.map((row, index) => (
          <tr key={`mouvement-row-${index}`}>
            <td>{index + 1}</td>
            {apercu.headers.map((header) => (
              <td key={`${index}-${header}`}>{row[header] ?? ''}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <button type="submit">Importer les mouvements</button>
  </div>
)}
```

---

## 5. Étape 2 — Client API `src/api/client.js`

### Avant

Pas de fonction d'appel API pour l'import Kanban.

### Après

Même modèle que `importTicketsCsv()` :

```js
export async function importMouvementKanbanCsv(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/import-kanban-mouvements', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return response.data
}
```

---

## 6. Étape 3 — Route Express `server/routes/import.js`

### Avant

Seules les routes `/import-assets` et `/import-tickets` existaient.

### Après

```js
import { importKanbanMouvementsFromCsv } from '../services/import/importKanbanMouvements.js'

router.post('/import-kanban-mouvements', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Aucun fichier CSV fourni (champ "file" requis)',
    })
  }

  const results = await importKanbanMouvementsFromCsv(req.file.buffer)

  return res.json({
    success: true,
    message: `Import mouvements terminé : ${results.updated} mis à jour, ${results.skipped} ignoré(s), ${results.errors} erreur(s)`,
    ...results,
  })
})
```

---

## 7. Étape 4 — Parser CSV `parseKanbanMouvementsCsv.js`

### Avant

Fichier absent.

### Après

```js
import { parseCsvBuffer, validateCsvRows } from './parseCsv.js'

const REQUIRED_COLUMNS = ['ticket', 'mouvement']

function parseValeur(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null
  }
  const normalized = String(value).trim().replace(',', '.')
  const amount = Number(normalized)
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Valeur invalide : "${value}"`)
  }
  return amount
}

export function normalizeMouvement(value) {
  const raw = String(value ?? '').trim().toLowerCase()

  if (raw === 'fermeture' || raw === 'fermer' || raw === 'close') {
    return { type: 'status', status: 'Closed' }
  }
  if (raw === 'ouverture' || raw === 'ouvrir' || raw === 'open') {
    return { type: 'status', status: 'In Progress' }
  }
  if (raw === 'reouverture') {
    return { type: 'reopen', action: 'reouverture', status: 'In Progress' }
  }
  if (raw === 'annulation') {
    return { type: 'reopen', action: 'annulation', status: 'In Progress' }
  }
  if (raw === 'new' || raw.includes('nouveau')) {
    return { type: 'status', status: 'New' }
  }
  if (raw.includes('progress') || raw.includes('cours')) {
    return { type: 'status', status: 'In Progress' }
  }
  if (raw === 'closed' || raw.includes('clos') || raw.includes('termin')) {
    return { type: 'status', status: 'Closed' }
  }

  throw new Error(`Mouvement invalide : "${value}"`)
}

export function normalizeMouvementRow(row) {
  return {
    ticketRef: String(row.ticket ?? '').trim(),
    mouvement: normalizeMouvement(row.mouvement),
    valeur: parseValeur(row.valeur),
  }
}

export async function parseKanbanMouvementsCsvBuffer(buffer) {
  const rows = await parseCsvBuffer(buffer)
  validateCsvRows(rows, REQUIRED_COLUMNS)
  return rows.map(normalizeMouvementRow)
}
```

**Correspondance `mouvement` → statut Kanban :**

| Valeur CSV    | Statut cible  | `valeur` requise ? |
|---------------|---------------|-------------------|
| `ouverture`   | In Progress   | Non |
| `fermeture`   | Closed        | Oui (coût) |
| `reouverture` | In Progress   | Oui (coût additionnel) |
| `annulation`  | In Progress   | Non |
| `New`         | New           | Non |
| `In Progress` | In Progress   | Non |
| `Closed`      | Closed        | Oui (coût) |

---

## 8. Étape 5 — Service import `importKanbanMouvements.js`

### Avant

Fichier absent.

### Après

Le ticket est identifié par **id SQLite** (colonne `ticket` du CSV).

```js
import { getTicketById } from '../../db/sqlite.js'
import { updateTicketStatus } from '../tickets/updateTicketStatus.js'
import { parseKanbanMouvementsCsvBuffer } from './parseKanbanMouvementsCsv.js'

async function resolveTicket(ticketRef) {
  if (!/^\d+$/.test(ticketRef)) {
    return null
  }
  return getTicketById(Number(ticketRef))
}

function resolveReopenParams(existingStatus, targetStatus, mouvement, valeur) {
  if (targetStatus === 'Closed') {
    return { cout: valeur, reopenAction: null }
  }

  if (existingStatus !== 'Closed' || targetStatus !== 'In Progress') {
    return { cout: null, reopenAction: null }
  }

  if (mouvement.type === 'reopen') {
    return {
      cout: mouvement.action === 'reouverture' ? valeur : null,
      reopenAction: mouvement.action,
    }
  }

  if (valeur != null) {
    return { cout: valeur, reopenAction: 'reouverture' }
  }

  return { cout: null, reopenAction: 'annulation' }
}

async function importMouvementRow(row, lineNumber) {
  const ticket = await resolveTicket(row.ticketRef)
  const targetStatus = row.mouvement.status
  const { cout, reopenAction } = resolveReopenParams(
    ticket.status, targetStatus, row.mouvement, row.valeur,
  )

  const updatedTicket = await updateTicketStatus(
    ticket.id, targetStatus, cout, reopenAction,
  )

  return {
    status: 'updated',
    line: lineNumber,
    ticket_id: ticket.id,
    to_status: updatedTicket.status,
  }
}

export async function importKanbanMouvementsFromCsv(buffer) {
  const rows = await parseKanbanMouvementsCsvBuffer(buffer)
  const results = { total: rows.length, updated: 0, skipped: 0, errors: 0, details: [] }

  for (let index = 0; index < rows.length; index += 1) {
    const lineNumber = index + 2
    try {
      const result = await importMouvementRow(rows[index], lineNumber)
      results.details.push(result)
      if (result.status === 'updated') results.updated += 1
      else if (result.status === 'skipped') results.skipped += 1
    } catch (error) {
      results.errors += 1
      results.details.push({ status: 'error', line: lineNumber, message: error.message })
    }
  }

  return results
}
```

---

## 9. Étape 6 — Route React `src/App.jsx`

### Avant

```jsx
<Route path="/frontoffice/kanban" element={<Kanban />} />
```

### Après

```jsx
import KanbanImport from './frontoffice/KanbanImport'

<Route path="/frontoffice/kanban" element={<Kanban />} />
<Route path="/frontoffice/kanban/import" element={<KanbanImport />} />
```

**URL :** `http://localhost:5173/frontoffice/kanban/import`

---

## 10. Étape 7 — Styles CSS `Kanban.css`

### Avant

Pas de styles pour la page import.

### Après

```css
.kanban-import-preview { display: flex; flex-direction: column; gap: 1rem; margin-top: 1.25rem; }
.kanban-import-table { width: 100%; border-collapse: collapse; }
.kanban-import-table th { background: rgba(14, 165, 233, 0.08); font-weight: 600; }
.kanban-import-detail-error { color: #dc2626; }
.kanban-import-detail-updated { color: #15803d; }
.kanban-import-detail-skipped { color: var(--text); }
```

---

## 11. Réutilisation de `updateTicketStatus`

L'import réutilise le service Kanban existant :

```js
export async function updateTicketStatus(ticketId, status, cout = null, reopenAction = null) {
  if (trimmedStatus === 'Closed') {
    const closureCost = normalizeCout(cout, { required: true })
    newCout = closureCost
  } else if (trimmedStatus === 'In Progress' && existing.status === 'Closed') {
    if (trimmedReopenAction === 'annulation') {
      newCout = null
    } else {
      additionalReopenCost = normalizeCout(cout, { required: true })
      newCout = (Number(existing.cout) || 0) + additionalReopenCost
    }
  }
}
```

**Équivalence drag & drop ↔ CSV :**

| Action Kanban | Ligne CSV |
|---------------|-----------|
| New → In Progress | `8,ouverture,` |
| In Progress → Closed (coût 150) | `9,fermeture,150` |
| Closed → In Progress + réouverture +30 | `10,reouverture,30` |
| Closed → In Progress + annulation | `10,annulation,` |

---

## 12. Comment tester

1. Démarrer les serveurs :
   ```bash
   npm run dev:server
   npm run dev
   ```

2. Récupérer les ids SQLite des tickets :
   ```bash
   curl http://localhost:3001/api/tickets
   ```

3. Créer `mouvement.csv` :
   ```csv
   ticket,mouvement,valeur
   8,ouverture,
   9,fermeture,150
   10,reouverture,30
   ```

4. Ouvrir `http://localhost:5173/frontoffice/kanban/import`

5. Sélectionner le fichier → vérifier l'aperçu tableau

6. Cliquer **Importer les mouvements**

7. Vérifier le Kanban : `http://localhost:5173/frontoffice/kanban`

---

## 13. Ordre de développement

1. Créer `parseKanbanMouvementsCsv.js`
2. Créer `importKanbanMouvements.js` (appelle `updateTicketStatus`)
3. Ajouter route `POST /import-kanban-mouvements` dans `import.js`
4. Ajouter `importMouvementKanbanCsv()` dans `client.js`
5. Créer `KanbanImport.jsx` (aperçu + import)
6. Ajouter styles dans `Kanban.css`
7. Ajouter route dans `App.jsx`
8. Tester avec un CSV utilisant les ids SQLite

---

## 14. Résumé

L'import Kanban par CSV fonctionne en :

1. Parsant un fichier `ticket,mouvement,valeur`
2. Affichant un aperçu tableau avant import (PapaParse côté React)
3. Envoyant le fichier au backend via `FormData`
4. Appliquant chaque ligne avec `updateTicketStatus()` — même logique que le drag & drop
5. Identifiant les tickets par **id SQLite**
6. Retournant un rapport : mis à jour / ignorés / erreurs par ligne
