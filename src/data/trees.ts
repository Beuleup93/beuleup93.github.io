/**
 * Données de l'article « Arbres de décision et forêts aléatoires ».
 * Un arbre CART (critère de Gini) et une forêt (bagging + sous-ensemble de variables)
 * sont réellement construits ici, à la compilation du site, sur des données simulées (graine fixe).
 */
import { gaussian, mulberry32 } from '../components/charts/utils';

export interface Pt {
  x: number[];
  y: 0 | 1;
}

type Node =
  | { leaf: true; p: number; n: number }
  | {
      leaf: false;
      f: number;
      t: number;
      left: Node;
      right: Node;
      n: number;
      gain: number;
    };

const gini = (n1: number, n: number) => (n === 0 ? 0 : 1 - ((n1 / n) ** 2 + ((n - n1) / n) ** 2));

interface Opts {
  maxDepth: number;
  minLeaf: number;
  /** Nombre de variables tirées au hasard à chaque nœud (toutes si absent). */
  mtry?: number;
}

function build(data: Pt[], depth: number, o: Opts, rng: () => number): Node {
  const n = data.length;
  const n1 = data.reduce((s, d) => s + d.y, 0);
  const leaf: Node = { leaf: true, p: n ? n1 / n : 0.5, n };
  if (depth >= o.maxDepth || n < 2 * o.minLeaf || n1 === 0 || n1 === n) return leaf;

  const nf = data[0]!.x.length;
  let feats = Array.from({ length: nf }, (_, i) => i);
  if (o.mtry && o.mtry < nf) {
    feats = feats.sort(() => rng() - 0.5).slice(0, o.mtry);
  }
  const parent = gini(n1, n);
  let best: { f: number; t: number; score: number } | undefined;
  for (const f of feats) {
    const sorted = [...data].sort((a, b) => a.x[f]! - b.x[f]!);
    let l1 = 0;
    for (let i = 0; i < n - 1; i++) {
      l1 += sorted[i]!.y;
      const nl = i + 1;
      if (sorted[i]!.x[f] === sorted[i + 1]!.x[f]) continue;
      if (nl < o.minLeaf || n - nl < o.minLeaf) continue;
      const score = (nl * gini(l1, nl) + (n - nl) * gini(n1 - l1, n - nl)) / n;
      if (!best || score < best.score)
        best = { f, t: (sorted[i]!.x[f]! + sorted[i + 1]!.x[f]!) / 2, score };
    }
  }
  if (!best || best.score >= parent - 1e-12) return leaf;
  const left = data.filter((d) => d.x[best.f]! <= best.t);
  const right = data.filter((d) => d.x[best.f]! > best.t);
  return {
    leaf: false,
    f: best.f,
    t: best.t,
    n,
    gain: n * (parent - best.score),
    left: build(left, depth + 1, o, rng),
    right: build(right, depth + 1, o, rng),
  };
}

const prob = (node: Node, x: number[]): number =>
  node.leaf ? node.p : prob(x[node.f]! <= node.t ? node.left : node.right, x);

const leaves = (node: Node): number => (node.leaf ? 1 : leaves(node.left) + leaves(node.right));

const accuracy = (p: (x: number[]) => number, data: Pt[]) =>
  data.filter((d) => (p(d.x) >= 0.5 ? 1 : 0) === d.y).length / data.length;

export const tree = (train: Pt[], maxDepth: number, minLeaf = 1) =>
  build(train, 0, { maxDepth, minLeaf }, mulberry32(1));

export function forest(train: Pt[], nTrees: number, seed: number, mtry: number) {
  const rng = mulberry32(seed);
  return Array.from({ length: nTrees }, () => {
    const boot = Array.from(
      { length: train.length },
      () => train[Math.floor(rng() * train.length)]!,
    );
    return build(boot, 0, { maxDepth: 99, minLeaf: 1, mtry }, rng);
  });
}

/* Jeu de données 1 : deux demi-lunes bruitées -------------------------------------------- */
function moons(n: number, seed: number, noise = 0.5): Pt[] {
  const rng = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => {
    const y = (i % 2) as 0 | 1;
    const t = rng() * Math.PI;
    const x1 = (y ? 1 - Math.cos(t) : Math.cos(t)) + noise * gaussian(rng);
    const x2 = (y ? 0.5 - Math.sin(t) : Math.sin(t)) + noise * gaussian(rng);
    return { x: [x1, x2], y };
  });
}
const train = moons(150, 7);
const test = moons(600, 99);

const bounds = {
  x0: Math.min(...train.map((d) => d.x[0]!)) - 0.2,
  x1: Math.max(...train.map((d) => d.x[0]!)) + 0.2,
  y0: Math.min(...train.map((d) => d.x[1]!)) - 0.2,
  y1: Math.max(...train.map((d) => d.x[1]!)) + 0.2,
};

const N = 36;
const gridOf = (p: (x: number[]) => number) =>
  Array.from({ length: N }, (_, j) =>
    Array.from({ length: N }, (_, i) =>
      p([
        bounds.x0 + ((i + 0.5) / N) * (bounds.x1 - bounds.x0),
        bounds.y1 - ((j + 0.5) / N) * (bounds.y1 - bounds.y0),
      ]),
    ),
  );

