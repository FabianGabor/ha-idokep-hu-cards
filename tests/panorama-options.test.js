/** The panorama of days, and the options that hide its parts. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { connect, markup } from "./dom.js";
import { createHass, daily, hourly, NOW, WEATHER, withState } from "./hass.js";

const { Location } = await import("../src/location.js");
const { renderPanorama } = await import("../src/panorama.js");
await import("../src/index.js");

const count = (html, text) => html.split(text).length - 1;
const HOURS = hourly(36, (i) => ({ precipitation_probability: 50, condition: "rainy", hour: i }));
const DAYS = daily(30, (i) => ({ precipitation: i % 3, temperature: 5 + (i % 4) }));
const render = (config, { hass = createHass(), hours = HOURS, days = DAYS, now = NOW } = {}) =>
  renderPanorama(new Location(hass, WEATHER), { hourly: hours, daily: days }, config, now);
const columns = (html) => count(html, 'role="img"');
const DAILY = { forecast_type: "daily" };

// Days

test("the forecast is hourly unless the card asks for days", () => {
  assert.equal(render({}), render({ forecast_type: "hourly", days: 5 }));
  assert.equal(columns(render({})), 36);
  assert.equal(columns(render(DAILY)), 14);
  assert.equal(columns(render({ ...DAILY, hours: 6, days: 30 })), 30);
});

test("a day has its date, temperatures, weather and precipitation", () => {
  const html = render(DAILY);
  assert.ok(!/NaN|undefined|null/.test(html));
  assert.ok(html.includes('aria-label="december 18., péntek, 5°, −1°, rainy"'));
  assert.match(html, /aria-label="december 19\., szombat, 6°, −1°,.* 1 mm"/);
  assert.match(html, /<b>18<\/b><span>dec\.<\/span>/, "the first day has the month");
  assert.match(html, /class="date weekend"><b>19<\/b><span>Szo<\/span>/);
  assert.ok(render({ ...DAILY, days: 30 }).includes("<b>1</b><span>jan.</span>"));
  assert.equal(count(html, "mdi:weather-rainy"), 14);
  assert.equal(count(html, '<div class="low">−1°</div>'), 14);
  assert.ok(html.includes("Csapadék, mm"));
  assert.ok(html.includes("legalacsonyabb"));
  // A full bar is 4 mm.
  assert.equal(count(html, 'style="--part:0.250"'), 5);
  assert.equal(count(html, 'style="--part:0.500"'), 4);
  for (const part of ["sun-label", 'class="sun"', "glow", 'class="moon"', 'class="winds"']) {
    assert.ok(!html.includes(part), `${part} is a matter of hours`);
  }
});

test("days without some values leave them out", () => {
  const bare = render(DAILY, {
    days: DAYS.map(({ datetime }) => ({ datetime, condition: null })),
  });
  assert.equal(columns(bare), 14);
  assert.ok(!/NaN|undefined|null|°"|row-name|class="low"|class="chance"|class="ridge"/.test(bare));
  assert.ok(bare.includes('class="land"'));
  const noLow = render(DAILY, { days: daily(5, (i) => ({ templow: i ? undefined : 0 })) });
  assert.equal(count(noLow, '<div class="low"></div>'), 4, "the rows stay aligned");
});

test("the wettest day has a full bar, inches have their own scale", () => {
  const storm = render(DAILY, { days: daily(3, (i) => ({ precipitation: i ? 0.1 : 40 })) });
  assert.equal(count(storm, 'style="--part:1.000"'), 1);
  assert.equal(count(storm, 'style="--part:0.003"'), 2);
  const hass = withState(createHass(), WEATHER, "cloudy", { precipitation_unit: "in" });
  const html = render(DAILY, { hass, days: daily(3, () => ({ precipitation: 0.08 })) });
  assert.equal(count(html, 'style="--part:0.500"><span>0,08</span>'), 3);
  assert.ok(html.includes("Csapadék, in"));
  const other = withState(createHass(), WEATHER, "cloudy", { precipitation_unit: undefined });
  assert.ok(render(DAILY, { hass: other }).includes("Csapadék, mm"));
});

test("the night over the current weather ends where the days begin", () => {
  const night = render(DAILY, { now: Date.parse("2026-12-18T22:00:00Z") });
  const noon = render(DAILY, { now: Date.parse("2026-12-18T11:00:00Z") });
  const stops = (html) => html.match(/linear-gradient\(90deg,(rgb.*?)\)"/)[1].split("%,");
  assert.match(stops(night)[0], /^rgb\(11,27,58\)/);
  assert.match(stops(noon)[0], /^rgb\(47,125,178\)/);
  assert.match(stops(night).at(-1), /^rgb\(47,125,178\)/);
  assert.equal(new Set(stops(noon).map((stop) => stop.split(" ")[0])).size, 1);
});

test("every day with lightning has a bolt", () => {
  const days = daily(5, (i) => ({ condition: i % 2 ? "lightning" : "sunny" }));
  assert.equal(count(render(DAILY, { days }), 'class="bolt"'), 2);
});

test("without days the current weather is still there", () => {
  for (const days of [undefined, [], daily(1)]) {
    const html = renderPanorama(new Location(createHass(), WEATHER), { daily: days }, DAILY, NOW);
    assert.match(html, /waiting.*Budapest/s);
  }
});

test("the card subscribes to the forecast it shows and changes over", async () => {
  const card = new (customElements.get("skyscape-panorama-card"))();
  const hass = createHass();
  const types = () => hass.connection.active.map(({ message }) => message.forecast_type);
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  card.setConfig({ entity: WEATHER });
  card.hass = hass;
  connect(card);
  await settle();
  assert.deepEqual(types(), ["hourly"]);
  card.setConfig({ entity: WEATHER, forecast_type: "daily", days: 7 });
  await settle();
  assert.deepEqual(types(), ["daily"]);
  assert.ok(markup(card).includes("waiting"));
  hass.connection.send("daily", DAYS);
  assert.equal(columns(markup(card)), 7);
});

// Hidden parts

/** What disappears with each option, from the hourly and the daily panorama. */
const PARTS = {
  hide_name: ['class="name"', 'class="name"'],
  hide_current_temperature: ['class="temperature"', 'class="temperature"'],
  hide_condition: ['class="condition"', 'class="condition"'],
  hide_short_forecast: ['class="forecast"', 'class="forecast"'],
  hide_alert: ['class="alert', 'class="alert'],
  hide_temperature: ['class="ridge"', 'class="low"'],
  hide_precipitation: ['class="chance"', 'class="chance"'],
  hide_icons: [null, 'class="icon"'],
  hide_wind: ['class="arrow"', null],
  hide_wind_description: ['class="winds"', null],
  hide_sun: ['class="sun-label', null],
  hide_day_names: ['class="day"', null],
  hide_times: ['class="time"', 'class="date'],
  hide_row_names: ['class="row-name', 'class="row-name'],
};
// A sunset inside the forecast.
const SUNSET = withState(createHass(), "sensor.a2", "2026-12-19T14:55:00Z");

