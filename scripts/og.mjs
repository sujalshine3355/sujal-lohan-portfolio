// Builds the 1200x630 social share images with real brand fonts, rendered
// in Chromium (Playwright), then compressed with sharp:
//   public/og-image.jpg          main card (home and section pages)
//   public/og/<project-slug>.jpg one per case study
// Run after changing projects or branding:  node scripts/og.mjs
import {chromium} from "@playwright/test";
import sharp from "sharp";
import {mkdirSync, readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {projects} from "../src/data/projects.js";
import {profile} from "../src/data/site.js";

const root = resolve(".");
// Inline everything as data URLs (a setContent page can't read local files).
const MIME = {woff2: "font/woff2", webp: "image/webp", png: "image/png", jpg: "image/jpeg"};
const url = (p) => `data:${MIME[p.split(".").pop()]};base64,${readFileSync(join(root, p)).toString("base64")}`;
const font = (pkg, file) => url(`node_modules/@fontsource-variable/${pkg}/files/${file}`);
const css = `
@font-face{font-family:F;src:url(${font("fraunces", "fraunces-latin-standard-normal.woff2")});font-weight:100 900}
@font-face{font-family:F;font-style:italic;src:url(${font("fraunces", "fraunces-latin-standard-italic.woff2")});font-weight:100 900}
@font-face{font-family:I;src:url(${font("inter", "inter-latin-wght-normal.woff2")});font-weight:100 900}
@font-face{font-family:M;src:url(${font("jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0b0a0a;color:#f4f1ec;font-family:I;overflow:hidden;position:relative}
.glow{position:absolute;inset:0;background:radial-gradient(60% 80% at 92% 8%,rgba(224,24,45,.28),transparent 60%)}
.logo{position:absolute;right:56px;bottom:52px;width:84px}
.mono{font:500 20px/1 M;letter-spacing:.16em;text-transform:uppercase;color:#ff4d5e}
.name{font:600 92px/0.95 F;letter-spacing:-.022em}
.name em{font-style:italic;font-weight:400}
`;

const mainCard = `<div class="glow"></div>
<div style="position:absolute;left:56px;top:56px;width:400px;height:518px;border-radius:28px;overflow:hidden;outline:3px solid #e0182d;outline-offset:6px">
  <img src="${url("public/brand/portrait.webp")}" style="width:100%;height:100%;object-fit:cover;object-position:top;filter:grayscale(1)">
</div>
<div style="position:absolute;left:520px;top:120px;right:56px">
  <p class="mono">Visual designer · India</p>
  <h1 class="name" style="margin:22px 0 30px">Sujal <em>Lohan</em></h1>
  <p style="font:400 30px/1.4 I;color:#cfc9c0">Brand identity · UI/UX & web<br>Motion & video · 3D worlds</p>
</div>
<img class="logo" src="${url("public/brand/logo.webp")}">`;

const projectCard = (p) => `<img src="${url("public" + p.cover.src)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,10,10,.97) 0%,rgba(11,10,10,.94) 50%,rgba(11,10,10,.25) 82%)"></div>
<div style="position:absolute;left:60px;top:70px;width:600px">
  <p class="mono">${p.category}</p>
  <h1 class="name" style="font-size:${p.title.length > 14 ? 74 : 92}px;margin:22px 0 22px">${p.title}</h1>
  <p style="font:italic 400 32px/1.25 F;color:#e8e4dc">${p.subtitle}</p>
</div>
<p class="mono" style="position:absolute;left:60px;bottom:60px;color:#cfc9c0;letter-spacing:.12em">${profile.fullName} · Case study</p>
<img class="logo" src="${url("public/brand/logo.webp")}">`;

const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1200, height: 630}});
const shoot = async (body, out) => {
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${body}</body></html>`, {waitUntil: "load"});
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({type: "png"});
  await sharp(png).jpeg({quality: 84, mozjpeg: true}).toFile(out);
  console.log("wrote", out);
};
mkdirSync("public/og", {recursive: true});
await shoot(mainCard, "public/og-image.jpg");
for (const p of projects) await shoot(projectCard(p), `public/og/${p.slug}.jpg`);
await browser.close();
