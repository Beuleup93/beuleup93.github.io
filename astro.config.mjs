import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { site } from './src/config.ts';
import { satteri } from '@astrojs/markdown-satteri';
import { hastEnhance } from './src/plugins/hast-enhance.ts';

export default defineConfig({
  site: site.url,
  base: site.base,
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    processor: satteri({ hastPlugins: [hastEnhance] }),
    syntaxHighlight: {
      type: 'shiki',
      // Les blocs mermaid sont rendus côté client, à la demande
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-default' },
      defaultColor: false,
    },
  },
});
