# TODO — Jour d'examen NewAPP

> Ouvre ce fichier **dès le début de l'exam** et coche au fur et à mesure.
> Garde aussi ouverts : `RECETTES-EXAMEN.md`, `Aleat1_et_2_examen.md`, `Preparation_Prochain_Examen.md`

---

## AVANT DE COMMENCER (5 min)

- [ ] Lire **tout** l'énoncé une fois sans coder
- [ ] Surligner : nouvelle **page** ? nouveau **champ** ? règle **Kanban** ? **stats** ?
- [ ] Noter le sujet ci-dessous
- [ ] Lancer les serveurs (voir section Démarrage)
- [ ] Fermer **DB Browser** (éviter `SQLITE_BUSY`)
- [ ] Vérifier que `http://localhost:5173` et `http://localhost:3001/api/health` répondent

### Mon sujet d'examen (à remplir)

```
Date :
Énoncé (copier les points principaux) :

1.

2.

3.

Fichiers que je pense devoir toucher :
-
-
-
```

---

## DÉMARRAGE SERVEURS

**Terminal 1 — Backend**
```bash
cd f:\DOSSIERS6\EVAL4\newapp
npm run dev:server
```
Attendre : `NewAPP backend démarré sur http://localhost:3001`

**Terminal 2 — Frontend**
```bash
cd f:\DOSSIERS6\EVAL4\newapp
npm run dev
```
Attendre : `http://localhost:5173`

- [ ] Backend OK
- [ ] Frontend OK

---

## ÉTAPE 0 — CLASSER LE SUJET (2 min)

Coche **UNE** catégorie principale (ou plusieurs si combiné) :

- [ ] **A** — Kanban / changement de statut + dialogue
- [ ] **B** — Nouveau champ ticket (création + affichage)
- [ ] **C** — Nouvelle page + API
- [ ] **D** — Liste : filtre / tri / pagination
- [ ] **E** — Supprimer / modifier un ticket
- [ ] **F** — Stats / dashboard (GROUP BY)
- [ ] **G** — Tableau coûts / catégories (comme Examen 1)
- [ ] **H** — Réouverture / annulation coût (comme Examen 2)
- [ ] **I** — Autre : _______________

**Doc à ouvrir en priorité :**
| Catégorie | Document | Section |
|---|---|---|
| A, G, H | `Aleat1_et_2_examen.md` | Examen 1 ou 2 |
| B | `RECETTES-EXAMEN.md` | Recette 10 + 11 |
| C | `RECETTES-EXAMEN.md` | Recette 5 ou 6 |
| D | `RECETTES-EXAMEN.md` | Recette 1, 3 ou 12 |
| E | `RECETTES-EXAMEN.md` | Recette 4 ou 8 |
| F | `RECETTES-EXAMEN.md` | Recette 13 |
| Anticipation | `Preparation_Prochain_Examen.md` | Fiche sujet probable |

---

## WORKFLOW GÉNÉRAL (toujours dans cet ordre)

### Si le sujet touche le BACKEND (`server/`)

```
1. sqlite.js        → colonne / table / requête
2. service/         → logique métier + validation
3. routes/          → GET / POST / PUT / DELETE
4. ⚠️ REDÉMARRER    → Ctrl+C puis npm run dev:server
5. TEST CURL        → avant de toucher le front
```

- [ ] sqlite.js modifié
- [ ] service modifié
- [ ] route modifiée
- [ ] backend redémarré
- [ ] curl testé OK

### Si le sujet touche le FRONT (`src/`)

```
1. client.js        → fetchX / createX / updateX
2. page .jsx        → UI + state + handlers
3. App.jsx          → route (si nouvelle page)
4. Layout           → lien menu (si nouvelle page)
5. Ctrl+S           → sauvegarder TOUS les fichiers
6. Ctrl+Shift+R     → recharger le navigateur
```

