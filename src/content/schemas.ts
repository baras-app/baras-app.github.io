import { z } from 'astro/zod';

type ImageHelper = () => z.ZodTypeAny;

/** One entry in the Features section. The body is one or two sentences. */
export const featureSchema = (image: ImageHelper) =>
  z
    .object({
      title: z.string(),
      /** main: a card with a screenshot. more: a one-line item under the cards. */
      group: z.enum(['main', 'more']),
      order: z.number(),
      /** Screenshot in src/assets/screenshots/, relative to the Markdown file; the poster frame when there's a video */
      image: image().optional(),
      /** Looping clip in public/clips/, e.g. /clips/overlays.mp4 */
      video: z.string().startsWith('/clips/').optional(),
      alt: z.string().optional(),
      /** Several screenshots shown as a carousel, in place of image */
      gallery: z.array(z.object({ image: image(), alt: z.string() })).min(2).optional(),
      /** A "read more" link after the text */
      link: z.object({ href: z.string(), label: z.string() }).optional(),
    })
    .refine((d) => !(d.image || d.video) || d.alt, { message: 'alt is required with an image or video', path: ['alt'] });

export const installSchema = z.object({
  label: z.enum(['Windows', 'macOS', 'Linux']),
  platform: z.enum(['windows', 'macos', 'linux']),
  order: z.number(),
});

export const faqSchema = z.object({
  question: z.string(),
  group: z.enum(['Getting started', 'General', 'Switching to BARAS', 'Timers', 'Effects', 'Linux']),
  order: z.number(),
  /** Anchor id; defaults to the file name */
  id: z.string().optional(),
});

export const guideSchema = z.object({
  title: z.string(),
  description: z.string(),
  order: z.number().optional(),
});

/** Release notes copied verbatim from the app repo (`just site-changelogs`); no frontmatter */
export const changelogSchema = z.object({});
