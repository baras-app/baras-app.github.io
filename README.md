# baras-app.github.io

The website for [BARAS](https://github.com/baras-app/baras), a combat log parser for Star Wars: The Old Republic. It's built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # build the site and run the tests
```

## Where things live

All text is Markdown. You shouldn't need to touch layout code to change what the page says.

| What | Where |
| --- | --- |
| Headline, pitch | `src/components/Hero.astro` |
| Numbers band | `src/components/Stats.astro` |
| Features | `src/content/features/*.md`, one file per feature. `group: main` is a card with a screenshot; `more` is a one-line item under the cards. Sorted by `order`. |
| Install steps | `src/content/install/` (one file per OS tab) |
| FAQ | `src/content/faq/*.md` (one file per question; the file name is the link anchor, e.g. `/#unsigned-warnings`) |
| Guides | `src/content/guides/*.mdx` |
| Colors and fonts | `src/styles/global.css` |
| Old URL redirects | `astro.config.mjs` |
| Link preview card | `scripts/og-card.html` (see below) |

### Add an FAQ question

Create `src/content/faq/my-question.md`:

```md
---
question: "Does BARAS work with X?"
group: General      # General | Timers | Effects | Linux
order: 5            # position within the group
---

Answer in Markdown.
```

### Add a guide

Create `src/content/guides/my-guide.mdx` with a `title` and a `description`. It appears at `/guides/my-guide/` and in the guide list, and the footer shows a "Guides" link as soon as any guide exists. Guides can use the shared components:

```mdx
import Tabs from '../../components/Tabs.astro';
import TabPanel from '../../components/TabPanel.astro';
import Callout from '../../components/Callout.astro';

<Tabs syncKey="os" autoSelectPlatform>
  <TabPanel label="Windows" platform="windows">…</TabPanel>
  <TabPanel label="Linux" platform="linux">…</TabPanel>
</Tabs>

<Callout kind="tip" title="Heads up">…</Callout>
```

## Link preview card

Discord, Reddit and other sites show `src/assets/og-card.png` when someone shares a link to the site. Its source is `scripts/og-card.html`. After changing the headline or numbers there, regenerate the image (needs Chromium) and commit it:

```bash
npm run og-card
```

## Screenshots and clips

Until you add media, each slot shows a labelled placeholder at the correct shape (16:9 for the top of the page, 16:10 for features).

**Screenshot:** save it in `src/assets/screenshots/`, then reference it from the feature's frontmatter. Astro resizes and compresses it automatically.

```md
image: ../../assets/screenshots/overlays.png
```

The pictures at the top of the page are the `slides` in `src/components/Hero.astro`.

**Several screenshots:** list them under `gallery:` (each with `image:` and `alt:`) and they become a carousel. See `src/content/features/analysis.md`.

**Clip:** save an MP4 in `public/clips/` and set `video:`. If `image:` is also set, it's shown as the still frame until the clip plays. Clips play muted and on loop, only while they're on screen. Visitors who've asked their system for reduced motion get a play button instead.

```md
video: /clips/overlays.mp4
```

**Gallery:** a feature row can show extra screenshots in a small strip underneath. Each one opens full size when clicked.

```md
gallery:
  - image: ../../assets/screenshots/explorer-overview.png
    alt: What the screenshot shows, for screen readers
    caption: "Overview: every player's numbers at a glance"
```

To convert a raw screen capture (keep clips short, ideally under ~4 MB):

```bash
ffmpeg -i capture.mkv -vf "scale=1280:-2,fps=30" -c:v libx264 -crf 26 -preset slow -an -movflags +faststart public/clips/overlays.mp4
```
