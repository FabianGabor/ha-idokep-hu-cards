import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { starView } from "../../src/sky-stars.js";

const KEYS = ["panorama", "daily", "summary", "day", "rain", "alerts", "stations", "locations"];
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
  // Some browsers can draw the living sky here and others can't; its own tests turn it on.
  await page.addInitScript(() => {
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      if (type !== "webgl2") return getContext.call(this, type, options);
      if (!globalThis.living) return null;
      return getContext.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
    };
  });
  // The panorama depends on the time of day; this one has labels near its right edge.
  await page.clock.setFixedTime(new Date("2027-01-04T13:30:00+01:00"));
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

for (const [name, time] of [
  ["a midnight at the right edge", "2027-01-04T13:30:00+01:00"],
  ["a midnight a few hours before the edge", "2027-01-04T16:30:00+01:00"],
  ["a change to summer time", "2027-03-27T20:30:00+01:00"],
  ["a summer noon", "2027-07-01T12:10:00+02:00"],
  ["just before the sunset", "2027-01-04T15:10:00+01:00"],
  ["an hour before the sunset", "2027-01-04T14:40:00+01:00"],
]) {
  for (const [language, hours] of [
    ["hu", 36],
    ["en", 36],
    ["en", 6],
  ]) {
    // Six hours from 12:10 and from 13:30 contain the sunset near the right edge.
    test(`panorama texts are inside the card: ${name}, ${language}, ${hours} hours`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date(time));
      await page.reload();
      await page.waitForFunction(() => globalThis.ready);
      await page.setViewportSize({ width: 420, height: 700 });
      await show(page, "panorama", { hours }, { language });
      // The widest texts.
      await page.evaluate(() => {
        const wide = { temperature: -12, precipitation_probability: 100 };
        const forecast = globalThis.hourly().map((hour) => ({ ...hour, ...wide }));
        globalThis.card.hass.connection.send("hourly", forecast);
      });
      const covered = await page.evaluate(() => {
        const root = globalThis.card.shadowRoot;
        const boxes = (selector) =>
          [...root.querySelectorAll(selector)].map((node) => node.getBoundingClientRect());
        return boxes(".sun-label span").filter((label) =>
          boxes(".now > *").some(
            (now) => now.right > label.left && now.top < label.bottom && now.bottom > label.top,
          ),
        ).length;
      });
      expect(covered).toBe(0);
      const cut = await page.evaluate(() => {
        const root = globalThis.card.shadowRoot;
        const box = root.querySelector(".panorama").getBoundingClientRect();
        return [
          ...root.querySelectorAll(".day, .sun-label span, .time, .degrees, .chance span, .now *"),
        ]
          .filter((node) => {
            const { left, right, bottom } = node.getBoundingClientRect();
            return left < box.left - 1 || right > box.right + 1 || bottom > box.bottom + 1;
          })
          .map((node) => node.textContent);
      });
      expect(cut).toEqual([]);
    });
  }
}

