import rss from '@astrojs/rss';
import type { APIContext, GetStaticPaths } from 'astro';
import { site } from '../../config';
import { getActiveCategories, getPosts } from '../../utils/posts';
import { href } from '../../utils/url';

export const getStaticPaths = (async () => {
  const cats = await getActiveCategories();
  return cats.map((c) => ({ params: { slug: c.slug }, props: { cat: c } }));
}) satisfies GetStaticPaths;

export async function GET(context: APIContext) {
  const { cat } = context.props as Awaited<ReturnType<typeof getStaticPaths>>[number]['props'];
  const posts = (await getPosts()).filter((p) => p.data.category === cat.slug);
  return rss({
    title: `${site.name} — ${cat.label}`,
    description: cat.description,
    site: context.site!,
    customData: `<language>${site.lang}</language>`,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: href(`/articles/${p.id}/`),
      categories: [cat.label, ...p.data.tags],
    })),
  });
}
