/**
 * Configuration centrale du blog.
 * C'est le seul fichier à modifier pour changer l'identité du site
 * ou ajouter / renommer une thématique.
 */

export const site = {
  /** Nom affiché dans l'en-tête, les métadonnées et les flux RSS */
  name: 'ZaleExplains',
  /** Description par défaut (SEO, flux RSS) */
  description:
    'ZaleExplains : la data, l’IA, les agents IA, le cloud et le DevOps expliqués simplement, par Saliou Ndao, data engineer à Lyon.',
  /** Langue du site (attribut lang et locale des dates) */
  lang: 'fr',
  locale: 'fr-FR',
  /** URL publique du site, sans slash final (utilisée pour les URLs canoniques, le sitemap et le RSS) */
  url: 'https://beuleup93.github.io',
  /**
   * Sous-chemin de déploiement. '/' pour un domaine dédié ou un site utilisateur
   * (<user>.github.io) ; '/nom-du-depot' pour un site de projet GitHub Pages.
   */
  base: '/',
  /** Image Open Graph par défaut (dans /public) */
  defaultOgImage: '/og-default.png',
  /** Nombre d'articles par page dans les listes paginées */
  pageSize: 9,
  /** Nombre d'articles sur la page d'accueil */
  homeLatestCount: 6,
} as const;

export const author = {
  name: 'Saliou Ndao',
  role: 'Data engineer & data scientist',
  location: 'Lyon',
  bio: 'Double master en génie informatique et en statistiques / science des données. Je construis des pipelines de données et j’écris pour clarifier mes idées.',
  email: '',
} as const;

