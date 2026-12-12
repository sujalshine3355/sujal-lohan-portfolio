// 5. Project page: gallery lightbox + videos.
import {test, expect, projects, ready} from "./fixtures.js";

const galleryProjects = projects.filter((p) => p.groups.length > 0);
const lightbox = (page) => page.locator(".lightbox");

test.describe("project lightbox", () => {
  test("lightbox covers the full viewport, cycles with arrows + keys, Esc restores focus", async ({page}) => {
    const p = galleryProjects[0];
    const imgs = p.groups.flatMap((g) => g.images);
    await page.goto(`/work/${p.slug}`);
    await ready(page);
    // scroll the page so the panel's transforms / sticky header are in play
    const opener = page.locator(".gallery__item").nth(1);
    await opener.scrollIntoViewIfNeeded();
    await opener.click();

    const lb = page.getByRole("dialog", {name: `Image 2 of ${imgs.length}`});
    await expect(lb).toBeVisible();
    await expect(page.locator("body")).toHaveClass(/no-scroll/);
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[1].src);
    await expect(lb.getByRole("button", {name: "Close"})).toBeFocused();

    // full-viewport overlay
    const vp = page.viewportSize();
    const box = await lightbox(page).boundingBox();
    expect(Math.round(box.x)).toBe(0);
    expect(Math.round(box.y)).toBe(0);
    expect(Math.round(box.width)).toBe(vp.width);
    expect(Math.round(box.height)).toBe(vp.height);
    // and it is actually on top: the element at each corner belongs to the lightbox
    const onTop = await page.evaluate(({w, h}) => {
      const pts = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3], [w / 2, h / 2]];
      return pts.map(([x, y]) => !!document.elementFromPoint(x, y)?.closest(".lightbox"));
    }, {w: vp.width, h: vp.height});
    expect(onTop, "lightbox is topmost at corners + centre").toEqual([true, true, true, true, true]);
    // image fits within the viewport
    const ib = await lb.locator("img").boundingBox();
    expect(ib.width).toBeLessThanOrEqual(vp.width + 1);
    expect(ib.y + ib.height).toBeLessThanOrEqual(vp.height + 1);

    // keyboard cycling
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[2].src);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[0].src);
    await page.keyboard.press("ArrowLeft"); // wraps
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[imgs.length - 1].src);
    await expect(page.locator(".lightbox figcaption")).toContainText(`${String(imgs.length).padStart(2, "0")} / ${String(imgs.length).padStart(2, "0")}`);

    // button cycling
    await page.getByRole("button", {name: "Next image"}).click();
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[0].src);
    await page.getByRole("button", {name: "Previous image"}).click();
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[imgs.length - 1].src);

    // focus is trapped
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest(".lightbox"))).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(lightbox(page)).toHaveCount(0);
    await expect(page.locator("body")).not.toHaveClass(/no-scroll/);
    await expect(opener).toBeFocused();
  });

  test("clicking the backdrop closes the lightbox", async ({page}) => {
    const p = galleryProjects[0];
    await page.goto(`/work/${p.slug}`);
    const opener = page.locator(".gallery__item").first();
    await opener.scrollIntoViewIfNeeded();
    await opener.click();
    await expect(lightbox(page)).toBeVisible();
    await page.mouse.click(3, page.viewportSize().height / 2);
    await expect(lightbox(page)).toHaveCount(0);
  });

  test("swipe left/right on touch devices cycles images", async ({page}) => {
    test.skip(!test.info().project.use.hasTouch, "touch only");
    const p = galleryProjects[0];
    const imgs = p.groups.flatMap((g) => g.images);
    await page.goto(`/work/${p.slug}`);
    const opener = page.locator(".gallery__item").first();
    await opener.scrollIntoViewIfNeeded();
    await opener.tap();
    await expect(lightbox(page)).toBeVisible();
    await page.locator(".lightbox").evaluate((el) => {
      const mk = (type, x) => {
        const t = new Touch({identifier: 1, target: el, clientX: x, clientY: 300});
        el.dispatchEvent(new TouchEvent(type, {bubbles: true, touches: type === "touchend" ? [] : [t], changedTouches: [t]}));
      };
      mk("touchstart", 300);
      mk("touchend", 100);
    });
    await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[1].src);
  });

  for (const p of galleryProjects) {
    test(`${p.slug}: every gallery tile opens the matching image`, async ({page}) => {
      test.skip(test.info().project.name !== "desktop", "data check once");
      const imgs = p.groups.flatMap((g) => g.images);
      await page.goto(`/work/${p.slug}`);
      await expect(page.locator(".gallery__item")).toHaveCount(imgs.length);
      const last = page.locator(".gallery__item").nth(imgs.length - 1);
      await last.scrollIntoViewIfNeeded();
      await last.click();
      await expect(page.locator(".lightbox img")).toHaveAttribute("src", imgs[imgs.length - 1].src);
      await expect.poll(() => page.locator(".lightbox img").evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    });
  }

  test("navigating to another project with the lightbox open closes it", async ({page}) => {
    const p = galleryProjects[0];
    await page.goto(`/work/${p.slug}`);
    const opener = page.locator(".gallery__item").first();
    await opener.scrollIntoViewIfNeeded();
    await opener.click();
    await expect(lightbox(page)).toBeVisible();
    // open the palette over the lightbox and jump to another project
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", {name: "Search"});
    await expect(input).toBeVisible();
    await input.fill("Motion Collection");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/work/motion-collection");
    await expect(lightbox(page)).toHaveCount(0);
    await expect(page.locator("body")).not.toHaveClass(/no-scroll/);
  });
});