for (const width of [320, 1300]) {
  for (const language of ["hu", "en"]) {
    test(`panorama of days fits at ${width}px, ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await show(page, "panorama", { forecast_type: "daily", days: 30 }, { language });
      // The widest texts, on every day.
      await page.evaluate(() => {
        const wide = { temperature: -12, templow: -22, precipitation: 22.5 };
        const days = Array.from({ length: 30 }, (_, index) => ({
          datetime: `2027-01-${String(index + 1).padStart(2, "0")}`,
          condition: "lightning-rainy",
          ...wide,
        }));
        globalThis.card.hass.connection.send("daily", days);
      });
      await expect(page.locator(".hour")).toHaveCount(30);
      const layout = await page.evaluate(() => {
        const root = globalThis.card.shadowRoot;
        const panorama = root.querySelector(".panorama").getBoundingClientRect();
        const box = (node) => node.getBoundingClientRect();
        const found = [];
        for (const selector of [".degrees", ".chance span", ".low", ".date b", ".date span"]) {
          const boxes = [...root.querySelectorAll(selector)].map((node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return box(range);
          });
          boxes.forEach((item, index) => {
            if (item.right > panorama.right + 1) found.push(`${selector} is cut`);
            if (index && item.left < boxes[index - 1].right) found.push(`${selector} overlaps`);
          });
        }
        const now = root.querySelector(".now .alert").getBoundingClientRect();
        for (const name of root.querySelectorAll(".row-name")) {
          if (box(name).top < now.bottom) found.push("a row name is over the alert");
          if (box(name).left < panorama.left) found.push("a row name is cut");
        }
        return found;
      });
      expect(layout).toEqual([]);
    });
  }
}

test("hidden parts of the panorama leave no gap", async ({ page }) => {
  await show(page, "panorama", { forecast_type: "daily" });
  const left = () => page.locator(".hour").first().boundingBox();
  const bottom = async () => {
    const [bar, card] = await Promise.all([
      page.locator(".chance").first().boundingBox(),
      page.locator(".panorama").boundingBox(),
    ]);
    return card.y + card.height - bar.y - bar.height;
  };
  const [before, height] = [await left(), await bottom()];
  await page.evaluate(() => {
    const config = globalThis.card._config;
    const hidden =
      "name current_temperature condition short_forecast alert icons times temperature";
    globalThis.card.setConfig({
      ...config,
      ...Object.fromEntries(hidden.split(" ").map((name) => [`hide_${name}`, true])),
    });
  });
  expect((await left()).x).toBeLessThan(before.x - 100);
  expect(await bottom()).toBeLessThan(height - 80);
  // The names of the rows still fit.
  const name = await page.locator(".row-name").boundingBox();
  expect(name.x).toBeGreaterThanOrEqual(8);
});

for (const [language, type] of [
  ["hu", "hourly"],
  ["en", "hourly"],
  ["hu", "daily"],
  ["en", "daily"],
]) {
  test(`row names fit without the current weather, ${language}, ${type}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const hidden = "name current_temperature condition short_forecast alert".split(" ");
    const config = Object.fromEntries(hidden.map((name) => [`hide_${name}`, true]));
    await show(page, "panorama", { ...config, forecast_type: type }, { language });
    const names = await page.locator(".row-name").all();
    expect(names).toHaveLength(type === "daily" ? 2 : 1);
    const card = await page.locator(".panorama").boundingBox();
    for (const name of names) {
      expect((await name.boundingBox()).x).toBeGreaterThanOrEqual(card.x);
    }
  });
}

for (const type of ["hourly", "daily"]) {
  test(`the first ${type} texts are not cut without anything on the left`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const hidden = "name current_temperature condition short_forecast alert row_names".split(" ");
    const config = Object.fromEntries(hidden.map((name) => [`hide_${name}`, true]));
    await show(page, "panorama", { ...config, forecast_type: type });
    const card = await page.locator(".panorama").boundingBox();
    const first = page.locator(".hour").first();
    expect((await first.boundingBox()).x - card.x).toBeLessThan(20);
    for (const text of await first.locator(".degrees, .time, .chance span, .low").all()) {
      expect((await text.boundingBox()).x).toBeGreaterThanOrEqual(card.x);
    }
  });
}

test("bars don't cover the temperatures in a low card", async ({ page }) => {
  await show(page, "panorama", { forecast_type: "daily" });
  await page.evaluate(() => {
    const { card } = globalThis;
    card.layout = "grid";
    card.parentElement.style.gridTemplateRows = "440px";
    const days = Array.from({ length: 14 }, (_, index) => ({
      datetime: `2027-01-${String(index + 10)}`,
      condition: "snowy",
      temperature: index % 2 ? -2 : 8,
      templow: -5,
      precipitation: index % 2 ? 12 : 0,
    }));
    card.hass.connection.send("daily", days);
  });
  expect((await page.locator(".panorama").boundingBox()).height).toBeLessThan(445);
  const day = page.locator(".hour").nth(1);
  const [temperature, amount] = await Promise.all([
    day.locator(".degrees").boundingBox(),
    day.locator(".chance span").boundingBox(),
  ]);
  expect(amount.y).toBeGreaterThanOrEqual(temperature.y + temperature.height - 1);
});

test("the panorama of days has no accessibility problem", async ({ page }) => {
  await show(page, "panorama", { forecast_type: "daily" });
  const { violations } = await new AxeBuilder({ page }).include("main").analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
});

test("columns that scroll keep a readable width and their axis", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const smallest = (selector) =>
    page.locator(selector).evaluateAll((nodes) => ({
      width: Math.min(...nodes.map((node) => node.getBoundingClientRect().width)),
      height: Math.min(...nodes.map((node) => node.getBoundingClientRect().height)),
    }));
  await show(page, "panorama");
  expect((await smallest(".hour")).width).toBeGreaterThan(26);
  expect((await smallest(".axis")).height).toBeGreaterThan(50);
  await show(page, "daily");
  expect((await smallest(".day .date")).width).toBeGreaterThan(24);
  expect((await smallest(".day .date")).height).toBeGreaterThan(12);
});

