import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories, categorySlugs, type CategorySlug } from './config';

const knownSlugs: readonly string[] = categorySlugs;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(5).max(110),
        description: z.string().min(30).max(200),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        // L'enum dérive de src/config.ts : un slug inconnu fait échouer le build
        category: z
          .string({ error: 'La thématique (`category`) est obligatoire.' })
          .refine((v) => knownSlugs.includes(v), {
            error: (issue) =>
              `Thématique inconnue « ${String(issue.input)} ». ` +
              `Valeurs possibles (src/config.ts) : ${categories.map((c) => c.slug).join(', ')}.`,
          })
          .transform((v) => v as CategorySlug),
        tags: z.array(z.string().trim().min(1)).default([]),
        draft: z.boolean().default(false),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        // Série d'articles : même `name` et ordre croissant avec `part`
        series: z.object({ name: z.string().min(3), part: z.number().int().min(1) }).optional(),
      })
      .refine((d) => !d.cover || !!d.coverAlt, {
        path: ['coverAlt'],
        error: 'Une image de couverture (`cover`) nécessite un texte alternatif (`coverAlt`).',
      })
      .refine((d) => !d.updatedDate || d.updatedDate >= d.pubDate, {
        path: ['updatedDate'],
        error: '`updatedDate` doit être postérieure à `pubDate`.',
      }),
});

export const collections = { blog };