/** Liens sociaux affichés dans le pied de page et la page « À propos ». Laisser vide pour masquer. */
export const socials: readonly { label: string; href: string; icon: 'github' | 'linkedin' }[] = [
  { label: 'GitHub', href: 'https://github.com/Beuleup93', icon: 'github' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/saliou-ndao', icon: 'linkedin' },
];

/**
 * Commentaires et réactions via Giscus (GitHub Discussions) : gratuit, aucun serveur à gérer,
 * modération depuis GitHub. Les lecteurs se connectent avec leur compte GitHub.
 * Désactivé tant que `repo`, `repoId` et `categoryId` sont vides — voir le README (« Commentaires »).
 * Rien n'est chargé depuis giscus.app avant que le lecteur clique sur « Afficher les commentaires ».
 */
export const comments = {
  repo: 'Beuleup93/beuleup93.github.io', // « utilisateur/depot » public, avec les Discussions activées
  repoId: 'R_kgDOWP14xw',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWP14x84DNbeZ',
  reactions: true,
} as const;

export const commentsEnabled = Boolean(comments.repo && comments.repoId && comments.categoryId);

/**
 * Vues et notes en étoiles : nécessitent le Worker du dossier `worker/` (voir son README).
 * Tant que `endpoint` est vide, rien n'est affiché ni appelé.
 */
export const engagement = {
  endpoint: 'https://zaleexplains-stats.zaleexplains.workers.dev', // ex. 'https://zaleexplains-stats.moncompte.workers.dev'
} as const;

export const engagementEnabled = Boolean(engagement.endpoint);

/**
 * Analytique respectueuse de la vie privée (optionnelle, désactivée par défaut).
 * Exemple Plausible : { provider: 'plausible', domain: 'monblog.fr', src: 'https://plausible.io/js/script.js' }
 * Exemple Umami     : { provider: 'umami', websiteId: '…', src: 'https://cloud.umami.is/script.js' }
 */
export const analytics: {
  provider: 'none' | 'plausible' | 'umami';
  src?: string;
  domain?: string;
  websiteId?: string;
} = { provider: 'none' };

/** Regroupements affichés dans la navigation et sur la page « Thématiques » (ordre d'affichage). */
export const categoryGroups = ['Données', 'IA & science', 'Ingénierie', 'Pratique'] as const;
export type CategoryGroup = (typeof categoryGroups)[number];

export interface Category {
  /** Identifiant d'URL, utilisé dans le frontmatter (`category: ia`) */
  slug: string;
  /** Libellé affiché */
  label: string;
  /** Une phrase de description */
  description: string;
  /** Contenu SVG inline (viewBox 24×24, trait `currentColor`), sans bibliothèque */
  icon: string;
  /** Nom de la variable CSS de la palette (définie dans global.css, variantes claire et sombre) */
  color: string;
  /** Regroupement d'affichage */
  group: CategoryGroup;
}

/**
 * Thématiques organisées d'après les compétences du CV : données (ingénierie, BI, santé),
 * IA & science (data science, ML, IA/NLP, agents), ingénierie (code, web, DevOps, MLOps, sécurité), pratique.
 */
export const categories = [
  {
    slug: 'data',
    label: 'Data engineering',
    description: 'Pipelines, Spark et PySpark, dbt, Airflow, Foundry, qualité des données.',
    icon: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    color: '--cat-data',
    group: 'Données',
  },
  {
    slug: 'bi',
    label: 'BI & modélisation',
    description: 'Entrepôts, data lake et lakehouse, modélisation, SQL, Power BI et Talend.',
    icon: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    color: '--cat-bi',
    group: 'Données',
  },
  {
    slug: 'visualisation',
    label: 'Visualisation',
    description: 'Choisir le bon graphique, dataviz, Power BI, ggplot2, Plotly, Streamlit et Dash.',
    icon: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="0.5"/><rect x="12" y="8" width="3" height="10" rx="0.5"/><rect x="17" y="5" width="3" height="13" rx="0.5"/>',
    color: '--cat-visualisation',
    group: 'Données',
  },
  {
    slug: 'sante',
    label: 'Données de santé',
    description: 'Données cliniques, CDISC (SDTM, ADaM), pharmacocinétique, NONMEM et GxP.',
    icon: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    color: '--cat-sante',
    group: 'Données',
  },
  {
    slug: 'data-science',
    label: 'Data science',
    description:
      'Statistiques, analyse exploratoire, analyse multidimensionnelle et démarche scientifique.',
    icon: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
    color: '--cat-data-science',
    group: 'IA & science',
  },
  {
    slug: 'ml',
    label: 'Machine learning',
    description:
      'Apprentissage supervisé et non supervisé : régression, régression logistique, SVM, arbres, clustering et évaluation.',
    icon: '<path d="M3 17l5-5 4 4 8-9"/><path d="M15 7h5v5"/>',
    color: '--cat-ml',
    group: 'IA & science',
  },
  {
    slug: 'ia',
    label: 'IA & NLP',
    description: 'Deep learning, NLP, plongements, LLM, RAG et évaluation.',
    icon: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    color: '--cat-ia',
    group: 'IA & science',
  },
  {
    slug: 'agents-ia',
    label: 'Agents IA',
    description: 'Orchestration, LangGraph, outils, mémoire et systèmes multi-agents.',
    icon: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3.5" r="1"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/><path d="M2 14h2M20 14h2"/>',
    color: '--cat-agents-ia',
    group: 'IA & science',
  },
  {
    slug: 'programmation',
    label: 'Programmation',
    description:
      'Python, R, SQL, Java, TypeScript : langages, idiomes et bonnes pratiques de code.',
    icon: '<path d="M4 17l6-6-6-6"/><path d="M12 19h8"/>',
    color: '--cat-programmation',
    group: 'Ingénierie',
  },
  {
    slug: 'dev',
    label: 'Développement',
    description: 'Applications web (Streamlit, Dash, Shiny, Angular), architecture et frameworks.',
    icon: '<path d="M8 8l-5 4 5 4"/><path d="M16 8l5 4-5 4"/><path d="M14 5l-4 14"/>',
    color: '--cat-dev',
    group: 'Ingénierie',
  },
  {
    slug: 'devops',
    label: 'DevOps',
    description: 'CI/CD, GitHub Actions, Docker, Kubernetes, Terraform et observabilité.',
    icon: '<path d="M20 11a8 8 0 0 0-14.600-4.500L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.600 4.500L20 16"/><path d="M20 20v-4h-4"/>',
    color: '--cat-devops',
    group: 'Ingénierie',
  },
  {
    slug: 'cloud',
    label: 'Cloud',
    description: 'AWS, IAM, stockage, réseau, coûts et bonnes pratiques cloud.',
    icon: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.500z"/>',
    color: '--cat-cloud',
    group: 'Ingénierie',
  },
  {
    slug: 'mlops',
    label: 'MLOps',
    description:
      'Du notebook à la production : suivi d’expériences, déploiement, surveillance et réentraînement des modèles.',
    icon: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    color: '--cat-mlops',
    group: 'Ingénierie',
  },
  {
    slug: 'securite',
    label: 'Sécurité',
    description: 'Sécurité applicative, gestion des secrets et conformité.',
    icon: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    color: '--cat-securite',
    group: 'Ingénierie',
  },
  {
    slug: 'outils',
    label: 'Outils & productivité',
    description: 'Jupyter, éditeurs, Git, workflows et automatisation.',
    icon: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
    color: '--cat-outils',
    group: 'Pratique',
  },
  {
    slug: 'carriere',
    label: 'Carrière & apprentissage',
    description: 'Parcours, méthodes agiles, retours d’expérience et ressources.',
    icon: '<path d="M3 20h18"/><path d="M5 20v-5l4-4 3 3 7-7"/><path d="M15 7h4v4"/>',
    color: '--cat-carriere',
    group: 'Pratique',
  },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof categories)[number]['slug'];

export const categorySlugs = categories.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
