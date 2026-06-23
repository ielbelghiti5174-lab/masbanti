# 🧺 MASBANTI — Gestion Pressing

Application professionnelle de gestion de pressing, multi-tenant, bilingue (Français / Arabe), avec intégration WhatsApp.

---

## 🚀 Lancement rapide

```bash
pip install -r requirements.txt
python app.py
# Ouvrir http://localhost:5000
```

**Compte par défaut :**
- Identifiant : `admin`
- Mot de passe : `admin123`

---

## ✅ Fonctionnalités implémentées (v2.0)

### 1. 🎨 Nouveau logo générique
- Logo SVG professionnel (fer à repasser + vapeur + dégradé)
- Compatible mode clair et sombre
- Utilisé comme favicon et icône dans la sidebar

### 2. 📋 Type de service dans les commandes
Types disponibles :
- Lavage | Repassage | Lavage + Repassage | Teinture | Nettoyage à sec | Retouche | Autre
- Visible partout : liste, détail, historique, module retrait
- Enregistré en base sur la commande **et** chaque article

### 3. 📲 WhatsApp automatique à la réception
- Code de retrait unique généré automatiquement (6 caractères alphanumériques)
- Message pré-rempli avec nom, code, date
- Bouton d'envoi via WhatsApp Web/Desktop/Mobile

### 4. 🔑 Module Retrait
- Écran dédié "Retrait" dans la navigation
- Recherche par code unique (insensible à la casse)
- Affichage : client, articles, service, montant, statut, personne autorisée
- Bouton "Remettre la commande" avec confirmation
- Date/heure de retrait enregistrée automatiquement

### 5. 🏷️ Gestion des statuts (7 statuts)
- **Reçue** (violet) → **En cours** (jaune) → **Lavée** (bleu) → **Repassée** (indigo) → **Prête** (vert) → **Retirée** (vert clair) → **Annulée** (rouge)
- Modification depuis la liste avec confirmation
- Badges colorés sur toutes les vues

### 6. 📲 WhatsApp quand commande prête
- Notification automatique proposée lors du passage au statut "Prête"
- Bouton "📲 WhatsApp" sur chaque commande de la liste

### 7. 🏷️ Catalogue enrichi (32 articles)
**Vêtements (20):** Chemise, Polo, T-shirt, Pantalon, Jean, Costume, Veste, Blazer, Gilet, Pull, Sweat, Djellaba, Gandoura, Caftan, Takchita, Robe, Jupe, Short, Manteau, Doudoune

**Linge (8):** Drap simple, Drap double, Housse de couette, Taie d'oreiller, Couverture, Couette, Rideau, Nappe

**Divers (4):** Tapis, Tapis berbère, Coussin, Housse canapé

### 8. 🌍 Support bilingue Français / Arabe
- Sélecteur FR / عربي dans la sidebar
- Interface RTL complète en arabe
- Traduction : menus, formulaires, statuts, services, messages WhatsApp
- Préférences mémorisées (localStorage)
- Police adaptée en arabe

### 9. ⏰ Rappels automatiques 30 jours
- Commandes "Prêtes" non retirées après 30 jours
- Compteur dans le tableau de bord
- Module "Rappels" avec messages WhatsApp pré-remplis
- Messages disponibles en FR et AR

### 10. 🚨 Alertes 90 jours
- Alerte rouge pour commandes non retirées après 90 jours
- Compteur spécifique dans le dashboard
- Bannière d'alerte rouge si alertes actives
- Messages WhatsApp d'avertissement de responsabilité

### 11. 📊 Tableau de bord complet
- Commandes reçues, en cours, prêtes, retirées
- Rappels 30j et alertes 90j
- CA du jour et du mois
- Tableau des zones avec commandes par zone

### 12. 📚 Historique avec filtres et export
- Filtres : par date, client/téléphone, statut
- Colonnes : N° commande, client, téléphone, service, dépôt, prévu, retrait, montant, code, statut
- **Export PDF** : impression navigateur
- **Export Excel/CSV** : téléchargement direct avec BOM UTF-8

### 13. 🌙 Mode sombre
- Toggle dans la sidebar
- Préférence mémorisée

---

## 🗄️ Base de données

SQLite (local) ou PostgreSQL (Railway). Migrations idempotentes dans `models/database.py`.

**Nouvelles colonnes ajoutées :**
- `orders.service_type` (TEXT, default 'lavage_repassage')
- `orders.authorized_person_name` (TEXT)
- `orders.authorized_person_relation` (TEXT)
- `order_items.service_type` (TEXT)

---

## 🔧 Technologies

| Couche | Technologie |
|--------|-------------|
| Backend | Python 3.x + Flask |
| Base de données | SQLite / PostgreSQL |
| Frontend | HTML5 + CSS3 + JavaScript vanilla |
| WhatsApp | Liens wa.me (Web/Desktop/Mobile) |
| Déploiement | Railway (Gunicorn via Procfile) |

---

## 📁 Structure du projet

```
pressing_project/
├── app.py                    # Point d'entrée Flask
├── controllers/
│   ├── auth_controller.py    # Authentification
│   ├── order_controller.py   # Commandes, retrait, rappels
│   └── sms_controller.py     # Messages WhatsApp (FR + AR)
├── models/
│   ├── database.py           # Init DB, migrations, seed catalogue
│   ├── order.py              # Modèle commande + statuts
│   ├── catalog.py            # Catalogue articles
│   ├── user.py               # Utilisateurs
│   └── zone.py               # Zones
├── views/templates/
│   ├── index.html            # Application principale (SPA)
│   └── login.html            # Page connexion
├── static/
│   ├── css/main.css          # Styles + RTL + dark mode
│   ├── js/app.js             # Logique frontend + i18n
│   └── images/logo.svg       # Logo SVG générique
├── migrations/
│   ├── 001_saas_multi_tenant.sql
│   └── 002_pressing_manager_features.sql
└── README.md
```

---

## 🌐 Déploiement Railway

1. Pousser sur GitHub
2. Créer un projet Railway, lier le repo
3. Ajouter une base PostgreSQL Railway
4. Variable `DATABASE_URL` configurée automatiquement
5. `SECRET_KEY` en variable d'environnement

---

## 📝 Modifications depuis v1.0

Voir `docs/CHANGELOG.md` pour la liste complète des changements.
