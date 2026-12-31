# Agent d'accueil de l'Agence LDR (31/12/2026) : PAS EN LIGNE
Visiteur : `/`. Agence : `/agence/` (code). Un seul serveur Cloudflare (Worker + 2 Durable Objects).
- `src/savoir.js` : ce qu'il sait et la liste des prix autorisés. Un prix change sur le site = le changer ici (texte + PRIX) et dans NOS_PRIX de `public/visiteur.js`.
- `src/regles.js` : comment il parle. `src/gardes.js` : limites et relecture de chaque réponse. `src/ia.js` : la seule porte vers l'IA. `src/notif.js` : notification.
- Essais gratuits : `node essais/gardes.mjs` ; écrans : `node essais/ecrans.mjs dossier 2` (rejoue de vraies réponses).
- Essais payants : `essais/parler.mjs`, bloqué à 1 $ par l'accord du 31/12 ; compte dans /mnt/project-files/agent-ia-clients/depenses/.
## Avant la mise en ligne (tout attend l'OK de Lilian)
1. Choix de l'IA et du plafond par mois (réglé à 1 $/jour et 10 $/mois, proposition). 2. Point d'entrée UE de l'IA à vérifier avec la vraie clé. 3. Clés anti-robot Turnstile. 4. Secrets posés chez Cloudflare : IA_CLE, SEL, CODE_AGENCE, TURNSTILE_SECRET, TURNSTILE_PUBLIQUE, NOTIF_PUBLIQUE, NOTIF_PRIVEE. Ne jamais mettre ESSAI. 5. Notification essayée sur le vrai téléphone. 6. Page « confidentialité » du site à compléter.
## Pas essayé
Vrai téléphone, vraie notification, vrai anti-robot, vrai Cloudflare, vrais clients.
