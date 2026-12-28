/** Reads the entities of an Időkép location from the `hass` object. */

import { translate } from "./i18n.js";

/** @import { Entity, EntityEntry, Hass } from "./types.js" */

const UNKNOWN_STATES = ["unknown", "unavailable"];
const STATION_SENSOR = /^sensor\.(temperature$|station_)/;
const DEVICE_PREFIX = /^Időkép\s+/;
export const HOME_PAGE = "https://www.idokep.hu/";

/**
 * Domains of the integration: the new one first, then the one that it replaces.
 * Both can be installed while the locations move over.
 */
export const DOMAINS = ["idokep_hu", "idokep"];

/** @param {EntityEntry | undefined} entry */
export const isIdokep = (entry) => DOMAINS.includes(entry?.platform);

/** Weather entities of the locations; those of the new integration come first.
 * @param {Hass} hass
 */
export function idokepWeatherEntities(hass) {
  const weathers = Object.values(hass.entities ?? {}).filter((entry) =>
    entry.entity_id.startsWith("weather."),
  );
  return DOMAINS.flatMap((domain) =>
    weathers.filter((entry) => entry.platform === domain).map((entry) => entry.entity_id),
  );
}

/** Whether the integration has any entity, i.e. it is installed and set up.
 * @param {Hass} hass
 */
export const hasIdokep = (hass) => Object.values(hass.entities ?? {}).some(isIdokep);

/** Return the weather entity of the location that an Időkép entity belongs to.
 * @param {Hass} hass
 * @param {string} entityId
 */
export function weatherOf(hass, entityId) {
  const deviceId = hass.entities?.[entityId]?.device_id;
  if (!deviceId) return undefined;
  const weathers = idokepWeatherEntities(hass);
  const ofDevice = weathers.find((id) => hass.entities[id].device_id === deviceId);
  if (ofDevice) return ofDevice;
  // The devices of stations belong to the same config entry as their location.
  const entry = configEntry(hass, deviceId);
  return entry && weathers.find((id) => configEntry(hass, hass.entities[id].device_id) === entry);
}

/**
 * @param {Hass} hass
 * @param {string} deviceId
 */
const configEntry = (hass, deviceId) => {
  const device = hass.devices?.[deviceId];
  return device?.primary_config_entry ?? device?.config_entries?.[0];
};

/** Map `<domain>.<translation key>` to the entity ID for the entities of a device. */
function deviceEntities(hass, deviceId) {
  const found = {};
  for (const entry of Object.values(hass.entities ?? {})) {
    if (entry.device_id === deviceId && isIdokep(entry) && entry.translation_key) {
      found[`${entry.entity_id.split(".")[0]}.${entry.translation_key}`] = entry.entity_id;
    }
  }
  return found;
}

/**
 * A location with its weather entity.
 *
 * The other entities are found by device and translation key, so renamed entity
 * IDs and every language work.
 */
export class Location {
  /**
   * @param {Hass} hass
   * @param {string} weather
   */
  constructor(hass, weather) {
    this.hass = hass;
    this.weather = weather;
    this.deviceId = hass.entities?.[weather]?.device_id;
    this._entities = this.deviceId ? deviceEntities(hass, this.deviceId) : {};
  }

  /** Use a newer `hass` object that has the same registries. */
  update(hass) {
    this.hass = hass;
  }

  get language() {
    return this.hass.locale?.language ?? this.hass.language;
  }

  t(key, values) {
    return translate(this.language, key, values);
  }

  get name() {
    const device = this.hass.devices?.[this.deviceId];
    const name =
      device?.name_by_user ||
      device?.name ||
      this.attribute(this.weather, "friendly_name") ||
      this.weather;
    return name.replace(DEVICE_PREFIX, "");
  }

  /** The page of the location on the website of Időkép, or the home page if it is unknown. */
  get page() {
    const url = this.hass.devices?.[this.deviceId]?.configuration_url;
    return url?.startsWith(HOME_PAGE) ? url : HOME_PAGE;
  }

  sensor(key) {
    return this._entities[`sensor.${key}`];
  }

  binarySensor(key) {
    return this._entities[`binary_sensor.${key}`];
  }

  /** Every entity whose state can appear on a card. */
  get entityIds() {
    return [
      this.weather,
      ...Object.values(this._entities),
      ...this.stations.flatMap((station) => Object.values(station.entities)),
    ];
  }

