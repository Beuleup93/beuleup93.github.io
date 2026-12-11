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
  title: 'Data management clinique',
  text: 'Scripts R, contrôle qualité et bases PK/PD (CDISC SDTM/ADaM, NONMEM) chez Sanofi, via Capgemini Engineering.',
};

export const experiences: Experience[] = [
  {
    period: 'Depuis juil. 2025',
    role: 'Data scientist / data ingénieur — R Data Management, pharmacocinétique',
    org: 'Sanofi (Capgemini Engineering)',
    place: 'Lyon',
    points: [
      'Scripts R robustes de contrôle qualité, traitement et transformation de données cliniques (conformité CDISC : SDTM / ADaM).',
      'Automatisation du data cleaning et création de bases PK/PD adaptées à NONMEM.',
      'Collaboration avec data managers, biostatisticiens et modelers en environnement GxP.',
    ],
    stack: ['R', 'CDISC', 'NONMEM'],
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
  {
    group: 'Données',
    items: ['Python', 'R', 'SQL', 'PySpark', 'Palantir Foundry', 'dbt', 'Airflow', 'AWS Glue'],
  },
  {
    group: 'Plateformes',
    items: ['Databricks', 'Azure Data Factory', 'Snowflake', 'PostgreSQL', 'SQL Server', 'MongoDB'],
  },
  {
    group: 'IA & ML',
    items: ['PyTorch', 'TensorFlow', 'NLP', 'AWS SageMaker', 'Textract', 'Embeddings'],
  },
  {
    group: 'DevOps',
    items: ['Docker', 'Kubernetes', 'GitLab CI/CD', 'Jenkins', 'Terraform', 'Ansible', 'Git'],
  },
  { group: 'Restitution', items: ['Power BI', 'Streamlit', 'Dash', 'Shiny', 'Workshop'] },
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
