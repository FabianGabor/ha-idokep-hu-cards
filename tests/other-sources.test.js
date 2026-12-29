/** Weather entities of other integrations than Időkép. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { connect, disconnect, markup } from "./dom.js";
import { createHass, daily, hourly, NOW, WEATHER, withState } from "./hass.js";

const { renderDaily } = await import("../src/daily.js");
const { Location } = await import("../src/location.js");
const { presentSky, renderPanorama } = await import("../src/panorama.js");
await import("../src/index.js");

const HOUR = 36e5;
const DAY = 24 * HOUR;
const MET = "weather.forecast_otthon";
const FEATURES = { daily: 1, hourly: 2 };
const SUN = {
  next_rising: "2026-12-19T06:27:00+00:00",
  next_setting: "2026-12-19T14:55:00+00:00",
};
const count = (html, text) => html.split(text).length - 1;
const hoursFrom = (start, step, length, change = () => ({})) =>
  Array.from({ length }, (_, index) => ({
    datetime: new Date(Date.parse(start) + index * step * HOUR).toISOString(),
    condition: "cloudy",
    temperature: 3,
    ...change(index),
  }));

/** Home Assistant with a usual weather integration, without Időkép. */
function createOther({ features = 3, sun = SUN, state = "cloudy", registry = true } = {}) {
  const hass = createHass();
  hass.states = {
    [MET]: {
      entity_id: MET,
      state,
      attributes: {
        friendly_name: "Forecast Otthon",
        temperature: 2,
        temperature_unit: "°C",
        precipitation_unit: "mm",
        wind_speed_unit: "km/h",
        supported_features: features,
      },
    },
    ...(sun && { "sun.sun": { entity_id: "sun.sun", state: "below_horizon", attributes: sun } }),
  };
  hass.devices = { met: { name: "Met.no", configuration_url: "https://www.met.no/en" } };
  hass.entities = registry
    ? { [MET]: { entity_id: MET, device_id: "met", platform: "met" } }
    : undefined;
  return hass;
}
const at = (hass) => new Location(hass, MET);
const panorama = (hours, config = {}, hass = createOther(), now = NOW) =>
  renderPanorama(at(hass), { hourly: hours }, config, now);

function create(key, config, hass) {
  const card = new (customElements.get(`skyscape-${key}-card`))();
  card.setConfig(config);
  card.hass = hass;
  connect(card);
  return card;
}

test("the cards that work with every source start with it, with or without a registry", () => {
  for (const registry of [true, false]) {
    const hass = createOther({ registry });
    for (const key of ["panorama", "daily", "locations"]) {
      const config = customElements.get(`skyscape-${key}-card`).getStubConfig(hass);
      assert.deepEqual(config.entities ?? [config.entity], [MET]);
      const html = markup(create(key, config, hass));
      assert.ok(!html.includes("ha-alert"), html);
      assert.ok(!/NaN|undefined|null/.test(html), key);
      assert.ok(!html.includes("Időkép"), "no link to Időkép");
    }
  }
});

test("the locations of Időkép are preferred while there are any", () => {
  const hass = createHass();
  Object.assign(hass.states, createOther().states);
  Object.assign(hass.entities, createOther().entities);
  const { entities } = customElements.get("skyscape-locations-card").getStubConfig(hass);
  assert.deepEqual(entities, [WEATHER]);
  const both = markup(create("locations", { entities: [MET, WEATHER] }, hass));
  assert.ok(both.includes("Forecast Otthon") && both.includes("Budapest"));
  assert.match(both, /class="source" href="https:\/\/www\.idokep\.hu\/idojaras\/Budapest"/);
});

test("the cards with data of Időkép only say so", () => {
  for (const key of ["summary", "alerts", "stations"]) {
    const Card = customElements.get(`skyscape-${key}-card`);
    assert.equal(Card.getStubConfig(createOther()).entity, "");
    const html = markup(create(key, { entity: MET }, createOther()));
    assert.match(html, /^<ha-alert[^>]*>Ez a kártya csak az Időkép[^<]*<\/ha-alert>$/);
  }
});

