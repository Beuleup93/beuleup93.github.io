import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../config';
import { getPosts } from '../utils/posts';
import { getCategory } from '../config';
import { href } from '../utils/url';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    trailingSlash: true,
    customData: `<language>${site.lang}</language>`,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: href(`/articles/${p.id}/`),
      categories: [getCategory(p.data.category)!.label, ...p.data.tags],
    })),
  });
}
