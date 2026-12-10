import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { featureSchema, installSchema, faqSchema, guideSchema, changelogSchema } from './content/schemas';

const features = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/features' }),
  schema: ({ image }) => featureSchema(image),
});

const install = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/install' }),
  schema: installSchema,
});

const faq = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/faq' }),
  schema: faqSchema,
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
  schema: guideSchema,
});

const changelog = defineCollection({
  loader: glob({ pattern: 'v*.md', base: './src/content/changelog', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: changelogSchema,
});

export const collections = { features, install, faq, guides, changelog };
