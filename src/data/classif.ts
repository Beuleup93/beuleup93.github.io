/**
 * Données de l'article « Évaluer un classifieur » : scores simulés (graine fixe),
 * puis matrice de confusion, ROC, AUC et précision-rappel calculés réellement.
 */
import { gaussian, mulberry32 } from '../components/charts/utils';

interface Scored {
  score: number;
  y: 0 | 1;
}

/** Scores d'un modèle : les positifs tirent vers le haut, avec un recouvrement réaliste. */
function simulate(n: number, prevalence: number, seed: number, sep = 1.6): Scored[] {
  const rng = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const y: 0 | 1 = rng() < prevalence ? 1 : 0;
    const z = (y ? sep : 0) + gaussian(rng);
    return { y, score: 1 / (1 + Math.exp(-(z - sep / 2) * 1.4)) };
  });
}

export function confusion(data: Scored[], threshold: number) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const d of data) {
    const pred = d.score >= threshold ? 1 : 0;
    if (pred && d.y) tp++;
    else if (pred && !d.y) fp++;
    else if (!pred && !d.y) tn++;
    else fn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 1;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { tp, fp, tn, fn, precision, recall, f1, accuracy: (tp + tn) / data.length };
}

const grid = Array.from({ length: 101 }, (_, i) => i / 100);

function curves(data: Scored[]) {
  const pos = data.filter((d) => d.y).length;
  const neg = data.length - pos;
  const roc = grid.map((t) => {
    const c = confusion(data, t);
    return { x: c.fp / neg, y: c.tp / pos };
  });
  const pr = grid.slice(0, 100).map((t) => {
    const c = confusion(data, t);
    return { x: c.recall, y: c.precision };
  });
  const auc = (pts: { x: number; y: number }[]) => {
    const p = [...pts].sort((a, b) => a.x - b.x);
    let s = 0;
    for (let i = 1; i < p.length; i++) s += ((p[i]!.y + p[i - 1]!.y) / 2) * (p[i]!.x - p[i - 1]!.x);
    return s;
  };
  const rocFull = [{ x: 1, y: 1 }, ...roc, { x: 0, y: 0 }];
  return { roc, pr, aucRoc: auc(rocFull), aucPr: auc(pr), pos, neg };
}

/* 1) Fraude rare : 1 % de positifs ------------------------------------------------------- */
export const rare = simulate(20000, 0.01, 11);
export const rareAt = confusion(rare, 0.5);
export const rareBaseline = 1 - rare.filter((d) => d.y).length / rare.length;
export const rareCurves = curves(rare);

/* 2) Cas équilibré : 20 % de positifs, pour le seuil et la matrice -------------------------- */
export const balanced = simulate(5000, 0.2, 23);
export const balancedAt = confusion(balanced, 0.5);
export const balancedCurves = curves(balanced);

export const thresholdSweep = (() => {
  const ts = Array.from({ length: 19 }, (_, i) => (i + 1) * 0.05);
  const rows = ts.map((t) => ({ t, ...confusion(balanced, t) }));
  return {
    labels: ts.map((t) => t.toFixed(2).replace('.', ',')),
    precision: rows.map((r) => r.precision * 100),
    recall: rows.map((r) => r.recall * 100),
    f1: rows.map((r) => r.f1 * 100),
    bestT: rows.reduce((a, b) => (b.f1 > a.f1 ? b : a)).t,
    bestF1: Math.max(...rows.map((r) => r.f1)),
  };
})();

/** ROC et PR comparées entre les deux situations, avec les mêmes scores de modèle. */
export const compare = {
  rocBalanced: balancedCurves.roc,
  rocRare: rareCurves.roc,
  prBalanced: balancedCurves.pr,
  prRare: rareCurves.pr,
};

export const pct = (v: number, d = 1) =>
  (v * 100).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Nombre au format français (ex. 0,87), pour les AUC. */
export const dec = (v: number, d = 2) =>
  v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
