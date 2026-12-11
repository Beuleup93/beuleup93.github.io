/**
 * Données de l'article MLOps : une dérive de données simulée (PSI et KS calculés)
 * et la dégradation d'un modèle avec ou sans réentraînement (simulation illustrative).
 */
import { gaussian, mulberry32 } from '../components/charts/utils';

const sample = (rng: () => number, n: number, mu: number, sd: number) =>
  Array.from({ length: n }, () => mu + sd * gaussian(rng));

/* 1) Dérive d'une variable : référence (entraînement) contre production ------------------ */
export const drift = (() => {
  const rng = mulberry32(31);
  const ref = sample(rng, 3000, 60, 14);
  const prod = sample(rng, 3000, 70, 18);
  const lo = 10;
  const hi = 130;
  const width = 10;
  const nb = (hi - lo) / width;
  const count = (xs: number[]) => {
    const c = Array.from({ length: nb }, () => 0);
    for (const x of xs) c[Math.min(nb - 1, Math.max(0, Math.floor((x - lo) / width)))]! += 1;
    return c.map((v) => v / xs.length);
  };
  const pr = count(ref);
  const pp = count(prod);
  const eps = 1e-4;
  const psi = pr.reduce((s, r, i) => {
    const a = Math.max(r, eps);
    const b = Math.max(pp[i]!, eps);
    return s + (b - a) * Math.log(b / a);
  }, 0);
  const sr = [...ref].sort((a, b) => a - b);
  const sp = [...prod].sort((a, b) => a - b);
  let i = 0;
  let j = 0;
  let ks = 0;
  while (i < sr.length && j < sp.length) {
    if (sr[i]! <= sp[j]!) i++;
    else j++;
    ks = Math.max(ks, Math.abs(i / sr.length - j / sp.length));
  }
  const bins = pr.map((r, k) => ({
    label: String(lo + k * width),
    ref: r * 100,
    prod: pp[k]! * 100,
  }));
  return { bins, psi, ks };
})();

/* 2) Dégradation d'un modèle : sans réentraînement / avec réentraînement déclenché -------- */
export const decay = (() => {
  const rng = mulberry32(17);
  const weeks = Array.from({ length: 26 }, (_, i) => i + 1);
  const base = (w: number) => 0.92 - 0.0025 * w - (w >= 10 ? 0.012 * (w - 10) : 0);
  const noise = weeks.map(() => 0.004 * gaussian(rng));
  const sans = weeks.map((w, i) => base(w) + noise[i]!);
  const alertWeek = sans.findIndex((v) => v < 0.85) + 1;
  const retrainWeek = alertWeek + 1;
  const avec = weeks.map((w, i) =>
    w < retrainWeek ? sans[i]! : 0.915 - 0.0025 * (w - retrainWeek) + noise[i]!,
  );
  return {
    labels: weeks.map((w) => `S${w}`),
    sans: sans.map((v) => Math.round(v * 1000) / 10),
    avec: avec.map((v) => Math.round(v * 1000) / 10),
    alertWeek,
    retrainWeek,
  };
})();

import { fr } from '../components/charts/utils';
export const mlopsStats = {
  psi: fr(drift.psi, 2),
  ks: fr(drift.ks, 2),
  alertWeek: decay.alertWeek,
  retrainWeek: decay.retrainWeek,
  finalSans: fr(decay.sans[decay.sans.length - 1]!, 0),
  finalAvec: fr(decay.avec[decay.avec.length - 1]!, 0),
};
