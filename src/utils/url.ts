import { site } from '../config';

/** Préfixe un chemin interne avec le `base` du site (ex. `/articles/` → `/mon-depot/articles/`). */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** URL absolue (canonique, Open Graph, JSON-LD). */
export function absoluteUrl(path: string): string {
  return new URL(href(path), site.url).toString();
}

export function tagSlug(tag: string): string {
  return tag
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
