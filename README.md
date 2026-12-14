# ZaleExplains

Blog technique personnel en français (data, machine learning, MLOps, IA et agents IA, cloud, DevOps), construit avec
**Astro 7**, **TypeScript strict**, **Tailwind CSS 4**, **MDX**, **Shiki** et **Pagefind**.
Site 100 % statique : pas de base de données, pas de backend, aucun suivi tiers.

Publier un article = ajouter un fichier Markdown/MDX, sans toucher au code.

## Installation

Prérequis : Node.js ≥ 22.23.4 (version de référence dans `.nvmrc`).

```bash
npm install
npm run dev        # serveur de développement (brouillons visibles) → http://localhost:4321
npm run build      # build de production + index de recherche Pagefind → dist/
npm run preview    # sert dist/ (la recherche ne fonctionne qu'après un build)
```

| Commande         | Rôle                                                |
| ---------------- | --------------------------------------------------- |
| `npm run lint`   | ESLint                                              |
| `npm run format` | Prettier (écrit) ; `format:check` vérifie seulement |
| `npm run check`  | `astro check` (types, frontmatter, composants)      |
| `npm test`       | Tests Playwright aux largeurs 375, 768 et 1280 px   |

> **Playwright derrière un proxy d'entreprise** : si le téléchargement de Chromium échoue
> (certificat auto-signé), utilisez un navigateur déjà installé :
> `PW_CHANNEL=msedge npm test` (ou `chrome`). Sinon : `npx playwright install chromium`.

## Structure du projet

```
src/
├─ config.ts              ← nom, auteur, liens, URL du site, analytique, THÉMATIQUES
├─ content.config.ts      ← schéma Zod du frontmatter (enum de category dérivé de config.ts)
├─ content/blog/*.mdx     ← vos articles
├─ assets/blog/           ← images de couverture (optimisées par <Image>)
├─ components/            ← Header, cartes, filtres, TOC, pagination, SEO…
├─ layouts/               ← BaseLayout, PostLayout
├─ pages/                 ← routes (accueil, articles, thématiques, tags, recherche, RSS…)
├─ plugins/hast-enhance.ts← enveloppe tableaux et blocs de code (défilement + bouton Copier)
├─ scripts/               ← JS client : menu, thème, copier, TOC, Mermaid, recherche
├─ styles/global.css      ← palette (variables CSS, clair/sombre), prose, composants
└─ utils/                 ← articles, thématiques actives, tags, dates, URLs
tests/e2e/                ← tests Playwright
.github/                  ← workflows CI / déploiement, Dependabot
```

## Écrire et publier un article

1. Créez un fichier `src/content/blog/mon-article.mdx` (le nom du fichier devient l'URL :
   `/articles/mon-article/`). Évitez les noms purement numériques.
2. Renseignez le frontmatter :

```mdx
---
title: "Titre de l'article"
description: 'Résumé de 30 à 200 caractères, utilisé pour le SEO et les cartes.'
pubDate: 2026-12-11
updatedDate: 2026-12-20 # optionnel
category: agents-ia # OBLIGATOIRE : un slug défini dans src/config.ts
tags: [langgraph, mémoire] # libres
draft: false # true = exclu de la production
cover: ../../assets/blog/mon-image.jpg # optionnel
coverAlt: 'Description de l’image' # obligatoire si cover est renseignée
---

Votre contenu en Markdown ou MDX…
```

3. `git add`, `git commit`, `git push` sur `main` : le site est reconstruit et déployé automatiquement.

Bon à savoir :

- **Brouillons** : `draft: true` → visible avec `npm run dev`, absent de la production (pages, RSS,
  sitemap, recherche).
- **Erreur de thématique** : un `category` inconnu fait échouer le build avec la liste des slugs valides.
- **Diagramme Mermaid** : bloc de code ` ```mermaid `. Il est rendu côté navigateur, à la demande
  (la bibliothèque n'est chargée que sur les pages qui en contiennent) ; décrivez-le aussi dans le texte
  pour l'accessibilité.
- **Code** : coloration Shiki (thèmes clair/sombre) et bouton « Copier » automatiques.
- **Graphiques** : composants SVG dans `src/components/charts/` (barres, colonnes, courbes, nuage de
  points, histogramme, ACP, dérive…), générés à la construction, sans JavaScript client, adaptés aux
  deux thèmes et accompagnés d'un tableau « Voir les données ». Les données calculées (ACP, t-SNE, PSI…)
  vivent dans `src/data/`.
- **Tableaux** : défilent horizontalement dans leur conteneur, jamais dans la page.
- **Temps de lecture, table des matières, articles liés, précédent/suivant** : automatiques.

## Ajouter ou renommer une thématique

Tout se passe dans le tableau `categories` de **`src/config.ts`** :

```ts
{
  slug: 'mlops',                       // utilisé dans le frontmatter et l'URL
  label: 'MLOps',
  description: 'Mise en production et suivi des modèles.',
  icon: '<path d="…"/>',               // contenu SVG inline, viewBox 24×24, trait currentColor
  color: '--cat-mlops',                // nom de la variable CSS
}
```

Puis définissez la couleur (variantes claire et sombre) dans `src/styles/global.css`, en vérifiant un contraste
d'au moins 4,5:1 (les tests axe échouent sinon) :

```css
:root {
  --cat-mlops: #1d4ed8;
}
:root[data-theme='dark'] {
  --cat-mlops: #94b6ff;
}
```

Pour **renommer un slug**, mettez à jour le `category` des articles concernés : le build vous indique
ceux qui restent à corriger. Une thématique sans article publié n'apparaît pas dans la navigation.

## Configuration du site

`src/config.ts` centralise : nom, description, langue, **URL du site**, `base`, auteur, liens sociaux,
taille de pagination et analytique. Remplacez les valeurs d'exemple (`url`, `author`, `socials`).

**Analytique (optionnelle)** : renseignez `analytics` (Plausible ou Umami). Par défaut : aucune.

## Déploiement sur GitHub Pages

1. Poussez le dépôt sur GitHub (branche `main`).
2. **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Dans `src/config.ts` :
   - site utilisateur (`https://<user>.github.io`) : `url: 'https://<user>.github.io'`, `base: '/'` ;
   - site de projet (`https://<user>.github.io/<depot>/`) : `url: 'https://<user>.github.io'`, `base: '/<depot>'`.
