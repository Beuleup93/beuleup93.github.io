/**
 * Données et calculs de l'article « Réduction de dimension ».
 * Tout est calculé à la compilation (ACP, t-SNE) avec des graines fixes : les graphiques sont de vrais résultats.
 */
import { gaussian, mean, mulberry32, pca, tsne } from '../components/charts/utils';

/* 1) Un nuage 2D corrélé : pour montrer les axes principaux ------------------------------ */
export const demo2d = (() => {
  const rng = mulberry32(7);
  const ang = (32 * Math.PI) / 180;
  const raw = Array.from({ length: 70 }, () => {
    const a = 1.9 * gaussian(rng);
    const b = 0.55 * gaussian(rng);
    return [a * Math.cos(ang) - b * Math.sin(ang), a * Math.sin(ang) + b * Math.cos(ang)];
  });
  const mx = mean(raw.map((p) => p[0]!));
  const my = mean(raw.map((p) => p[1]!));
  const points = raw.map((p) => ({ x: p[0]! - mx, y: p[1]! - my }));
  const res = pca(
    points.map((p) => [p.x, p.y]),
    false,
  );
  return { points, pc1: res.components[0]!, pc2: res.components[1]!, ratios: res.ratios };
})();

/* 2) Annonces de logements : 8 variables pilotées par deux facteurs cachés ------------- */
export const features = [
  'Surface',
  'Pièces',
  'Chambres',
  'Loyer',
  'Charges',
  'Distance au centre',
  'Score énergétique',
  'Étage',
];

export const logements = (() => {
  const rng = mulberry32(2024);
  const rows = Array.from({ length: 320 }, () => {
    const size = gaussian(rng);
    const standing = gaussian(rng);
    const e = () => gaussian(rng);
    return [
      60 + 22 * size + 4 * e(),
      3 + 1.1 * size + 0.35 * e(),
      2 + 0.9 * size + 0.35 * e(),
      900 + 260 * size + 330 * standing + 90 * e(),
      140 + 35 * size + 25 * standing + 20 * e(),
      6 - 2.2 * standing + 1.2 * e(),
      50 + 12 * standing + 8 * e(),
      3 + 2.5 * e(),
    ];
  });
  const res = pca(rows, true);
  const loyers = rows.map((r) => r[3]!);
  const sorted = [...loyers].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length / 3)]!;
  const q2 = sorted[Math.floor((2 * sorted.length) / 3)]!;
  const classe = loyers.map((l) => (l < q1 ? 0 : l < q2 ? 1 : 2));
  return { rows, ...res, classe, tercileLabels: ['Loyer bas', 'Loyer moyen', 'Loyer élevé'] };
})();

export const scoresPoints = logements.scores.map((s, i) => ({
  x: s[0]!,
  y: s[1]!,
  c: logements.classe[i]!,
}));
export const eigen = logements.values;
export const ratios = logements.ratios;
export const cumul = ratios.reduce<number[]>(
  (acc, r) => [...acc, (acc[acc.length - 1] ?? 0) + r],
  [],
);

/* 3) Quatre groupes dans un espace à 10 dimensions : la variance n'est pas la séparation -- */
export const clusters = (() => {
  const rng = mulberry32(4);
  const p = 10;
  const k = 4;
  const per = 90;
  // Deux directions « de bruit » très variables (écart-type 2,5) ; les groupes diffèrent dans les 8 autres.
  const centers = Array.from({ length: k }, () =>
    Array.from({ length: p }, (_, j) => (j < 2 ? 0 : 2.5 * gaussian(rng))),
  );
  const rows: number[][] = [];
  const classe: number[] = [];
  for (let i = 0; i < k; i++) {
    for (let m = 0; m < per; m++) {
      rows.push(
        Array.from({ length: p }, (_, j) => centers[i]![j]! + (j < 2 ? 2.5 : 1) * gaussian(rng)),
      );
      classe.push(i);
    }
  }
  // Rotation pseudo-aléatoire : le bruit n'est alors aligné sur aucune colonne d'origine.
  for (let s = 0; s < 40; s++) {
    const a = Math.floor(rng() * p);
    const b = Math.floor(rng() * p);
    if (a === b) continue;
    const th = rng() * Math.PI * 2;
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    for (const r of rows) {
      const x = r[a]!;
      const y = r[b]!;
      r[a] = cs * x - sn * y;
      r[b] = sn * x + cs * y;
    }
  }
  const res = pca(rows, true);
  const acp = res.scores.map((sc, i) => ({ x: sc[0]!, y: sc[1]!, c: classe[i]! }));
  const emb = tsne(res.Z, {
    perplexity: 30,
    iterations: 800,
    learningRate: 50,
    seed: 3,
    init: res.scores,
  });
  const tsnePts = emb.map((e, i) => ({ x: e[0]!, y: e[1]!, c: classe[i]! }));
  return { acp, tsne: tsnePts, ratios: res.ratios, n: rows.length };
})();

/* 4) Malédiction de la dimension : les distances se ressemblent de plus en plus -------- */
export const concentration = (() => {
  const dims = [2, 5, 10, 20, 50, 100, 200, 500, 1000];
  const rng = mulberry32(123);
  return dims.map((d) => {
    const n = 60;
    const pts = Array.from({ length: n }, () => Array.from({ length: d }, () => rng()));
    let acc = 0;
    const refs = 12;
    for (let r = 0; r < refs; r++) {
      let dmin = Infinity;
      let dmax = 0;
      for (let j = 0; j < n; j++) {
        if (j === r) continue;
        let s = 0;
        for (let k = 0; k < d; k++) s += (pts[r]![k]! - pts[j]![k]!) ** 2;
        const dist = Math.sqrt(s);
        dmin = Math.min(dmin, dist);
        dmax = Math.max(dmax, dist);
      }
      acc += (dmax - dmin) / dmin;
    }
    return { label: String(d), value: Math.round((acc / refs) * 100) / 100 };
  });
})();

/* Chiffres cités dans le texte de l'article (calculés, jamais saisis à la main) --------- */
import { fr } from '../components/charts/utils';
const pc = (v: number, d = 0) => `${fr(v * 100, d)} %`;
export const stats = {
  demoPc1: pc(demo2d.ratios[0]!),
  demoPc2: pc(demo2d.ratios[1]!),
  pc1: pc(ratios[0]!),
  pc2: pc(ratios[1]!),
  pc3: pc(ratios[2]!),
  cumul2: pc(cumul[1]!),
  cumul3: pc(cumul[2]!),
  n90: cumul.findIndex((c) => c >= 0.9) + 1,
  n95: cumul.findIndex((c) => c >= 0.95) + 1,
  kaiser: eigen.filter((v) => v > 1).length,
  clustersPc12: pc(clusters.ratios[0]! + clusters.ratios[1]!),
  conc2: fr(concentration[0]!.value, 1),
  conc1000: fr(concentration[concentration.length - 1]!.value, 2),
};
export const loadings = (k: number) =>
  features.map((label, j) => ({
    label,
    value: Math.round(logements.components[k]![j]! * 100) / 100,
  }));
