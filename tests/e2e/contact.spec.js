// 8. Contact form (Netlify Forms) – validation, payload, success + error states.
import {test, expect, ready} from "./fixtures.js";

const form = (page) => page.locator('main form[name="project-brief"]');

// Checkboxes are visually hidden behind chip labels: click the visible chip like a user.
async function tick(page, label) {
  await page.locator("main label.chip--check", {hasText: label}).click();
  await expect(page.getByRole("checkbox", {name: label})).toBeChecked();
}

async function fill(page) {
  await page.locator('main input[name="name"]').fill("QA Tester");
  await page.locator('main input[name="email"]').fill("qa@example.test");
  await page.locator('main textarea[name="message"]').fill("A test brief from the e2e suite.");
}

test.describe("contact form", () => {
  test("empty submit is blocked by required-field validation", async ({page}) => {
    let posted = false;
    await page.route("**/", (route) => {
      if (route.request().method() === "POST") posted = true;
      return route.continue();
    });
    await page.goto("/contact");
    await ready(page);
    await page.getByRole("button", {name: /Send brief/}).click();
    const invalid = await form(page).evaluate((f) =>
      [...f.querySelectorAll(":invalid")].map((el) => el.getAttribute("name")).filter(Boolean)
    );
    expect(invalid).toEqual(expect.arrayContaining(["name", "email", "message"]));
    await expect(page.locator('main input[name="name"]')).toBeFocused();
    // bad email also blocks
    await page.locator('main input[name="name"]').fill("x");
    await page.locator('main input[name="email"]').fill("not-an-email");
    await page.locator('main textarea[name="message"]').fill("y");
    await page.getByRole("button", {name: /Send brief/}).click();
    expect(await page.locator('main input[name="email"]').evaluate((e) => e.validity.valid)).toBe(false);
    await page.waitForTimeout(300);
    expect(posted, "no POST on invalid form").toBe(false);
    await expect(page.getByRole("status")).toHaveText("");
  });

  test("two services are sent url-encoded with form-name; success state shown", async ({page}) => {
    let body = null;
    let headers = null;
    await page.route("**/*", async (route) => {
      const req = route.request();
      if (req.method() === "POST") {
        body = req.postData();
        headers = req.headers();
        return route.fulfill({status: 200, contentType: "text/html", body: "ok"});
      }
      return route.continue();
    });
    await page.goto("/contact");
    await ready(page);
    await fill(page);
    await tick(page, "Brand identity");
    await tick(page, "Website / UI");
    const req = page.waitForRequest((r) => r.method() === "POST");
    await page.getByRole("button", {name: /Send brief/}).click();
    const r = await req;
    expect(new URL(r.url()).pathname).toBe("/");
    expect(headers["content-type"]).toContain("application/x-www-form-urlencoded");
    const params = new URLSearchParams(body);
    expect(params.get("form-name")).toBe("project-brief");
    expect(params.getAll("services")).toEqual(["Brand identity", "Website / UI"]);
    expect(params.get("name")).toBe("QA Tester");
    expect(params.get("email")).toBe("qa@example.test");
    expect(params.get("message")).toBe("A test brief from the e2e suite.");
    expect(params.get("bot-field")).toBe("");
    await expect(page.getByRole("status")).toContainText("Thank you! Your brief is in.");
    // form reset after success
    await expect(page.locator('main input[name="name"]')).toHaveValue("");
    await expect(page.getByRole("checkbox", {name: "Brand identity"})).not.toBeChecked();
  });

  test("server 500 shows the error state with an email fallback", async ({page}) => {
    await page.route("**/*", (route) =>
      route.request().method() === "POST" ? route.fulfill({status: 500, body: "boom"}) : route.continue()
    );
    await page.goto("/contact");
    await ready(page);
    await fill(page);
    await tick(page, "3D design");
    await page.getByRole("button", {name: /Send brief/}).click();
    const status = page.getByRole("status");
    await expect(status).toContainText("That didn't go through");
    await expect(status.getByRole("link")).toHaveAttribute("href", /^mailto:/);
    // user input is kept so they can retry
    await expect(page.locator('main input[name="name"]')).toHaveValue("QA Tester");
    await expect(page.getByRole("button", {name: /Send brief/})).toBeEnabled();
  });

  test("network failure shows the error state", async ({page}) => {
    await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort("failed") : route.continue()));
    await page.goto("/contact");
    await fill(page);
    await page.getByRole("button", {name: /Send brief/}).click();
    await expect(page.getByRole("status")).toContainText("That didn't go through");
  });

  test("button shows Sending… and is disabled while in flight", async ({page}) => {
    let release;
    const gate = new Promise((r) => (release = r));
    await page.route("**/*", async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      await gate;
      return route.fulfill({status: 200, body: "ok"});
    });
    await page.goto("/contact");
    await fill(page);
    await page.getByRole("button", {name: /Send brief/}).click();
    await expect(page.getByRole("button", {name: /Sending/})).toBeDisabled();
    release();
    await expect(page.getByRole("status")).toContainText("Thank you");
  });

  test("static Netlify twin form in the served HTML lists all fields incl. services", async ({request}) => {
    const html = await (await request.get("/contact")).text();
    const twin = html.match(/<form[^>]*name="project-brief"[\s\S]*?<\/form>/i);
    expect(twin, "static form for Netlify detection").not.toBeNull();
    for (const field of ["name", "email", "services", "message", "bot-field"]) {
      expect(twin[0], `twin form has ${field}`).toMatch(new RegExp(`name="${field}(\\[\\])?"`));
    }
  });
});
