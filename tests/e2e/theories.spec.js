// 9. Design-theory 3D tiles (desktop) and the 2D theory cards (all sizes).
import {test, expect, theories, ready} from "./fixtures.js";

async function waitForTiles(page) {
  await expect(page.locator(".backdrop__canvas.is-ready")).toBeAttached({timeout: 20_000});
  // Short screens (e.g. 1280x720): the tiles appear once the side nav has
  // stuck to the top, so scroll the header away first. The page marks this
  // with html.theory-tiles, which is also what shows the About-page hint.
  await expect(page.locator("html.theory-tiles"), "tiles can fit on this screen").toBeAttached({timeout: 10_000});
  if (await page.locator(".backdrop__labels[hidden]").count()) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(400);
  }
  await expect(page.locator(".backdrop__labels"), "3D theory tiles are shown at this viewport").not.toHaveAttribute("hidden", /.*/, {timeout: 10_000});
  await expect(page.locator(".theory-label")).toHaveCount(theories.length);
  // let the eased anchor positions settle
  await page.waitForTimeout(1500);
}

async function tilePoint(page, i) {
  // Tiles ease into place; under load (software WebGL) wait until it stops moving.
  const label = page.locator(".theory-label").nth(i);
  let b = await label.boundingBox();
  for (let n = 0; n < 20; n++) {
    await page.waitForTimeout(150);
    const next = await label.boundingBox();
    const still = Math.abs(next.x - b.x) < 0.5 && Math.abs(next.y - b.y) < 0.5;
    b = next;
    if (still) break;
  }
  return {x: b.x + b.width / 2, y: b.y + b.height / 2 - 40};
}

test.describe("3D theory tiles (≥1100px)", () => {
  test.beforeEach(async ({page}) => {
    test.skip(page.viewportSize().width < 1100, "3D tiles only on wide desktop");
  });

  test("labels name each theory and its project", async ({page}) => {
    await page.goto("/");
    await ready(page);
    await waitForTiles(page);
    const labels = page.locator(".theory-label");
    for (let i = 0; i < theories.length; i++) {
      await expect(labels.nth(i)).toContainText(theories[i].short);
      await expect(labels.nth(i)).toContainText(theories[i].projectTitle);
      const b = await labels.nth(i).boundingBox();
      const vp = page.viewportSize();
      expect(b, `label ${theories[i].id} has a box`).not.toBeNull();
      const name = await labels.nth(i).locator(".theory-label__name").boundingBox();
      expect(name.x >= 0 && name.x + name.width <= vp.width && name.y >= 0 && name.y + name.height <= vp.height, `label text ${theories[i].id} on screen`).toBe(true);
    }
  });

  for (let i = 0; i < theories.length; i++) {
    const th = theories[i];
    test(`hover + click "${th.short}" tile opens /work/${th.project}`, async ({page}) => {
      await page.goto("/");
      await ready(page);
      await waitForTiles(page);
      const pt = await tilePoint(page, i);
      await page.mouse.move(pt.x, pt.y, {steps: 4});
      await expect(page.locator("html")).toHaveClass(/theory-hover/);
      await expect(page.locator(".theory-label").nth(i)).toHaveClass(/is-hover/);
      await page.mouse.click(pt.x, pt.y);
      await expect(page).toHaveURL(`/work/${th.project}`);
      await expect(page.locator("main h1")).toContainText(th.projectTitle);
      await expect(page.locator("html")).not.toHaveClass(/theory-hover/);
    });
  }

  test("tiles still clickable after scrolling and on a non-home page", async ({page}) => {
    await page.goto("/services");
    await ready(page);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(300);
    await waitForTiles(page);
    const pt = await tilePoint(page, 0);
    await page.mouse.move(pt.x, pt.y, {steps: 4});
    await expect(page.locator("html")).toHaveClass(/theory-hover/);
    await page.mouse.click(pt.x, pt.y);
    await expect(page).toHaveURL(`/work/${theories[0].project}`);
  });

  test("moving off a tile clears theory-hover; clicks on the panel never navigate", async ({page}) => {
    await page.goto("/");
    await waitForTiles(page);
    const pt = await tilePoint(page, 0);
    await page.mouse.move(pt.x, pt.y, {steps: 4});
    await expect(page.locator("html")).toHaveClass(/theory-hover/);
    const main = await page.locator("main").boundingBox();
    await page.mouse.move(main.x + main.width / 2, main.y + 200, {steps: 4});
    await expect(page.locator("html")).not.toHaveClass(/theory-hover/);
    await page.mouse.click(main.x + main.width / 2, main.y + 200);
    await expect(page).toHaveURL("/");
  });
});

test.describe("theory cards", () => {
  test("About shows 6 theory cards linking to the right projects", async ({page}) => {
    await page.goto("/");
    await ready(page);
    const cards = page.locator("a.theory-card");
    await expect(cards).toHaveCount(theories.length);
    for (let i = 0; i < theories.length; i++) {
      await expect(cards.nth(i)).toHaveAttribute("href", `/work/${theories[i].project}`);
      await expect(cards.nth(i)).toContainText(theories[i].name);
    }
    const last = cards.nth(theories.length - 1);
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeVisible();
    await last.click();
    await expect(page).toHaveURL(`/work/${theories.at(-1).project}`);
  });

  test("each linked project page names its design theory", async ({page}) => {
    test.skip(test.info().project.name !== "desktop", "data check once");
    for (const th of theories) {
      await page.goto(`/work/${th.project}`);
      await expect(page.locator(".meta-theory")).toContainText(th.name);
    }
  });
});
