# Scènes de l'accueil (25/12/2026)

Trois habillages pour les étapes et les promesses de l'accueil : `papier`, `asphalte`, `mur`.
Aperçu : `python3 blocs2512.py papier asphalte mur` puis `node outils/serveur.js` (apercu/blocs-…).
Bloc prêt à coller : `python3 blocs2512.py --coller IDEE VERSION`.

- `rue/` : chiffres peints sur une route mouillée (Blender, Cycles). `rendre.py CONFIG.json '{…}'` calcule deux couches, le sol et les reflets ; `retouche.py` puis `sortir.py` font les images du site. La page ajoute les reflets au sol avec `mix-blend-mode:screen`.
- `mur/` : chiffres lumineux et aigle qui éclaire une vraie photo de briques. `carte.py` tire le relief de la photo, `mur.py` calcule la scène, `poser.py` et `sortir_mur.py` finissent. « suite » fait continuer le même mur d'une image à l'autre.
- `feuille/` : stylo sur papier et village de nuit (photos libres de droits, étalonnées).
- `controle/` : débordements, contraste, écrans réels, film du téléphone.
