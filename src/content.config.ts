import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'
import { SITE } from './config.ts'

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** Drafts show in the dev server only. */
    draft: z.boolean().default(false),
    /** Hidden posts stay in the repo as references and are excluded everywhere (dev, prod, RSS). */
    hidden: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    author: z.string().default(SITE.author),
    /** Language of the post ('en' or 'vi'). Defaults to 'en'. */
    lang: z.enum(['en', 'vi']).default('en'),
    /** Shared key linking translated versions (e.g. EN & VI) of the same article. */
    translationKey: z.string().optional(),
    /** Image path or URL; replaces the generated share image and card cover. */
    heroImage: z.string().optional(),
    heroAlt: z.string().optional(),
    /** Posts with the same `slug` are grouped and linked as one series. */
    series: z
      .object({
        slug: z.string(),
        title: z.string(),
        part: z.number().int().positive(),
        description: z.string().optional(),
      })
      .optional(),
  }),
})

export const collections = { blog }
