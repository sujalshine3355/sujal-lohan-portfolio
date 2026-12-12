// Shared fixtures + site data. The data modules are plain ESM, so the tests
// assert against the same source of truth the app renders from.
import {test as base, expect} from "@playwright/test";
import {projects, FILTERS} from "../../src/data/projects.js";
import {tools} from "../../src/data/site.js";
import {theories} from "../../src/data/theories.js";
import {routes} from "../../src/data/seo.js";

export {expect, projects, FILTERS, tools, theories, routes};

export const ORIGIN = "http://localhost:4173";
export const NOT_FOUND_TITLE = "Page not found | Sujal Lohan";
export const NOT_FOUND_H1 = /Lost the\s*page/i;

export const STATIC_ROUTES = ["/", "/work", "/services", "/kind-words", "/contact"];
export const PROJECT_ROUTES = projects.map((p) => `/work/${p.slug}`);
export const ALL_ROUTES = [...STATIC_ROUTES, ...PROJECT_ROUTES];

export const routeMeta = (path) => routes.find((r) => r.path === path);

// Messages that are environment noise, not app defects.
const IGNORED_CONSOLE = [
  /GPU stall due to ReadPixels/i,
  /WebGL.*(performance|warning)/i,
  /Automatic fallback to software WebGL/i
];

/**
 * `diag` collects console errors, uncaught page errors and failed same-origin
 * requests for the whole test. Uncaught page errors always fail the test;
 * the others are asserted explicitly where relevant (some tests provoke 500s).
 */
export const test = base.extend({
  diag: [
    async ({page}, use, testInfo) => {
      const d = {consoleErrors: [], pageErrors: [], badResponses: [], failedRequests: []};
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        const text = m.text();
        if (IGNORED_CONSOLE.some((re) => re.test(text))) return;
        d.consoleErrors.push(`${text} @ ${m.location()?.url || "?"}`);
      });
      page.on("pageerror", (e) => d.pageErrors.push(String(e?.stack || e)));
      page.on("response", (r) => {
        const url = r.url();
        if (!url.startsWith(ORIGIN) || r.request().method() !== "GET") return;
        if (r.status() >= 400) d.badResponses.push(`${r.status()} ${url}`);
        // The SPA fallback answers missing files with index.html + 200, so a
        // missing image/video/script shows up as text/html instead of a 404.
        const type = r.request().resourceType();
        const ct = r.headers()["content-type"] || "";
        if (["image", "media", "script", "stylesheet", "font"].includes(type) && ct.includes("text/html")) {
          d.badResponses.push(`missing file (SPA fallback html for ${type}) ${url}`);
        }
      });
      page.on("requestfailed", (r) => {
        const err = r.failure()?.errorText || "";
        // Aborts happen legitimately when a lazy image/video is cancelled on navigation.
        if (r.url().startsWith(ORIGIN) && !/ERR_ABORTED|NS_BINDING_ABORTED/.test(err)) {
          d.failedRequests.push(`${err} ${r.url()}`);
        }
      });
      // Keep the suite hermetic: nothing should leave localhost.
      await page.route(/^https?:\/\/(?!localhost:4173)/, (route) => route.abort());
      await use(d);
      if (d.pageErrors.length) {
        await testInfo.attach("page-errors", {body: d.pageErrors.join("\n\n")});
      }
      expect(d.pageErrors, "uncaught page errors").toEqual([]);
    },
    {auto: true}
  ]
});

export const isDesktopNav = (page) => page.viewportSize().width > 1024;
export const isPhone = (page) => page.viewportSize().width <= 640;

/** Waits until the SPA has rendered (h1 inside <main>) for the current route. */
export async function ready(page) {
  await expect(page.locator("main#main h1").first()).toBeVisible();
}

/** Scroll the whole page in steps so lazy images/IntersectionObservers fire. */
export async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({top: y, behavior: "instant"});
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo({top: document.documentElement.scrollHeight, behavior: "instant"});
    await new Promise((r) => setTimeout(r, 150));
  });
}
