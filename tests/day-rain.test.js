/** The written forecast of the day and the rain of the next hour. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { connect, disconnect, markup } from "./dom.js";
import { createHass, NOW, rain, WEATHER, withState } from "./hass.js";

await import("../src/index.js");
const { renderDay } = await import("../src/day.js");
const { renderRain } = await import("../src/rain.js");
const { Location } = await import("../src/location.js");

const at = (hass) => new Location(hass, WEATHER);
const without = (id) => {
  const hass = createHass();
  delete hass.entities[id];
  return at(hass);
};
const day = (attributes, config = {}, state = "Esős nap") =>
  renderDay(at(withState(createHass(), "sensor.a8", state, attributes)), config);
const shower = (state, forecast, now = NOW) =>
  renderRain(at(withState(createHass(), "binary_sensor.b3", state, { forecast })), now);

test("the forecast shows the words of Időkép and what to wear", () => {
  const html = day({ dress_image: "https://androidapi.idokep.hu/a.png" });
  assert.match(html, /<h3>Esős nap<\/h3>/);
  assert.match(html, /Eső várható\./);
  assert.match(html, /<img src="https:\/\/androidapi\.idokep\.hu\/a\.png"/);
  assert.match(html, /Időkép · ma 08:20/);
});

test("odd pictures are left out, texts are escaped, the advice can be hidden", () => {
  assert.doesNotMatch(day({ dress_image: "javascript:alert(1)" }), /<img/);
  assert.match(day({ text: "<script>" }), /&lt;script&gt;/);
  assert.doesNotMatch(day({}, { hide_dress: true }), /figure/);
  assert.doesNotMatch(day({ dress_title: null }), /figure/);
  assert.doesNotMatch(day({ author: null, updated: null }), /<small>/);
});

test("a missing or unavailable forecast is a message", () => {
  assert.match(renderDay(without("sensor.a8"), {}), /nincs szöveges előrejelzés szenzor/);
  assert.match(day({}, {}, "unavailable"), /most nem elérhető/);
  assert.match(day({ title: null, text: null }, {}, "unknown"), /most nem elérhető/);
});

test("rain has a start, a bar for each rainy minute and no words for the amount", () => {
  const html = shower("on", rain(NOW));
  assert.match(html, /Várható eső kezdete: 17:40/);
  assert.equal(html.split("<i ").length - 1, 31);
  assert.doesNotMatch(html, /mm|közepes/);
  assert.match(shower("on", rain(NOW - 15 * 6e4)), /Már most várható eső/);
});

test("a very high value does not overflow the chart", () => {
  const html = shower("on", [{ datetime: new Date(NOW).toISOString(), intensity: 250 }]);
  assert.match(html, /height:100\.0%/);
});

test("a dry hour is said only with its minutes", () => {
  const dry = rain(NOW).map((minute) => ({ ...minute, intensity: 0 }));
  assert.match(shower("off", dry), /Nem várható eső/);
  assert.match(shower("off", dry.slice(0, 3)), /most nem elérhető/);
  assert.match(shower("off", dry.slice(0, 49)), /most nem elérhető/);
  assert.match(shower("off", [...dry.slice(0, 20), ...dry.slice(30)]), /most nem elérhető/);
  assert.match(shower("off", dry.slice(11)), /most nem elérhető/);
  const later = { datetime: new Date(NOW + 61 * 6e4).toISOString(), intensity: 5 };
  assert.match(shower("off", [...dry, later]), /Nem várható eső/);
  for (const html of [
    shower("unavailable", dry),
    shower("unknown", dry),
    shower("off", []),
    shower("off", undefined),
    shower("off", "x"),
    shower("off", [null, { datetime: "rossz", intensity: 0 }]),
    shower("off", dry, NOW + 2 * 36e5),
  ]) {
    assert.match(html, /most nem elérhető/);
  }
  assert.match(renderRain(without("binary_sensor.b3"), NOW), /nincs egyórás esőjelzés szenzor/);
});

test("the rain card moves on with the time, until it is removed", (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: NOW });
  const card = new (customElements.get("skyscape-rain-card"))();
  card.setConfig({ type: "custom:skyscape-rain-card", entity: WEATHER });
  card.hass = createHass();
  connect(card);
  assert.match(markup(card), /Várható eső kezdete/);
  t.mock.timers.tick(15 * 6e4);
  assert.match(markup(card), /Már most várható eső/);
  disconnect(card);
  t.mock.timers.tick(36e5);
  assert.match(markup(card), /Már most várható eső/);
});
