# Portfolio — Becklig

Portfolio personnel présentant deux outils open source en Rust pour le réseau local :

- **[AirCast PC](https://github.com/Becklig/aircast-pc)** — partage d'écran, de fenêtre ou d'audio PC à PC sur le réseau local, en direct.
- **[LAN Explorer](https://github.com/Becklig/lan-explorer)** — explorateur de fichiers collaboratif et chiffré de bout en bout sur le réseau local.

## Direction

Refonte sombre et cinématographique : fond `#090909`, texte `#f5f5f5`, accent orange `#ff5a1f`, typographie display massive (Anybody) et texte (Schibsted Grotesk), grain de pellicule, cadre à coins, barre supérieure fixe avec compteur de section et barre de progression latérale.

La page se déroule en quatre écrans :

1. **Accueil** — nom géant, composition AirCast / invitation LAN, accroche et versions publiées.
2. **Projets** — filtres par genre, cartes AirCast PC `1.4.3` et LAN Explorer `0.2.2`, fiches détaillées en `<dialog>` avec galerie de captures, navigation précédent / suivant et fermeture au clavier.
3. **Approche** — trois étapes illustrées : le réseau d'abord, natif, jusqu'au bout.
4. **GitHub** — appel à l'open source, ticket d'invitation LAN incliné et liens vers les dépôts.

## Caractéristiques

- Site statique en HTML, CSS et JavaScript, sans dépendance ni build.
- Polices **Anybody** et **Schibsted Grotesk** auto-hébergées dans `assets/fonts/` (sous-ensembles latin et latin-ext, licence OFL).
- Mise en page responsive (desktop, tablette, mobile), menu plein écran sur petits écrans.
- Accessible : lien d'évitement, navigation clavier, piège de focus dans le menu et les fiches, focus visible, contrastes AA, `aria-live` sur les filtres, respect de `prefers-reduced-motion`.
- Étoiles GitHub mises à jour progressivement depuis l'API publique, avec repli sur les valeurs statiques.
- Prêt à déployer sur Vercel sans configuration de build.

## Structure

```text
.
├── index.html        # Page unique (4 sections + dialog projet)
├── styles.css        # Styles, polices locales, responsive et mouvements réduits
├── app.js            # Menu mobile, filtres, fiche projet, galerie, révélation, étoiles
├── vercel.json       # En-têtes et options de déploiement
└── assets/
    ├── fonts/        # Anybody et Schibsted Grotesk (.woff2)
    ├── *.webp        # Captures AirCast PC, icônes, avatar
    ├── qr-invitation.svg
    ├── favicon.svg
    └── og-image.png  # Image Open Graph 1200×630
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