test("a panorama without temperatures still has a ground under its texts", async ({ page }) => {
  await show(page, "panorama");
  await page.evaluate(() => {
    const hours = globalThis.hourly().map((hour) => ({ ...hour, temperature: undefined }));
    globalThis.card.hass.connection.send("hourly", hours);
  });
  await expect(page.locator(".unknown")).toHaveCount(36);
  const { height } = await page.locator(".land .layer0").boundingBox();
  expect(height).toBeGreaterThan(100);
});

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
  await page.evaluate(() =>
    document.body.style.setProperty("--skyscape-rain-color", "rgb(1, 2, 3)"),
  );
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

/** Whether a text outside of the scrolling charts reaches the link. */
function coveredLink() {
  const root = globalThis.card.shadowRoot;
  const area = root.querySelector("a.source").getBoundingClientRect();
  return [...root.querySelectorAll(".now *, .body *")]
    .filter((node) => !node.closest(".scroll") || node.closest(".now"))
    .flatMap((node) => {
      // The text can be wider than its element.
      const range = document.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()];
    })
    .some(
      (box) =>
        box.width &&
        box.right > area.left &&
        box.left < area.right &&
        box.bottom > area.top &&
        box.top < area.bottom,
    );
}

for (const width of [220, 320, 420]) {
  test(`a long name stays clear of the link on the panorama at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await show(page, "panorama");
    await page.evaluate(() => {
      const { card } = globalThis;
      const place = { ...card.hass.devices.place, name: "Időkép Balatonszentgyörgy" };
      card.hass = { ...card.hass, devices: { ...card.hass.devices, place } };
    });
    await expect(page.locator(".name")).toHaveText("Balatonszentgyörgy");
    expect(await page.evaluate(coveredLink)).toBe(false);
  });
}

test("the link keeps the focus when the number of hours changes", async ({ page }) => {
  await show(page, "panorama");
  await page.locator("a.source").focus();
  for (const count of [30, 0, 36]) {
    await page.evaluate(
      (length) =>
        globalThis.card.hass.connection.send("hourly", globalThis.hourly().slice(0, length)),
      count,
    );
    await expect(page.locator(".hour")).toHaveCount(count);
    await expect(page.locator("a.source")).toBeFocused();
  }
});

for (const key of KEYS) {
  test(`${key}: the link to Időkép is visible and opens no details`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await show(page, key);
    const link = page.locator("a.source");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toBeInViewport({ ratio: 1 });
    const covered = await page.evaluate(coveredLink);
    expect(covered).toBe(false);
    // The page behind the link isn't needed, only that the click reaches the link.
    await page.evaluate(() => {
      globalThis.card.shadowRoot.addEventListener("click", (event) => {
        globalThis.followed = event.target.href;
        event.preventDefault();
      });
    });
    await link.click();
    expect(await page.evaluate(() => globalThis.followed)).toMatch(/^https:\/\/www\.idokep\.hu\//);
    expect(await opened(page)).toEqual([]);
  });
}

// The present sky as a background

const BACKGROUND = {
  forecast_type: "current",
  min_height: 0,
  fade_start: 38,
  fade_end: 78,
  ...Object.fromEntries(
    [
      ...["land", "background", "name", "current_temperature", "condition"],
      ...["short_forecast", "alert", "source"],
    ].map((name) => [`hide_${name}`, true]),
  ),
};

/** Show the card as a layer behind the content of another card. */
async function showBehind(page, width, height, config = BACKGROUND) {
  await page.setViewportSize({ width: width + 100, height: height + 100 });
  await show(page, "panorama", config);
  await page.evaluate(
    ([w, h]) => {
      const box = document.createElement("div");
      box.id = "box";
      box.style.cssText = `position:relative;overflow:hidden;background:#1b1c1f;width:${w}px;height:${h}px`;
      box.innerHTML = `<button style="position:absolute;left:20px;top:20px">Gomb</button>
<div style="position:absolute;inset:0;height:100%;pointer-events:none"></div>`;
      box.lastElementChild.append(globalThis.card);
      document.querySelector("main").append(box);
    },
    [width, height],
  );
}