test("before the registry arrives no card says that it needs Időkép", () => {
  const hass = createHass();
  hass.entities = undefined;
  const html = markup(create("alerts", { entity: WEATHER }, hass));
  assert.ok(!html.includes("csak az Időkép"));
});

test("only the fitting cards are suggested, with a forecast that the source has", () => {
  const suggested = (hass, id = MET) =>
    globalThis.customCards
      .map((card) => card.getEntitySuggestion(hass, id)?.config)
      .filter(Boolean);
  assert.deepEqual(suggested(createOther()), [
    { type: "custom:skyscape-panorama-card", entity: MET },
    { type: "custom:skyscape-daily-card", entity: MET },
  ]);
  assert.equal(suggested(createOther({ registry: false })).length, 2);
  const [{ forecast_type: onlyDaily }] = suggested(createOther({ features: FEATURES.daily }));
  assert.equal(onlyDaily, "daily");
  const none = suggested(createOther({ features: 0 }));
  assert.deepEqual(none, [
    { type: "custom:skyscape-panorama-card", entity: MET, forecast_type: "current" },
  ]);
  assert.deepEqual(suggested(createOther(), "weather.nincs"), []);
  assert.deepEqual(suggested(createOther(), "sun.sun"), []);
});

test("the panorama starts with a forecast that the source has", () => {
  const Panorama = customElements.get("skyscape-panorama-card");
  const type = (features) => Panorama.getStubConfig(createOther({ features })).forecast_type;
  assert.deepEqual([3, 2, 1, 0, 4].map(type), ["hourly", "hourly", "daily", "current", "current"]);
});

test("a forecast that the source doesn't have is not requested, and the card says so", async () => {
  const daySource = createOther({ features: FEATURES.daily });
  const card = create("panorama", { entity: MET }, daySource);
  await new Promise(setImmediate);
  assert.deepEqual(daySource.connection.active, []);
  assert.match(markup(card), /Ez a forrás nem ad óránkénti előrejelzést/);
  const hourSource = createOther({ features: FEATURES.hourly });
  const other = markup(create("daily", { entity: MET }, hourSource));
  assert.match(other, /Ez a forrás nem ad napi előrejelzést/);
  // Nothing is missing from the present sky.
  const present = create("panorama", { entity: MET, forecast_type: "current" }, daySource);
  assert.ok(!markup(present).includes("nem ad"));
  disconnect(present);
});

test("the sun of Home Assistant replaces missing sunrise and sunset sensors", () => {
  const times = (now, rising, setting) => {
    const sun = { next_rising: rising, next_setting: setting };
    const { rise, set } = at(createOther({ sun })).sunTimes(Date.parse(now));
    return [rise, set].map((time) => time && new Date(time).toISOString().slice(0, 16));
  };
  const [rise18, set18] = ["2026-12-18T06:26:00Z", "2026-12-18T14:55:00Z"];
  const [rise19, set19] = ["2026-12-19T06:26:00Z", "2026-12-19T14:56:00Z"];
  const today = [rise18, set18].map((time) => time.slice(0, 16));
  const tomorrow = [rise19, set19].map((time) => time.slice(0, 16));
  assert.deepEqual(times("2026-12-18T03:00:00Z", rise18, set18), today, "before dawn");
  assert.deepEqual(times("2026-12-18T12:00:00Z", rise19, set18), today, "by day");
  assert.deepEqual(times("2026-12-18T20:00:00Z", rise19, set19), tomorrow, "in the evening");
  // In the far north there is no sunrise for weeks.
  const far = times("2026-12-18T12:00:00Z", "2027-01-15T10:00:00Z", "2027-01-15T11:00:00Z");
  assert.deepEqual(far, [NaN, NaN]);
  const html = panorama(hoursFrom("2026-12-18T16:00:00Z", 1, 36));
  assert.match(html, /Napkelte 7:27/);
  assert.match(html, /Napnyugta 15:55/);
  assert.ok(!panorama(hourly(), {}, createOther({ sun: null })).includes("Napkelte"));
});

