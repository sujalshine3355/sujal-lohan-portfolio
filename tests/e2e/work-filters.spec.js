// 4. Work page discipline (?f=) and tool (?tool=) filters vs the data.
import {test, expect, projects, FILTERS, tools, ready} from "./fixtures.js";

const sorted = (list) => [...list].sort((a, b) => b.year - a.year).map((p) => p.title);
const expected = ({f = "all", tool = null} = {}) =>
  sorted(projects.filter((p) => (f === "all" || p.filters.includes(f)) && (!tool || p.tools.includes(tool))));

const cardTitles = (page) => page.locator(".work__grid .pcard:not(.pcard--cta) .pcard__title").allInnerTexts();
const chips = (page) => page.getByRole("group", {name: "Filter by discipline"});
const toolRow = (page) => page.getByRole("group", {name: "Filter by tool"});

test.describe("work filters", () => {
  test("unfiltered shows all projects, newest first", async ({page}) => {
    await page.goto("/work");
    await ready(page);
    await expect.poll(() => cardTitles(page)).toEqual(expected());
    await expect(chips(page).getByRole("button", {name: /^All/})).toHaveAttribute("aria-pressed", "true");
  });

  test("each discipline chip shows exactly the matching projects, with correct counts", async ({page}) => {
    await page.goto("/work");
    await ready(page);
    for (const f of FILTERS) {
      const n = expected({f: f.id}).length;
      const chip = chips(page).getByRole("button", {name: new RegExp(`^${f.label.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}`)});
      if (f.id !== "all" && n === 0) {
        await expect(chip).toHaveCount(0);
        continue;
      }
      await expect(chip.locator(".chip__count")).toHaveText(String(n));
      await chip.click();
      await expect(chip).toHaveAttribute("aria-pressed", "true");
      await expect(page).toHaveURL(f.id === "all" ? "/work" : `/work?f=${f.id}`);
      await expect.poll(() => cardTitles(page), {message: `filter ${f.id}`}).toEqual(expected({f: f.id}));
    }
  });

  test("deep link ?f= works and invalid ?f= falls back to All", async ({page}) => {
    await page.goto("/work?f=print");
    await expect.poll(() => cardTitles(page)).toEqual(expected({f: "print"}));
    await page.goto("/work?f=bogus");
    await expect.poll(() => cardTitles(page)).toEqual(expected());
  });

  for (const t of tools) {
    test(`tool filter "${t.id}" matches data and Clear resets`, async ({page}) => {
      await page.goto("/work");
      await ready(page);
      const btn = toolRow(page).getByRole("button", {name: new RegExp(t.name.replace("Adobe ", ""))});
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await expect(page).toHaveURL(`/work?tool=${t.id}`);
      await expect(btn).toHaveAttribute("aria-pressed", "true");
      const want = expected({tool: t.id});
      await expect.poll(() => cardTitles(page)).toEqual(want);
      const banner = page.locator(".tool-banner");
      await expect(banner.getByRole("heading", {name: t.name})).toBeVisible();
      await expect(banner).toContainText(`${want.length} project${want.length === 1 ? "" : "s"}`);
      // discipline chip counts reflect the tool subset
      await expect(chips(page).getByRole("button", {name: /^All/}).locator(".chip__count")).toHaveText(String(want.length));
      await page.locator(".tool-banner").getByRole("button", {name: "Clear"}).click();
      await expect(page).toHaveURL("/work");
      await expect(banner).toHaveCount(0);
      await expect.poll(() => cardTitles(page)).toEqual(expected());
    });
  }

  test("tool button toggles off on second click", async ({page}) => {
    await page.goto("/work?tool=figma");
    const btn = toolRow(page).getByRole("button", {name: /Figma/});
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    await btn.click();
    await expect(page).toHaveURL("/work");
    await expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  test("combined ?f=&tool= intersects; empty state offers Show all", async ({page}) => {
    await page.goto("/work?f=social&tool=photoshop");
    await expect.poll(() => cardTitles(page)).toEqual(expected({f: "social", tool: "photoshop"}));
    // find a combination with no results from the data
    let combo = null;
    for (const f of FILTERS.filter((x) => x.id !== "all")) {
      for (const t of tools) {
        if (expected({f: f.id, tool: t.id}).length === 0) {
          combo = {f: f.id, tool: t.id};
          break;
        }
      }
      if (combo) break;
    }
    test.skip(!combo, "no empty combination in data");
    await page.goto(`/work?f=${combo.f}&tool=${combo.tool}`);
    // the active-but-empty chip stays visible so the user can see why
    await expect(chips(page).getByRole("button", {pressed: true})).toBeVisible();
    await expect(page.locator(".empty")).toContainText("No projects match");
    await expect(page.locator(".work__grid")).toHaveCount(0);
    await page.getByRole("button", {name: "Show all work"}).click();
    await expect(page).toHaveURL("/work");
    await expect.poll(() => cardTitles(page)).toEqual(expected());
  });

  test("odd result count appends a /contact CTA tile; even count does not", async ({page}) => {
    for (const q of ["", "?f=print", "?tool=blender", "?f=social"]) {
      await page.goto("/work" + q);
      const n = (await cardTitles(page)).length;
      await expect(page.locator(".work__grid .pcard--cta"), `CTA tile for ${q || "all"} (n=${n})`).toHaveCount(n % 2);
      if (n % 2) await expect(page.locator(".work__grid .pcard--cta")).toHaveAttribute("href", "/contact");
    }
  });

  test("Toolkit tile on About deep-links to the filtered Work page", async ({page}) => {
    await page.goto("/");
    const tile = page.getByRole("link", {name: /^Blender: see/});
    await tile.scrollIntoViewIfNeeded();
    await tile.click();
    await expect(page).toHaveURL("/work?tool=blender");
    await expect.poll(() => cardTitles(page)).toEqual(expected({tool: "blender"}));
  });

  test("live region announces the result count (correctly pluralised)", async ({page}) => {
    const n = expected({tool: "blender"}).length;
    await page.goto("/work?tool=blender");
    await expect(page.locator(".sr-only[aria-live]")).toHaveText(
      `Showing ${n} project${n === 1 ? "" : "s"} made with Blender`
    );
  });
});
