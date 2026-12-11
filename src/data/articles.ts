/**
 * Données des graphiques des premiers articles.
 * Tout est calculé à la construction à partir d'hypothèses écrites ici :
 * ce sont des illustrations, pas des mesures.
 */
import { gaussian, mulberry32 } from '../components/charts/utils';

/* Agents : la fiabilité se compose, le contexte gonfle ------------------------------------- */
const steps = Array.from({ length: 21 }, (_, k) => k);
export const agentReliability = {
  labels: steps.map(String),
  p99: steps.map((k) => 100 * 0.99 ** k),
  p95: steps.map((k) => 100 * 0.95 ** k),
  p90: steps.map((k) => 100 * 0.9 ** k),
};
export const agentStats = {
  p95at10: Math.round(100 * 0.95 ** 10),
  p99at10: Math.round(100 * 0.99 ** 10),
  p90at10: Math.round(100 * 0.9 ** 10),
};

/** Jetons cumulés envoyés au modèle si chaque étape renvoie tout l'historique. */
const tokens = (obs: number) => {
  let total = 0;
  return Array.from({ length: 13 }, (_, k) => {
    if (k > 0) total += 1500 + k * (obs + 150);
    return total / 1000;
  });
};
export const agentTokens = {
  labels: Array.from({ length: 13 }, (_, k) => String(k)),
  full: tokens(1200),
  trimmed: tokens(300),
};

/* CI/CD : durée d'un pipeline selon l'organisation ---------------------------------------- */
const step = { install: 3.5, installCache: 0.5, lint: 0.7, tests: 2.5, build: 2.0 };
const f1 = (v: number) => String(v).replace('.', ',');
export const cicd = {
  rows: [
    { label: 'Séquentiel, sans cache', value: step.install + step.lint + step.tests + step.build },
    {
      label: 'Séquentiel, avec cache',
      value: step.installCache + step.lint + step.tests + step.build,
    },
    {
      label: 'Cache + jobs en parallèle',
      value: step.installCache + Math.max(step.lint, step.tests, step.build),
    },
  ],
  step,
  text: {
    install: f1(step.install),
    installCache: f1(step.installCache),
    lint: f1(step.lint),
    tests: f1(step.tests),
    build: f1(step.build),
  },
};

/* Qualité des données : taux de rejet quotidien et motifs ---------------------------------- */
export const rejet = (() => {
  const rng = mulberry32(5);
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const rate = days.map((d) => {
    const base = 1.1 + 0.25 * gaussian(rng);
    const incident = d >= 19 ? (d === 19 ? 3.2 : d === 20 ? 6.4 : 4.1 - 0.35 * (d - 21)) : 0;
    return Math.max(0.2, base + Math.max(0, incident));
  });
  return { labels: days.map((d) => `J${d}`), rate };
})();
export const motifs = [
  { label: 'Montant hors plage', value: 412 },
  { label: 'Client manquant', value: 268 },
  { label: 'Doublon sur la clé', value: 131 },
  { label: 'Date dans le futur', value: 74 },
  { label: 'Montant négatif', value: 41 },
  { label: 'Autres', value: 29 },
];

/* Pharmacocinétique : un compartiment, absorption d'ordre 1 (équation de Bateman) ------------ */
const dose = 100; // mg
const ka = 1.2; // 1/h
const ke = 0.12; // 1/h
const vf = 40; // L
export const pkParams = { dose, ka, ke, vf, tHalf: Math.log(2) / ke };
const conc = (t: number) =>
  t <= 0 ? 0 : ((dose * ka) / (vf * (ka - ke))) * (Math.exp(-ke * t) - Math.exp(-ka * t));
const hours = Array.from({ length: 73 }, (_, i) => i); // 0 à 72 h
export const pk = {
  labels: hours.map(String),
  single: hours.map(conc),
  repeated: hours.map((t) => [0, 12, 24, 36, 48, 60].reduce((s, d) => s + conc(t - d), 0)),
  lloq: 0.1,
  cmax: Math.max(...hours.map(conc)),
  tmax: Math.log(ka / ke) / (ka - ke),
};
/** Quelques lignes d'un fichier NONMEM pour un sujet (une dose, puis des prélèvements). */
export const nonmemRows = (() => {
  const rows: {
    id: number;
    time: number;
    amt: number | null;
    dv: number | null;
    evid: number;
    mdv: number;
  }[] = [{ id: 1, time: 0, amt: dose, dv: null, evid: 1, mdv: 1 }];
  for (const t of [0.5, 1, 2, 4, 8, 24]) {
    rows.push({ id: 1, time: t, amt: null, dv: Math.round(conc(t) * 100) / 100, evid: 0, mdv: 0 });
  }
  return rows;
})();

/* Python et R : appréciation personnelle, de 0 à 5 ------------------------------------------ */
export const pythonR = [
  { label: 'Pipelines et production', values: [5, 2.5] as [number, number] },
  { label: 'ML et deep learning', values: [5, 3] as [number, number] },
  { label: 'Statistiques avancées', values: [3.5, 5] as [number, number] },
  { label: 'Visualisation exploratoire', values: [3.5, 5] as [number, number] },
  { label: 'Rapports reproductibles', values: [4, 4.5] as [number, number] },
  { label: 'Écosystème pharma', values: [3, 4.5] as [number, number] },
];