for (const [width, height] of [
  [570, 1046],
  [435, 376],
  [350, 230],
  [731, 785],
]) {
  test(`the present sky fills ${width}×${height} and nothing scrolls`, async ({ page }) => {
    await showBehind(page, width, height);
    const found = await page.evaluate(() => {
      const root = globalThis.card.shadowRoot;
      const size = (node) => {
        const { width: w, height: h } = node.getBoundingClientRect();
        return [Math.round(w), Math.round(h)];
      };
      const card = root.querySelector("ha-card");
      const style = getComputedStyle(card);
      return {
        sizes: [card, ...root.querySelectorAll(".panorama, .sky")].map(size),
        scrolls: Boolean(root.querySelector(".scroll")),
        card: [style.backgroundColor, style.borderTopWidth, style.borderTopLeftRadius],
      };
    });
    expect(found.sizes).toEqual(Array(3).fill([width, height]));
    expect(found.scrolls).toBe(false);
    expect(found.card).toEqual(["rgba(0, 0, 0, 0)", "0px", "0px"]);
    // What is under the layer can still be clicked.
    await page.getByText("Gomb").click();
  });
}

/** The colors of the page at the given points of the box, as [red, green, blue]. */
async function colorsOf(page, points) {
  // One pixel of the picture is one CSS pixel, on a high-density screen too.
  const picture = await page.locator("#box").screenshot({ scale: "css" });
  const image = picture.toString("base64");
  return page.evaluate(
    async ([data, places]) => {
      const bitmap = await createImageBitmap(
        new Blob([Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0))]),
      );
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d", {
        willReadFrequently: true,
      });
      context.drawImage(bitmap, 0, 0);
      return places.map(([x, y]) => [...context.getImageData(x, y, 1, 1).data.slice(0, 3)]);
    },
    [image, points],
  );
}

test("the sky fades into the color behind the card and is even from left to right", async ({
  page,
}) => {
  await showBehind(page, 435, 376);
  // Nothing but the sky itself, a while after the sunset.
  await page.clock.setFixedTime(new Date("2027-01-04T16:30:00+01:00"));
  await page.evaluate(() => globalThis.change(globalThis.card, globalThis.WEATHER, "unknown"));
  const [left, middle, right, bottom] = await colorsOf(page, [
    [3, 100],
    [217, 100],
    [432, 100],
    [217, 330],
  ]);
  // Browsers can dither a gradient.
  const difference = (one, other) =>
    Math.max(...one.map((value, index) => Math.abs(value - other[index])));
  expect(difference(left, middle)).toBeLessThanOrEqual(2);
  expect(difference(left, right)).toBeLessThanOrEqual(2);
  expect(difference(left, bottom)).toBeGreaterThan(20);
  expect(difference(bottom, [27, 28, 31])).toBeLessThanOrEqual(1);
});

test("the present sky is as high as its section, but never lower than two rows", async ({
  page,
}) => {
  await show(page, "panorama", { forecast_type: "current" });
  const height = (rows) =>
    page.evaluate((size) => {
      globalThis.card.layout = "grid";
      globalThis.card.parentElement.style.gridTemplateRows = size;
      return globalThis.card.shadowRoot.querySelector("ha-card").getBoundingClientRect().height;
    }, rows);
  expect(await height("184px")).toBe(184);
  expect(await height("auto")).toBeGreaterThanOrEqual(120);
});

test("the texts of the present sky fit and have no accessibility problem", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await show(page, "panorama", { forecast_type: "current" });
  expect(await page.evaluate(coveredLink)).toBe(false);
  const card = await page.locator("ha-card").boundingBox();
  const alert = await page.locator(".alert").boundingBox();
  expect(alert.x + alert.width).toBeLessThanOrEqual(card.x + card.width);
  const { violations } = await new AxeBuilder({ page }).include("main").analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
});

test("the clouds go on from where they were when the present sky is drawn again", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await show(page, "panorama", BACKGROUND);
  /** Milliseconds from the start of the animation to what is shown now. */
  const phase = () =>
    page.evaluate(() => {
      const [animation] = globalThis.card.shadowRoot.querySelector(".puffs").getAnimations();
      return animation.currentTime - animation.effect.getTiming().delay;
    });
  /** Let half a minute pass, for the clouds and for the clock. */
  let now = Date.parse("2027-01-04T13:30:00+01:00");
  const wait = async () => {
    await page.evaluate(() => {
      const [animation] = globalThis.card.shadowRoot.querySelector(".puffs").getAnimations();
      animation.currentTime += 30_000;
    });
    now += 30_000;
    await page.clock.setFixedTime(new Date(now));
  };
  const start = await phase();
  await wait();
  await page.evaluate(() => globalThis.change(globalThis.card, globalThis.WEATHER, "rainy"));
  expect(Math.abs((await phase()) - start - 30_000)).toBeLessThan(3000);
  // Also when the card was away from the page and its content is the same.
  await wait();
  await page.evaluate(() => {
    const { card } = globalThis;
    const parent = card.parentElement;
    card.remove();
    parent.append(card);
  });
  expect(Math.abs((await phase()) - start - 60_000)).toBeLessThan(3000);
});

