/** Utilitaires partagés par les graphiques SVG (calculés à la compilation, sans JavaScript côté client). */

export const fr = (v: number, digits = 0): string =>
  v.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Graduations « rondes » de 0 à un maximum arrondi. */
export function niceScale(max: number, count = 4) {
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  const step = m * mag;
  const top = step * Math.ceil(max / step - 1e-9);
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 1e6; v += step) ticks.push(Number(v.toPrecision(12)));
  return { step, top, ticks };
}

/** Générateur pseudo-aléatoire déterministe : les mêmes données à chaque compilation. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Loi normale centrée réduite (Box-Muller). */
export function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-9);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};

/** Coefficient de corrélation de Pearson et droite des moindres carrés. */
export function regression(points: { x: number; y: number }[]) {
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const p of points) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
  }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r: sxy / Math.sqrt(sxx * syy) };
}

/** Valeurs et vecteurs propres d'une matrice symétrique (méthode de Jacobi). Trié par valeur propre décroissante. */
export function jacobiEigen(matrix: number[][]) {
  const n = matrix.length;
  const a = matrix.map((r) => [...r]);
  const v: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p]![q]! ** 2;
    if (off < 1e-20) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p]![q]!;
        if (Math.abs(apq) < 1e-14) continue;
        const phi = 0.5 * Math.atan2(2 * apq, a[q]![q]! - a[p]![p]!);
        const c = Math.cos(phi);
        const s = Math.sin(phi);
        for (let k = 0; k < n; k++) {
          const akp = a[k]![p]!;
          const akq = a[k]![q]!;
          a[k]![p] = c * akp - s * akq;
          a[k]![q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p]![k]!;
          const aqk = a[q]![k]!;
          a[p]![k] = c * apk - s * aqk;
          a[q]![k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k]![p]!;
          const vkq = v[k]![q]!;
          v[k]![p] = c * vkp - s * vkq;
          v[k]![q] = s * vkp + c * vkq;
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[j]![j]! - a[i]![i]!);
  return {
    values: order.map((i) => a[i]![i]!),
    // vecteurs[k] = k-ième composante principale (de longueur n)
    vectors: order.map((i) => v.map((row) => row[i]!)),
  };
}

/** ACP « à la main » : centre (et réduit si demandé), puis diagonalise la matrice de covariance. */
export function pca(X: number[][], standardize = true) {
  const n = X.length;
  const p = X[0]!.length;
  const means = Array.from({ length: p }, (_, j) => mean(X.map((r) => r[j]!)));
  const sds = Array.from({ length: p }, (_, j) =>
    standardize ? Math.sqrt(X.reduce((s, r) => s + (r[j]! - means[j]!) ** 2, 0) / (n - 1)) : 1,
  );
  const Z = X.map((r) => r.map((v, j) => (v - means[j]!) / sds[j]!));
  const cov = Array.from({ length: p }, (_, i) =>
    Array.from({ length: p }, (_, j) => Z.reduce((s, r) => s + r[i]! * r[j]!, 0) / (n - 1)),
  );
  const { values, vectors } = jacobiEigen(cov);
  const total = values.reduce((a, b) => a + b, 0);
  // Signe stable : la plus grande composante (en valeur absolue) de chaque axe est positive.
  const comps = vectors.map((vec) => {
    const big = vec.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
    return big < 0 ? vec.map((x) => -x) : vec;
  });
  const scores = Z.map((r) => comps.map((c) => c.reduce((s, w, j) => s + w * r[j]!, 0)));
  return { values, ratios: values.map((v) => v / total), components: comps, scores, Z };
}

