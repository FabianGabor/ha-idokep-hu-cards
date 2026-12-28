/** Unusual but possible data: older frontends, half-filled entities, extreme weather. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { connect, disconnect, markup } from "./dom.js";
import { createHass, daily, hourly, NOW, WEATHER, withState } from "./hass.js";

const { weatherIcon } = await import("../src/html.js");
const { pageText } = await import("../src/i18n.js");
const { Location, hasIdokep, idokepWeatherEntities, weatherOf } =
  await import("../src/location.js");
const { renderAlerts } = await import("../src/alerts.js");
const { renderDaily } = await import("../src/daily.js");
const { renderPanorama } = await import("../src/panorama.js");
const { renderStations } = await import("../src/stations.js");
const { renderSummary } = await import("../src/summary.js");
await import("../src/index.js");

const count = (html, text) => html.split(text).length - 1;
const at = (hass) => new Location(hass, WEATHER);
const panorama = (forecast, hass = createHass(), now = NOW) =>
  renderPanorama(at(hass), forecast, {}, now);

// The frontend

test("nothing fails before the registries of Home Assistant arrive", () => {
  const hass = { states: {}, connection: {} };
  assert.equal(hasIdokep(hass), false);
  assert.deepEqual(idokepWeatherEntities(hass), []);
  assert.equal(weatherOf(hass, WEATHER), undefined);
  const location = new Location(hass, WEATHER);
  assert.equal(location.name, WEATHER);
  assert.deepEqual(location.entityIds, [WEATHER]);
});

test("a frontend without translations and formatting shows the plain values", () => {
  const hass = createHass({ stations: 1, language: "en" });
  for (const name of ["locale", "localize", "formatEntityState"]) delete hass[name];
  const location = at(hass);
  assert.equal(location.language, "en");
  assert.equal(location.condition("cloudy"), "cloudy");
  assert.equal(location.condition(null), "");
  assert.deepEqual(location.measurement("sensor.s1_t"), { value: "1.5", unit: "" });
  assert.deepEqual(location.measurement(WEATHER), { value: "cloudy", unit: "" });
  assert.equal(location.measurement("sensor.nope"), null);
  assert.match(location.time("2026-12-18T16:30:00Z"), /^5:30\sPM$/);
});

test("the profile can ask for the time zone of the browser", () => {
  const hass = createHass();
  hass.config.time_zone = "Asia/Tokyo";
  assert.equal(at(hass).hour("2026-12-18T16:30:00Z"), 1);
  hass.locale.time_zone = "local";
  assert.equal(at(hass).hour("2026-12-18T16:30:00Z"), new Date("2026-12-18T16:30:00Z").getHours());
});

test("without a page language the texts are Hungarian", () => {
  document.documentElement.lang = "";
  assert.equal(pageText("sunrise"), "Napkelte");
  document.documentElement.lang = "hu";
});

test("an unknown condition has a neutral icon", () => {
  assert.equal(weatherIcon("something-new"), "weather-cloudy");
  assert.equal(weatherIcon(undefined), "weather-cloudy");
});

test("cards wait for their configuration and for hass, in any order", () => {
  const Card = customElements.get("idokep-summary-card");
  const card = new Card();
  connect(card);
  card.hass = createHass();
  assert.equal(card.shadowRoot, undefined);
  assert.ok(card.hass.states[WEATHER]);
  card.setConfig({ entity: WEATHER });
  assert.ok(markup(card).includes("Mai áttekintés"));
  const reversed = new Card();
  reversed.setConfig({ entity: WEATHER });
  connect(reversed);
  assert.equal(reversed.shadowRoot, undefined);
  reversed.hass = createHass();
  assert.equal(markup(reversed), markup(card));
});

test("a forecast that arrives after the card is gone is dropped", async () => {
  const hass = createHass();
  const card = new (customElements.get("idokep-daily-card"))();
  card.setConfig({ entity: WEATHER });
  card.hass = hass;
  connect(card);
  await new Promise(setImmediate);
  const [{ callback }] = hass.connection.active;
  callback({ type: "daily", forecast: null });
  assert.ok(markup(card).includes("Az előrejelzés most nem elérhető"));
  disconnect(card);
  callback({ type: "daily", forecast: daily(3) });
  assert.ok(!markup(card).includes('<li class="day'));
});

// Devices

test("devices without a name, a primary entry or a station are handled", () => {
  const hass = createHass({ stations: 1 });
  for (const device of Object.values(hass.devices)) delete device.primary_config_entry;
  hass.devices.station1.name = null;
  hass.devices.service = { name: "Más", config_entries: ["entry"] };
  hass.devices.orphan = {};
  const { stations } = at(hass);
  assert.deepEqual(
    stations.map(({ deviceId, name }) => [deviceId, name]),
    [["station1", ""]],
  );
  hass.devices.station1.name_by_user = "Kert";
  assert.equal(at(hass).stations[0].name, "Kert");
});

// Panorama

for (const [name, now, lit] of [
  // New moon on 2026-12-09 and full moon on 2026-12-24 (UTC).
  ["waxing crescent", "2026-12-13T16:30:00Z", "0 0 1 0 24A.* 0 0 0 0 -24Z"],
  ["waxing gibbous", "2026-12-20T16:30:00Z", "0 0 1 0 24A.* 0 0 1 0 -24Z"],
  ["waning gibbous", "2026-12-28T16:30:00Z", "0 0 0 0 24A.* 0 0 0 0 -24Z"],
  ["waning crescent", "2027-01-04T16:30:00Z", "0 0 0 0 24A.* 0 0 1 0 -24Z"],
]) {
  test(`the moon is lit on the right side: ${name}`, () => {
    const shift = Date.parse(now) - NOW;
    const move = (time) => new Date(Date.parse(time) + shift).toISOString();
    let hass = withState(createHass(), "sensor.a1", move("2026-12-18T06:26:00Z"));
    hass = withState(hass, "sensor.a2", move("2026-12-18T14:55:00Z"));
    const clear = hourly(24, () => ({ condition: "clear-night" })).map((hour) => ({
      ...hour,
      datetime: move(hour.datetime),
    }));
    assert.match(panorama(clear, hass, Date.parse(now)), new RegExp(`d="M0 -24A24 24 ${lit}"`));
  });
}

test("panorama gives high temperatures room above, low ones below", () => {
  const html = panorama(hourly(12, (i) => ({ temperature: i < 6 ? 30 : -10 })));
  assert.ok(count(html, ' up"') > 0 && count(html, ' up"') < 12);
  const y = [...html.matchAll(/--y:([\d.]+)%/g)].map(([, value]) => Number(value));
  assert.ok(y[0] < y.at(-1), "warmer is higher");
  assert.ok(y.every((value) => value > 40 && value < 85));
});

test("panorama copes with a flat temperature and extreme wind", () => {
  const html = panorama(hourly(12, () => ({ temperature: 0, wind_speed: 160, wind_bearing: 0 })));
  assert.ok(html.includes("rotate(180deg) scale(1.70)"));
  assert.ok(!/NaN|Infinity/.test(html));
  const calm = panorama(hourly(12, () => ({ wind_speed: null })));
  assert.ok(calm.includes("rotate(370deg) scale(1)"));
  assert.ok(!calm.includes("wind-unit"));
});

test("panorama shows a chance of 100% and labels only every third hour", () => {
  const html = panorama(hourly(12, () => ({ precipitation_probability: 100 })));
  assert.equal(count(html, "height:62px"), 12);
  assert.equal(count(html, "<span>100%</span>"), 4);
});

test("panorama works without the units of the weather entity", () => {
  const hass = createHass();
  for (const name of ["wind_speed_unit", "precipitation_unit"]) {
    delete hass.states[WEATHER].attributes[name];
  }
  const html = panorama(
    hourly(12, () => ({ precipitation: 1 })),
    hass,
  );
  assert.ok(html.includes("szél, km/h"));
  assert.ok(!html.includes("undefined"));
});

test("invalid times in the forecast are left out", () => {
  const html = panorama([{ datetime: "rossz" }, ...hourly(6), { datetime: null }]);
  assert.equal(count(html, 'role="img"'), 6);
});

test("the change to summer time keeps the hours in order", () => {
  const start = Date.parse("2027-03-27T22:00:00Z");
  const hours = hourly(12).map((hour, index) => ({
    ...hour,
    datetime: new Date(start + index * 36e5).toISOString(),
  }));
  const html = panorama(hours, createHass(), start);
  const labels = [...html.matchAll(/aria-label="\S+ (\d+):00/g)].map(([, hour]) => Number(hour));
  assert.deepEqual(labels, [23, 0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

// Daily forecast

test("daily forecast falls back for new phenomena and units", () => {
  let hass = withState(createHass(), "sensor.a6", "Új", {
    phenomena: [{ date: "2026-12-18", type: "new", description: "Új <jelenség>" }],
  });
  hass = withState(hass, WEATHER, "cloudy", { precipitation_unit: "cm" });
  const html = renderDaily(at(hass), daily(2), {});
  assert.equal(count(html, "mdi:alert-circle-outline"), 2);
  assert.ok(html.includes("Új &lt;jelenség&gt;"));
  assert.ok(html.includes("Csapadék, cm"));
  delete hass.states[WEATHER].attributes.precipitation_unit;
  assert.ok(renderDaily(at(hass), daily(2), {}).includes("Csapadék, mm"));
});

test("daily forecast marks weekends and names the months", () => {
  const html = renderDaily(at(createHass()), daily(16), {});
  assert.equal(count(html, 'class="day weekend"'), 5); // 19-20 and 26-27 December, 2 January
  assert.equal(count(html, '<div class="weekday">dec.</div>'), 1);
  assert.equal(count(html, '<div class="weekday">jan.</div>'), 1);
});

test("daily forecast keeps all days inside the scale in a heat wave", () => {
  const html = renderDaily(
    at(createHass()),
    daily(5, (i) => ({ temperature: 42 - i, templow: -15 + i })),
    {},
  );
  for (const [, top, bottom] of html.matchAll(/style="top:([\d.-]+)%;bottom:([\d.-]+)%/g)) {
    assert.ok(Number(top) >= 0 && Number(bottom) >= 0 && Number(top) + Number(bottom) <= 100);
  }
  assert.ok(html.includes("rgb(207,59,78)"), "the last color of the scale");
});

// Alerts, summary and stations

test("an active level without details counts as one", () => {
  const hass = withState(createHass(), "binary_sensor.level_red", "on", { alerts: undefined });
  const html = renderAlerts(at(hass), { hide_types: true });
  assert.ok(html.includes("<strong>1 érvényben</strong><span>Piros figyelmeztetés</span>"));
  const broken = withState(hass, "binary_sensor.level_red", "on", { alerts: [null, {}] });
  assert.ok(renderAlerts(at(broken), {}).includes("2 érvényben"));
});

test("without the overall sensor unknown levels are not reported as none", () => {
  let hass = createHass();
  delete hass.entities["binary_sensor.b2"];
  const config = { only_active: true };
  assert.ok(renderAlerts(at(hass), config).includes("Nincs figyelmeztetés érvényben"));
  hass = withState(hass, "binary_sensor.level_red", "unavailable");
  assert.ok(renderAlerts(at(hass), config).includes("most nem elérhetők"));
});

test("an overall alert without a list is still active", () => {
  const { alert } = at(withState(createHass(), "binary_sensor.b2", "on", { alerts: undefined }));
  assert.deepEqual(
    [alert.active, alert.level, alert.text],
    [true, null, "Figyelmeztetés érvényben"],
  );
});

test("summary warns of a storm and describes an observation without a text", () => {
  let hass = withState(createHass(), "binary_sensor.b1", "on");
  hass = withState(hass, "sensor.a7", "cloudy", {
    description: undefined,
    distance: undefined,
    temperature: null,
  });
  const html = renderSummary(at(hass), {});
  assert.match(html, /class="fact active".*Vihar jöhet/);
  assert.ok(html.includes("<strong>Felhős</strong><span>Zugló</span>"));
});

test("a station without values shows dashes and its compass has no needle", () => {
  let hass = createHass({ stations: 2 });
  for (const id of ["sensor.m1", "sensor.m2"]) hass = withState(hass, id, "unavailable");
  const html = renderStations(at(hass), {});
  assert.match(html, /class="temperature" aria-label="–"/);
  assert.ok(html.includes('aria-label="szélirány: –"'));
  assert.ok(!html.includes("needle"));
  assert.ok(!html.includes("<sup>"));
});

test("user-made names and texts of Időkép never become markup", () => {
  const evil = `<img src=x onerror="alert(1)">`;
  let hass = createHass({ stations: 2 });
  for (const device of Object.values(hass.devices)) device.name_by_user = evil;
  hass = withState(hass, "binary_sensor.b2", "on", {
    alerts: [{ level: "red", description: evil }],
  });
  hass = withState(hass, "binary_sensor.level_red", "on", { alerts: [{ description: evil }] });
  hass = withState(hass, "sensor.a4", evil);
  hass = withState(hass, "sensor.a7", evil, { place: evil, description: evil });
  hass = withState(hass, "sensor.m1", evil);
  hass.localize = () => evil;
  const location = at(hass);
  const all = [
    renderAlerts(location, {}),
    renderDaily(location, daily(3), {}),
    renderPanorama(
      location,
      hourly(12, () => ({ wind_description: evil })),
      {},
      NOW,
    ),
    renderStations(location, {}),
    renderSummary(location, {}),
  ];
  for (const html of all) assert.ok(!html.includes("<img"), html.slice(0, 80));
});
