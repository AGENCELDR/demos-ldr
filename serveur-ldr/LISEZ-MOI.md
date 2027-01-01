# Serveur LDR : le moteur commun des sites clients

Un seul code pour tous les clients. Ce qui change d'un client à l'autre tient dans **un fichier de réglages** : `clients/<client>.json`.

## Ce que le serveur fait pour de vrai (partagé entre tous les téléphones)
- **Réservations** : tables par jour et service. Une table choisie est gardée 10 minutes pendant la saisie et le code, puis elle passe « prise » pour tout le monde. Dix personnes ne peuvent pas avoir la même table.
- **Commandes** : un stock commun. Quand il n'en reste plus, l'article passe « épuisé » chez tout le monde. Une commande annulée ou refusée rend le stock.
- **Statuts** : le patron fait avancer (reçue → acceptée → prête → remise, ou refusée avec un motif), et le client le voit sur son téléphone avec son numéro.
- **Espace patron** : protégé par un code posé chez Cloudflare (1590 sur les démos), jamais écrit dans le dépôt.
- **SMS** : le texte est préparé et montré à l'écran. L'envoi réel attend le choix d'un prestataire (payant à l'unité).
- Données personnelles effacées toutes seules : 60 jours (réglable), 2 jours sur une démo.

## Démo au nom d'un VRAI commerce (pas encore client) : `"vrai_commerce": true`
Fermée par défaut : toute réservation, commande ou demande reçoit 423 « Ceci est une démonstration préparée par Agence LDR, ce n'est pas le site officiel… rien ne lui est envoyé ». Ainsi aucune vraie demande d'un vrai client n'arrive chez nous. Lilian l'ouvre seulement en rendez-vous : `POST patron/rendez-vous {minutes: 120}` (0 = refermer). `GET infos` dit `ouverte` pour afficher le bandeau.

## Une commande par serveur
- Toutes les démos sur un seul serveur, `ldr-demos`, avec une boîte séparée par site :
  `node outils/creer-serveur.mjs demos --deployer`
- Un vrai client signé a son propre serveur, `ldr-<client>` : copier `clients/_modele-vrai-client.json`, le remplir, puis
  `node outils/creer-serveur.mjs <client> --deployer`
- Première mise en ligne d'un serveur : poser son code patron une fois, avec la commande affichée à la fin.
- Essayer sur la machine : `--local` à la place de `--deployer`. Vérifier : `node tests/dix-telephones.mjs` (serveur lancé avec `demos --essais --local`).

La mise en ligne se fait depuis le PC de Lilian, avec son OK. Ne touche jamais au serveur Beerman ni à Uno.

## Routes (toujours `/api/<client>/…`, en JSON)
Réservations (identiques au Quai Sorbier) : `GET dispo?jour=&service=[&jeton=]`, `POST bloquer`, `POST liberer`, `POST reserver`, `POST groupe`.
Demandes (devis, reprise, rappel…) : `POST demande {genre, prenom, tel, email?, detail ≤2 Ko, photos?: [data:image/…;base64 ×3, 600 Ko max]}` ; réglages `demandes.genres`, `statuts`, `mots`, `par_numero_24h`, `photos_max`.
Carte (le patron change sa carte, la carte de base reste dans le site) : `GET carte` (cache 10 s) → `{maj, plats:{id:{prix?,epuise?,variante?,photo?,cache?}}, suggestions:[{id,titre,mot,prix?,photo?,jusqua}], midi:{AAAA-MM-JJ:{plat,prix?}}}`, `GET carte-photo?c=` ; patron `POST patron/carte` (fusion champ par champ, null efface ; photo = data:image webp/jpeg 600 Ko max ; suggestions = liste complète remplacée).
Commandes : `GET catalogue`, `POST commander {articles:[{id,qte}], prenom, tel, retrait?, note?}`.
Communs : `GET infos`, `GET suivi?numero=&cle=`, `POST annuler {numero, cle}`.
Patron (`Authorization: Bearer <code>`) : `GET patron/tout`, `GET patron/liste?depuis=`, `POST patron/decision`, `POST patron/fermer`, `GET patron/commandes`, `POST patron/statut {numero, statut, motif?}`, `POST patron/stock {id, reste?|epuise?}`, `GET patron/demandes`, `POST patron/demande-statut`, `GET patron/photo?numero=&i=`, `GET patron/numeros`, `POST patron/bloquer-numero {tel, raison?, debloquer?}`, et sur une démo seulement `POST patron/remise-a-zero`.

## Coût (vérifié chez Cloudflare le 07/12/2026)
Gratuit : 100 000 appels par jour pour tout le compte et 100 serveurs maximum. Au-delà, ça bloque jusqu'à 1 h du matin.
Payant : 5 $ par mois pour tout le compte (10 millions d'appels par mois, 500 serveurs). À prendre dès le premier client payant.

## Module « agenda » (rendez-vous de durées différentes, modèle : Orsenne)
- Réglages : `clients/orsenne.json` (équipe, horaires, pauses, prestations avec durée et prix). Le serveur recalcule toujours le prix et la durée.
- Une place prise l'est pour tous, même si plusieurs téléphones valident en même temps.
- Cliente : `GET agenda`, `POST agenda/reserver`, `GET agenda/suivi`, `POST agenda/annuler`. Aucun nom n'est visible publiquement.
- Patron (code) : `GET patron/agenda`, `POST patron/agenda/noter | changer | reglages | lien | effacer`.
- `lien` donne une adresse secrète `.ics` à ajouter dans l'agenda du téléphone (iPhone, Google, Outlook). Google la relit à son rythme, souvent plusieurs heures.
- Essais : `node outils/creer-serveur.mjs demos --essais --local`, puis `node tests/agenda.mjs`.
