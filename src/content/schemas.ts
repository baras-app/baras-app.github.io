import { z } from 'astro/zod';

type ImageHelper = () => z.ZodTypeAny;

export const featureSchema = (image: ImageHelper) =>
  z.object({
    title: z.string(),
    /** Small gold label above the title */
    eyebrow: z.string(),
    order: z.number(),
    /** Screenshot in src/assets/screenshots/, relative to the Markdown file */
    image: image().optional(),
    /** Looping clip in public/clips/, e.g. /clips/overlays.mp4 */
    video: z.string().startsWith('/clips/').optional(),
    alt: z.string(),
    /** Shown in the placeholder box until a screenshot or clip exists */
    placeholder: z.string(),
    /** Extra screenshots shown small under the row; each opens full size */
    gallery: z
      .array(z.object({ image: image(), alt: z.string(), caption: z.string() }))
      .optional(),
  });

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
