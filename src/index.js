/** Entry point of the bundle that Home Assistant loads as a dashboard resource. */

import { IdokepAlertsCard } from "./alerts.js";
import { IdokepDailyCard } from "./daily.js";
import { pageText } from "./i18n.js";
import { IdokepLocationsCard } from "./locations.js";
import { isIdokep, supportsForecast, weatherOf } from "./location.js";
import { bestForecast, IdokepPanoramaCard } from "./panorama.js";
import { IdokepStationsCard } from "./stations.js";
import { IdokepSummaryCard } from "./summary.js";

/** @import { IdokepCard } from "./card.js" */
/** @import { Suggest } from "./types.js" */

const DOCUMENTATION = "https://github.com/FabianGabor/ha-idokep-hu-cards#kártyák";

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
 * @type {[typeof IdokepCard, Suggest][]}
 */
const CARDS = [
  [IdokepPanoramaCard, panoramaConfig],
  [IdokepDailyCard, dailyConfig],
  [IdokepSummaryCard, locationOf((entry) => isWeather(entry) || isSummary(entry))],
  [IdokepAlertsCard, locationOf(hasKey(/^(alert_.*|weather_alert)$/))],
  [IdokepStationsCard, stationConfig],
  [IdokepLocationsCard, () => null],
];

globalThis.customCards ??= [];
for (const [card, suggest] of CARDS) {
  const type = `idokep-${card.key}-card`;
  // Older versions of the integration bring the same cards, and the module can be
  // loaded twice, e.g. after an update without a page reload. The first one stays.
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