- [ ] client.js modifié
- [ ] composant modifié
- [ ] route/menu (si besoin)
- [ ] fichiers sauvegardés (pas de point • sur les onglets)
- [ ] page testée dans le navigateur

---

## CHECKLIST PAR TYPE DE SUJET

### A — Kanban + dialogue (statut → saisie)

- [ ] `src/frontoffice/Kanban.jsx` — intercepter le bon couple source/dest
- [ ] `window.prompt` ou modale React selon l'énoncé
- [ ] `let maVariable = null` **avant** le `if` (pas dedans !)
- [ ] `src/api/client.js` — passer le paramètre extra
- [ ] `server/routes/tickets.js` — lire req.body
- [ ] `server/services/tickets/updateTicketStatus.js` — validation
- [ ] `server/db/sqlite.js` — UPDATE avec la colonne
- [ ] Tester : glisser le ticket → dialogue → vérifier en base

**Transition à repérer :**
- [ ] → Closed (coût obligatoire) → voir Examen 1
- [ ] Closed → In Progress (réouverture/annulation) → voir Examen 2
- [ ] Autre : _______________

---

### B — Nouveau champ ticket

- [ ] `server/db/sqlite.js` — `ALTER TABLE` + `insertTicket`
- [ ] `server/services/tickets/createTicket.js`
- [ ] `server/routes/tickets.js` — POST body
- [ ] `src/frontoffice/CreateTicket.jsx` — EMPTY_FORM + input
- [ ] `src/pages/TicketDetail.jsx` — afficher le champ
- [ ] Backend redémarré
- [ ] Créer un ticket test → voir le champ sur la fiche

**Nom du champ :** _______________

---

### C — Nouvelle page

- [ ] Créer `src/pages/MaPage.jsx`
- [ ] Créer `src/pages/MaPage.css` (optionnel)
- [ ] `src/App.jsx` — Route + ProtectedRoute si backoffice
- [ ] `BackofficeLayout.jsx` ou `FrontofficeLayout.jsx` — NavLink
- [ ] Si données API : service + route + `client.js`
- [ ] Tester l'URL directement

**URL :** `/_______________`
**Menu :** _______________

---

### D — Filtre / tri / pagination (souvent 1 seul fichier)

