import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const KEYS = ["panorama", "daily", "summary", "alerts", "stations", "locations"];
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const TYPES = { html: "text/html", js: "text/javascript" };

/** Problems of the page: every test fails on them. */
let problems;

test.beforeEach(async ({ page }) => {
  problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) problems.push(message.text());
  });
  // Served from the disk; anything else would be an unexpected request.
  await page.route("**/*", async (route) => {
    const { hostname, pathname } = new URL(route.request().url());
    if (hostname !== "cards.test") {
      problems.push(`request to ${hostname}`);
      return route.abort();
    }
    if (pathname === "/favicon.ico") return route.fulfill({ status: 204 });
    return route.fulfill({
      body: await readFile(ROOT + pathname),
      contentType: TYPES[pathname.split(".").at(-1)],
    });
  });
  await page.goto("http://cards.test/tests/browser/page.html");
  await page.waitForFunction(() => globalThis.ready);
});

test.afterEach(() => expect(problems).toEqual([]));

const show = (page, key, config, options) =>
  page.evaluate(
    async (args) => {
      globalThis.card = await globalThis.show(...args);
    },
    [key, config, options],
  );
const opened = (page) => page.evaluate(() => globalThis.opened);

for (const key of KEYS) {
  for (const width of [320, 500, 1300]) {
    test(`${key} fits at a width of ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await show(page, key);
      const result = await page.evaluate(() => {
        const content = globalThis.card.shadowRoot.querySelector("ha-card");
        const box = content.getBoundingClientRect();
        const cut = [...content.querySelectorAll("*")]
          .filter((node) => !node.closest(".scroll, svg, .hidden"))
          .filter((node) => {
            const { left, right, width: size } = node.getBoundingClientRect();
            return size && (left < box.left - 1 || right > box.right + 1);
          });
        return {
          height: box.height,
          cut: cut.map((node) => node.outerHTML.slice(0, 80)),
          page: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(result.height).toBeGreaterThan(80);
      expect(result.cut).toEqual([]);
      expect(result.page).toBeLessThanOrEqual(0);
    });
  }

  for (const theme of ["light", "dark"]) {
    test(`${key} has no accessibility problem in ${theme} mode`, async ({ page }) => {
      await page.evaluate((dark) => document.body.classList.toggle("dark", dark), theme === "dark");
      await show(page, key);
      const { violations } = await new AxeBuilder({ page }).include("main").analyze();
      // The letters on the compass are not its name; the label tells the direction.
      const known = ({ id, html }) =>
        id === "label-content-name-mismatch" && html.includes('class="compass"');
      const problemNodes = violations.flatMap(({ id, nodes }) =>
        nodes.map(({ html }) => ({ id, html: html.slice(0, 200) })),
      );
      expect(problemNodes.filter((node) => !known(node))).toEqual([]);
    });
  }
}

test("a click and the keyboard open the details", async ({ page }) => {
  await show(page, "summary");
  await page.getByText("Köd", { exact: true }).click();
  expect(await opened(page)).toEqual(["sensor.a4"]);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  expect(await opened(page)).toEqual(["sensor.a4", "sensor.a5", "sensor.a5"]);
});

test("the details of an hour open with a click and stay inside the card", async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 700 });
  await show(page, "panorama");
  const hours = page.locator(".hour");
  await expect(hours).toHaveCount(36);
  for (const index of [0, 17, 35]) {
    await hours.nth(index).click();
    const tip = hours.nth(index).locator(".tip");
    await expect(tip).toBeVisible();
    const [inner, outer] = await Promise.all([
      tip.boundingBox(),
      page.locator("ha-card").boundingBox(),
    ]);
    expect(inner.x).toBeGreaterThanOrEqual(outer.x);
    expect(inner.y).toBeGreaterThanOrEqual(outer.y);
    expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);
    expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height);
  }
});

test("arrow keys walk through the hours and scroll them into view", async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 700 });
  await show(page, "panorama");
  await page.locator(".hour").first().focus();
  for (let i = 0; i < 20; i += 1) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".hour").nth(19)).toBeFocused();
  await expect(page.locator(".hour").nth(19)).toBeInViewport();
});

test("scroll position and focus survive an update", async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 700 });
  await show(page, "panorama");
  await page.locator(".hour").nth(12).focus();
  const scroll = () => page.locator(".scroll").evaluate((node) => node.scrollLeft);
  await page.locator(".scroll").evaluate((node) => (node.scrollLeft = 333));
  await page.evaluate(() =>
    globalThis.change(globalThis.card, globalThis.WEATHER, "cloudy", { temperature: 21 }),
  );
  await expect(page.locator(".temperature")).toHaveText("21°");
  expect(Math.round(await scroll())).toBe(333);
  await expect(page.locator(".hour").nth(12)).toBeFocused();
});

test("a card that is moved on the page keeps its content", async ({ page }) => {
  await show(page, "daily");
  await page.evaluate(() => {
    const section = document.createElement("section");
    document.querySelector("main").append(section);
    section.append(globalThis.card);
  });
  await expect(page.locator(".day")).toHaveCount(30);
});

test("theme variables change the colors", async ({ page }) => {
  await show(page, "daily");
  const bar = page.locator(".rain i").first();
  await expect(bar).toHaveCSS("background-color", "rgb(61, 143, 201)");
  await page.evaluate(() => document.body.style.setProperty("--idokep-rain-color", "rgb(1, 2, 3)"));
  await expect(bar).toHaveCSS("background-color", "rgb(1, 2, 3)");
});

test("the panorama fills the height that a section gives it", async ({ page }) => {
  await show(page, "panorama");
  const height = await page.evaluate(() => {
    globalThis.card.layout = "grid";
    globalThis.card.parentElement.style.gridTemplateRows = "800px";
    return globalThis.card.shadowRoot.querySelector(".panorama").getBoundingClientRect().height;
  });
  expect(height).toBeGreaterThan(780);
});
