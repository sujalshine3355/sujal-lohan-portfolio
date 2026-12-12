// Post-build: render every route to real HTML with React on the server and
// write dist/<route>/index.html with its own <title>, meta, canonical,
// OG/Twitter tags, JSON-LD and preloads; then 404.html, sitemap.xml
// (with images) and robots.txt.
//
// Build order (package.json): vite build -> vite build --ssr -> this script.
import {readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {routes, OG_IMAGE, personLd} from "../src/data/seo.js";
import {SITE_URL, profile} from "../src/data/site.js";
import {projects} from "../src/data/projects.js";
import {srcSet, SIZES, portraitSet} from "../src/data/media.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");
const template = readFileSync(join(dist, "index.html"), "utf8");
const {render} = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => (p.startsWith("http") ? p : `${SITE_URL}${p}`);
const urlFor = (path) => `${SITE_URL}${path === "/" ? "/" : path}`;

// Latin subsets of the two fonts used above the fold (others load lazily).
const assets = readdirSync(join(dist, "assets"));
const fontPreloads = [/^fraunces-latin-standard-normal-.*\.woff2$/, /^inter-latin-wght-normal-.*\.woff2$/]
  .map((re) => assets.find((f) => re.test(f)))
  .filter(Boolean)
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`);

// The largest image above the fold on each page.
const lcpPreload = (path) => {
  if (path === "/") {
    return `<link rel="preload" as="image" href="/brand/portrait.webp" imagesrcset="${portraitSet}" imagesizes="(max-width: 760px) 70vw, 320px" fetchpriority="high" />`;
  }
  const p = projects.find((x) => path === `/work/${x.slug}`);
  if (!p) return "";
  return `<link rel="preload" as="image" href="${p.cover.src}" imagesrcset="${srcSet(p.cover.src, p.cover.w)}" imagesizes="${SIZES.hero}" fetchpriority="high" />`;
};

const head = (r) => {
  const url = urlFor(r.path);
  const image = r.image || OG_IMAGE;
  return [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${r.type || "website"}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(r.imageAlt || `${profile.fullName}, visual designer portfolio`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...fontPreloads,
    lcpPreload(r.path)
  ]
    .filter(Boolean)
    .join("\n    ");
};

const ldFor = (r) => {
  const data = r.jsonLd || {"@context": "https://schema.org", ...personLd};
  return `<script type="application/ld+json" id="route-ld">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
};

const page = (r, html) =>
  template
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, head(r))
    .replace(/<!--ld-->[\s\S]*?<!--\/ld-->/, ldFor(r))
    .replace(/<div id="root">[\s\S]*?<\/div>(?=\s*<\/body>|\s*<script)/, `<div id="root" data-route="${r.path}">${html}</div>`);

for (const r of routes) {
  const out = r.path === "/" ? join(dist, "index.html") : join(dist, r.path.slice(1), "index.html");
  mkdirSync(dirname(out), {recursive: true});
  const html = page(r, render(r.path));
  writeFileSync(out, html);
  // Also <route>.html, so /work/x resolves without a trailing slash on any host.
  if (r.path !== "/") writeFileSync(join(dist, `${r.path.slice(1)}.html`), html);
}

// 404 page: Netlify serves it (status 404) for every unknown path.
writeFileSync(
  join(dist, "404.html"),
  template
    .replace(
      /<!--seo-->[\s\S]*?<!--\/seo-->/,
      `<title>Page not found | ${profile.fullName}</title><meta name="robots" content="noindex" />`
    )
    .replace(/<!--ld-->[\s\S]*?<!--\/ld-->/, "")
    .replace(/<div id="root">[\s\S]*?<\/div>(?=\s*<\/body>|\s*<script)/, `<div id="root">${render("/404")}</div>`)
);

// Sitemap with images (no lastmod: a build date on every URL teaches
// crawlers to ignore it).
const imagesFor = (path) => {
  if (path === "/") return [{loc: profile.portrait, title: `${profile.fullName}, visual designer`}];
  const p = projects.find((x) => path === `/work/${x.slug}`);
  if (!p) return [];
  return [p.cover, ...p.groups.flatMap((g) => g.images)].map((im) => ({loc: im.src, title: im.alt}));
};
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${routes
  .map((r) => {
    const imgs = imagesFor(r.path)
      .map((im) => `\n    <image:image><image:loc>${esc(abs(im.loc))}</image:loc><image:title>${esc(im.title)}</image:title></image:image>`)
      .join("");
    return `  <url><loc>${urlFor(r.path)}</loc>${imgs}</url>`;
  })
  .join("\n")}
</urlset>
`;
writeFileSync(join(dist, "sitemap.xml"), sitemap);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Content-Security-Policy, with a hash for each inline script (the theme
// bootstrap), so it can never drift from the markup it protects.
const shell = readFileSync(join(dist, "index.html"), "utf8");
const hashes = [...shell.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`
);
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests"
].join("; ");
writeFileSync(join(dist, "_headers"), `/*\n  Content-Security-Policy: ${csp}\n`);

if (existsSync(ssrDir)) rmSync(ssrDir, {recursive: true, force: true});
console.log(`prerendered ${routes.length} routes + 404 (server-rendered), sitemap.xml with images, robots.txt, _headers (CSP)`);
