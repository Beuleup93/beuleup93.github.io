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
  /** Présentation détaillée, dépliable (facultative) */
  details?: { title: string; text: string }[];
  /** Captures d'écran (données de démonstration uniquement), 390 × 622 px */
  images?: { src: string; alt: string }[];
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
    intro: 'Un produit complet, en ligne, ouvert à tous.',
    items: [
      {
        name: 'Foyer : gérer son quotidien, seul(e), à deux ou en famille',
        description:
          'Une seule application pour suivre ses dépenses et son budget, mettre de l’argent de côté, ne plus oublier une facture, un rendez-vous ou une tâche, et tenir la liste de courses. À utiliser seul(e) ou en partageant un foyer avec son conjoint ou sa famille. Elle s’ouvre dans le navigateur, s’installe sur le téléphone et fonctionne en quatre langues. Hébergée en Allemagne, actuellement en phase de test.',
        tags: ['PWA', 'Hors connexion', 'Notifications push', 'Multilingue', 'Confidentialité'],
        url: 'https://foyer-fr.duckdns.org',
        images: [
          {
            src: '/projets/foyer-plus.webp',
            alt: 'Menu Plus de Foyer : accès au budget, aux objectifs d’épargne, à l’équilibre (qui doit quoi), aux factures, aux statistiques et au bilan du mois.',
          },
          {
            src: '/projets/foyer-budget.webp',
            alt: 'Écran Budget de Foyer : jauge circulaire indiquant ce qu’il reste à dépenser ce mois-ci, avec le montant dépensé, le montant par jour et la projection de fin de mois.',
          },
          {
            src: '/projets/foyer-courses.webp',
            alt: 'Liste de courses de Foyer rangée par rayon (frais, fruits et légumes, épicerie), avec un bouton pour noter la dépense au passage en caisse.',
          },
          {
            src: '/projets/foyer-connexion.webp',
            alt: 'Page de connexion de Foyer : champs email et mot de passe, lien « Mot de passe oublié » et lien pour créer un compte.',
          },
        ],
        details: [
          {
            title: 'Seul(e) ou à plusieurs',
            text: 'Un compte suffit pour s’organiser soi-même. Pour partager, on invite son conjoint ou sa famille dans un même foyer : chacun voit alors les mêmes dépenses, le même calendrier, les mêmes tâches et la même liste de courses. Un autre foyer ne voit jamais le vôtre.',
          },
          {
            title: 'Savoir où va l’argent',
            text: 'On note une dépense en quelques secondes, ou on photographie le ticket de caisse : montant, date et magasin sont pré-remplis, et la photo est lue sur le téléphone sans être envoyée. Loyer et abonnements se saisissent une fois. Le budget du mois s’affiche sous forme de jauge avec ce qu’il reste par jour et une projection de fin de mois. Les statistiques et le bilan du mois montrent ce qui pèse le plus.',
          },
          {
            title: 'Mettre de côté',
            text: 'Des objectifs d’épargne (un voyage, un imprévu…), partagés ou rien que pour soi, avec l’avancement en un coup d’œil et un rappel chaque mois.',
          },
          {
            title: 'Ne rien oublier',
            text: 'L’accueil répond à « que dois-je faire aujourd’hui ? » : tâches, factures à payer et rendez-vous, avec un rond à toucher pour cocher. Le calendrier du foyer peut aussi se retrouver dans Google Agenda ou Apple Calendrier. Des rappels arrivent en notification sur l’appareil.',
          },
          {
            title: 'Des courses sans friction',
            text: 'Une liste permanente, rangée par rayon, que tout le foyer complète depuis son téléphone. Elle reste utilisable sans réseau au magasin. À la sortie, on note le montant du ticket en un geste, et la dépense est créée. Une fonction « Que cuisiner avec mes achats ? » propose trois plats à partir des ingrédients cochés.',
          },
          {
            title: 'Qui doit quoi ?',
            text: 'À deux ou en famille, Foyer calcule l’équilibre des dépenses partagées (parts égales ou réparties comme on le souhaite) et indique qui doit combien à qui, avec un remboursement noté d’un geste. Rien ne se paie dans l’application : elle tient les comptes.',
          },
          {
            title: 'Vos données',
            text: 'Aucune publicité, aucun traceur, aucune donnée revendue. On peut exporter ses données et supprimer son compte à tout moment.',
          },
        ],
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
