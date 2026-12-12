# Sujal Lohan · Visual Designer Portfolio

Portfolio of **Sujal Lohan**, a multidisciplinary visual designer working across brand identity, UI/UX & web design, motion graphics & video editing, 3D design and social/campaign creatives.

The structure is adapted from [Harshit Nagila's portfolio](https://github.com/harshit3355/Harshit-Portfolio): a profile header card, a side nav, a main page panel, a Ctrl+K command palette and a live Three.js backdrop. It has been reworked as an editorial designer's portfolio.

## Stack

- React 19 + Vite, react-router-dom
- Sass, self-hosted fonts (Fraunces, Inter, JetBrains Mono via Fontsource)
- Three.js backdrop "Paper Kingdom Sky": a low-poly storybook kingdom with the SL monogram sparkle. It is lazy-loaded as its own chunk, pauses when the tab is hidden, and respects `prefers-reduced-motion` and the Pause toggle.
- A post-build prerender writes crawlable HTML for every route (title, meta, canonical, OG/Twitter, JSON-LD, `<noscript>` summary), plus `sitemap.xml` and `robots.txt`.
- Netlify Forms handles the project-brief form on `/contact`.

## Pages

| Route | What |
| --- | --- |
| `/` | About: headline, bio, stats, philosophy, featured work, toolkit, testimonial, CTA |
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

After choosing a custom domain, update `SITE_URL` in `src/data/site.js` and the URLs in `index.html`.

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/ + prerendered routes + sitemap
npm run preview
node scripts/og.mjs   # regenerate public/og-image.jpg (1200x630)
```

## Deploy (Netlify)

`netlify.toml` already sets the build command (`npm run build`), the publish dir (`dist`), Node 22, cache headers and security headers. `public/_redirects` provides the SPA fallback.

1. Netlify → **Add new site → Import an existing project → GitHub**, then pick this repo.
2. Keep the detected settings and deploy.
3. Netlify → **Forms**: confirm `project-brief` is detected, and add an email notification so briefs reach the inbox.