test.describe("motion-collection videos", () => {
  test("videos exist with controls and real sources", async ({page, request}) => {
    const p = projects.find((x) => x.slug === "motion-collection");
    const ids = p.videos.flatMap((g) => g.items);
    await page.goto("/work/motion-collection");
    await ready(page);
    const videos = page.locator("video");
    await expect(videos).toHaveCount(ids.length);
    for (let i = 0; i < ids.length; i++) {
      const v = videos.nth(i);
      await expect(v).toHaveAttribute("controls", "");
      expect(await v.getAttribute("src")).toContain(`/video/${ids[i]}.mp4`);
    }
    // each source is actually served as video
    for (const id of ids) {
      const r = await request.get(`/video/${id}.mp4`, {headers: {Range: "bytes=0-1023"}});
      expect(r.status(), id).toBeLessThan(400);
      expect(r.headers()["content-type"], id).toMatch(/video\/mp4/);
    }
    // preload="none" + poster: posters must exist, video loads on demand
    for (let i = 0; i < ids.length; i++) {
      await expect(videos.nth(i)).toHaveAttribute("preload", "none");
      const poster = await videos.nth(i).getAttribute("poster");
      expect(poster, ids[i]).toMatch(/\.webp$/);
      const pr = await request.get(poster);
      expect(pr.status(), poster).toBe(200);
      expect(pr.headers()["content-type"], poster).toMatch(/^image\/webp/);
    }
    const first = videos.first();
    await first.scrollIntoViewIfNeeded();
    await first.evaluate((v) => v.play().catch(() => {}));
    await expect.poll(() => first.evaluate((v) => v.readyState), {timeout: 15_000}).toBeGreaterThanOrEqual(1);
    expect(await first.evaluate((v) => v.duration)).toBeGreaterThan(0);
  });

  test("paused mode stops videos", async ({page}) => {
    await page.addInitScript(() => localStorage.setItem("sl-paused", "true"));
    await page.goto("/work/motion-collection");
    const first = page.locator("video").first();
    await first.scrollIntoViewIfNeeded();
    await first.hover().catch(() => {});
    await page.waitForTimeout(500);
    expect(await first.evaluate((v) => v.paused)).toBe(true);
  });
});
