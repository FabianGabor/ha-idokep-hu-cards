/** Stands in for Home Assistant: its elements, and a place for the cards. */

import * as data from "../hass.js";
import "../../dist/ha-skyscape-cards.js";

const define = (name, css) =>
  customElements.define(
    name,
    class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = `<style>${css}</style><slot></slot>`;
      }
    },
  );
define(
  "ha-card",
  ":host { display: block; background: var(--card-background-color, #fff); border: 1px solid #ccc; border-radius: 12px; }",
);
define(
  "ha-icon",
  ":host { display: inline-block; width: var(--mdc-icon-size); height: var(--mdc-icon-size); background: currentcolor; }",
);
define("ha-alert", ":host { display: block; padding: 8px; }");

/** The same forecasts and sensors, moved to the present. */
const shift = Math.floor(Date.now() / 36e5) * 36e5 - Date.parse("2026-12-18T16:00:00Z");
const move = (time) => new Date(Date.parse(time) + shift).toISOString();
const CONDITIONS = ["cloudy", "lightning-rainy", "clear-night", "snowy", "fog", "sunny"];
export const hourly = () =>
  data.hourly(36, (i) => ({
    datetime: move(new Date(Date.parse("2026-12-18T16:00:00Z") + i * 36e5)),
    condition: CONDITIONS[Math.floor(i / 6)],
    precipitation_probability: (i * 13) % 100,
    precipitation: i / 10,
  }));

function createHass(options) {
  let hass = data.createHass({ stations: 2, ...options });
  // Sunrise and sunset of today, whatever the time is.
  hass = data.withState(hass, "sensor.a1", new Date(new Date().setHours(7, 30, 0)).toISOString());
  hass = data.withState(hass, "sensor.a2", new Date(new Date().setHours(16, 1, 0)).toISOString());
  hass = data.withState(hass, "binary_sensor.b3", "on", {
    forecast: data.rain(Date.now()),
  });
  const red = { alerts: [{ level: "red", description: "Piros figyelmeztetés viharos szélre" }] };
  hass = data.withState(hass, "binary_sensor.b2", "on", red);
  hass = data.withState(hass, "binary_sensor.level_red", "on", red);
  hass = data.withState(hass, "sensor.type_wind", "red", { now: "red" });
  return data.withState(hass, "sensor.type_fog", "yellow", { now: "none" });
}

globalThis.opened = [];
addEventListener("hass-more-info", (event) => globalThis.opened.push(event.detail.entityId));

/** Show a card with its forecast. */
globalThis.show = async (key, config = {}, options = {}) => {
  const hass = createHass(options);
  const card = document.createElement(`skyscape-${key}-card`);
  const place = key === "locations" ? { entities: [data.WEATHER] } : { entity: data.WEATHER };
  card.setConfig({ type: `custom:skyscape-${key}-card`, ...place, ...config });
  card.hass = hass;
  document.querySelector("main").append(card);
  await new Promise((resolve) => setTimeout(resolve));
  hass.connection.send("hourly", hourly());
  hass.connection.send(
    "daily",
    data.daily(30, (i) => ({ precipitation: i % 4 })),
  );
  return card;
};
globalThis.change = (card, ...args) => {
  card.hass = data.withState(card.hass, ...args);
};
globalThis.hourly = hourly;
globalThis.WEATHER = data.WEATHER;
globalThis.ready = true;
