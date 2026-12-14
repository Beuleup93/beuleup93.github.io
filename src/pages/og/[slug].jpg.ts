import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getCategory, site } from '../../config';
import { getPosts } from '../../utils/posts';

/** Couleurs des thématiques (variante sombre), lues dans la feuille de style pour rester cohérentes. */
const css = readFileSync(join(process.cwd(), 'src/styles/global.css'), 'utf8');
const accentOf = (colorVar: string) =>
  new RegExp(`${colorVar}:\\s*(#[0-9a-fA-F]{6})`).exec(css)?.[1] ?? '#b6ff5c';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max) {
      out.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    kept[lines - 1] = kept[lines - 1]!.replace(/\s*\S*$/, '') + '…';
    return kept;
  }
  return out;
}

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Awaited<ReturnType<typeof getPosts>>[number] };
  const cat = getCategory(post.data.category);
  const accent = accentOf(cat?.color ?? '--accent');
  const lines = wrap(post.data.title, 26, 4);
  const size = lines.length > 3 ? 46 : 54;
  const startY = 320;
  const font = "'DejaVu Sans', 'Segoe UI', Arial, Helvetica, sans-serif";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g" cx="92%" cy="-10%" r="75%"><stop offset="0" stop-color="${accent}" stop-opacity="0.28"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    <pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.035"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="#07090d"/>
  <rect width="1200" height="630" fill="url(#p)"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="80" y="70" width="64" height="64" rx="16" fill="${accent}"/>
  <text x="112" y="116" text-anchor="middle" font-family="${font}" font-weight="800" font-size="44" fill="#07090d">Z</text>
  <text x="164" y="116" font-family="${font}" font-weight="700" font-size="34" fill="#f2f3fa">Zale<tspan fill="${accent}">Explains</tspan></text>
  <rect x="80" y="190" width="${(cat?.label.length ?? 6) * 17 + 44}" height="42" rx="21" fill="none" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/>
  <text x="102" y="219" font-family="${font}" font-weight="700" font-size="22" fill="${accent}">${esc((cat?.label ?? '').toUpperCase())}</text>
  ${lines
    .map(
      (l, i) =>
        `<text x="80" y="${startY + i * size * 1.18}" font-family="${font}" font-weight="800" font-size="${size}" fill="#f2f3fa">${esc(l)}</text>`,
    )
    .join('\n  ')}
  <text x="80" y="580" font-family="Consolas, 'DejaVu Sans Mono', monospace" font-size="24" fill="${accent}" letter-spacing="1">LYON · SALIOU NDAO · ${esc(site.url.replace('https://', '').toUpperCase())}</text>
</svg>`;
  // JPEG opaque (sans canal alpha), accepté partout, dont LinkedIn ; 4:4:4 garde le texte net
  const jpg = await sharp(Buffer.from(svg))
    .flatten({ background: '#07090d' })
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