test("the sensors of a location are better than the sun of the home", () => {
  const hass = createHass();
  hass.states["sun.sun"] = { entity_id: "sun.sun", state: "", attributes: SUN };
  const location = new Location(hass, WEATHER);
  assert.equal(location.sunTimes(NOW).rise, Date.parse("2026-12-18T06:26:00Z"));
  assert.ok(!location.entityIds.includes("sun.sun"));
});

test("the present sky of another source has a sun and a moon", () => {
  const night = presentSky(at(createOther()), NOW + 4 * HOUR);
  assert.equal(night.darkness, 1);
  assert.equal(night.moon.length, 3);
});

test("exceptional weather is a dust storm only for Időkép", () => {
  const hass = createOther({ state: "exceptional" });
  assert.equal(presentSky(at(hass), NOW).condition, "cloudy");
  const own = withState(createHass(), WEATHER, "exceptional");
  assert.equal(presentSky(new Location(own, WEATHER), NOW).condition, "exceptional");
  const dusty = hourly(12, () => ({ condition: "exceptional" }));
  hass.localize = (key) => (key.endsWith(".exceptional") ? "Rendkívüli" : "");
  const html = panorama(dusty, {}, hass);
  assert.ok(!html.includes('class="dust"'));
  assert.ok(html.includes("Rendkívüli"), "the text stays");
  const ownHtml = renderPanorama(new Location(own, WEATHER), { hourly: dusty }, {}, NOW);
  assert.ok(ownHtml.includes('class="dust"'));
});

