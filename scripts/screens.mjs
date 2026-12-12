// Captures every route at phone / tablet / laptop / desktop sizes, in dark
// and light themes, for design review. Usage:
//   node scripts/screens.mjs <outDir> [baseUrl]
import {chromium} from "@playwright/test";
import {mkdirSync} from "node:fs";
import {join} from "node:path";

const out = process.argv[2] || "screens";
const base = process.argv[3] || "http://localhost:4173";
mkdirSync(out, {recursive: true});

const routes = ["/", "/work", "/work?tool=blender", "/services", "/kind-words", "/contact",
  "/work/aurelle-website", "/work/motion-collection", "/work/3d-fantasy-world", "/work/brand-identities",
  "/work/social-sphere", "/work/visual-stories", "/work/visual-explorations", "/nope-404"];
const sizes = [["phone", 375, 812], ["tablet", 820, 1180], ["laptop", 1280, 720], ["desktop", 1440, 900]];

const browser = await chromium.launch({args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]});
for (const theme of ["dark", "light"]) {
  for (const [label, width, height] of sizes) {
    if (theme === "light" && label !== "desktop" && label !== "phone") continue;
    const ctx = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1});
    await ctx.addInitScript((t) => localStorage.setItem("sl-dark", t === "dark" ? "true" : "false"), theme);
    const page = await ctx.newPage();
    for (const r of routes) {
      try {
        await page.goto(base + r, {waitUntil: "load", timeout: 30000});
      } catch (e) {
        console.warn("slow load", r, e.message.split("\n")[0]);
      }
      await page.waitForTimeout(1800);
      const name = `${theme}-${label}-${r === "/" ? "home" : r.replace(/^\//, "").replace(/[/?=]/g, "_")}`;
      await page.screenshot({path: join(out, `${name}.png`)});
      if (label === "desktop" || label === "phone") await page.screenshot({path: join(out, `${name}-full.png`), fullPage: true});
    }
    await ctx.close();
  }
}
await browser.close();
console.log("screens written to", out);
