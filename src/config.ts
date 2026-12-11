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
    'ZaleExplains : la data, l’IA, les agents IA et le DevOps expliqués simplement, par Saliou Ndao, data engineer à Lyon.',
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
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/saliou-ndao/', icon: 'linkedin' },
];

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
}

export const categories = [
  {
    slug: 'data',
    label: 'Data',
    description: 'Data engineering, qualité, modélisation, pipelines, SQL et analyse.',
    icon: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    color: '--cat-data',
  },
  {
    slug: 'ia',
    label: 'IA',
    description: 'Machine learning, deep learning, LLM, RAG et évaluation.',
    icon: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    color: '--cat-ia',
  },
  {
    slug: 'agents-ia',
    label: 'Agents IA',
    description: 'Orchestration, LangGraph, outils, mémoire et systèmes multi-agents.',
    icon: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3.5" r="1"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/><path d="M2 14h2M20 14h2"/>',
    color: '--cat-agents-ia',
  },
  {
    slug: 'devops',
    label: 'DevOps',
    description:
      'CI/CD, GitHub Actions, conteneurs, infrastructure as code, observabilité et cloud.',
    icon: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/>',
    color: '--cat-devops',
  },
  {
    slug: 'programmation',
    label: 'Programmation',
    description:
      'Python, R, SQL, Java, TypeScript : langages, patterns et bonnes pratiques de code.',
    icon: '<path d="M4 17l6-6-6-6"/><path d="M12 19h8"/>',
    color: '--cat-programmation',
  },
  {
    slug: 'dev',
    label: 'Développement',
    description: 'Langages, frameworks, architecture logicielle et bonnes pratiques.',
    icon: '<path d="M8 8l-5 4 5 4"/><path d="M16 8l5 4-5 4"/><path d="M14 5l-4 14"/>',
    color: '--cat-dev',
  },
  {
    slug: 'securite',
    label: 'Sécurité',
    description: 'Sécurité applicative, gestion des secrets et conformité.',
    icon: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    color: '--cat-securite',
  },
  {
    slug: 'outils',
    label: 'Outils & productivité',
    description: 'Éditeurs, workflows et automatisation.',
    icon: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
    color: '--cat-outils',
  },
  {
    slug: 'carriere',
    label: 'Carrière & apprentissage',
    description: 'Parcours, retours d’expérience et ressources.',
    icon: '<path d="M3 20h18"/><path d="M5 20v-5l4-4 3 3 7-7"/><path d="M15 7h4v4"/>',
    color: '--cat-carriere',
  },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof categories)[number]['slug'];

export const categorySlugs = categories.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
