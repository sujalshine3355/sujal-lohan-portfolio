// Post-build: write dist/<route>/index.html for every route with its own
// <title>, meta, canonical, OG/Twitter tags, JSON-LD and a crawlable
// <noscript> summary, then generate sitemap.xml and robots.txt.
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {routes, OG_IMAGE, personLd} from "../src/data/seo.js";
import {SITE_URL, profile} from "../src/data/site.js";
import {projects} from "../src/data/projects.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const nav = [
  ["/", "About"],
  ["/work", "Work"],
  ["/services", "Services"],
  ["/kind-words", "Kind Words"],
  ["/contact", "Contact"],
  ...projects.map((p) => [`/work/${p.slug}`, p.title])
];

const head = (r) => {
  const url = `${SITE_URL}${r.path === "/" ? "/" : r.path}`;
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
    `<meta property="og:image:alt" content="${esc(r.imageAlt || `${profile.fullName}, visual designer portfolio`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`
  ].join("\n    ");
};

const noscript = (r) => {
  const body = (r.body || [r.description]).map((p) => `<p>${esc(p)}</p>`).join("");
  const img = r.image ? `<img src="${r.image}" alt="${esc(r.imageAlt || "")}" />` : "";
  const links = nav.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("");
  return `<noscript><main><h1>${esc(r.h1)}</h1>${body}${img}<nav><ul>${links}</ul></nav></main></noscript>`;
};

const ldFor = (r) => {
  const data = r.jsonLd || {"@context": "https://schema.org", ...personLd};
  return `<script type="application/ld+json" id="route-ld">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
};

for (const r of routes) {
  const html = template
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, head(r))
    .replace(/<!--ld-->[\s\S]*?<!--\/ld-->/, ldFor(r))
    .replace("<!--noscript-->", noscript(r));
  const out = r.path === "/" ? join(dist, "index.html") : join(dist, r.path.slice(1), "index.html");
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, html);
}

// 404 page Netlify serves for unknown paths (SPA still renders NotFound).
writeFileSync(
  join(dist, "404.html"),
  template
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, `<title>Page not found | ${profile.fullName}</title><meta name="robots" content="noindex" />`)
    .replace(/<!--ld-->[\s\S]*?<!--\/ld-->/, "")
);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) =>
      `  <url><loc>${SITE_URL}${r.path === "/" ? "/" : r.path}</loc><lastmod>${today}</lastmod><priority>${
        r.path === "/" ? "1.0" : r.path.startsWith("/work/") ? "0.8" : "0.7"
      }</priority></url>`
  )
  .join("\n")}
</urlset>
`;
writeFileSync(join(dist, "sitemap.xml"), sitemap);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`prerendered ${routes.length} routes + 404, sitemap.xml, robots.txt`);
