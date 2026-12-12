# Sujal Lohan · Visual Designer Portfolio

Portfolio of **Sujal Lohan**, a multidisciplinary visual designer working across brand identity, UI/UX & web design, motion graphics & video editing, 3D design and social/campaign creatives.

The structure is adapted from [Harshit Nagila's portfolio](https://github.com/harshit3355/Harshit-Portfolio): a profile header card, a side nav, a main page panel, a Ctrl+K command palette and a live Three.js backdrop. It has been reworked as an editorial designer's portfolio.

## Stack

- React 19 + Vite, react-router-dom
- Sass, self-hosted fonts (Fraunces, Inter, JetBrains Mono via Fontsource)
- Three.js backdrop "Paper Kingdom Sky": a low-poly storybook kingdom, plus six clickable 3D design-theory tiles (Gestalt, rule of thirds, proportion, focal point, colour ratios, golden ratio) that open the project each one shaped. It is lazy-loaded as its own chunk, pauses when the tab is hidden, and respects `prefers-reduced-motion` and the Pause toggle. Below 1025px, with Save-Data or on low-memory devices, a still of her own Blender render is shown instead of WebGL.
- Real server-side prerendering: each route is rendered with `renderToString` at build time and hydrated in the browser, so all content (not just meta) is in the HTML. Also writes `sitemap.xml` (with images), `robots.txt`, a real `404.html` and `_headers` (CSP with the inline script hash).
- Responsive images: `-640` and `-1024` WebP variants with `srcset` (`node scripts/images.mjs`).
- Netlify Forms handles the project-brief form on `/contact`.

## Pages

| Route | What |
| --- | --- |
| `/` | About: headline and CTAs, featured work, bio, stats, toolkit, philosophy, design theory, testimonial, CTA |
| `/work` | Case studies with discipline filters (`?f=branding`, `uiux`, `motion`, `3d`, `social`, `print`) |
| `/work/:slug` | Case study: hero, meta, brief, approach, process, gallery + lightbox / video reel, outcome |
| `/services` | Six services, each linked to a case study |
| `/kind-words` | Testimonials |
| `/contact` | Brief form, email, phone, socials, resume |

## Editing content

All content lives in two plain files:

- `src/data/site.js`: profile, links, services, philosophy, testimonials, tools, and `SITE_URL`
- `src/data/projects.js`: case studies, filters and galleries (images in `public/media/<project>/`, videos in `public/video/`)

To add a project, drop its images in `public/media/<folder>/` and add an entry to `projects`. It then appears in Work, the command palette, the sitemap and the prerendered routes automatically.

The site URL comes from the `SITE_URL` environment variable, then Netlify's `URL`, then a placeholder. After choosing a custom domain, set `SITE_URL` in Netlify → Site configuration → Environment variables.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/ + prerendered routes + sitemap
npm run preview   # http://localhost:4173 (serves the production build)
npm run test:e2e  # Playwright end-to-end suite against the preview server
node scripts/og.mjs      # share images: public/og-image.jpg + public/og/<slug>.jpg (1200x630)
node scripts/images.mjs  # responsive WebP variants for public/media
```

## Deploy (Netlify)

`netlify.toml` already sets the build command (`npm run build`), the publish dir (`dist`), Node 22, cache headers and security headers. Every route is a real prerendered file, so there is no SPA catch-all: unknown URLs get `404.html` with a true 404 status.

1. Netlify → **Add new site → Import an existing project → GitHub**, then pick this repo.
2. Keep the detected settings and deploy.
3. Netlify → **Forms**: confirm `project-brief` is detected, and add an email notification so briefs reach the inbox.
