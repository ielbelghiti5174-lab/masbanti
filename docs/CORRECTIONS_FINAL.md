# Corrections finales — MASBANTI (Production)

## 1. Catalogue — Suppression d'articles
- `models/catalog.py` : `Catalog.delete()` effectue désormais un **DELETE réel** dans `catalog_items`
  et met à `NULL` les références `catalog_item_id` des `order_items` afin de préserver l'historique
  des commandes existantes sans laisser d'articles orphelins.
- `static/js/app.js` : `deleteCatalog()` retire immédiatement l'article du tableau local (`catalog`)
  puis re-rend la grille avant le rechargement serveur — l'article disparaît instantanément.

## 2. Catalogue — Gestion des photos
- Nouvel endpoint multipart `POST /api/catalog/<id>/photo` (`controllers/order_controller.py`)
  stocke le fichier dans `static/uploads/catalog/` et met à jour le champ `photo` de l'article.
- Nouveau champ `Catalog.set_photo()` côté modèle.
- Formulaire d'ajout (`index.html`) : input fichier `catPhotoFile` en plus du champ URL.
- Modale de modification réécrite (`editCatalog`) avec tous les champs **et** un input fichier
  « Remplacer la photo » + preview de la photo actuelle.
- Si aucune photo n'est définie, l'icône SVG d'article (`articleIcon`) sert toujours de fallback.
- 4 nouvelles photos fournies par le client ajoutées au seed : Coussin, Housse canapé, Nappe, Caftan.

## 3. Zones de production — Routage automatique par statut
- `models/order.py` :
  - statuts étendus avec `quality_check` (Contrôle qualité) et `delivery` (Livraison).
  - table `STATUS_ZONE_KEYWORDS` : `received → Réception`, `in_progress → Lavage`,
    `washed → Séchage`, `ironed → Repassage`, `quality_check → Contrôle qualité`,
    `ready → Stockage`, `delivery → Livraison`.
  - `set_status()` appelle `_auto_move_to_status_zone()` à **chaque** changement de statut.
    Le `zone_id` de la commande **et** de tous ses `order_items` est mis à jour, l'historique
    enregistre le déplacement.
- `controllers/order_controller.py` accepte les nouveaux statuts.
- `views/templates/index.html` : filtre statut enrichi (Lavage / Séchage / Repassage / Contrôle / Stockage / Livraison).
- `static/js/app.js` : la modale « Changer statut » expose tous les nouveaux statuts.

## 4. Renommage / textes
- `Pressing Manager` → **MASBANTI** (titres `<title>`, sidebar `tenantName`, login brand, alt logos, `app.py`).
- `المصبغة` → **المصبنة** (login + messages WhatsApp arabes).
- Formulaire d'inscription : « Nom complet » → **« Nom du pressing »** (le champ alimente
  désormais `pressing_name` ET `full_name` côté API).
- Champ orphelin « Nom du pressing » dans l'onglet Connexion supprimé.

## 5. Audit complet des traductions FR/AR
- Tous les statuts (y compris `quality_check`, `delivery`) traduits dans `STATUS_LABELS.fr/ar`.
- Dictionnaire `TRANSLATIONS` complété (`all_active`, `quality_check`, `delivery`, `photo_upload`,
  `upload`, `replace_photo`, `pressing_name`, `edit_article`, `save`, `cancel`, `confirm_delete`,
  `article_deleted`, `photo_updated`, `subtitle_app`, `search_placeholder`, `manager`,
  `employee`, `archive_to_history`, `retard`).
- `setLang()` traduit aussi les attributs `data-t-placeholder` et `data-t-title`, rafraîchit
  catalogue + tableau des zones + commandes, et met à jour le badge de rôle utilisateur.
- Bouton de rôle (Gérant/Employé) ne reste plus en français en mode arabe.

## 6. Dashboard / cohérence
- Les statistiques continuent de venir de `Order.stats()` (déjà correct). L'ajout d'un statut
  ne casse pas les compteurs : `quality_check` rejoint le bucket « en cours » côté UI
  (`statInProgress = in_progress + washed + ironed`).
- Le filtre par défaut de la page Commandes (« active ») exclut toujours `picked_up` / `cancelled`.

## 7. Tests réalisés
- `python3 -m py_compile` sur tous les fichiers Python du projet : **OK**.
- Lint syntaxique JS sur `static/js/app.js` via Node : **OK**.
- Test d'init sur `database/pressing.db` : les 7 zones par défaut sont bien présentes
  (Réception, Lavage, Séchage, Repassage, Contrôle qualité, Stockage, Livraison).

## Lancement
```
pip install -r requirements.txt
python app.py
# → http://127.0.0.1:5000
```
