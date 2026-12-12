// 10. Targeted accessibility checks (axe-core is not installed; no new deps).
import {test, expect, ALL_ROUTES, ready} from "./fixtures.js";

// A small in-page audit covering the axe rules most likely to regress here.
const audit = () => {
  const out = [];
  const name = (el) => {
    const lb = el.getAttribute("aria-labelledby");
    if (lb) return lb.split(/\s+/).map((id) => document.getElementById(id)?.textContent || "").join(" ").trim();
    return (
      el.getAttribute("aria-label") ||
      el.getAttribute("title") ||
      (el.labels && [...el.labels].map((l) => l.textContent).join(" ")) ||
      el.textContent ||
      [...el.querySelectorAll("img[alt], svg title")].map((x) => x.getAttribute?.("alt") || x.textContent).join(" ") ||
      ""
    ).trim();
  };
  const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${[...el.classList].join(".")} "${(el.textContent || "").trim().slice(0, 40)}"`;

  if (!document.documentElement.lang) out.push("html[lang] missing");
  if (!document.title.trim()) out.push("document title empty");
  const h1s = [...document.querySelectorAll("h1")].filter(visible);
  if (h1s.length !== 1) out.push(`expected 1 visible h1, got ${h1s.length}`);
  for (const lm of ["main", "nav", "header, [role=banner]"]) {
    if (!document.querySelector(lm)) out.push(`landmark missing: ${lm}`);
  }
  if (document.querySelectorAll("main").length !== 1) out.push("more than one <main>");

  for (const el of document.querySelectorAll("button, [role=button], a[href], [role=option], [role=combobox], input:not([type=hidden]), textarea, select")) {
    if (!visible(el) || el.closest("[aria-hidden=true]")) continue;
    if (el.name === "bot-field") continue;
    if (!name(el)) out.push(`no accessible name: ${desc(el)}`);
  }
  // duplicate ids break aria references
  const ids = {};
  for (const el of document.querySelectorAll("[id]")) ids[el.id] = (ids[el.id] || 0) + 1;
  for (const [id, n] of Object.entries(ids)) if (n > 1) out.push(`duplicate id "${id}" ×${n}`);
  // aria references point at real elements
  for (const el of document.querySelectorAll("[aria-controls],[aria-labelledby],[aria-describedby]")) {
    for (const attr of ["aria-controls", "aria-labelledby", "aria-describedby"]) {
      const v = el.getAttribute(attr);
      if (v) for (const id of v.split(/\s+/)) if (!document.getElementById(id)) out.push(`${attr}="${id}" points nowhere (${desc(el)})`);
    }
  }
  // focusable content inside aria-hidden
  for (const el of document.querySelectorAll("[aria-hidden=true] a[href], [aria-hidden=true] button, [aria-hidden=true] input")) {
    if (visible(el) && el.tabIndex >= 0) out.push(`focusable inside aria-hidden: ${desc(el)}`);
  }
  // heading levels should not skip (h2 -> h4)
  let prev = 0;
  for (const h of [...document.querySelectorAll("main h1, main h2, main h3, main h4, main h5, main h6")].filter(visible)) {
    const lvl = Number(h.tagName[1]);
    if (prev && lvl > prev + 1) out.push(`heading jumps h${prev} -> h${lvl}: "${h.textContent.trim().slice(0, 40)}"`);
    prev = lvl;
  }
  // list structure
  for (const li of document.querySelectorAll("li")) {
    const p = li.parentElement;
    if (!/^(UL|OL|MENU)$/.test(p.tagName) && p.getAttribute("role") !== "list") out.push(`<li> outside list: ${desc(li)}`);
  }
  for (const list of document.querySelectorAll("ul, ol")) {
    for (const c of list.children) if (!/^(LI|SCRIPT|TEMPLATE)$/.test(c.tagName)) out.push(`<${list.tagName.toLowerCase()}> has non-li child <${c.tagName.toLowerCase()}>`);
  }
  // listbox options must be owned by a listbox (directly or via role=presentation/group)
  for (const opt of document.querySelectorAll("[role=option]")) {
    if (!opt.closest("[role=listbox]")) out.push("role=option outside listbox");
  }
  return out;
};

test.describe("accessibility audit", () => {
  for (const path of [...ALL_ROUTES, "/nope"]) {
    test(`a11y basics on ${path}`, async ({page}) => {
      test.skip(["laptop", "tablet"].includes(test.info().project.name), "structure audit on desktop + mobile");
      await page.goto(path);
      await ready(page);
      const problems = await page.evaluate(audit);
      expect(problems).toEqual([]);
    });
  }

  test("command palette and lightbox dialogs pass the audit while open", async ({page}) => {
    await page.goto("/work/aurelle-website");
    await ready(page);
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", {name: "Search the site"})).toBeVisible();
    await expect(page.getByRole("combobox", {name: "Search"})).toBeFocused(); // autofocus lands a frame later
    expect(await page.evaluate(audit)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", {name: "Search the site"})).toBeHidden();
    const item = page.locator(".gallery__item").first();
    await item.scrollIntoViewIfNeeded();
    await item.click();
    await expect(page.locator(".lightbox")).toBeVisible();
    expect(await page.evaluate(audit)).toEqual([]);
  });

  test("focus is visible on every Tab stop through the page chrome", async ({page}) => {
    test.skip(["mobile", "tablet"].includes(test.info().project.name), "keyboard-only check");
    await page.goto("/work");
    await ready(page);
    const offenders = [];
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(i === 0 ? 400 : 30); // skip link slides in
      const r = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
        const ring = cs.boxShadow && cs.boxShadow !== "none";
        const rect = el.getBoundingClientRect();
        return {
          desc: `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}"`,
          visibleIndicator: outline || ring,
          focusVisible: el.matches(":focus-visible"),
          onScreen: rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight
        };
      });
      if (!r) continue;
      if (!r.visibleIndicator || !r.focusVisible) offenders.push(`no focus ring: ${r.desc}`);
      if (!r.onScreen) offenders.push(`focused element off-screen: ${r.desc}`);
    }
    expect(offenders).toEqual([]);
  });

  test("content is not hidden behind sticky chrome when tabbing (mobile/tablet)", async ({page}) => {
    test.skip(!["mobile", "tablet"].includes(test.info().project.name), "small screens only");
    await page.goto("/work");
    await ready(page);
    const nav = page.getByRole("navigation", {name: "Pages"});
    const card = page.locator(".work__grid .pcard:not(.pcard--cta)").nth(2);
    await page.locator(".work__grid .pcard:not(.pcard--cta)").nth(1).focus();
    await page.keyboard.press("Tab");
    await expect(card).toBeFocused();
    // smooth scrolling brings the focused card into view
    await expect(card).toBeInViewport({ratio: 0.5, timeout: 5000});
    await page.waitForTimeout(300);
    await expect(nav).toBeVisible();
    // the focused card's centre must not be covered by the tab bar or sticky header
    const covered = await card.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 1));
      return hit && !el.contains(hit) ? (hit.closest("nav, header")?.className || hit.className) : null;
    });
    expect(covered, "focused card covered by chrome").toBeNull();
  });

  test("respects prefers-reduced-motion by defaulting to paused", async ({browser}) => {
    const ctx = await browser.newContext({reducedMotion: "reduce", baseURL: "http://localhost:4173"});
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/motion-paused/);
    await expect(page.locator(".sidenav__util--pause button")).toHaveAttribute("aria-pressed", "true");
    await ctx.close();
  });

  test("text has sufficient contrast for key UI text (sampled)", async ({page}) => {
    for (const theme of ["dark", "light"]) {
      await page.addInitScript((t) => localStorage.setItem("sl-dark", JSON.stringify(t === "dark")), theme);
      await page.goto("/work");
      await ready(page);
      const bad = await page.evaluate(() => {
        const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);
        const lum = ([r, g, b]) => {
          const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const bgOf = (el) => {
          for (let n = el; n; n = n.parentElement) {
            const c = parse(getComputedStyle(n).backgroundColor);
            if (c.length >= 3 && (c[3] === undefined || c[3] > 0.9)) return c;
          }
          return parse(getComputedStyle(document.body).backgroundColor);
        };
        const out = [];
        for (const el of document.querySelectorAll("main p, main .mono-label, main .chip, main .pcard__title, main .pcard__meta")) {
          if (!el.textContent.trim() || el.getClientRects().length === 0 || el.closest(".sr-only")) continue;
          const fg = parse(getComputedStyle(el).color);
          const bg = bgOf(el);
          if (bg.length < 3) continue;
          const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
          const ratio = (a + 0.05) / (b + 0.05);
          const size = parseFloat(getComputedStyle(el).fontSize);
          const need = size >= 24 ? 3 : 4.5;
          if (ratio < need) out.push(`${ratio.toFixed(2)}:1 "${el.textContent.trim().slice(0, 30)}" (${size}px)`);
        }
        return [...new Set(out)].slice(0, 10);
      });
      expect(bad, `${theme} theme contrast (opaque backgrounds only)`).toEqual([]);
    }
  });
});