const shallow = tree(train, 3);
const full = tree(train, 99);
const trees = forest(train, 100, 5, 1);
const forestProb = (x: number[]) => trees.reduce((s, t) => s + prob(t, x), 0) / trees.length;

export const maps = {
  bounds,
  train,
  shallow: {
    grid: gridOf((x) => prob(shallow, x)),
    train: accuracy((x) => prob(shallow, x), train),
    test: accuracy((x) => prob(shallow, x), test),
    leaves: leaves(shallow),
  },
  full: {
    grid: gridOf((x) => prob(full, x)),
    train: accuracy((x) => prob(full, x), train),
    test: accuracy((x) => prob(full, x), test),
    leaves: leaves(full),
  },
  forest: {
    grid: gridOf(forestProb),
    train: accuracy(forestProb, train),
    test: accuracy(forestProb, test),
  },
};

/** Précision d'apprentissage et de test selon la profondeur maximale de l'arbre. */
export const depthCurve = (() => {
  const depths = Array.from({ length: 12 }, (_, i) => i + 1);
  const rows = depths.map((d) => {
    const t = tree(train, d);
    const p = (x: number[]) => prob(t, x);
    return { d, train: accuracy(p, train) * 100, test: accuracy(p, test) * 100 };
  });
  const best = rows.reduce((a, b) => (b.test >= a.test ? b : a));
  return {
    labels: depths.map(String),
    train: rows.map((r) => r.train),
    test: rows.map((r) => r.test),
    bestDepth: best.d,
    bestTest: best.test,
  };
})();

/**
 * Précision de test selon le nombre d'arbres : moyenne sur 15 tirages de k arbres parmi les 100
 * (un seul tirage dépendrait de la chance), comparée à un arbre unique sans limite.
 */
export const forestCurve = (() => {
  const rng = mulberry32(77);
  const ks = Array.from({ length: 60 }, (_, i) => i + 1);
  const testProbs = trees.map((t) => test.map((d) => prob(t, d.x)));
  const acc = ks.map((k) => {
    let total = 0;
    const reps = 15;
    for (let r = 0; r < reps; r++) {
      const idx = Array.from({ length: trees.length }, (_, i) => i)
        .sort(() => rng() - 0.5)
        .slice(0, k);
      const ok = test.filter((d, j) => {
        const p = idx.reduce((s, i) => s + testProbs[i]![j]!, 0) / k;
        return (p >= 0.5 ? 1 : 0) === d.y;
      }).length;
      total += ok / test.length;
    }
    return (total / reps) * 100;
  });
  const single = accuracy((x) => prob(full, x), test) * 100;
  return {
    labels: ks.map(String),
    forest: acc,
    single: ks.map(() => single),
    first: acc[0]!,
    last: acc[acc.length - 1]!,
  };
})();

/* Jeu de données 2 : importance des variables (2 informatives, 1 corrélée, 3 de bruit) --------- */
export const importance = (() => {
  const gen = (n: number, seed: number): Pt[] => {
    const rng = mulberry32(seed);
    return Array.from({ length: n }, () => {
      const a = gaussian(rng);
      const b = gaussian(rng);
      const y: 0 | 1 = a + 0.6 * b + 0.7 * gaussian(rng) > 0 ? 1 : 0;
      return {
        x: [a, b, a + 0.3 * gaussian(rng), gaussian(rng), gaussian(rng), gaussian(rng)],
        y,
      };
    });
  };
  const tr = gen(500, 3);
  const te = gen(800, 4);
  const ts = forest(tr, 100, 8, 2);
  const p = (x: number[]) => ts.reduce((s, t) => s + prob(t, x), 0) / ts.length;
  const base = accuracy(p, te);

  // Importance par impureté : somme des gains de chaque variable
  const mdi = Array.from({ length: 6 }, () => 0);
  const walk = (node: Node) => {
    if (node.leaf) return;
    mdi[node.f]! += node.gain;
    walk(node.left);
    walk(node.right);
  };
  ts.forEach(walk);
  const mdiSum = mdi.reduce((a, b) => a + b, 0);

  // Importance par permutation sur le jeu de test
  const rng = mulberry32(21);
  const perm = Array.from({ length: 6 }, (_, f) => {
    let drop = 0;
    for (let r = 0; r < 5; r++) {
      const col = te.map((d) => d.x[f]!).sort(() => rng() - 0.5);
      const shuffled = te.map((d, i) => ({ ...d, x: d.x.map((v, k) => (k === f ? col[i]! : v)) }));
      drop += base - accuracy(p, shuffled);
    }
    return Math.max(0, drop / 5);
  });
  const permSum = perm.reduce((a, b) => a + b, 0) || 1;
  const labels = [
    'x1 (informative)',
    'x2 (informative)',
    'x3 (copie bruitée de x1)',
    'x4 (bruit)',
    'x5 (bruit)',
    'x6 (bruit)',
  ];
  return {
    base: base * 100,
    rows: labels.map((label, i) => ({
      label,
      values: [(mdi[i]! / mdiSum) * 100, (perm[i]! / permSum) * 100] as [number, number],
    })),
  };
})();

export const fmt = (v: number, d = 1) =>
  v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
