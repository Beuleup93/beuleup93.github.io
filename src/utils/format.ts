import { site } from '../config';

const dateFmt = new Intl.DateTimeFormat(site.locale, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export const formatDate = (d: Date): string => dateFmt.format(d);
export const isoDate = (d: Date): string => d.toISOString();

/** Temps de lecture estimé en minutes (≈ 230 mots/min, blocs de code comptés à moitié). */
export function readingTime(markdown: string): number {
  const code = [...markdown.matchAll(/```[\s\S]*?```/g)].map((m) => m[0]).join(' ');
  const prose = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^(import|export)\s.*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`|\-[\]()!]/g, ' ');
  const words =
    prose.split(/\s+/).filter(Boolean).length + code.split(/\s+/).filter(Boolean).length / 2;
  return Math.max(1, Math.round(words / 230));
}
