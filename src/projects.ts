/**
 * Projets publics présentés sur la page /projets/.
 * Ajouter un projet = ajouter un objet dans le bon groupe (le reste suit tout seul).
 * Les descriptions reprennent ce que contiennent réellement les dépôts.
 */
export interface Project {
  name: string;
  description: string;
  tags: string[];
  /** Lien vers le dépôt public (absent si le code n'est pas public) */
  repo?: string;
  /** Lien vers l'application en ligne */
  url?: string;
}

export interface ProjectGroup {
  title: string;
  intro: string;
  items: Project[];
}

const gh = (name: string) => `https://github.com/Beuleup93/${name}`;

export const projectGroups: ProjectGroup[] = [
  {
    title: 'Application web',
    intro: 'Un produit complet, en ligne, utilisé par de vrais utilisateurs.',
    items: [
      {
        name: 'Foyer : gérer le quotidien à deux ou en famille',
        description:
          'Application web pour suivre au même endroit les dépenses, le budget, l’épargne par objectifs, les factures, les tâches, les courses partagées, le calendrier et les rappels. Installable comme une application sur le téléphone, avec une liste de courses utilisable hors connexion, des notifications sur l’appareil, un scan de tickets de caisse lu directement sur le téléphone, une interface en quatre langues, des exports et la suppression du compte. Hébergée en Allemagne, actuellement en phase de test.',
        tags: ['PWA', 'Hors connexion', 'Notifications push', 'Multilingue', 'Confidentialité'],
        url: 'https://foyer-fr.duckdns.org',
      },
    ],
  },
  {
    title: 'Data engineering et MLOps',
    intro:
      'Des pipelines de données et un déploiement de modèle, du code à l’exécution : orchestration, conteneurs, tests.',
    items: [
      {
        name: 'Pipeline ETL e-commerce',
        description:
          'Pipeline ETL complet (extraction, transformation, chargement) pour traiter des données e-commerce avec Python et PostgreSQL, conteneurisé avec Docker et vérifié par une intégration continue GitHub Actions.',
        tags: ['Python', 'PostgreSQL', 'Docker', 'GitHub Actions'],
        repo: gh('etl-python-postgresql'),
      },
      {
        name: 'Orchestration ETL avec Apache Airflow',
        description:
          'Orchestration du pipeline ETL e-commerce avec Airflow : DAG principal, DAG de contrôles de qualité des données, supervision des exécutions, planification et alertes en cas d’échec.',
        tags: ['Python', 'Apache Airflow', 'Qualité des données'],
        repo: gh('airflow-etl-pipeline'),
      },
      {
        name: 'Déploiement d’un modèle de machine learning',
        description:
          'Un modèle entraîné avec PyCaret, exposé dans une application Streamlit et empaqueté dans un conteneur Docker : du notebook à une application utilisable.',
        tags: ['Python', 'PyCaret', 'Streamlit', 'Docker'],
        repo: gh('MLStreamlitDocker'),
      },
    ],
  },
  {
    title: 'Data science et statistiques',
    intro:
      'Projets réalisés pendant le Master 2 SISE (Université Lyon 2) : modélisation, text mining, vision par ordinateur et applications interactives.',
    items: [
      {
        name: 'dgrGlm : régression logistique par descente de gradient',
        description:
          'Package R (système S3) de régression logistique binaire dont les paramètres sont optimisés par descente de gradient, avec une version distribuée sur les différents cœurs de l’ordinateur.',
        tags: ['R', 'Package', 'Régression logistique', 'Calcul parallèle'],
        repo: gh('dgrGlm'),
      },
      {
        name: 'Interface d’apprentissage supervisé',
        description:
          'Application graphique destinée à des utilisateurs sans compétence en programmation : appliquer des algorithmes de classification et de régression à un jeu de données, puis obtenir les métriques d’évaluation et des graphiques adaptés à chaque modèle.',
        tags: ['Python', 'Machine learning', 'Interface graphique'],
        repo: gh('ProjetPythonSISE'),
      },
      {
        name: 'Analyse d’offres d’emploi par text mining',
        description:
          'Application R-Shiny interactive qui collecte des offres d’emploi par web scraping puis les analyse (type de poste, compétences, expérience demandée) avec des méthodes de text mining.',
        tags: ['R', 'Shiny', 'Text mining', 'Web scraping'],
        repo: gh('jobScraping'),
      },
      {
        name: 'Reconnaissance faciale et émotions en direct',
        description:
          'Challenge de web mining en deux jours : application Streamlit pilotant la webcam, qui détecte les personnes en temps réel, reconnaît les étudiants de la promotion et estime leur émotion.',
        tags: ['Python', 'OpenCV', 'Streamlit', 'Vision par ordinateur'],
        repo: gh('Facial_recognition'),
      },
      {
        name: 'Analyse de données de sécurité',
        description:
          'Application Shiny d’analyse de données de sécurité issues d’une simulation d’attaques, avec exploration interactive.',
        tags: ['R', 'Shiny', 'Sécurité'],
        repo: gh('DataSecurityAnalysis'),
      },
      {
        name: 'Exploration comparative de corpus Reddit et arXiv',
        description:
          'Outil d’exploration de documents issus de Reddit et d’arXiv avec une approche comparative, pensé pour faciliter le travail des chercheurs en sciences humaines et sociales.',
        tags: ['Python', 'NLTK', 'Analyse de corpus'],
        repo: gh('python_reddit_arxiv'),
      },
      {
        name: 'Catégorisation automatique d’articles scientifiques',
        description:
          'Projet d’initiation à la recherche : regrouper des articles par clustering (classification ascendante hiérarchique, k-means), puis attribuer une catégorie à chaque groupe d’après ses mots-clés les plus fréquents.',
        tags: ['Python', 'Clustering', 'Text mining'],
        repo: gh('projet_init_recherche'),
      },
    ],
  },
  {
    title: 'Ce site',
    intro: 'Le blog que vous lisez est lui-même un projet public.',
    items: [
      {
        name: 'ZaleExplains',
        description:
          'Blog statique en français : Astro, MDX, TypeScript strict et Tailwind. Il contient des graphiques SVG générés à la construction (dont ACP, t-SNE, arbres de décision calculés sur place), une recherche Pagefind, des tests Playwright et d’accessibilité, un déploiement GitHub Actions, et un petit Worker Cloudflare pour les notes et les vues.',
        tags: ['Astro', 'TypeScript', 'MDX', 'Playwright', 'Cloudflare Workers'],
        repo: gh('beuleup93.github.io'),
      },
    ],
  },
];

export const githubProfile = 'https://github.com/Beuleup93';
