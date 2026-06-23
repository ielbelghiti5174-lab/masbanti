# CHANGELOG — Pressing Manager

## v2.0.0 — Pressing Manager (2026)

### ✨ Nouveautés
- **Logo SVG** générique remplaçant le logo spécifique "Univers Pressing"
- **Type de service** : champ obligatoire sur commandes (7 types)
- **Personne autorisée** : nom + lien avec client
- **Module Retrait** : écran dédié recherche par code unique
- **7 statuts** : Reçue, En cours, Lavée, Repassée, Prête, Retirée, Annulée
- **Catalogue** : 32 articles (vêtements, linge, divers, traditionnel marocain)
- **Bilingue FR/AR** : interface RTL complète, traductions mémorisées
- **Rappels 30j / Alertes 90j** avec messages WhatsApp pré-remplis
- **Dashboard enrichi** : 8 indicateurs dont CA jour/mois
- **Historique** avec filtres et export PDF/CSV
- **Mode sombre** avec toggle et préférence mémorisée
- **Migration DB** idempotente pour nouvelles colonnes

### 🐛 Corrections
- Messages WhatsApp génériques (plus de référence à un pressing spécifique)
- Statut `picked_up` unifié (ancien `completed` maintenu en compatibilité)
- Support RTL sidebar en mode mobile

### 🔧 Technique
- `models/order.py` : nouveaux statuts, `service_type`, `history_list()`, `stats()` enrichi
- `models/database.py` : seed catalogue complet (32 articles), migrations ajoutées
- `controllers/order_controller.py` : endpoints `/api/reminders/30days`, `/api/reminders/90days`, `/api/history`
- `controllers/sms_controller.py` : messages FR+AR, fonctions `build_whatsapp_reminder_30`, `build_whatsapp_alert_90`
- `static/js/app.js` : i18n complet, module pickup, historique avec export
- `static/css/main.css` : variables CSS, RTL, dark mode, badges statuts

## v1.0.0 — MASSBANTI SaaS (original)
- Application multi-tenant initiale
- Authentification gérant/employé
- Gestion commandes et catalogue
- Zones de localisation

## v2.1 — Corrections logique commandes/zones/historique

### Modifications

**1. Page Commandes — uniquement les commandes en cours**
- La page Commandes n'affiche plus les commandes retirées (`picked_up`) ni annulées
- Filtre par défaut = "En cours (toutes)" — reçues, en cours, lavées, repassées, prêtes
- Les commandes retirées disparaissent automatiquement de la page Commandes

**2. Bouton Archiver → vers Historique**
- Le bouton "Archiver" déplace clairement la commande dans l'Historique
- Il est renommé "→ Historique" pour être explicite
- L'archivage marque la commande comme `archived=1` et `global_status='picked_up'`
- Un message de confirmation s'affiche avant archivage

**3. Suppression des boutons inutiles dans la page Commandes**
- Supprimé : bouton "Prêt 🎉" (notification WhatsApp) — doublon, déjà dans changement de statut
- Supprimé : bouton "✅ Retrait" — le retrait doit se faire UNIQUEMENT via la page Retrait (avec code)
- Le menu "Changer statut" ne propose plus `picked_up` ni `cancelled`
  - `picked_up` → page Retrait uniquement
  - `cancelled` → bouton Annuler dédié

**4. Changement automatique de zone → Stockage quand statut = Prête**
- Dès qu'une commande passe au statut "Prête" (via changement de statut ou articles marqués prêts),
  elle est automatiquement déplacée vers la zone "Stockage" (détectée par le nom)
- Cette logique s'applique aussi via `mark_item_ready()` quand tous les articles sont prêts
- Un historique de déplacement est enregistré automatiquement

**5. Retrait via la page Retrait**
- La validation du retrait (avec code) reste dans la page dédiée "Retrait"
- Après retrait, la commande passe à `picked_up + archived=1` → va dans l'Historique

### Configuration requise
Pour que le changement automatique vers Stockage fonctionne :
- Créer une zone avec le nom "Stockage" dans la gestion des zones
