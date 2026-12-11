import type { APIContext } from 'astro';
import { href } from '../utils/url';

export function GET({ site }: APIContext) {
  const sitemap = new URL(href('/sitemap-index.xml'), site).toString();
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
