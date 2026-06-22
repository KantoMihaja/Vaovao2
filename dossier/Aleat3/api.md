La documentation officielle de l'API Snipe-IT (hébergée sur ReadMe) liste l'intégralité des points d'accès (endpoints) organisés par grandes catégories d'actifs et d'administration.

Voici la liste complète et exhaustive de toutes les routes de l'API REST JSON de Snipe-IT (version actuelle `v1`) que tu trouveras sur leur portail de référence. Toutes les routes commencent par le préfixe de ton instance locale : `https://ton-snipeit-local/api/v1/`.

---

### 📦 1. Hardware / Assets (Le Matériel)

C'est la partie principale pour gérer les machines, serveurs, téléphones, etc.

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/hardware` | Lister tous les actifs (avec filtres, recherche et pagination) |
| **POST** | `/hardware` | Créer un nouvel actif |
| **GET** | `/hardware/{id}` | Récupérer les détails d'un actif spécifique |
| **PUT/PATCH** | `/hardware/{id}` | Modifier/Mettre à jour un actif |
| **DELETE** | `/hardware/{id}` | Supprimer un actif |
| **POST** | `/hardware/{id}/checkout` | **Assigner** un actif (à un utilisateur, un lieu ou un autre actif) |
| **POST** | `/hardware/{id}/checkin` | **Récupérer/Restituer** un actif dans le stock |
| **GET** | `/hardware/{id}/licenses` | Voir les licences associées à cet actif |
| **GET** | `/hardware/bytag/{asset_tag}` | Récupérer un actif directement via son tag d'immobilisation |
| **POST** | `/hardware/{id}/audit` | Enregistrer un audit physique pour cet actif |

---

### 👥 2. Users (Les Utilisateurs)

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/users` | Lister tous les utilisateurs |
| **POST** | `/users` | Créer un nouvel utilisateur |
| **GET** | `/users/{id}` | Récupérer le profil d'un utilisateur |
| **PUT/PATCH** | `/users/{id}` | Modifier les informations d'un utilisateur |
| **DELETE** | `/users/{id}` | Supprimer un utilisateur |
| **GET** | `/users/{id}/assets` | Lister tout le matériel actuellement assigné à cet utilisateur |
| **GET** | `/users/{id}/accessories` | Lister les accessoires assignés à l'utilisateur |
| **GET** | `/users/{id}/consumables` | Lister les consommables reçus par l'utilisateur |
| **GET** | `/users/{id}/licenses` | Lister les licences logicielles assignées à l'utilisateur |

---

### 💾 3. Licenses (Les Licences)

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/licenses` | Lister toutes les licences logicielles |
| **POST** | `/licenses` | Enregistrer une nouvelle licence |
| **GET** | `/licenses/{id}` | Voir les détails d'un contrat de licence |
| **PUT/PATCH** | `/licenses/{id}` | Mettre à jour une licence |
| **DELETE** | `/licenses/{id}` | Supprimer une licence |
| **POST** | `/licenses/{id}/checkout` | Assigner un siège (seat) de la licence à un utilisateur ou un PC |
| **POST** | `/licenses/{id}/checkin` | Libérer un siège de la licence |

---

### ⌨️ 4. Accessories (Les Accessoires)

Matériel réutilisable sans numéro de série unique obligatoire (ex: souris, claviers).

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/accessories` | Lister tous les accessoires |
| **POST** | `/accessories` | Créer un lot d'accessoires |
| **GET** | `/accessories/{id}` | Voir les détails d'un accessoire |
| **PUT/PATCH** | `/accessories/{id}` | Mettre à jour les stocks/infos |
| **DELETE** | `/accessories/{id}` | Supprimer un accessoire |
| **POST** | `/accessories/{id}/checkout` | Assigner un accessoire à un utilisateur |
| **POST** | `/accessories/{id}/checkin` | Restituer un accessoire |

---

### 🔋 5. Consumables (Les Consommables)

Articles qui s'épuisent et ne reviennent jamais (ex: cartouches d'encre, blocs-notes).

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/consumables` | Lister les consommables |
| **POST** | `/consumables` | Ajouter un nouveau consommable en stock |
| **GET** | `/consumables/{id}` | Voir la fiche d'un consommable |
| **PUT/PATCH** | `/consumables/{id}` | Modifier la fiche d'un consommable |
| **DELETE** | `/consumables/{id}` | Supprimer un consommable |
| **POST** | `/consumables/{id}/checkout` | Distribuer un consommable à un utilisateur (diminue le stock) |

---

### ⚙️ 6. Components (Les Composants)

Éléments intégrés à l'intérieur du matériel (ex: Barrettes de RAM, SSD).

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/components` | Lister tous les composants |
| **POST** | `/components` | Créer un nouveau composant en stock |
| **GET** | `/components/{id}` | Voir les détails d'un composant |
| **PUT/PATCH** | `/components/{id}` | Modifier un composant |
| **DELETE** | `/components/{id}` | Supprimer un composant |
| **POST** | `/components/{id}/checkout` | Assigner un composant à un **Asset** (ex: mettre le SSD dans le PC ID 4) |
| **POST** | `/components/{id}/checkin` | Retirer le composant de l'Asset |

---

### 🏛️ 7. Structures, Catégories et Paramètres (Endpoints de Référence)

Ces routes servent à alimenter les menus déroulants et les configurations nécessaires avant de pouvoir créer des actifs.

#### Modèles et Fabricants

* **GET / POST / PUT / DELETE** | `/models` — Gérer les modèles d'actifs (ex: MacBook Air M3)
* **GET / POST / PUT / DELETE** | `/manufacturers` — Gérer les constructeurs (ex: Apple, Dell, HP)

#### Organisation

* **GET / POST / PUT / DELETE** | `/categories` — Les catégories (Ordinateurs, Périphériques...)
* **GET / POST / PUT / DELETE** | `/locations` — Les lieux physiques (Bâtiment A, Télétravail...)
* **GET / POST / PUT / DELETE** | `/companies` — Gérer les filiales ou entreprises clientes (si multi-sociétés)
* **GET / POST / PUT / DELETE** | `/departments` — Les services internes (RH, Marketing, IT...)

#### Statuts et Fournisseurs

* **GET / POST / PUT / DELETE** | `/statuslabels` — Les labels d'état (Prêt à déployer, En réparation, Archivé)
* **GET / POST / PUT / DELETE** | `/suppliers` — Les fournisseurs auprès de qui tu achètes le matériel

---

### 📊 8. Reports & Logs (Rapports et Historique)

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/reports/activity` | Récupérer le journal d'activité global de l'application (qui a fait quoi) |
| **GET** | `/depreciations` | Consulter les profils d'amortissement comptable du matériel |

---

### 🛠️ 9. Éléments Système (Custom Fields & Paramètres)

| Méthode | Route | Description |
| --- | --- | --- |
| **GET** | `/fields` | Lister les champs personnalisés créés (Custom Fields) |
| **GET** | `/fieldsets` | Lister les groupes de champs personnalisés |
| **GET** | `/settings` | Récupérer les paramètres généraux de l'instance Snipe-IT |

---
```bash
php artisan route:list | grep api

```

Toutes les requêtes vers ces routes nécessitent l'envoi d'un Token d'authentification (Bearer Token) généré depuis l'interface web de ton Snipe-IT dans les paramètres de ton profil utilisateur.
