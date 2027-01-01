import { expect, test } from "@playwright/test";

const KEYS = ["panorama", "daily", "summary", "day", "rain", "alerts", "stations", "locations"];
const WEATHER = "weather.idokep_budapest";
const NAMES = {
  panorama: "Skyscape panoráma",
  daily: "Skyscape napi előrejelzés",
  summary: "Skyscape mai áttekintés",
  alerts: "Skyscape riasztások",
  day: "Skyscape szöveges előrejelzés",
  rain: "Skyscape egyórás esőjelzés",
  stations: "Skyscape időjárás-állomások",
  locations: "Skyscape helyszínek",
};

const configOf = (key) => ({
  type: `custom:skyscape-${key}-card`,
  ...(key === "locations" ? { entities: [WEATHER] } : { entity: WEATHER }),
});

/** Call Home Assistant as the frontend does. */
const call = (page, message) =>
  page.evaluate((data) => document.querySelector("home-assistant").hass.callWS(data), message);

/** Create a dashboard with the given cards and open it. */
async function open(page, path, cards, query = "") {
  await page.goto("/profile");
  await page.waitForFunction(() => document.querySelector("home-assistant")?.hass?.connected);
  await call(page, {
    type: "lovelace/dashboards/create",
    url_path: path,
    title: "Teszt",
    mode: "storage",
  });
  await call(page, {
    type: "lovelace/config/save",
    url_path: path,
    config: { views: [{ type: "sections", sections: [{ type: "grid", cards }] }] },
  });
  await page.goto(`/${path}/0${query}`);
}

test("every card shows the data of the integration", async ({ page }) => {
  await open(page, "teszt-mind", KEYS.map(configOf));
  for (const [key, text] of Object.entries({
    panorama: "Sárga figyelmeztetés sűrű ködre",
    daily: "A következő 30 nap",
    summary: "Szeles nap",
    day: "Esernyővel",
    rain: "Már most várható eső",
    alerts: "1 érvényben",
    stations: "ezt mutatja",
    locations: "4,8 °C az állomáson mérve",
  })) {
    const card = page.locator(`skyscape-${key}-card`);
    await expect(card).toContainText(text);
    await expect(card.locator("ha-alert")).toHaveCount(0);
    await expect(card.locator("a.source")).toHaveAttribute(
      "href",
      "https://www.idokep.hu/idojaras/Budapest",
    );
  }
  await expect(page.locator(".hour")).toHaveCount(36);
  await expect(page.locator("hui-error-card")).toHaveCount(0);
});

test("dashboards with the old names of the cards still work", async ({ page }) => {
  const old = { ...configOf("daily"), type: "custom:idokep-daily-card" };
  await open(page, "teszt-regi-nev", [old]);
  await expect(page.locator("idokep-daily-card")).toContainText("A következő 30 nap");
  await expect(page.locator("hui-error-card")).toHaveCount(0);
});

test("other weather integrations work too", async ({ page }) => {
  const entity = "weather.otthoni";
  await open(page, "teszt-mas-forras", [
    { ...configOf("panorama"), entity },
    { ...configOf("daily"), entity },
    { ...configOf("locations"), entities: [entity] },
    { ...configOf("alerts"), entity },
  ]);
  const panorama = page.locator("skyscape-panorama-card");
  await expect(panorama).toContainText("Otthoni");
  await expect(panorama.locator(".hour")).toHaveCount(12);
  await expect(panorama.locator(".chance").first()).toContainText("1,2");
  await expect(panorama.locator(".sun-label").first()).toBeVisible();
  await expect(page.locator("skyscape-daily-card li.day")).toHaveCount(5);
  const today = await page.evaluate(() => String(new Date().getDate()));
  await expect(page.locator("skyscape-daily-card .date").first()).toHaveText(today);
  await expect(page.locator("skyscape-locations-card")).toContainText("11°");
  await expect(page.locator("skyscape-alerts-card ha-alert")).toContainText("csak az Időkép");
  await expect(page.locator("a.source")).toHaveCount(0);
});

test("a click opens the details of the entity", async ({ page }) => {
  await open(page, "teszt-reszletek", [configOf("summary")]);
  await page.locator("skyscape-summary-card").getByText("Szeles nap").click();
  await expect(page.locator("ha-more-info-dialog")).toContainText("phenomenon_tomorrow");
});

test("the card picker offers every card once and adds the chosen one", async ({ page }) => {
  await open(page, "teszt-valaszto", [{ type: "markdown", content: "Üres" }], "?edit=1");
  await page.locator("hui-section .add, hui-grid-section .add").first().click();
  const dialog = page.locator("hui-dialog-create-card");
  await dialog.getByText("Kártya szerint").click();
  await dialog.locator("hui-card-picker input").first().fill("Skyscape");
  for (const name of Object.values(NAMES)) {
    await expect(dialog.getByText(name, { exact: true })).toHaveCount(1);
  }
  // The previews show the first location, without any setting.
  await expect(dialog.locator("skyscape-summary-card")).toContainText("Szeles nap");
  await dialog.locator(".card", { hasText: NAMES.summary }).first().click();
  await expect(page.locator("hui-dialog-edit-card")).toContainText("Megjelenített adatok");
});

