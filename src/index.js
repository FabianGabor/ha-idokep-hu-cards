/** Entry point of the bundle that Home Assistant loads as a dashboard resource. */

import { SkyscapeAlertsCard } from "./alerts.js";
import { SkyscapeDailyCard } from "./daily.js";
import { SkyscapeDayCard } from "./day.js";
import { pageText } from "./i18n.js";
import { SkyscapeLocationsCard } from "./locations.js";
import { isIdokep, supportsForecast, weatherOf } from "./location.js";
import { bestForecast, SkyscapePanoramaCard } from "./panorama.js";
import { SkyscapeRainCard } from "./rain.js";
import { SkyscapeStationsCard } from "./stations.js";
import { SkyscapeSummaryCard } from "./summary.js";

/** @import { SkyscapeCard } from "./card.js" */
/** @import { Suggest } from "./types.js" */

const DOCUMENTATION = "https://github.com/FabianGabor/ha-skyscape-cards#kártyák";

const isWeather = (entry) => entry.entity_id.startsWith("weather.");
const hasKey = (pattern) => (entry) => pattern.test(entry.translation_key ?? "");
const isForecast = hasKey(/^(short_forecast|(next_)?phenomenon.*)$/);
const isSummary = hasKey(/^(phenomenon_.*|nearest_observation|storm_expected_1h)$/);

/** Configuration for a location when one of the matching entities is picked. */
const locationOf = (matches) => (hass, entry, entity) => (matches(entry) ? { entity } : null);

/** The panorama with a forecast that the entity has. */
function panoramaConfig(hass, entry, entity) {
  if (!isWeather(entry)) return null;
  const type = bestForecast(hass.states[entity]);
  return type === "hourly" ? { entity } : { entity, forecast_type: type };
}

const dailyConfig = (hass, entry, entity) =>
  (isWeather(entry) || isForecast(entry)) && supportsForecast(hass.states[entity], "daily")
    ? { entity }
    : null;

function stationConfig(hass, entry, entity) {
  // Stations have their own devices.
  if (hass.entities[entity].device_id !== entry.device_id) {
    return { entity, station: entry.device_id };
  }
  return hasKey(/^measured_/)(entry) ? { entity } : null;
}

/**
 * Every card with the configuration that the card picker suggests for an entity.
 * @type {[typeof SkyscapeCard, Suggest][]}
 */
const CARDS = [
  [SkyscapePanoramaCard, panoramaConfig],
  [SkyscapeDailyCard, dailyConfig],
  [SkyscapeSummaryCard, locationOf((entry) => isWeather(entry) || isSummary(entry))],
  [SkyscapeDayCard, locationOf(hasKey(/^day_forecast$/))],
  [SkyscapeRainCard, locationOf(hasKey(/^rain_within_hour$/))],
  [SkyscapeAlertsCard, locationOf(hasKey(/^(alert_.*|weather_alert)$/))],
  [SkyscapeStationsCard, stationConfig],
  [SkyscapeLocationsCard, () => null],
];

globalThis.customCards ??= [];
for (const [card, suggest] of CARDS) {
  const type = `skyscape-${card.key}-card`;
  // Dashboards from before the cards were renamed. Older versions of the integration
  // bring cards with these names too, and whichever loads first stays.
  const oldType = `idokep-${card.key}-card`;
  if (!customElements.get(oldType)) customElements.define(oldType, class extends card {});
  // The module can be loaded twice, e.g. after an update without a page reload.
  if (customElements.get(type)) continue;
  customElements.define(type, card);
  globalThis.customCards.push({
    type,
    // Getters, because the language is not known yet when the module loads.
    get name() {
      return pageText(`${card.key}.name`);
    },
    get description() {
      return pageText(`${card.key}.description`);
    },
    preview: true,
    documentationURL: DOCUMENTATION,
    getEntitySuggestion(hass, entityId) {
      // Weather entities from YAML can be missing from the registry.
      const entry = hass.entities?.[entityId] ?? { entity_id: entityId };
      const own = isIdokep(entry);
      if (!own && !(card.anySource && isWeather(entry) && hass.states[entityId])) return null;
      const weather = own ? weatherOf(hass, entityId) : entityId;
      const config = weather && suggest(hass, entry, weather);
      return config ? { config: { type: `custom:${type}`, ...config } } : null;
    },
  });
}