// The living sky

/** The processor draws it here instead of a graphics card, while other tests are running too. */
const SLOW = { timeout: 40_000 };

/** Show the living sky and wait for its first picture, or tell that this browser has no WebGL 2. */
async function showLiving(page, condition, config = {}) {
  test.setTimeout(150_000);
  await page.evaluate(() => (globalThis.living = true));
  const canDraw = await page.evaluate(() =>
    Boolean(document.createElement("canvas").getContext("webgl2")),
  );
  test.skip(!canDraw, "this browser has no WebGL 2 here");
  await showBehind(page, 300, 260, { ...BACKGROUND, fade_start: 90, fade_end: 100, ...config });
  await changeLiving(page, condition);
}
async function changeLiving(page, condition) {
  await page.evaluate(
    (state) => globalThis.change(globalThis.card, globalThis.WEATHER, state),
    condition,
  );
  await expect(page.locator(".living canvas.ready")).toHaveCSS("opacity", "1", SLOW);
}
/** Performance advice of the driver is not a problem of the card. */
const ignoreDriver = () => {
  problems = problems.filter((text) => !/GL Driver Message|WebGL warning/.test(text));
};
/** Average brightness of a grid of points, and how different they are. */
async function lightOf(page) {
  const points = Array.from({ length: 400 }, (_, i) => [
    8 + (i % 20) * 14,
    8 + Math.floor(i / 20) * 10,
  ]);
  const values = (await colorsOf(page, points)).map(
    (color) => (color[0] + color[1] + color[2]) / 3,
  );
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const spread = values.reduce((sum, value) => sum + Math.abs(value - average), 0) / values.length;
  return { average, spread };
}

test("the living sky is bright in the daytime, dark in a storm and at night", async ({ page }) => {
  await showLiving(page, "partlycloudy");
  const fair = await lightOf(page);
  await changeLiving(page, "hail");
  // The next picture is drawn in a later frame, after the programs of a storm are ready.
  await expect
    .poll(async () => (await lightOf(page)).average, SLOW)
    .toBeLessThan(fair.average - 40);
  expect((await lightOf(page)).spread).toBeGreaterThan(8);
  await page.clock.setFixedTime(new Date("2027-01-04T22:30:00+01:00"));
  await changeLiving(page, "partlycloudy");
  await expect.poll(async () => (await lightOf(page)).average, SLOW).toBeLessThan(80);
  expect((await lightOf(page)).spread).toBeGreaterThan(3);
  expect(fair.spread).toBeGreaterThan(8);
  ignoreDriver();
});

test("the moon has seas, and its size follows the configuration", async ({ page }) => {
  // A full moon near the middle of the night.
  await page.clock.setFixedTime(new Date("2027-01-23T00:00:00+01:00"));
  await showLiving(page, "clear-night");
  /** Brightness along a line through the middle of the moon. */
  const line = async () => {
    const points = Array.from({ length: 280 }, (_, x) => [10 + x, 52]);
    return (await colorsOf(page, points)).map((color) => (color[0] + color[1] + color[2]) / 3);
  };
  const width = (values) => values.filter((value) => value > 135).length;
  const usual = await line();
  const disc = usual.filter((value) => value > 135);
  expect(Math.max(...disc) - Math.min(...disc)).toBeGreaterThan(40);
  await page.evaluate(() => {
    globalThis.card.setConfig({ ...globalThis.card._config, moon_size: 200 });
  });
  await expect.poll(async () => width(await line()), SLOW).toBeGreaterThan(width(usual) * 1.5);
  ignoreDriver();
});