- [ ] Identifier la page : TicketList ? AssetsList ? CostTable ?
- [ ] `useState` pour filtre / page / tri
- [ ] `.filter()` / `.sort()` / `.slice()` sur le tableau
- [ ] Afficher la bonne variable (pas l'ancienne !)
- [ ] Pas besoin de backend si filtre côté React

**Fichier :** _______________

---

### E — Supprimer un ticket

- [ ] `server/db/sqlite.js` — `deleteTicket(id)`
- [ ] `server/routes/tickets.js` — `router.delete`
- [ ] `src/api/client.js` — `deleteTicket`
- [ ] Page avec bouton + `window.confirm`
- [ ] Backend redémarré
- [ ] Test : supprimer → disparaît de la liste

---

### F — Stats dashboard

- [ ] `server/db/sqlite.js` — `SELECT ... GROUP BY`
- [ ] Route avec nom **sans conflit** (pas `/tickets/stats` → utiliser `/ticket-stats/...`)
- [ ] `src/api/client.js`
- [ ] `src/pages/Dashboard.jsx`
- [ ] curl testé

**Stat demandée :** _______________

---

## TESTS OBLIGATOires AVANT DE RENDRE

### API (curl ou navigateur)

```bash
curl http://localhost:3001/api/tickets
curl http://localhost:3001/api/ticket-costs
curl http://localhost:3001/api/health
```

- [ ] Mon endpoint fonctionne : `curl http://localhost:3001/api/_______________`

### Interface

- [ ] Cas normal testé (ex. fermer ticket avec coût)
- [ ] Cas annulation testé (fermer le prompt → rien ne change)
- [ ] Cas erreur testé (valeur invalide → message d'erreur)
- [ ] Rechargement F5 → données persistées (preuve SQLite)

### Technique

- [ ] Aucune erreur rouge dans la console (F12)
- [ ] Aucune erreur dans le terminal backend
- [ ] Tous les fichiers **sauvegardés** (Ctrl+S)

---

## PIÈGES — VÉRIFIER AVANT DE RENDRE

- [ ] J'ai fait **Ctrl+S** sur chaque fichier modifié
- [ ] J'ai **redémarré le backend** après chaque modif `server/`
- [ ] DB Browser est **fermé**
- [ ] Statuts exacts : `New`, `In Progress`, `Closed`
- [ ] `GET /tickets` est dans **`routes/import.js`** (pas tickets.js)
- [ ] Route stats pas en conflit avec `/tickets/:id`
- [ ] Variable déclarée **avant** le `if` si utilisée après
- [ ] J'affiche la **nouvelle** variable (pas l'ancienne)

---

## SI ÇA NE MARCHE PAS (débogage 4 étapes)

1. **Où ça casse ?**
   - [ ] Console navigateur (F12)
   - [ ] Terminal backend

2. **L'API seule marche ?**
   ```bash
   curl -X PUT http://localhost:3001/api/tickets/1/status -H "Content-Type: application/json" -d "{\"status\":\"Closed\",\"cout\":100}"
   ```

3. **La donnée voyage ?**
   - [ ] Ajouter `console.log(req.body)` dans la route
   - [ ] Vérifier sqlite avec une requête

4. **Basique**
   - [ ] Fichier sauvegardé ?
   - [ ] Backend redémarré ?
   - [ ] Ctrl+Shift+R ?

---

## MON AVANCEMENT (à remplir pendant l'exam)

| Heure | Fait | Reste |
|---|---|---|
| | | |
| | | |
| | | |
| | | |

### Bloquages rencontrés

```
1.

2.

Solution trouvée :
```

---

## RAPPEL FICHIERS — OÙ CHERCHER QUOI

| Je dois… | Fichier |
|---|---|
| Dialogue drag Kanban | `src/frontoffice/Kanban.jsx` |
| Créer ticket (form) | `src/frontoffice/CreateTicket.jsx` |
| Liste tickets | `src/pages/TicketList.jsx` |
| Fiche ticket | `src/pages/TicketDetail.jsx` |
| Tableau coûts | `src/pages/CostTable.jsx` |
| Dashboard | `src/pages/Dashboard.jsx` |
| Appels API front | `src/api/client.js` |
| Routes pages | `src/App.jsx` |
| Menu backoffice | `src/components/BackofficeLayout.jsx` |
| POST / PUT ticket | `server/routes/tickets.js` |
| GET /tickets | `server/routes/import.js` ⚠️ |
| Logique création | `server/services/tickets/createTicket.js` |
| Logique statut/coût | `server/services/tickets/updateTicketStatus.js` |
| Tableau coûts calc | `server/services/tickets/ticketCosts.js` |
| Base SQLite | `server/db/sqlite.js` |
| Assets Snipe-IT | `server/services/assets/listAssets.js` |

---

## COMMANDES UTILES

```bash
# Démarrer
npm run dev:server
npm run dev

# Tester API
curl http://localhost:3001/api/tickets
curl http://localhost:3001/api/ticket-costs

# Redémarrer backend après modif server/
# Ctrl+C dans le terminal backend, puis :
npm run dev:server
```

---

## CHECKLIST FINALE — JE RENDS QUAND :

- [ ] Tous les points de l'énoncé sont faits
- [ ] Testé dans le navigateur
- [ ] Testé au moins 1 endpoint avec curl
- [ ] Pas d'erreur rouge F12 / terminal
- [ ] Tous les fichiers sauvegardés
- [ ] Je peux expliquer oralement la chaîne : front → API → service → SQLite

**Bonne chance.**
