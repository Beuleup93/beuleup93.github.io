/**
 * Jeux de données fictifs mais réalistes pour illustrer l'article sur la visualisation.
 * Tout est déterministe (graine fixe) : les graphiques sont identiques à chaque compilation.
 */
import { gaussian, mulberry32 } from '../components/charts/utils';

export const ventesParRegion = [
  { label: 'Île-de-France', value: 4_820_000 },
  { label: 'Auvergne-Rhône-Alpes', value: 3_950_000 },
  { label: 'Occitanie', value: 2_760_000 },
  { label: 'Nouvelle-Aquitaine', value: 2_410_000 },
  { label: 'Hauts-de-France', value: 1_980_000 },
  { label: 'Bretagne', value: 1_240_000 },
  { label: 'Normandie', value: 870_000 },
];

export const traficMensuel = [
  { label: 'janv.', value: 8.2 },
  { label: 'févr.', value: 8.9 },
  { label: 'mars', value: 9.4 },
  { label: 'avr.', value: 14.8 },
  { label: 'mai', value: 17.5 },
  { label: 'juin', value: 18.1 },
  { label: 'juil.', value: 16.4 },
  { label: 'août', value: 15.2 },
  { label: 'sept.', value: 19.6 },
  { label: 'oct.', value: 21.3 },
  { label: 'nov.', value: 22.9 },
  { label: 'déc.', value: 24.1 },
];

/** Délais de livraison en heures : une distribution asymétrique (la moyenne est tirée vers la droite). */
export const delaisLivraison: number[] = (() => {
  const rng = mulberry32(2026);
  const out: number[] = [];
  while (out.length < 420) {
    const v = Math.exp(Math.log(26) + 0.62 * gaussian(rng));
    if (v < 108) out.push(v);
  }
  return out;
})();

/** Dose (mg) et réponse (%) : une relation croissante avec du bruit. */
export const doseReponse: { x: number; y: number }[] = (() => {
  const rng = mulberry32(93);
  return Array.from({ length: 64 }, () => {
    const x = 10 + rng() * 90;
    const y = 14 + 0.7 * x + 8.5 * gaussian(rng);
    return { x: Math.round(x * 10) / 10, y: Math.round(Math.min(100, Math.max(0, y)) * 10) / 10 };
  });
})();

export const coutsCloud = [
  { label: 'Calcul', value: 31 },
  { label: 'Stockage', value: 22 },
  { label: 'Réseau', value: 14 },
  { label: 'Bases de données', value: 12 },
  { label: 'Supervision', value: 9 },
  { label: 'Sécurité', value: 7 },
  { label: 'Autres', value: 5 },
];

export const ticketsParEquipe = {
  series: ['Résolus', 'En cours', 'En attente'],
  rows: [
    { label: 'Data', values: [62, 24, 14] },
    { label: 'Plateforme', values: [48, 32, 20] },
    { label: 'Produit', values: [71, 18, 11] },
  ],
};

export const satisfaction = [
  { label: 'T1', value: 72 },
  { label: 'T2', value: 74 },
  { label: 'T3', value: 76 },
];