test("the editor has a switch for every part", () => {
  const { schema } = customElements.get("skyscape-panorama-card").getConfigForm();
  const groups = schema.filter((item) => item.type === "expandable");
  assert.ok(
    groups.every((group) => group.flatten),
    "the options are not nested in the YAML",
  );
  const names = groups.map((group) => group.schema.map(({ name }) => name));
  assert.deepEqual(names.slice(0, 2).flat(), Object.keys(PARTS));
  assert.deepEqual(names[2], [
    ...["min_height", "fade_start", "fade_end", "sun_size", "moon_size", "cloud_motion"],
    ...["hide_land", "hide_background", "hide_source", "hide_animation"],
  ]);
});

for (const [option, parts] of Object.entries(PARTS)) {
  ["hourly", "daily"].forEach((type, index) => {
    test(`${option} hides only its own part of the ${type} panorama`, () => {
      const config = { forecast_type: type };
      const full = render(config, { hass: SUNSET });
      const html = render({ ...config, [option]: true }, { hass: SUNSET });
      if (!parts[index]) {
        assert.equal(html, full);
        return;
      }
      assert.ok(full.includes(parts[index]));
      assert.ok(!html.includes(parts[index]));
      for (const [other, otherParts] of Object.entries(PARTS)) {
        // The only named row of the hours is the wind.
        if (option === "hide_wind" && other === "hide_row_names") continue;
        if (other !== option && otherParts[index])
          assert.ok(html.includes(otherParts[index]), other);
      }
      // The details of a column stay complete, also for screen readers.
      const labels = (text) =>
        [...text.matchAll(/role="img" aria-label="(.*?)"/g)].map(([, l]) => l);
      assert.deepEqual(labels(html), labels(full));
      assert.ok(render({ ...config, [option]: false }, { hass: SUNSET }) === full);
    });
  });
}

test("with everything hidden the sky and the details stay", () => {
  const all = Object.fromEntries(Object.keys(PARTS).map((name) => [name, true]));
  for (const type of ["hourly", "daily"]) {
    const html = render({ ...all, forecast_type: type }, { hass: SUNSET });
    assert.match(html, /--base:16px/);
    assert.match(html, /<div class="now"><\/div>/);
    assert.ok(html.includes('class="sky"') && html.includes('class="land"'));
    assert.ok(!html.includes("row-name") && !/<div class="degrees">[^<]/.test(html));
    assert.ok(columns(html) > 10);
  }
});

