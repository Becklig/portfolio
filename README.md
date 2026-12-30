# Portfolio — Becklig

Portfolio personnel présentant mes projets open source en Rust :

- **[AirCast PC](https://github.com/Becklig/aircast-pc)** — partage d'écran et d'audio PC à PC sur le réseau local.
- **[LAN Explorer](https://github.com/Becklig/lan-explorer)** — explorateur de fichiers collaboratif et chiffré sur le réseau local.

## Caractéristiques

- Site statique en HTML, CSS et JavaScript, sans dépendance ni build.
- Direction éditoriale : papier chaud, encre, typographies Archivo, Instrument Serif et IBM Plex Mono.
- Galerie de captures d'écran avec lightbox clavier.
- Mise en page responsive et accessible (navigation clavier, lien d'évitement, mouvement réduit, contrastes AA).
- Prêt à déployer sur Vercel sans configuration de build.

## Structure

```text
.
├── index.html        # Page unique
├── styles.css        # Mise en page et styles
├── app.js            # Interactions (menu, galerie, lightbox, étoiles GitHub)
├── vercel.json       # En-têtes et options de déploiement
└── assets/           # Captures, icônes, avatar, QR d'invitation, image Open Graph
```

## Développement local

Ouvrir `index.html` dans un navigateur, ou lancer un petit serveur statique :

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Déploiement Vercel

Le site est en ligne sur **<https://beckligs-portfolio.vercel.app/>**.

Ce dépôt est importé sur [Vercel](https://vercel.com/becklig/portfolio) : chaque push sur `main` déclenche automatiquement un nouveau déploiement de production. Aucune commande de build ni répertoire de sortie particulier n'est nécessaire : Vercel sert directement les fichiers statiques à la racine.

L'ancienne adresse `portfolio-seven-amber-nmfs1xsqub.vercel.app` redirige en 308 vers le domaine principal.
