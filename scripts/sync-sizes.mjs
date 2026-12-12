// Rewrites every ["<id>", w, h] entry in src/data/projects.js with the real
// pixel size of public/media/**/<id>.webp, so width/height attributes and
// srcset only describe files that exist. Run after replacing images.
import sharp from "sharp";
import {readFileSync, writeFileSync, readdirSync} from "node:fs";
import {join} from "node:path";

const files = new Map();
for (const dir of readdirSync("public/media")) {
  for (const f of readdirSync(join("public/media", dir))) {
    if (/-(640|1024)\.webp$/.test(f) || !f.endsWith(".webp")) continue;
    files.set(f.replace(/\.webp$/, ""), join("public/media", dir, f));
  }
}
const path = "src/data/projects.js";
let src = readFileSync(path, "utf8");
let changed = 0;
const missing = [];
for (const m of [...src.matchAll(/\["([A-Za-z0-9_-]+)", (\d+), (\d+)\]/g)]) {
  const file = files.get(m[1]);
  if (!file) {
    missing.push(m[1]);
    continue;
  }
  const {width, height} = await sharp(file).metadata();
  if (+m[2] !== width || +m[3] !== height) {
    src = src.replace(m[0], `["${m[1]}", ${width}, ${height}]`);
    changed++;
  }
}
writeFileSync(path, src);
console.log(`updated ${changed} sizes${missing.length ? `; no file for: ${missing.join(", ")}` : ""}`);