test("the visual editor changes the card", async ({ page }) => {
  await open(page, "teszt-szerkeszto", [configOf("panorama")], "?edit=1");
  await page
    .locator("hui-card-edit-mode")
    .first()
    .click({ position: { x: 150, y: 150 } });
  const dialog = page.locator("hui-dialog-edit-card");
  await expect(dialog.getByText("Órák száma")).toBeVisible();
  await expect(dialog.locator(".hour")).toHaveCount(36);
  await dialog.locator("ha-selector-number input").first().fill("12");
  await expect(dialog.locator(".hour")).toHaveCount(12);
  // The parts can be switched one by one, and the preview follows.
  await dialog.getByText("Az előrejelzés elemei").click();
  await expect(dialog.locator(".hour .arrow").first()).toBeVisible();
  await dialog
    .locator("ha-formfield, ha-selector-boolean", {
      hasText: "Szélirány és szélsebesség elrejtése",
    })
    .locator("ha-switch")
    .first()
    .click();
  await expect(dialog.locator(".hour .arrow")).toHaveCount(0);
  await dialog.getByText("Napi", { exact: true }).click();
  await expect(dialog.locator(".hour")).toHaveCount(14);
  await dialog.getByText("Mentés").click();
  await expect(dialog).toBeHidden();
  const saved = await call(page, { type: "lovelace/config", url_path: "teszt-szerkeszto" });
  expect(saved.views[0].sections[0].cards[0]).toEqual({
    ...configOf("panorama"),
    hours: 12,
    hide_wind: true,
    forecast_type: "daily",
  });
});

test("the living sky runs in a section, and comes back with its view", async ({ page }) => {
  // There is no graphics card here, which would mean the simpler drawings.
  await page.addInitScript(() => {
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return getContext.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
    };
  });
  const config = { ...configOf("panorama"), forecast_type: "current", hide_animation: true };
  await open(page, "teszt-elo-eg", [{ ...config, grid_options: { columns: 12, rows: 5 } }]);
  const canvas = page.locator("skyscape-panorama-card canvas.ready");
  await expect(canvas).toHaveCSS("opacity", "1");
  const box = await page.locator("skyscape-panorama-card .sky").boundingBox();
  expect(await canvas.boundingBox()).toEqual(box);
  const path = new URL(page.url()).pathname;
  const go = (target) =>
    page.evaluate((to) => {
      history.pushState(null, "", to);
      dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    }, target);
  await go("/profile");
  await expect(canvas).toHaveCount(0);
  await go(path);
  await expect(canvas).toHaveCSS("opacity", "1");
});

test("the present sky fills a low section and can be set in the editor", async ({ page }) => {
  const config = {
    ...configOf("panorama"),
    forecast_type: "current",
    hide_land: true,
    fade_start: 38,
    fade_end: 78,
  };
  const grid = { grid_options: { columns: 12, rows: 3 } };
  await open(page, "teszt-hatter", [{ ...config, ...grid }], "?edit=1");
  const card = page.locator(
    "hui-section skyscape-panorama-card, hui-grid-section skyscape-panorama-card",
  );
  await expect(card.locator(".panorama.current")).toBeVisible();
  // Three rows of 56 px with two gaps of 8 px.
  expect((await card.locator(".panorama").boundingBox()).height).toBeLessThanOrEqual(184);
  await page
    .locator("hui-card-edit-mode")
    .first()
    .click({ position: { x: 150, y: 90 } });
  const dialog = page.locator("hui-dialog-edit-card");
  await expect(dialog.getByText("Csak a mostani ég", { exact: true })).toBeVisible();
  await expect(dialog.locator(".hour")).toHaveCount(0);
  await dialog.getByText("Megjelenés", { exact: true }).click();
  await expect(dialog.getByText("Legkisebb magasság (px)")).toBeVisible();
  await expect(dialog.getByText("Felhők mozgása").first()).toBeVisible();
  await expect(dialog.locator("a.source")).toHaveCount(1);
  await dialog
    .locator("ha-formfield, ha-selector-boolean", { hasText: "Időkép-link elrejtése" })
    .locator("ha-switch")
    .first()
    .click();
  await expect(dialog.locator("a.source")).toHaveCount(0);
  await dialog.getByText("Mentés").click();
  await expect(dialog).toBeHidden();
  const saved = await call(page, { type: "lovelace/config", url_path: "teszt-hatter" });
  expect(saved.views[0].sections[0].cards[0]).toEqual({ ...config, ...grid, hide_source: true });
});
