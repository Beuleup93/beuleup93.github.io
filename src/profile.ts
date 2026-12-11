/** Contenu de la page « À propos » et de l'accueil (issu du CV). À modifier librement. */

export interface Experience {
  period: string;
  role: string;
  org: string;
  place?: string;
  points: string[];
  stack?: string[];
}

export const now = {
  label: 'En ce moment',
  title: 'Data management PK/PD',
  text: 'Jeux PopPK/PD au format NONMEM à partir de SDTM/ADaM, contrôle qualité automatisé et traçabilité, chez Sanofi (via Capgemini Engineering).',
};

export const experiences: Experience[] = [
  {
    period: 'Depuis juil. 2025',
    role: 'Data scientist / data ingénieur — R Data Management, pharmacocinétique et données cliniques',
    org: 'Sanofi (Capgemini Engineering)',
    place: 'Montpellier',
    points: [
      'Construction de jeux de données PopPK/PD prêts pour l’analyse (format NONMEM) à partir des données brutes SDTM/ADaM, pilotée par le DCP (Dataset Creation Plan) et le protocole de l’étude, pour les pharmacométriciens et modeleurs.',
      'Contrôle qualité automatisé : qualité des données, contrôles structurels, reproduction de références, lignage source → cible, traçabilité et reproductibilité (versionnage, empreintes SHA-256).',
      'Extraction automatisée de documents : DCP (tableaux Word) et protocole (PDF/Word, avec lecture par vision des matrices de calendrier d’activités et des figures) pour dériver les spécifications de variables.',
      'Portage R → Python d’un modèle PK/PD (deux compartiments + compartiment d’effet + Emax), validé par comparaison croisée, pour générer des jeux « factices » structurellement fidèles : les modeleurs démarrent avant l’arrivée des vraies données.',
      'Évaluation de PumasAId (assistant de pharmacométrie piloté par Claude Code via le Model Context Protocol, écosystème Julia/Pumas), à la demande de la mission : analyse comparative (forces et limites), conception et intégration de workflows sur mesure, recommandations.',
      'Mise en place de Git/GitHub au démarrage de chaque étude et accompagnement de l’équipe.',
      'Collaboration avec pharmacométriciens, modeleurs et biostatisticiens, dans le respect des exigences GxP (revue humaine, validation, documentation).',
    ],
    stack: ['R', 'Python', 'NONMEM', 'SDTM / ADaM', 'Git / GitHub', 'MCP'],
  },
  {
    period: 'Oct. 2024 – oct. 2025',
    role: 'Data ingénieur',
    org: 'Airbus',
    points: [
      'Conception, modélisation et automatisation de pipelines d’ingestion, d’intégration et de traitement sur Palantir Foundry.',
      'Maintenance et évolution des applications Workshop ; gestion des accès utilisateurs.',
    ],
    stack: ['Palantir Foundry', 'Python', 'PySpark', 'TypeScript'],
  },
  {
    period: 'Août 2023 – août 2024',
    role: 'Ingénieur TMA Java',
    org: 'EDF — Direction Technique',
    points: [
      'Maintenance applicative (code et documentation) et développement de nouvelles fonctionnalités.',
      'Intégration et déploiement continus : automatisation des builds, des tests et des déploiements.',
    ],
    stack: ['Java', 'CI/CD'],
  },
  {
    period: 'Nov. 2022 – juin 2023',
    role: 'Data ingénieur',
    org: 'Stellantis',
    points: [
      'Pipelines d’ingestion et de transformation sur Palantir Foundry, documentation technique de chaque développement.',
    ],
    stack: ['Palantir Foundry', 'Python', 'PySpark', 'JavaScript'],
  },
  {
    period: 'Avr. 2022 – sept. 2024',
    role: 'Recherche et développement en NLP',
    org: 'OFA Attestation légale',
    place: 'Lyon',
    points: [
      'Du document à la donnée : corpus spécialisé BTP (web scraping et API publiques), modèles de plongement lexical.',
      'Classifieur de documents par réseau de neurones profond ; extracteur d’entités sur des documents de conformité avec AWS.',
    ],
    stack: ['Python', 'PyTorch', 'AWS SageMaker'],
  },
  {
    period: 'Avr. – sept. 2021',
    role: 'Business Intelligence / IoT',
    org: 'McPhy Energy',
    place: 'Grenoble',
    points: [
      'Plateforme BI pour les ventes et la logistique, avec BI temps réel sur la couche IoT.',
    ],
    stack: ['Power BI', 'Talend', 'SQL Server'],
  },
  {
    period: '2018 – 2020',
    role: 'Ingénieur études et développement, puis développeur C# et Java',
    org: 'Atos, ByteTech, Port Autonome de Dakar',
    place: 'Dakar',
    points: ['Premières expériences : CRM Salesforce (certifié ADM 201), .NET et Spring Boot.'],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Langages', items: ['Python', 'R', 'SQL', 'Java', 'TypeScript', 'XQuery'] },
  {
    group: 'Bases de données',
    items: ['PostgreSQL', 'Oracle', 'SQL Server', 'MySQL', 'MongoDB', 'Snowflake'],
  },
  { group: 'Big data', items: ['Spark', 'PySpark', 'Hadoop', 'Databricks'] },
  {
    group: 'Data stack',
    items: ['Palantir Foundry', 'dbt', 'Airflow', 'AWS Glue', 'Azure Data Factory'],
  },
  { group: 'BI', items: ['Entrepôts', 'Data lake', 'Lakehouse', 'Talend', 'Power BI'] },
  {
    group: 'Machine learning',
    items: ['Supervisé', 'Non supervisé', 'Analyse multidimensionnelle'],
  },
  {
    group: 'Deep learning & NLP',
    items: ['PyTorch', 'TensorFlow', 'SageMaker', 'Textract', 'Embeddings', 'GPT'],
  },
  {
    group: 'Web & restitution',
    items: ['Streamlit', 'Dash', 'Shiny', 'Bokeh', 'Angular', 'Workshop'],
  },
  {
    group: 'DevOps',
    items: ['Docker', 'Kubernetes', 'GitLab CI/CD', 'Jenkins', 'Terraform', 'Ansible', 'Git'],
  },
  { group: 'Méthodes', items: ['Agile Scrum', 'CRISP-DM'] },
];

/** Résumé affiché sur l'accueil. */
export const stackSummary: { label: string; text: string }[] = [
  { label: 'langages', text: 'Python, R, SQL, Java' },
  { label: 'data', text: 'PySpark, dbt, Airflow, Foundry' },
  { label: 'ia', text: 'ML, DL, NLP, GenAI' },
  { label: 'devops', text: 'Docker, Kubernetes, GitLab CI, Terraform' },
  { label: 'en ce moment', text: 'PopPK/PD : SDTM/ADaM → NONMEM' },
];

export const education = [
  {
    period: '2020 – 2022',
    title: 'Master Statistique, informatique et science des données',
    place: 'Université Lumière Lyon 2',
  },
  {
    period: '2017 – 2019',
    title: 'Master Systèmes d’information distribués (génie logiciel)',
    place: 'Université Cheikh Anta Diop, Dakar',
  },
  {
    period: '2016 – 2017',
    title: 'Licence Informatique',
    place: 'Université Cheikh Anta Diop, Dakar',
  },
];

export const languages = ['Français', 'Anglais'];
export const interests = ['Formation', 'Actualité et géopolitique', 'Bénévolat'];