4. Chaque push sur `main` lance `.github/workflows/deploy.yml` (build, index de recherche, publication).

Les pull requests lancent `.github/workflows/ci.yml` : installation, lint, formatage, `astro check`,
build et tests Playwright. Les workflows n'ont que les permissions nécessaires, Node est fixé par
`.nvmrc`, et le cache npm est activé. Dependabot met à jour npm et les actions chaque semaine.

### Nom de domaine personnalisé

1. Dans `src/config.ts` : `url: 'https://blog.exemple.fr'` et `base: '/'`.
2. Créez `public/CNAME` contenant `blog.exemple.fr`.
3. Chez votre registrar : un enregistrement `CNAME` `blog` → `<user>.github.io` (ou, pour un domaine apex,
   les enregistrements `A`/`AAAA` indiqués par la documentation GitHub Pages).
4. **Settings → Pages → Custom domain**, puis cochez **Enforce HTTPS** une fois le certificat émis.

## Commentaires et réactions (Giscus)

Les commentaires reposent sur [Giscus](https://giscus.app) : chaque article correspond à une
**Discussion GitHub** de votre dépôt. Gratuit, sans serveur, modération depuis GitHub
(suppression, verrouillage, blocage d'utilisateurs). Les lecteurs écrivent avec leur compte GitHub et
disposent aussi des réactions (👍, ❤️, 🚀…) sur l'article.

Mise en place (une fois) :

1. Dépôt **public** sur GitHub, puis **Settings → General → Features → Discussions** (cocher).
2. Dans l'onglet **Discussions**, utiliser (ou créer) une catégorie de type **Announcement**, par
   exemple « Announcements » : seuls vous et Giscus peuvent créer des fils, les lecteurs peuvent y répondre.
3. Installer l'application [giscus](https://github.com/apps/giscus) sur le dépôt.
4. Sur <https://giscus.app/fr>, saisir `utilisateur/depot` et choisir la catégorie : la page affiche
   `data-repo-id` et `data-category-id`.
5. Reporter ces valeurs dans `comments` de `src/config.ts` :

```ts
export const comments = {
  repo: 'utilisateur/depot',
  repoId: 'R_kg…',
  category: 'Announcements',
  categoryId: 'DIC_kw…',
  reactions: true,
} as const;
```

Tant que ces champs sont vides, la section n'apparaît pas (un message d'aide s'affiche en développement).
**Vie privée** : rien n'est chargé depuis giscus.app avant que le lecteur clique sur « Afficher les
commentaires ». Le thème clair/sombre est suivi automatiquement.

## Vues et notes en étoiles (Cloudflare Worker)

Un site statique ne peut pas écrire de données : les vues et les notes passent par un petit Worker
Cloudflare avec un espace KV, dans [`worker/`](worker/README.md) (gratuit, sans cookie ni IP stockée).

1. Déployer le Worker en suivant `worker/README.md`.
2. Renseigner l'URL obtenue dans `engagement.endpoint` de `src/config.ts`.

Tant que `endpoint` est vide, aucune étoile ni compteur n'est affiché et aucune requête n'est faite.
Chaque lecteur note une fois depuis son navigateur (il peut modifier sa note) ; la vue est comptée une
fois par session. Ce n'est pas infalsifiable : sans compte utilisateur, un script peut renvoyer des
requêtes. Les écritures sont limitées à l'origine du blog et validées côté serveur.

## Choix techniques

| Sujet     | Choix                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| Markdown  | Sätteri (processeur par défaut d'Astro 7) avec un petit plugin hast maison                                         |
| Recherche | API JavaScript de Pagefind, interface sur mesure (accessible, filtre par thématique)                               |
| Mermaid   | Chargé à la demande côté client (évite d'embarquer un navigateur dans le build)                                    |
| Police    | Pile système : zéro requête, zéro polices à charger                                                                |
| JS        | Uniquement : menu, thème, bouton Copier, TOC, recherche, Mermaid ; page lisible sans JS                            |
| Thème     | Script inline dans `<head>` : pas de flash ; clair par défaut (modifiable dans `BaseLayout.astro`), choix mémorisé |

## Qualité

- Lighthouse mobile mesuré à 100 / 100 / 100 / 100 (accueil, article, recherche).
- Tests Playwright : parcours clés à 375, 768 et 1280 px, audit axe (WCAG 2.2 AA, clair et sombre)
  et absence de défilement horizontal de 320 à 2560 px.

## Licence

Tous droits réservés (voir [`LICENSE`](LICENSE)) : le dépôt est public pour permettre la publication du
site et la lecture du code, mais les textes, graphiques et le code ne peuvent pas être réutilisés sans
l'accord de l'auteur. Pour ouvrir le code, remplacez `LICENSE` par une licence libre (par exemple MIT)
et adaptez la mention du pied de page.
