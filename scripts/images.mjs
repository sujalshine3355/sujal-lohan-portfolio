// Generates smaller responsive variants next to each image:
//   public/media/<folder>/<id>.webp -> <id>-640.webp, <id>-1024.webp
// (only widths smaller than the original). Re-run after adding images:
//   node scripts/images.mjs
import sharp from "sharp";
import {readdirSync, existsSync} from "node:fs";
import {join} from "node:path";

export const WIDTHS = [640, 1024];
const roots = ["public/media"];
let made = 0;
for (const root of roots) {
  for (const dir of readdirSync(root, {withFileTypes: true}).filter((d) => d.isDirectory())) {
    const folder = join(root, dir.name);
    for (const file of readdirSync(folder)) {
      if (!file.endsWith(".webp") || /-\d+\.webp$/.test(file)) continue;
      const src = join(folder, file);
      const {width} = await sharp(src).metadata();
      for (const w of WIDTHS) {
        if (w >= width) continue;
        const out = src.replace(/\.webp$/, `-${w}.webp`);
        if (existsSync(out)) continue;
        await sharp(src).resize({width: w}).webp({quality: 78, effort: 5}).toFile(out);
        made++;
      }
    }
  }
}
// Portrait (About hero + header avatar)
for (const [w, name] of [[160, "portrait-160"], [560, "portrait-560"]]) {
  const out = `public/brand/${name}.webp`;
  if (!existsSync(out)) {
    await sharp("public/brand/portrait.webp").resize({width: w}).webp({quality: 80}).toFile(out);
    made++;
  }
}
console.log(`made ${made} variants`);