/** t-SNE exact (adapté à quelques centaines de points), déterministe. */
export function tsne(
  X: number[][],
  {
    perplexity = 30,
    iterations = 700,
    learningRate = 50,
    seed = 11,
    init,
  }: {
    perplexity?: number;
    iterations?: number;
    learningRate?: number;
    seed?: number;
    init?: number[][];
  } = {},
): number[][] {
  const n = X.length;
  const rng = mulberry32(seed);
  const D2 = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let d = 0;
      for (let k = 0; k < X[i]!.length; k++) d += (X[i]![k]! - X[j]![k]!) ** 2;
      D2[i]![j] = d;
      D2[j]![i] = d;
    }
  }
  const logU = Math.log(perplexity);
  const Pc = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    let beta = 1;
    let lo = 0;
    let hi = Infinity;
    const row = new Float64Array(n);
    for (let it = 0; it < 60; it++) {
      let sum = 0;
      let sumDP = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const pj = Math.exp(-D2[i]![j]! * beta);
        row[j] = pj;
        sum += pj;
        sumDP += D2[i]![j]! * pj;
      }
      sum = Math.max(sum, 1e-300);
      const H = Math.log(sum) + (beta * sumDP) / sum;
      const diff = H - logU;
      if (Math.abs(diff) < 1e-5) break;
      if (diff > 0) {
        lo = beta;
        beta = hi === Infinity ? beta * 2 : (beta + hi) / 2;
      } else {
        hi = beta;
        beta = (beta + lo) / 2;
      }
    }
    let s = 0;
    for (let j = 0; j < n; j++) if (j !== i) s += row[j]!;
    for (let j = 0; j < n; j++) Pc[i]![j] = j === i ? 0 : row[j]! / Math.max(s, 1e-300);
  }
  const P = Array.from({ length: n }, (_, i) =>
    Float64Array.from({ length: n }, (_, j) =>
      Math.max((Pc[i]![j]! + Pc[j]![i]!) / (2 * n), 1e-12),
    ),
  );
  // Initialisation : par défaut, les deux premières coordonnées de `init` (typiquement une ACP), ramenées à un écart-type de 1e-4.
  const Y = init
    ? (() => {
        const sx = Math.sqrt(mean(init.map((p) => p[0]! ** 2))) || 1;
        const sy = Math.sqrt(mean(init.map((p) => p[1]! ** 2))) || 1;
        return init.map((p) => [(p[0]! / sx) * 1e-4, (p[1]! / sy) * 1e-4]);
      })()
    : Array.from({ length: n }, () => [gaussian(rng) * 1e-4, gaussian(rng) * 1e-4]);
  const vel = Array.from({ length: n }, () => [0, 0]);
  const gains = Array.from({ length: n }, () => [1, 1]);
  const num = Array.from({ length: n }, () => new Float64Array(n));
  for (let it = 0; it < iterations; it++) {
    const exag = it < 120 ? 4 : 1;
    const mom = it < 120 ? 0.5 : 0.8;
    let sumNum = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = Y[i]![0]! - Y[j]![0]!;
        const dy = Y[i]![1]! - Y[j]![1]!;
        const q = 1 / (1 + dx * dx + dy * dy);
        num[i]![j] = q;
        num[j]![i] = q;
        sumNum += 2 * q;
      }
    }
    for (let i = 0; i < n; i++) {
      let gx = 0;
      let gy = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const mult = (exag * P[i]![j]! - num[i]![j]! / sumNum) * num[i]![j]!;
        gx += mult * (Y[i]![0]! - Y[j]![0]!);
        gy += mult * (Y[i]![1]! - Y[j]![1]!);
      }
      const g = [4 * gx, 4 * gy];
      for (let k = 0; k < 2; k++) {
        const same = Math.sign(g[k]!) === Math.sign(vel[i]![k]!);
        gains[i]![k] = Math.max(0.01, same ? gains[i]![k]! * 0.8 : gains[i]![k]! + 0.2);
        vel[i]![k] = mom * vel[i]![k]! - learningRate * gains[i]![k]! * g[k]!;
        Y[i]![k]! += vel[i]![k]!;
      }
    }
    const cx = mean(Y.map((y) => y[0]!));
    const cy = mean(Y.map((y) => y[1]!));
    for (const y of Y) {
      y[0]! -= cx;
      y[1]! -= cy;
    }
  }
  return Y;
}
