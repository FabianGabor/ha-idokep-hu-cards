/** The present sky without a forecast, and the options for the look of the panorama. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { connect, disconnect, markup } from "./dom.js";
import { createHass, daily, hourly, NOW, WEATHER, withState } from "./hass.js";

const { Location } = await import("../src/location.js");
const { renderPanorama } = await import("../src/panorama.js");
await import("../src/index.js");

const Panorama = customElements.get("skyscape-panorama-card");
const CURRENT = { forecast_type: "current" };
const TEXTS = Object.fromEntries(
  ["name", "current_temperature", "condition", "short_forecast", "alert"].map((name) => [
    `hide_${name}`,
    true,
  ]),
);
const NOON = Date.parse("2026-12-18T11:00:00Z");
const NIGHT = Date.parse("2026-12-18T21:00:00Z");
const count = (html, text) => html.split(text).length - 1;
const sky = (condition, now = NOON, config = {}, hass = createHass()) =>
  renderPanorama(
    new Location(withState(hass, WEATHER, condition), WEATHER),
    {},
    { ...CURRENT, ...config },
    now,
  );
const zenith = (html) => html.match(/linear-gradient\(90deg,(rgb.*?)\)"/)[1].match(/rgb\([^)]*\)/g);
const create = (config = {}, hass = createHass()) => {
  const card = new Panorama();
  card.setConfig({ entity: WEATHER, ...config });
  card.hass = hass;
  return card;
};

// The present sky

test("the sky has the same color over the whole width, at any time", () => {
  for (let hour = 0; hour < 24; hour += 0.5) {
    const colors = zenith(sky("sunny", NOON + hour * 36e5));
    assert.ok(colors.length > 1);
    assert.equal(new Set(colors).size, 1);
  }
  assert.equal(zenith(sky("sunny"))[0], "rgb(47,125,178)");
  assert.equal(zenith(sky("sunny", NIGHT))[0], "rgb(11,27,58)");
});

test("there is no forecast, column, scrolling or message about it", () => {
  const html = sky("rainy", NOON, { hours: 6, days: 3, hide_times: true });
  assert.equal(html, sky("rainy"));
  assert.ok(!/class="(scroll|hours|hour|axis|row-name|ridge)|waiting|min-width/.test(html));
  assert.ok(!/előrejelzés|NaN|undefined|null/.test(html));
});

test("the sun is up in the daytime, the moon and the stars at night", () => {
  const [noon, night] = [sky("sunny"), sky("clear-night", NIGHT)];
  assert.ok(noon.includes('class="sun"') && !/class="moon"|--size/.test(noon));
  assert.ok(night.includes('class="moon"') && !night.includes('class="sun'));
  assert.ok(count(night, "--size") > 50);
});

test("the sun moves from the left to the right, also in the next days", () => {
  const left = (time) =>
    Number(sky("sunny", Date.parse(time)).match(/class="sun".*?left:([\d.]+)/)[1]);
  const [morning, noon, afternoon] = ["07:00", "11:00", "14:30"].map((time) =>
    left(`2026-12-18T${time}:00Z`),
  );
  assert.ok(morning >= 10 && morning < noon && noon < afternoon && afternoon <= 90);
  assert.equal(left("2026-12-19T11:00:00Z"), noon);
  // The sensors can be about the next day already.
  assert.equal(left("2026-12-17T11:00:00Z"), noon);
});

test("clouds dim the sun and hide the moon", () => {
  assert.match(sky("cloudy"), /class="sun veiled".*?opacity:0\.24/);
  assert.match(sky("partlycloudy"), /class="sun".*?opacity:0\.66/);
  assert.ok(!sky("cloudy", NIGHT).includes("moon"));
  assert.ok(!/moon|--size/.test(sky("fog", NIGHT)));
});

test("the glow of the twilight is over the whole width", () => {
  const dusk = Date.parse("2026-12-18T14:55:00Z");
  assert.match(sky("sunny", dusk), /class="dusk" style="opacity:1\.00"/);
  assert.match(sky("cloudy", dusk), /class="dusk" style="opacity:0\.43"/);
  for (const time of [NOON, NIGHT]) assert.ok(!sky("sunny", time).includes("dusk"));
});

for (const [condition, part, number] of [
  ["cloudy", 'class="clouds"', 1],
  ["snowy", "--size", 260],
  ["fog", 'class="fog"', 1],
  ["pouring", 'class="rainfall downpour"', 1],
  ["pouring", 'class="storm"', 1],
  ["lightning", 'class="bolt"', 2],
  ["rainy", 'class="storm"', 1],
  ["lightning", 'class="storm"', 1],
  ["lightning-rainy", 'class="storm"', 1],
  ["lightning-rainy", 'class="rainfall"', 1],
  ["hail", 'class="storm"', 1],
  ["hail", 'class="ice"', 110],
  ["windy", 'class="gusts"', 1],
  ["windy-variant", 'class="gusts"', 1],
  ["exceptional", 'class="dust"', 1],
]) {
  test(`the weather is that of the entity: ${condition} has ${part}`, () => {
    assert.equal(count(sky(condition), part), number);
    assert.equal(count(sky("sunny"), part), 0);
    for (const [, mask] of sky(condition).matchAll(
      /;mask-image:linear-gradient\(90deg,(.*?)\)"/g,
    )) {
      const weights = mask
        .match(/rgba\(0,0,0,([\d.]+)\)/g)
        .map((text) => Number(text.slice(11, -1)));
      assert.equal(new Set(weights).size, 1, "the same from left to right");
    }
  });
}

test("every kind of weather has its own picture", () => {
  const conditions = [
    ...["sunny", "partlycloudy", "cloudy", "fog", "rainy", "pouring", "lightning"],
    ...["lightning-rainy", "snowy", "snowy-rainy", "hail", "windy", "windy-variant", "exceptional"],
  ];
  // Only the drawing, without the texts and labels that name the condition.
  const drawing = (condition) => sky(condition).split('<div class="now"')[0];
  assert.equal(new Set(conditions.map(drawing)).size, conditions.length);
  assert.equal(drawing("made-up"), drawing("sunny"));
  assert.ok(!sky("hail").includes("rainfall"));
  assert.ok(!sky("rainy").includes("downpour"));
});

test("lightning strikes from the top edge", () => {
  const starts = [...sky("lightning").matchAll(/<path d="M[\d.-]+ ([\d.-]+)/g)];
  assert.equal(starts.length, 2);
  for (const [, y] of starts) assert.ok(Number(y) < 0);
});

test("no star shines through the moon", () => {
  const night = sky("clear-night", NIGHT);
  const moon = night.match(/class="moon".*?left:([\d.]+)%/)[1];
  assert.ok(night.includes(`circle at ${moon}% 19%`));
  assert.ok(!sky("cloudy", NIGHT).includes("circle at"));
});

test("the storm is darker at night", () => {
  const color = (now) => sky("hail", now).match(/class="base" style="[^"]*?rgb\(([\d.]+)/)[1];
  assert.ok(Number(color(NIGHT)) < Number(color(NOON)));
});

test("without a known weather the sky is neutral", () => {
  for (const state of ["unavailable", "unknown"]) {
    for (const now of [NOON, NIGHT]) {
      const html = sky(state, now);
      assert.ok(
        !/class="(clouds|storm|dust|rainfall|gusts|fog|sun|moon|bolt|flash|dusk)|--size/.test(html),
      );
      assert.ok(html.includes('class="horizon"'));
    }
  }
});

test("without the times of the sun the night is told by the weather", () => {
  let hass = createHass();
  for (const id of ["sensor.a1", "sensor.a2"]) hass = withState(hass, id, "unavailable");
  const top = (state) => zenith(sky(state, NIGHT, {}, hass))[0];
  assert.equal(top("clear-night"), "rgb(11,27,58)");
  assert.equal(top("sunny"), "rgb(47,125,178)");
  assert.equal(top("unavailable"), "rgb(47,92,146)");
  assert.ok(!/class="(sun|moon|dusk)/.test(sky("sunny", NIGHT, {}, hass)));
});

test("the current weather is shown unless it is hidden", () => {
  const html = sky("cloudy");
  for (const part of ["name", "temperature", "condition", "forecast", "alert "]) {
    assert.ok(html.includes(`class="${part}`), part);
  }
  assert.match(sky("cloudy", NOON, TEXTS), /<div class="now"><\/div>/);
});

test("small updates and a few seconds leave the sky as it is", () => {
  assert.equal(sky("sunny", NOON), sky("sunny", NOON + 299e3));
  assert.notEqual(sky("sunny", NOON), sky("sunny", NOON + 300e3));
});

// The look of the card

test("the land can be hidden in every mode", () => {
  const forecasts = { hourly: hourly(), daily: daily() };
  const show = (config) =>
    renderPanorama(new Location(createHass(), WEATHER), forecasts, config, NOW);
  for (const type of ["hourly", "daily", "current"]) {
    const config = { forecast_type: type };
    assert.equal(count(show(config), 'class="layer'), 4);
    const html = show({ ...config, hide_land: true });
    assert.equal(count(html, 'class="layer'), 0);
    assert.equal(html.includes('class="ridge"'), type !== "current", "the curve stays");
    assert.ok(html.includes(" no-land on-sky"));
    assert.ok(!show({ ...config, hide_land: true, fade_end: 70 }).includes("on-sky"));
    assert.equal(show({ ...config, hide_land: false }), show(config));
  }
});

test("the sky and the fog fade between the two heights", () => {
  const forecasts = { hourly: hourly(36, () => ({ condition: "fog" })) };
  const show = (config) =>
    renderPanorama(new Location(createHass(), WEATHER), forecasts, config, NOW);
  const mask = (from, to) => `;mask-image:linear-gradient(#000 ${from}%,transparent ${to}%)`;
  for (const type of ["hourly", "current"]) {
    const hass = withState(createHass(), WEATHER, "fog");
    const render = (config) =>
      type === "current"
        ? sky("fog", NOON, config, hass)
        : show({ forecast_type: type, ...config });
    assert.equal(count(render({ fade_start: 38, fade_end: 78 }), mask(38, 78)), 2);
    assert.equal(count(render({ fade_start: 0 }), mask(0, 100)), 2);
    assert.equal(count(render({ fade_end: 50 }), mask(0, 50)), 2);
    assert.ok(!render({}).includes("linear-gradient(#000"));
  }
  assert.equal(count(sky("sunny", NOON, { fade_start: 38 }), mask(38, 100)), 1);
  assert.ok(
    renderPanorama(new Location(createHass(), WEATHER), {}, { fade_end: 50 }, NOW).includes(
      mask(0, 50),
    ),
    "also while the forecast is loading",
  );
});

test("wrong heights are rejected, zero is a height", () => {
  const set = (config) => () => new Panorama().setConfig({ entity: WEATHER, ...config });
  for (const min_height of [-1, 1001, 10.5, "0", null])
    assert.throws(set({ min_height }), /min_height/);
  for (const value of [-1, 101, "38", null]) {
    assert.throws(set({ fade_start: value }), /fade_start/);
    assert.throws(set({ fade_end: value }), /fade_end/);
  }
  for (const config of [
    { fade_start: 50, fade_end: 50 },
    { fade_start: 78, fade_end: 38 },
    { fade_start: 100 },
    { fade_end: 0 },
  ]) {
    assert.throws(set(config), /legyen kisebb/);
  }
  document.documentElement.lang = "en";
  assert.throws(set({ fade_start: 100 }), /fade_start \(100\) must be less than fade_end \(100\)/);
  document.documentElement.lang = "hu";
  for (const config of [{ min_height: 0 }, { min_height: 1000 }, { fade_start: 0, fade_end: 1 }]) {
    assert.doesNotThrow(set(config));
  }
});

test("the least height and the background follow the configuration", () => {
  const card = create({ min_height: 0, hide_background: true });
  const height = () => card.style.values["--panorama-min-height"];
  assert.equal(height(), "0px");
  assert.ok(card.attributes.has("no-background") && !card.attributes.has("current"));
  card.setConfig({ entity: WEATHER, ...CURRENT });
  assert.equal(height(), undefined);
  assert.ok(!card.attributes.has("no-background") && card.attributes.has("current"));
});

test("the sizes of the sun and the moon are percents of the usual ones", () => {
  const sizes = (card) => ["--sun-size", "--moon-size"].map((name) => card.style.values[name]);
  for (const forecast_type of ["hourly", "daily", "current"]) {
    const card = create({ forecast_type, sun_size: 50, moon_size: 200 });
    assert.deepEqual(sizes(card), ["0.5", "2"]);
    card.setConfig({ entity: WEATHER, forecast_type, moon_size: 160 });
    assert.deepEqual(sizes(card), [undefined, "1.6"]);
  }
  for (const value of [0, 49, 201, 99.5, "100", null]) {
    assert.throws(() => create({ sun_size: value }), /sun_size/);
    assert.throws(() => create({ moon_size: value }), /moon_size/);
  }
});

test("only known motions of the clouds are accepted", () => {
  for (const cloud_motion of ["normal", "slow", "still", undefined]) {
    assert.doesNotThrow(() => create({ ...CURRENT, cloud_motion }));
  }
  for (const cloud_motion of ["", "fast", 0, true, null]) {
    assert.throws(() => create({ ...CURRENT, cloud_motion }), /Ismeretlen felhőmozgás/);
  }
});

test("the link to Időkép stays unless it is hidden", () => {
  for (const type of ["hourly", "daily", "current"]) {
    assert.ok(markup(create({ forecast_type: type })).includes('class="source"'));
    assert.ok(!markup(create({ forecast_type: type, hide_source: true })).includes("source"));
  }
});

test("times of the sun from another day don't mix the day with the night", () => {
  const at = (rise, set, now) => {
    let hass = withState(createHass(), "sensor.a1", `2026-12-${rise}T06:26:00Z`);
    hass = withState(hass, "sensor.a2", `2026-12-${set}T14:55:00Z`);
    return sky("sunny", now, {}, hass);
  };
  // Old sensors, and the next sunrise after the next sunset.
  for (const [rise, set] of [
    [10, 10],
    [21, 21],
    [19, 18],
  ]) {
    assert.equal(at(rise, set, NOON), sky("sunny", NOON));
    assert.equal(at(rise, set, NIGHT), sky("sunny", NIGHT));
  }
});

test("the present sky can be lower in a section, a high card gets more rows", () => {
  const rows = (config) => create(config).getGridOptions().min_rows;
  assert.equal(rows({}), 7);
  assert.equal(rows({ min_height: 0 }), 7);
  assert.equal(rows(CURRENT), 2);
  assert.equal(rows({ ...CURRENT, min_height: 0 }), 1);
  assert.equal(rows({ ...CURRENT, min_height: 184 }), 3);
  for (const config of [{}, CURRENT]) {
    const { rows: height, min_rows: least } = create({
      ...config,
      min_height: 1000,
    }).getGridOptions();
    assert.deepEqual([height, least], [16, 16]);
    assert.equal(create(config).getGridOptions().rows, 9);
  }
});

test("every field of the editor has a label, the new ones say where they work", () => {
  const { schema, computeLabel, computeHelper } = Panorama.getConfigForm();
  const { options } = schema.find(({ name }) => name === "forecast_type").selector.select;
  assert.deepEqual(
    options.map(({ label }) => label),
    ["Óránkénti", "Napi", "Csak a mostani ég"],
  );
  for (const field of schema.flatMap((item) => item.schema ?? [])) {
    assert.ok(!computeLabel(field).startsWith("form."), field.name);
  }
  for (const field of schema.at(-1).schema) {
    const place = field.name === "cloud_motion" ? /^Csak a mostani ég módban/ : /^Mindegyik módban/;
    assert.match(computeHelper(field), place);
  }
  assert.match(computeHelper({ name: "hide_times" }), /óránkénti és napi/);
});

// The card on the page

test("the present sky asks for no forecast and changes with the time", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: Date.parse("2026-12-18T14:55:00Z") });
  const hass = createHass();
  const card = create(CURRENT, hass);
  const { shadowRoot } = card;
  const writes = () => shadowRoot.querySelector("ha-card").writes;
  t.mock.timers.tick(36e5);
  assert.equal(writes(), 1, "nothing runs before the card is on the page");
  connect(card);
  card.setConfig({ entity: WEATHER, ...CURRENT });
  await new Promise(setImmediate);
  assert.equal(hass.connection.active.length, 0);
  const [before, drawn] = [markup(card), writes()];
  t.mock.timers.tick(60e3);
  assert.equal(writes(), drawn, "the clouds are left alone while the sky is the same");
  t.mock.timers.tick(5 * 60e3);
  assert.equal(writes(), drawn + 1);
  assert.notEqual(markup(card), before);
  const { "--phase": phase } = shadowRoot.querySelector("ha-card").style.values;
  assert.match(phase, /^-\d+\.\d{3}s$/);
  disconnect(card);
  t.mock.timers.tick(36e5);
  assert.equal(writes(), drawn + 1, "the clock stops with the card");
  connect(card);
  const again = writes();
  t.mock.timers.tick(36e5);
  assert.ok(writes() > again, "and starts again");
  card.setConfig({ entity: WEATHER });
  await new Promise(setImmediate);
  assert.deepEqual(
    hass.connection.active.map(({ message }) => message.forecast_type),
    ["hourly"],
  );
  assert.equal(card._clock, undefined, "a forecast needs no clock");
  disconnect(card);
});