test("without the current weather the card says why there is no forecast", () => {
  const names = ["name", "current_temperature", "condition", "short_forecast", "alert"];
  const config = Object.fromEntries(names.map((name) => [`hide_${name}`, true]));
  const show = (type, forecasts) =>
    renderPanorama(
      new Location(createHass(), WEATHER),
      forecasts,
      { ...config, forecast_type: type },
      NOW,
    );
  for (const type of ["hourly", "daily"]) {
    assert.match(show(type, {}), /Az előrejelzés betöltése/);
    assert.match(show(type, { [type]: [] }), /most nem elérhető/);
  }
});

test("without texts on the left the forecast starts at the edge", () => {
  const names = ["name", "current_temperature", "condition", "short_forecast", "alert"];
  const noCurrent = Object.fromEntries(names.map((name) => [`hide_${name}`, true]));
  const left = (html) => Number(html.match(/class="hours[^"]*" style="left:([\d.]+)%/)[1]);
  const line = (html) => Number(html.match(/class="ridge" d="M([\d.]+) /)[1]);
  for (const type of ["hourly", "daily"]) {
    const config = { forecast_type: type, hours: 12, days: 7 };
    const full = render(config);
    const named = render({ ...config, ...noCurrent });
    const bare = render({ ...config, ...noCurrent, hide_row_names: true });
    assert.ok(left(full) > left(named) && left(named) > left(bare));
    assert.ok(left(bare) < 4, "no gap");
    assert.ok(line(full) > left(full) * 10, "the line doesn't cross the current weather");
    assert.equal(line(named), 0);
    assert.equal(line(bare), 0);
    // The names alone don't change anything next to the current weather.
    assert.equal(left(render({ ...config, hide_row_names: true })), left(full));
  }
  // Without any named row the option is not needed.
  assert.ok(left(render({ ...noCurrent, hours: 12, hide_wind: true })) < 4);
});

test("without the current weather the sky and the land on the left belong to the forecast", () => {
  const names = ["name", "current_temperature", "condition", "short_forecast", "alert"];
  const config = Object.fromEntries(names.map((name) => [`hide_${name}`, true]));
  const paths = (html) =>
    ["layer0", "ridge"].map(
      (name) => html.match(new RegExp(`class="${name}" d="(M[^C]+C[^C]+)`))[1],
    );
  const conditions = ["sunny", "snowy", "hail"];
  for (const type of ["hourly", "daily"]) {
    // The first temperature is the highest one, then the lowest.
    for (const sign of [1, -1]) {
      const items = (i) => ({ temperature: sign * -i });
      const html = render(
        { ...config, forecast_type: type, hours: 12, days: 7 },
        { hours: hourly(12, items), days: daily(7, items) },
      );
      const [land, line] = paths(html);
      assert.equal(land, line, "the line lies on the land");
    }
    const show = (condition, current, extra) =>
      render(
        { ...extra, forecast_type: type, hours: 12, days: 7, hide_row_names: true },
        {
          hass: withState(createHass(), WEATHER, current),
          hours: hourly(12, () => ({ condition })),
          days: daily(7, () => ({ condition })),
        },
      );
    // The present weather is not drawn when it isn't shown.
    for (const condition of conditions) {
      assert.equal(show(condition, "hail", config), show(condition, "fog", config));
    }
    assert.notEqual(show("sunny", "hail", {}), show("sunny", "fog", {}));
    const snow = show("snowy", "sunny", config);
    const first = Math.min(...[...snow.matchAll(/<b style="left:([\d.]+)%/g)].map(([, x]) => x));
    assert.ok(first < 1, "it snows up to the edge");
  }
  const night = (extra) =>
    render({ ...DAILY, ...extra }, { now: Date.parse("2026-12-18T22:00:00Z") });
  const noon = (extra) =>
    render({ ...DAILY, ...extra }, { now: Date.parse("2026-12-18T11:00:00Z") });
  const sky = (html) => html.match(/class="sky"[^>]*>.*?<\/div>/s)[0];
  assert.equal(sky(night(config)), sky(noon(config)), "the days have daylight");
  assert.notEqual(sky(night({})), sky(noon({})));
});

test("day names move down when there are no bars under them", () => {
  assert.match(render({}), /class="day" .*?\+ 57px/);
  assert.match(render({ hide_precipitation: true }), /class="day" .*?\+ 2px/);
});