test("the waning moon of a forecast has seas on its lit left side and no disc on the right", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-30T21:00:00+01:00"));
  await page.reload();
  await page.waitForFunction(() => globalThis.ready);
  await showBehind(page, 400, 400, {
    ...BACKGROUND,
    forecast_type: "hourly",
    hours: 12,
    moon_size: 200,
    hide_row_names: true,
  });
  await page.evaluate(() => {
    const hours = globalThis.hourly().map((hour) => ({ ...hour, condition: "clear-night" }));
    globalThis.card.hass.connection.send("hourly", hours);
  });
  const moon = page.locator(".moon").first();
  await expect(moon).toBeVisible();
  const box = await page.locator("#box").boundingBox();
  const { x, y, width, height } = await moon.boundingBox();
  const range = async (from) => {
    const points = Array.from({ length: 60 }, (_, i) => [
      Math.round(x - box.x + width * (from + 0.02 * (i % 12))),
      Math.round(y - box.y + height * (0.4 + 0.04 * Math.floor(i / 12))),
    ]);
    const light = (await colorsOf(page, points)).map(
      (color) => (color[0] + color[1] + color[2]) / 3,
    );
    return { min: Math.min(...light), max: Math.max(...light) };
  };
  const [lit, dark] = [await range(0.12), await range(0.66)];
  expect(lit.max - lit.min).toBeGreaterThan(40);
  expect(lit.max).toBeGreaterThan(dark.max * 2);
  expect(dark.max - dark.min).toBeLessThan(25);
});

test("Sirius is where it should be at midnight at the new year", async ({ page }) => {
  const time = "2027-01-01T00:00:00+01:00";
  await page.clock.setFixedTime(new Date(time));
  await showLiving(page, "clear-night");
  const { right, up, away } = starView(Date.parse(time));
  const [a, d] = [101.29, -16.72].map((degrees) => (degrees * Math.PI) / 180);
  const star = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  const [x, y, z] = [right, up, away].map((axis) =>
    axis.reduce((sum, value, index) => sum + value * star[index], 0),
  );
  const [width, height] = [300, 260];
  const zoom = Math.min(width, height) * 1.8;
  const place = [width / 2 + (x / (1 + z)) * zoom, height / 2 - (y / (1 + z)) * zoom];
  const around = Array.from({ length: 49 }, (_, i) => [
    Math.round(place[0]) - 3 + (i % 7),
    Math.round(place[1]) - 3 + Math.floor(i / 7),
  ]);
  const light = (await colorsOf(page, around)).map(([r, g, b]) => (r + g + b) / 3);
  expect(Math.max(...light)).toBeGreaterThan(130);
  ignoreDriver();
});

test("the living sky moves, but not with hide_animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await showLiving(page, "pouring", { hide_animation: true });
  const picture = async () => (await page.locator("#box").screenshot()).toString("base64");
  const still = await picture();
  await page.waitForTimeout(400);
  expect((await picture()) === still).toBe(true);
  await page.evaluate(() => {
    const config = { ...globalThis.card._config, hide_animation: false };
    globalThis.card.setConfig(config);
  });
  await expect.poll(async () => (await picture()) !== still, SLOW).toBe(true);
  const moving = await picture();
  await expect.poll(async () => (await picture()) !== moving, SLOW).toBe(true);
  ignoreDriver();
});

test("still clouds don't move, but the rain does", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await showLiving(page, "cloudy", { cloud_motion: "still" });
  const picture = async () => {
    const points = Array.from({ length: 200 }, (_, i) => [8 + (i % 20) * 14, 60 + (i % 10) * 9]);
    return (await colorsOf(page, points)).flatMap((color) => [...color].slice(0, 3));
  };
  const before = await picture();
  await page.waitForTimeout(1500);
  const after = await picture();
  // A little noise hides the steps between the colors.
  expect(Math.max(...before.map((value, i) => Math.abs(value - after[i])))).toBeLessThan(8);
  await changeLiving(page, "pouring");
  const rain = await picture();
  await expect
    .poll(async () => {
      const now = await picture();
      return Math.max(...rain.map((value, i) => Math.abs(value - now[i])));
    }, SLOW)
    .toBeGreaterThan(12);
  ignoreDriver();
});

test("the drawings take over when the graphics card is lost for good", async ({ page }) => {
  await showLiving(page, "rainy");
  const { rainfall, canvases } = await page.evaluate(async () => {
    const root = globalThis.card.shadowRoot;
    globalThis.living = false;
    const lost = root.querySelector("canvas");
    const gone = new Promise((resolve) => lost.addEventListener("webglcontextlost", resolve));
    globalThis.card._sky._renderer._gl.getExtension("WEBGL_lose_context").loseContext();
    await gone;
    return {
      rainfall: root.querySelectorAll(".rainfall").length,
      canvases: root.querySelectorAll("canvas").length,
    };
  });
  expect([rainfall, canvases]).toEqual([1, 0]);
  ignoreDriver();
});