  /** Stations of the location: other devices of the same config entry. */
  get stations() {
    if (this._stations) return this._stations;
    const entry = this.deviceId && configEntry(this.hass, this.deviceId);
    this._stations = [];
    if (!entry) return this._stations;
    for (const deviceId of Object.keys(this.hass.devices)) {
      if (deviceId === this.deviceId || configEntry(this.hass, deviceId) !== entry) continue;
      const entities = deviceEntities(this.hass, deviceId);
      // Any of the sensors can be disabled.
      if (!Object.keys(entities).some((key) => STATION_SENSOR.test(key))) continue;
      const device = this.hass.devices[deviceId];
      const title = (device.name ?? "").replace(DEVICE_PREFIX, "");
      this._stations.push({
        deviceId,
        entities,
        // The value of the `station` attribute of the common sensors.
        title,
        // The user name in the brackets identifies a person, so it isn't shown.
        name: device.name_by_user || title.replace(/\s*\([^)]*\)$/, ""),
      });
    }
    return this._stations;
  }

  /**
   * @param {string | undefined} entityId
   * @returns {Entity | undefined}
   */
  stateObj(entityId) {
    return entityId ? this.hass.states[entityId] : undefined;
  }

  /** Return the state, or null if it is missing, unknown or unavailable. */
  state(entityId) {
    const state = this.stateObj(entityId)?.state;
    return state === undefined || UNKNOWN_STATES.includes(state) ? null : state;
  }

  attribute(entityId, name) {
    return this.stateObj(entityId)?.attributes[name];
  }

  /** Return the state the way Home Assistant shows it, or null if there is none. */
  formatted(entityId) {
    const state = this.state(entityId);
    if (state === null) return null;
    return this.hass.formatEntityState?.(this.stateObj(entityId)) ?? state;
  }

  /** Split a formatted measurement into its number and unit. */
  measurement(entityId) {
    const value = this.formatted(entityId);
    if (value === null) return null;
    const unit = this.attribute(entityId, "unit_of_measurement") ?? "";
    return unit && value.endsWith(unit)
      ? { value: value.slice(0, -unit.length).trim(), unit }
      : { value, unit: "" };
  }

  condition(condition) {
    if (!condition) return "";
    return (
      this.hass.localize?.(`component.weather.entity_component._.state.${condition}`) || condition
    );
  }

  number(value, options) {
    return Number(value).toLocaleString(this.language, options);
  }

  date(value, options) {
    const { time_zone: zone, time_format: format } = this.hass.locale ?? {};
    const result = { ...options };
    if (zone !== "local" && this.hass.config?.time_zone) {
      result.timeZone = this.hass.config.time_zone;
    }
    if (options.hour && (format === "12" || format === "24")) {
      result.hourCycle = format === "12" ? "h12" : "h23";
    }
    return new Date(value).toLocaleString(this.language, result);
  }

  time(value) {
    return this.date(value, { hour: "numeric", minute: "2-digit" });
  }

  /** The time, with the name of the day if it is not today. */
  timeOfDay(value, now) {
    const day = (time) => this.date(time, { year: "numeric", month: "numeric", day: "numeric" });
    if (day(value) === day(now)) return this.time(value);
    return `${this.date(value, { weekday: "long" })} ${this.time(value)}`;
  }

  /** The hour (0-23) in the time zone of the dashboard. */
  hour(value) {
    const zone = this.hass.locale?.time_zone !== "local" && this.hass.config?.time_zone;
    return Number(
      new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        hourCycle: "h23",
        ...(zone && { timeZone: zone }),
      }).format(new Date(value)),
    );
  }

  /** The most severe alert now, or null if the location has no alert sensor. */
  get alert() {
    const entity = this.binarySensor("weather_alert");
    if (!entity) return null;
    const state = this.state(entity);
    if (state !== "on") {
      const text = this.t(state === "off" ? "alert.none" : "alert.unknown");
      return { active: false, known: state === "off", level: null, text, entity };
    }
    // The sensors of the levels can be disabled, so they are not used here.
    const alerts = this.attribute(entity, "alerts") ?? [];
    const worst = ["red", "orange", "yellow"]
      .map((level) => alerts.find((alert) => alert?.level === level))
      .find(Boolean);
    const level = worst?.level ?? null;
    const text = worst?.description || this.t(level ? `alert.${level}` : "alert.active");
    return { active: true, known: true, level, text, entity };
  }

  /** Text to show instead of a forecast that has no items. */
  missingForecast(forecast) {
    const loading = forecast === undefined && this.state(this.weather) !== null;
    return this.t(loading ? "forecast.loading" : "forecast.missing");
  }
}
