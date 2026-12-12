// 3. Navigation chrome, skip link, scroll restoration.
// 6. Command palette.  7. Persisted theme / pause toggles.
import {test, expect, projects, ready, isDesktopNav, isPhone} from "./fixtures.js";

const NAV = [
  ["About", "/"],
  ["Work", "/work"],
  ["Services", "/services"],
  ["Kind Words", "/kind-words"],
  ["Contact", "/contact"]
];

test.describe("site navigation", () => {
  test("side nav / tab bar links navigate and mark the active page", async ({page}) => {
    await page.goto("/");
    await ready(page);
    const nav = page.getByRole("navigation", {name: "Pages"});
    await expect(nav).toBeVisible();
    const box = await nav.boundingBox();
    if (isDesktopNav(page)) {
      // vertical side nav: taller than wide
      expect(box.height).toBeGreaterThan(box.width);
    } else if (isPhone(page)) {
      // fixed bottom tab bar
      const vp = page.viewportSize();
      expect(await nav.evaluate((n) => getComputedStyle(n).position)).toBe("fixed");
      expect(Math.abs(box.y + box.height - vp.height)).toBeLessThan(40);
      await expect(nav.getByRole("button", {name: "Search (Ctrl K)"})).toBeHidden();
      await expect(nav.getByRole("button", {name: /(Pause|Play) animation/})).toBeHidden();
    } else {
      // horizontal tab bar
      expect(box.width).toBeGreaterThan(box.height);
    }
    for (const [label, path] of NAV.slice(1).concat([NAV[0]])) {
      const link = nav.getByRole("link", {name: label, exact: true});
      await link.scrollIntoViewIfNeeded();
      await link.click();
      await expect(page).toHaveURL(path);
      await ready(page);
      await expect(link).toHaveAttribute("aria-current", "page");
    }
  });

  test("tab bar fits or scrolls; every nav control reachable", async ({page}) => {
    test.skip(isDesktopNav(page), "tab bar only ≤1024px");
    await page.goto("/");
    const nav = page.getByRole("navigation", {name: "Pages"});
    const names = isPhone(page)
      ? [/Switch to (light|dark) theme/] // search + pause are hidden on the phone bottom bar
      : ["Search (Ctrl K)", /Switch to (light|dark) theme/, /(Pause|Play) animation/];
    for (const name of names) {
      const b = nav.getByRole("button", {name});
      await b.scrollIntoViewIfNeeded();
      await expect(b).toBeInViewport();
    }
    // the page itself must not scroll horizontally because of the tab bar
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "horizontal page overflow (px)").toBeLessThanOrEqual(0);
  });

  test("mobile menu sheet opens, links work, Esc closes", async ({page}) => {
    test.skip(!isPhone(page), "menu sheet only ≤640px");
    await page.goto("/");
    await ready(page);
    const toggle = page.getByRole("button", {name: "Open menu"});
    await expect(toggle).toBeVisible();
    await expect(page.locator("#header-sheet")).toBeHidden();
    await toggle.click();
    const sheet = page.locator("#header-sheet");
    await expect(sheet).toBeVisible();
    await expect(page.getByRole("button", {name: "Close menu"})).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("body")).toHaveClass(/sheet-open/);
    // close with Esc
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/sheet-open/);
    // reopen, follow a link, sheet auto-closes on route change
    await page.getByRole("button", {name: "Open menu"}).click();
    await sheet.getByRole("link", {name: "Start a project"}).click();
    await expect(page).toHaveURL("/contact");
    await expect(sheet).toBeHidden();
    // close button
    await page.getByRole("button", {name: "Open menu"}).click();
    await page.getByRole("button", {name: "Close menu"}).click();
    await expect(sheet).toBeHidden();
  });

  test("mobile menu sheet: sheet content is not covered by the header", async ({page}) => {
    test.skip(!isPhone(page), "menu sheet only ≤640px");
    await page.goto("/");
    await page.getByRole("button", {name: "Open menu"}).click();
    const header = await page.locator(".header__top").boundingBox();
    const first = page.locator("#header-sheet .btn").first();
    const b = await first.boundingBox();
    expect(b.y, "first sheet button starts below the header").toBeGreaterThanOrEqual(header.y + header.height - 1);
    // background should not scroll behind an open sheet
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
    const after = await page.evaluate(() => window.scrollY);
    expect(after === before || overflow === "hidden", "page scroll locked while sheet open").toBeTruthy();
  });

  test("skip link is first tab stop, becomes visible and moves focus to main", async ({page}) => {
    test.skip(test.info().project.name === "mobile" || test.info().project.name === "tablet", "keyboard-only");
    await page.goto("/work");
    await ready(page);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", {name: "Skip to content"});
    await expect(skip).toBeFocused();
    // slides in via a CSS transition
    await expect.poll(async () => (await skip.boundingBox()).y).toBeGreaterThanOrEqual(0);
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
    await expect(page).toHaveURL(/#main$/);
  });

  test("back restores scroll position; new navigation starts at top", async ({page}) => {
    await page.goto("/work");
    await ready(page);
    const card = page.locator(".work__grid .pcard:not(.pcard--cta)").nth(4);
    await card.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 120));
    await page.waitForTimeout(200);
    const saved = await page.evaluate(() => window.scrollY);
    expect(saved).toBeGreaterThan(300);
    const href = await card.getAttribute("href");
    await card.click();
    await expect(page).toHaveURL(href);
    await ready(page);
    await expect.poll(() => page.evaluate(() => window.scrollY), {message: "new page starts at top"}).toBeLessThan(5);

    // scroll the project page, then go back
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(150);
    await page.goBack();
    await expect(page).toHaveURL("/work");
    await ready(page);
    await expect
      .poll(() => page.evaluate(() => window.scrollY), {message: `restored near ${saved}`})
      .toBeGreaterThan(saved - 60);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - saved)).toBeLessThan(60);

    // forward returns to the project at its own saved position (≈900)
    await page.goForward();
    await expect(page).toHaveURL(href);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(800);
  });

  test("project pager Next/Previous cycle through all projects", async ({page}) => {
    await page.goto(`/work/${projects[0].slug}`);
    for (let i = 1; i <= projects.length; i++) {
      const next = page.getByRole("navigation", {name: "More projects"}).getByRole("link", {name: /Next/});
      await next.click();
      const p = projects[i % projects.length];
      await expect(page).toHaveURL(`/work/${p.slug}`);
      await expect(page.locator("main h1")).toContainText(p.title);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
    }
  });

  test("breadcrumb links up the hierarchy", async ({page}) => {
    await page.goto(`/work/${projects[2].slug}`);
    const crumb = page.getByRole("navigation", {name: "Breadcrumb"});
    await expect(crumb.locator('[aria-current="page"]')).toHaveText(projects[2].slug);
    await crumb.getByRole("link", {name: "work"}).click();
    await expect(page).toHaveURL("/work");
    await page.getByRole("navigation", {name: "Breadcrumb"}).getByRole("link", {name: "~"}).click();
    await expect(page).toHaveURL("/");
  });
});

