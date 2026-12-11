/**
 * Mini-API pour les vues et les notes en étoiles (Cloudflare Workers + KV).
 * Aucune donnée personnelle : ni IP, ni cookie, ni identifiant n'est stocké.
 *
 *   GET  /stats?slug=…   → { views, count, average }
 *   POST /view           { slug }                 → stats
 *   POST /rate           { slug, value, previous? } → stats
 */

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  STATS: KV;
  /** Origines autorisées, séparées par des virgules (ex. https://beuleup93.github.io). */
  ALLOWED_ORIGINS: string;
}

interface Stored {
  views: number;
  count: number;
  sum: number;
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/;
const MAX_BODY = 1024;

const empty = (): Stored => ({ views: 0, count: 0, sum: 0 });

const publicStats = (r: Stored) => ({
  views: r.views,
  count: r.count,
  average: r.count > 0 ? Math.round((r.sum / r.count) * 10) / 10 : 0,
});

const isStar = (v: unknown): v is number =>
  Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5;

async function load(env: Env, slug: string): Promise<Stored> {
  const raw = await env.STATS.get(`post:${slug}`);
  if (!raw) return empty();
  try {
    return { ...empty(), ...(JSON.parse(raw) as Partial<Stored>) };
  } catch {
    return empty();
  }
}

const save = (env: Env, slug: string, r: Stored) =>
  env.STATS.put(`post:${slug}`, JSON.stringify(r));

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
    const originOk = allowed.includes(origin);
    const cors: HeadersInit = {
      'Access-Control-Allow-Origin': originOk ? origin : allowed[0] || 'null',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const json = (data: unknown, status = 200, extra: HeadersInit = {}) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
          ...cors,
          ...extra,
        },
      });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    // Les écritures ne sont acceptées que depuis le site.
    if (request.method === 'POST' && !originOk) return json({ error: 'origine refusée' }, 403);

    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/stats') {
      const slug = url.searchParams.get('slug') ?? '';
      if (!SLUG.test(slug)) return json({ error: 'slug invalide' }, 400);
      return json(publicStats(await load(env, slug)));
    }

    if (request.method === 'POST' && (url.pathname === '/view' || url.pathname === '/rate')) {
      const text = await request.text();
      if (text.length > MAX_BODY) return json({ error: 'corps trop gros' }, 413);
      let body: { slug?: unknown; value?: unknown; previous?: unknown };
      try {
        body = JSON.parse(text);
      } catch {
        return json({ error: 'JSON invalide' }, 400);
      }
      const slug = typeof body.slug === 'string' ? body.slug : '';
      if (!SLUG.test(slug)) return json({ error: 'slug invalide' }, 400);

      const record = await load(env, slug);
      if (url.pathname === '/view') {
        record.views += 1;
      } else {
        if (!isStar(body.value)) return json({ error: 'note invalide (1 à 5)' }, 400);
        if (body.previous !== undefined && body.previous !== null && !isStar(body.previous)) {
          return json({ error: 'note précédente invalide' }, 400);
        }
        if (body.previous && record.count > 0) {
          record.sum += body.value - (body.previous as number);
        } else {
          record.count += 1;
          record.sum += body.value;
        }
      }
      await save(env, slug, record);
      return json(publicStats(record));
    }

    return json({ error: 'introuvable' }, 404);
  },
};