test("three-hour steps keep their times, and every column has its label", () => {
  // 1, 4, 7… o'clock in Budapest: none of them is divisible by three.
  const html = panorama(hoursFrom("2026-12-18T15:00:00Z", 3, 40));
  assert.equal(count(html, 'class="hour labelled'), 12, "36 hours");
  // As wide as 36 single hours.
  assert.match(html, /min-width:1238px/);
  const every = panorama(hoursFrom("2026-12-18T16:00:00Z", 1, 40));
  assert.match(every, /min-width:1238px/);
  const left = (text) => Number(text.match(/sun-label[^>]*left:([\d.]+)%"><span>Napkelte/)[1]);
  // The first column is an hour earlier and 1.5 hours more to the left of its middle.
  assert.ok(Math.abs(left(html) - left(every)) < 5.6);
  assert.equal(
    count(panorama(hoursFrom("2026-12-18T15:00:00Z", 3, 40), { hours: 6 }), "hour l"),
    2,
  );
});

test("steps can get longer, and those shorter than an hour are thinned out", () => {
  const mixed = [
    ...hoursFrom("2026-12-18T16:00:00Z", 1, 6),
    ...hoursFrom("2026-12-18T22:00:00Z", 6, 6),
  ];
  const html = panorama(mixed);
  assert.equal(count(html, 'role="img"'), 11, "up to 36 hours from the first");
  assert.ok(!html.includes("NaN"));
  const quarters = panorama(hoursFrom("2026-12-18T16:00:00Z", 0.25, 48));
  assert.equal(count(quarters, 'role="img"'), 12);
  const past = panorama(hoursFrom("2026-12-18T06:00:00Z", 3, 8));
  // 15:00 UTC is still the present at 16:30.
  assert.equal(count(past, 'role="img"'), 5);
});

test("a missing hour or an odd first step doesn't widen every column", () => {
  const all = hoursFrom("2026-12-18T16:00:00Z", 1, 36);
  assert.match(panorama(all.filter((_, index) => index < 1 || index > 4)), /min-width:1128px/);
  const now = { ...all[0], datetime: "2026-12-18T16:20:00Z" };
  assert.match(panorama([now, ...all.slice(1)]), /min-width:1210px/);
});

test("two steps are shown even if they are longer than the wanted hours", () => {
  const html = panorama(hoursFrom("2026-12-18T12:00:00Z", 6, 8), { hours: 6 });
  assert.equal(count(html, 'role="img"'), 2);
});

test("the room of the sunrise and sunset labels is measured in columns, not in time", () => {
  const mixed = [
    ...hoursFrom("2026-12-18T16:00:00Z", 1, 8),
    ...hoursFrom("2026-12-19T00:00:00Z", 6, 5),
  ];
  const labels = [...panorama(mixed).matchAll(/class="(sun-label[^"]*)"/g)].map(([, name]) => name);
  // Near the right edge the text goes to the left.
  assert.ok(labels.length && labels.at(-1).includes("before"), String(labels));
});

test("without a chance the bars show the amount of the precipitation", () => {
  const wet = hoursFrom("2026-12-18T16:00:00Z", 1, 12, (index) => ({ precipitation: index % 3 }));
  const html = panorama(wet);
  assert.equal(count(html, 'class="chance"'), 8);
  assert.match(html, /height:31px"/, "2 mm of at least 4");
  assert.match(html, /row-name over"[^>]*>Csapadék, mm</);
  assert.ok(!html.includes("%</span></div>"));
  assert.ok(!panorama(wet, { hide_precipitation: true }).includes('class="chance"'));
  const inches = createOther();
  inches.states[MET].attributes.precipitation_unit = "in";
  const small = hoursFrom("2026-12-18T17:00:00Z", 1, 12, () => ({ precipitation: 0.081 }));
  assert.match(panorama(small, {}, inches), /<span>0,08<\/span>/);
  const traces = hoursFrom("2026-12-18T16:00:00Z", 1, 12, () => ({ precipitation: 0.04 }));
  assert.ok(!/class="chance"|Csapadék/.test(panorama(traces)), "it would be written as 0");
  // A known chance of zero is not replaced with an amount.
  const dry = wet.map((hour) => ({ ...hour, precipitation_probability: 0 }));
  assert.ok(!panorama(dry).includes('class="chance"'));
});

test("there is no empty row for the words about the wind", () => {
  const plain = hoursFrom("2026-12-18T16:00:00Z", 1, 12);
  assert.match(panorama(plain), /--base:71px/);
  assert.match(panorama(hourly(12)), /--base:95px/);
});

test("the days follow the time zone of the home", () => {
  const location = at(createOther());
  const day = (datetime) => location.dayOf({ datetime });
  assert.equal(day("2026-12-18"), "2026-12-18");
  assert.equal(day("2026-12-18T00:00:00"), "2026-12-18");
  assert.equal(day("2026-12-18T23:00:00+00:00"), "2026-12-19", "midnight in Budapest");
  assert.equal(day("2026-12-18T11:00:00Z"), "2026-12-18");
  assert.equal(day("2026-12-19T00:00:00+01:00"), "2026-12-19");
  location.hass.config = undefined;
  assert.match(day("2026-12-18T12:00:00Z"), /^2026-12-1\d$/);
  const days = daily(3).map((item, index) => ({
    ...item,
    datetime: new Date(Date.parse("2026-12-18T23:00:00Z") + index * DAY).toISOString(),
  }));
  assert.match(renderDaily(at(createOther()), days, {}), /title="december 19\., szombat/);
});

test("the daily card leaves out the rows that the source has no data for", () => {
  const bare = daily(3, () => ({ precipitation: undefined }));
  const html = renderDaily(at(createOther()), bare, {});
  assert.ok(!/class="(rain|phenomenon|legend)"/.test(html));
  const rainy = renderDaily(at(createOther()), daily(3), {});
  assert.ok(rainy.includes('class="rain"'));
});
