# ref.sylvain.dev

Liens et codes de parrainage, site statique [Eleventy](https://www.11ty.dev/) édité via [Pages CMS](https://pagescms.org).

## Développement

```bash
mise run dev      # http://localhost:8080, rechargement auto (sans les Functions : /go/ en 404)
mise run preview  # http://localhost:8788, émulateur Cloudflare Pages (Function /go/)
mise run build    # génère _site/
mise tasks        # liste des tâches
```

Node 26 est installé par mise (`mise install`) ; les dépendances npm sont installées automatiquement par les tâches si `package.json` a changé.

## Contenu

Un fichier par service dans `src/referrals/<slug>.md` :

```yaml
---
title: "Hetzner"                         # nom du service
link: "https://hetzner.cloud/?ref=…"     # lien de parrainage (cible de /go/<slug>)
code: ""                                 # code à copier (optionnel)
category: "Cloud et tech"                # filtres de l'accueil, page catégorie
kind: "Parrainage"                       # Parrainage | Promo | Affiliation
gain: "20 €"                             # mis en avant, court
gainLabel: "de crédit"                   # précision sous le gain
advantage: "20 € de crédit offerts…"     # phrase complète, description SEO
tint: ""                                 # couleur de fond, vide = automatique
logo: ""                                 # /assets/logos/… (sinon initiale)
date: 2026-10-15                         # date d'ajout : badge Nouveau 60 jours (vide = jamais)
steps: []                                # étapes, vide = génériques
conditions: []                           # « Bon à savoir »
validUntil: 2026-12-31                   # optionnel
faq: []                                  # questions fréquentes : { q, a }, réponses sourcées
sources: []                              # sources officielles : { label, url }
verifiedOn: 2026-11-13                   # date du relevé des conditions
draft: false                             # true = non publié
---
Texte libre de la page (SEO), optionnel.
```

Le nom du fichier donne les URLs :

| URL | Rôle |
| --- | --- |
| `/<slug>/` | Page du service (SEO, partage) |
| `/parrainage-<catégorie>/` | Page d'une catégorie, générée dès 3 fiches publiées |
| `/go/<slug>` | Redirection 302 vers le lien de parrainage (Pages Function) |

`metaTitle` / `metaDesc` peuvent être ajoutés dans le frontmatter pour surcharger les valeurs générées. Une offre expirée les ignore : son titre dit « offre expirée », sans année ni gain.

`noindex: true` garde la fiche en ligne mais la retire de Google et du sitemap. Il sert aux avis trop courts (moins de 80 mots environ), que Google n'indexe pas : à enlever une fois l'avis étoffé.

## Édition (Pages CMS)

Interface sur [app.pagescms.org](https://app.pagescms.org), configurée par `.pages.yml` à la racine. Chaque modification est un commit sur `main`.

Connexion avec le compte GitHub, l'app Pages CMS doit être installée sur le dépôt `sylvainmetayer/ref`.

## Analytics

Pages vues uniquement, sans cookie ni identifiant : Cloudflare Web Analytics, beacon inclus par `base.njk` avec le jeton `cfBeaconToken` de `src/_data/site.json`.

## Déploiement (Cloudflare Pages)

- Build command : `npm run build`
- Output directory : `_site` (lu aussi depuis `wrangler.toml`)
- Functions : dossier `functions/` détecté automatiquement
- Version de Node : lue depuis `.node-version`
- Domaine personnalisé : `ref.sylvain.dev`
- Bing : `scripts/indexnow.js` annonce les pages nouvelles ou modifiées pendant le build de production

Sur sylvain.dev (Cloudflare Pages), rediriger l'ancienne page dans `_redirects` :

```
/parrainage   https://ref.sylvain.dev/  301
/parrainage/* https://ref.sylvain.dev/  301
```