test.describe("command palette", () => {
  const dialog = (page) => page.getByRole("dialog", {name: "Search the site"});

  test("Ctrl+K opens, typing filters, Enter navigates", async ({page}) => {
    await page.goto("/");
    await ready(page);
    await page.keyboard.press("Control+k");
    await expect(dialog(page)).toBeVisible();
    const input = dialog(page).getByRole("combobox", {name: "Search"});
    await expect(input).toBeFocused();
    const allCount = await dialog(page).getByRole("option").count();
    await input.fill("fantasy");
    const opts = dialog(page).getByRole("option");
    await expect(opts).toHaveCount(1);
    expect(allCount).toBeGreaterThan(10);
    await expect(opts.first()).toContainText("3D Fantasy World");
    await expect(opts.first()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(dialog(page)).toBeHidden();
    await expect(page).toHaveURL("/work/3d-fantasy-world");
  });

  test('"/" opens, arrows move selection, Esc closes, no-match message', async ({page}) => {
    await page.goto("/work");
    await ready(page);
    await page.keyboard.press("/");
    await expect(dialog(page)).toBeVisible();
    const input = dialog(page).getByRole("combobox");
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("");
    await page.keyboard.press("ArrowDown");
    await expect(dialog(page).getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
    await input.fill("zzzqqq");
    await expect(dialog(page).getByRole("option")).toHaveCount(0);
    await expect(dialog(page)).toContainText("Nothing matches");
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
  });

  test('"/" inside a form field does not open the palette', async ({page}) => {
    await page.goto("/contact");
    const name = page.locator('main input[name="name"]');
    await name.fill("a/b");
    await expect(name).toHaveValue("a/b");
    await expect(dialog(page)).toBeHidden();
  });

  test("tool search + footer search button + backdrop click", async ({page}) => {
    await page.goto("/");
    await ready(page);
    const footerSearch = page.getByRole("button", {name: /to search/});
    if (await footerSearch.isVisible()) {
      await footerSearch.scrollIntoViewIfNeeded();
      await footerSearch.click();
    } else await page.keyboard.press("Control+k");
    await expect(dialog(page)).toBeVisible();
    await dialog(page).getByRole("combobox").fill("blender");
    await dialog(page).getByRole("option", {name: /Made with Blender/}).click();
    await expect(page).toHaveURL("/work?tool=blender");
    await expect(dialog(page)).toBeHidden();
    // click outside closes
    await page.keyboard.press("Control+k");
    await expect(dialog(page)).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(dialog(page)).toBeHidden();
  });
});

test.describe("persisted preferences", () => {
  test("theme toggle persists across reload (sl-dark)", async ({page}) => {
    await page.goto("/");
    await ready(page);
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark"); // colorScheme: dark
    await page.getByRole("button", {name: "Switch to light theme"}).click();
    await expect(html).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate(() => localStorage.getItem("sl-dark"))).toBe("false");
    await page.reload();
    await ready(page);
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("button", {name: "Switch to dark theme"})).toBeVisible();
    await page.getByRole("button", {name: "Switch to dark theme"}).click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => localStorage.getItem("sl-dark"))).toBe("true");
  });

  test("pre-paint theme script applies the stored theme before React mounts", async ({page}) => {
    await page.addInitScript(() => localStorage.setItem("sl-dark", "false"));
    await page.goto("/work", {waitUntil: "commit"});
    await page.waitForSelector("html[data-theme]", {state: "attached"});
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("pause-animation toggle persists across reload (sl-paused)", async ({page}) => {
    await page.goto("/");
    await ready(page);
    const btn = page.locator(".sidenav__util--pause button"); // hidden on the phone bottom bar
    await expect(btn).toHaveAttribute("aria-pressed", "false");
    if (await btn.isVisible()) await btn.click();
    else {
      await page.keyboard.press("Control+k");
      await page.getByRole("combobox", {name: "Search"}).fill("Pause animation");
      await page.keyboard.press("Enter");
    }
    await expect(page.locator("html")).toHaveClass(/motion-paused/);
    expect(await page.evaluate(() => localStorage.getItem("sl-paused"))).toBe("true");
    await page.reload();
    await ready(page);
    await expect(page.locator("html")).toHaveClass(/motion-paused/);
    const play = page.locator(".sidenav__util--pause button");
    await expect(play).toHaveAttribute("aria-pressed", "true");
    if (await play.isVisible()) await play.click();
    else {
      await page.keyboard.press("Control+k");
      await page.getByRole("combobox", {name: "Search"}).fill("Play animation");
      await page.keyboard.press("Enter");
    }
    await expect(page.locator("html")).not.toHaveClass(/motion-paused/);
    expect(await page.evaluate(() => localStorage.getItem("sl-paused"))).toBe("false");
  });
});
