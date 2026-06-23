# Résumé des corrections — Catalogue visuel + zones

## Problème
Une tentative précédente d'ajout du catalogue visuel avait cassé l'affichage
(catalogue invisible, zones manquantes). Les champs `photo` du catalogue
contenaient des emojis (`👔`, `👘`, …) que le front-end ne sait afficher que
comme URL d'image (`<img src="…">`), donc rien ne s'affichait visuellement.

## Corrections appliquées

### 1. Images réelles bundlées dans le projet
Ajout de 18 photos JPG (512×512) sous :
```
static/images/catalog/*.jpg
```
(chemise, pantalon, veste, robe, t-shirt, djellaba, caftan, costume, jean,
pull, manteau, jupe, polo, drap, couverture, couette, rideau, tapis)

### 2. `models/database.py`
- Nouveau dictionnaire `PHOTO_MAP` qui associe chaque nom d'article à son
  fichier JPG dans `/static/images/catalog/`.
- `_seed_defaults()` injecte désormais la photo correspondante à la création
  des articles par défaut.
- Nouvelle fonction `_backfill_photos(pressing_id)` qui **met à jour les
  bases existantes** : remplace les anciens emojis (et valeurs vides) par
  les URLs de photos réelles, sans toucher aux photos déjà valides
  (URL `/...` ou `http...`) saisies manuellement par l'utilisateur.
- Nouvelle constante `DEFAULT_ZONES` étendue avec les zones réclamées :
  - Réception
  - Lavage
  - **Séchage** (nouveau)
  - Repassage
  - **Contrôle qualité** (nouveau)
  - Stockage
  - **Livraison** (nouveau)
- Nouvelle fonction `_backfill_zones(pressing_id)` qui ajoute les zones
  manquantes sans dupliquer celles déjà créées par l'utilisateur.
- `init_db()` appelle ces deux backfills pour chaque pressing existant au
  démarrage — donc le correctif s'applique automatiquement sur la base
  livrée (`database/pressing.db`).

### 3. Fallback
Le système de fallback côté JavaScript (`static/js/app.js`, fonctions
`photoHtml` + `articleIcon`) est **préservé tel quel** : si une image
échoue à charger, l'icône SVG vectorielle s'affiche automatiquement
(`onerror` sur `<img>`).

## Ce qui n'a PAS été modifié
- Aucune route Flask supprimée/renommée
- Aucune table SQL supprimée ni renommée
- Aucun composant front-end retiré
- Logique métier (commandes, statuts, SMS, historique, rappels) inchangée
- Templates HTML, CSS, JS hors `database.py` : intacts
- Photos saisies manuellement par l'utilisateur dans l'admin catalogue :
  préservées (le backfill ne touche que les valeurs vides ou non-URL)

## Vérification
```bash
python app.py
# → http://127.0.0.1:5000
# Catalogue : les cartes affichent les photos réelles
# Sidebar > Zones : 7 zones visibles (Réception → Livraison)
```
