// 1. Every route renders, has the right <title>, and is error-free.
// 2. Internal links resolve; images have alt text and actually load.
import {
  test,
  expect,
  projects,
  routeMeta,
  ALL_ROUTES,
  STATIC_ROUTES,
  NOT_FOUND_TITLE,
  NOT_FOUND_H1,
  ready,
  scrollThrough
} from "./fixtures.js";

const VISIBLE_H1 = {
  "/": /Visual designer shaping\s+brands, screens\s+and stories/i,
  "/work": /Selected\s+work/i,
  "/services": /./,
  "/kind-words": /./,
  "/contact": /Have a vision\?\s*Let's build it/i,
  ...Object.fromEntries(projects.map((p) => [`/work/${p.slug}`, new RegExp(escapeRe(p.title), "i")]))
};
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

test.describe("routes render cleanly", () => {
  for (const path of ALL_ROUTES) {
    test(`${path} renders h1 + title, no errors`, async ({page, diag}) => {
      const res = await page.goto(path, {waitUntil: "load"});
      expect(res.status(), "document status").toBe(200);
      await ready(page);
      await expect(page.locator("h1:visible")).toHaveCount(1);
      await expect(page.locator("main h1")).toHaveText(VISIBLE_H1[path]);
      await expect(page).toHaveTitle(routeMeta(path).title);
      // canonical follows the route
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toMatch(new RegExp(`${escapeRe(path === "/" ? "/" : path)}$`));
      await expect(page.locator("main h1")).not.toHaveText(NOT_FOUND_H1);

      await scrollThrough(page);
      await page.waitForTimeout(400);
      expect(diag.consoleErrors, "console errors").toEqual([]);
      expect(diag.badResponses, "same-origin 4xx/5xx").toEqual([]);
      expect(diag.failedRequests, "failed same-origin requests").toEqual([]);
    });
  }

  for (const path of ["/this-does-not-exist", "/work/not-a-project"]) {
    test(`unknown URL ${path} renders NotFound`, async ({page, diag}) => {
      await page.goto(path);
      await expect(page.locator("main h1")).toHaveText(NOT_FOUND_H1);
      await expect(page).toHaveTitle(NOT_FOUND_TITLE);
      await expect(page.locator("main .lead").getByRole("link", {name: "work"})).toHaveAttribute("href", "/work");
      expect(diag.consoleErrors).toEqual([]);
    });
  }

  test("404.html (served by Netlify for unknown URLs) is noindex and renders NotFound", async ({page, request}) => {
    // vite preview has no 404 handling (it answers every path with index.html + 200),
    // so check the file Netlify serves instead of the preview's fallback.
    const res = await request.get("/404.html");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toMatch(/<meta name="robots" content="noindex"/);
    expect(html).toContain(NOT_FOUND_TITLE);
    expect(html).not.toMatch(/rel="canonical"/);
    await page.goto("/404.html");
    await expect(page.locator("main h1")).toHaveText(NOT_FOUND_H1);
  });
});

test.describe("internal links + images", () => {
  test.describe.configure({timeout: 120_000});

  test("every internal href on every page resolves to a rendering route", async ({page}) => {
    test.skip(test.info().project.name !== "desktop" && test.info().project.name !== "mobile", "crawl on 2 viewports");
    const hrefs = new Map(); // href -> first page seen on
    for (const path of [...ALL_ROUTES, "/does-not-exist"]) {
      await page.goto(path);
      await ready(page);
      const found = await page.$$eval("a[href]", (as) =>
        as.map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/") && !h.startsWith("//"))
      );
      for (const h of found) if (!hrefs.has(h)) hrefs.set(h, path);
    }
    expect(hrefs.size).toBeGreaterThan(10);
    const broken = [];
    for (const [href, from] of hrefs) {
      await page.goto(href);
      const h1 = page.locator("main h1");
      try {
        await expect(h1).toBeVisible({timeout: 5000});
        const t = await h1.innerText();
        if (NOT_FOUND_H1.test(t)) broken.push(`${href} (linked from ${from}) -> NotFound`);
      } catch {
        broken.push(`${href} (linked from ${from}) -> no h1`);
      }
    }
    expect(broken).toEqual([]);
  });

  test("every srcset candidate on every page exists as an image", async ({page, request}) => {
    test.skip(test.info().project.name !== "desktop", "data check once");
    const urls = new Set();
    for (const path of ALL_ROUTES) {
      await page.goto(path);
      await ready(page);
      const found = await page.$$eval("img[srcset], source[srcset]", (els) =>
        els.flatMap((e) => e.getAttribute("srcset").split(",").map((c) => c.trim().split(/\s+/)[0]))
      );
      found.filter((u) => u.startsWith("/")).forEach((u) => urls.add(u));
    }
    const missing = [];
    for (const u of urls) {
      const res = await request.get(u);
      if (!res.ok() || !/^image\//.test(res.headers()["content-type"] || "")) missing.push(u);
    }
    expect(urls.size).toBeGreaterThan(0);
    expect(missing, `${missing.length} of ${urls.size} srcset files missing`).toEqual([]);
  });

  for (const path of [...STATIC_ROUTES, ...projects.map((p) => `/work/${p.slug}`)]) {
    test(`images on ${path} have alt and load`, async ({page}) => {
      test.skip(["laptop", "tablet"].includes(test.info().project.name), "images checked on desktop + mobile");
      await page.goto(path);
      await ready(page);
      await scrollThrough(page);
      const report = await page.evaluate(async () => {
        const out = {missingAlt: [], broken: []};
        const imgs = [...document.querySelectorAll("img")];
        for (const img of imgs) {
          if (!img.hasAttribute("alt")) out.missingAlt.push(img.currentSrc || img.src);
          const rendered = img.getClientRects().length > 0 && getComputedStyle(img).visibility !== "hidden";
          if (!rendered) continue;
          img.scrollIntoView({block: "center", behavior: "instant"});
          if (!img.complete) {
            await Promise.race([
              new Promise((r) => img.addEventListener("load", r, {once: true})),
              new Promise((r) => img.addEventListener("error", r, {once: true})),
              new Promise((r) => setTimeout(r, 8000))
            ]);
          }
          if (!img.complete || img.naturalWidth === 0) out.broken.push(img.currentSrc || img.src);
        }
        out.count = imgs.length;
        return out;
      });
      expect(report.count).toBeGreaterThan(0);
      expect(report.missingAlt, "img without alt attribute").toEqual([]);
      expect(report.broken, "images that did not load").toEqual([]);
    });
  }
});
