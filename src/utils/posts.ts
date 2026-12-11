import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, type Category } from '../config';
import { tagSlug } from './url';

export type Post = CollectionEntry<'blog'>;

/** Les brouillons sont visibles en dev, ou si INCLUDE_DRAFTS=true (build de test), jamais en production. */
const includeDrafts = import.meta.env.DEV || process.env.INCLUDE_DRAFTS === 'true';

let cache: Post[] | undefined;

export async function getPosts(): Promise<Post[]> {
  cache ??= (await getCollection('blog', ({ data }) => includeDrafts || !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
  return cache;
}

export interface CategoryStat extends Category {
  count: number;
}

/** Thématiques ayant au moins un article publié (les autres n'apparaissent pas dans la navigation). */
export async function getActiveCategories(): Promise<CategoryStat[]> {
  const posts = await getPosts();
  return categories
    .map((c) => ({ ...c, count: posts.filter((p) => p.data.category === c.slug).length }))
    .filter((c) => c.count > 0);
}

export interface TagStat {
  tag: string;
  slug: string;
  count: number;
}

export async function getTags(): Promise<TagStat[]> {
  const posts = await getPosts();
  const map = new Map<string, TagStat>();
  for (const p of posts)
    for (const tag of p.data.tags) {
      const slug = tagSlug(tag);
      const cur = map.get(slug);
      if (cur) cur.count++;
      else map.set(slug, { tag, slug, count: 1 });
    }
  return [...map.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'fr'));
}

/** Articles liés : même thématique d'abord, puis tags en commun. */
export function getRelated(current: Post, posts: Post[], limit = 3): Post[] {
  const tags = new Set(current.data.tags.map(tagSlug));
  return posts
    .filter((p) => p.id !== current.id)
    .map((p) => {
      const shared = p.data.tags.filter((t) => tags.has(tagSlug(t))).length;
      return { p, score: (p.data.category === current.data.category ? 100 : 0) + shared * 10 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.pubDate.valueOf() - a.p.data.pubDate.valueOf())
    .slice(0, limit)
    .map((x) => x.p);
}
