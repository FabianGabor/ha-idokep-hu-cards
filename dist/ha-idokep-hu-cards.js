/*! Időkép kártyák 0.0.0 | MIT | https://github.com/FabianGabor/ha-idokep-hu-cards */

// src/html.js
var ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
var escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ENTITIES[character]);
var isNumber = (value) => typeof value === "number" && Number.isFinite(value);
var degrees = (value) => `${Math.round(value) < 0 ? "−" : ""}${Math.abs(Math.round(value))}°`;
var MIN_PRECIPITATION_SCALE = { mm: 4, in: 0.16 };
var noonOf = (day) => /* @__PURE__ */ new Date(`${day.datetime.slice(0, 10)}T12:00:00`);
var icon = (name, classes = "") => `<ha-icon${classes && ` class="${classes}"`} icon="mdi:${name}"></ha-icon>`;
var opens = (entityId) => entityId ? ` data-entity="${escapeHtml(entityId)}" tabindex="0" role="button"` : "";
var WEATHER_ICONS = {
  "clear-night": "weather-night",
  cloudy: "weather-cloudy",
  exceptional: "weather-cloudy-alert",
  fog: "weather-fog",
  hail: "weather-hail",
  lightning: "weather-lightning",
  "lightning-rainy": "weather-lightning-rainy",
  partlycloudy: "weather-partly-cloudy",
  pouring: "weather-pouring",
  rainy: "weather-rainy",
  snowy: "weather-snowy",
  "snowy-rainy": "weather-snowy-rainy",
  sunny: "weather-sunny",
  windy: "weather-windy",
  "windy-variant": "weather-windy-variant"
};
var weatherIcon = (condition) => WEATHER_ICONS[condition] ?? "weather-cloudy";
var parseHex = (color) => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
var mix = (from, to, ratio) => from.map((value, index) => Math.round(value + (to[index] - value) * ratio));
function colorsAt(stops, position) {
  const upper = stops.findIndex(([stop]) => position <= stop);
  if (upper === 0) return stops[0].slice(1).map(parseHex);
  if (upper === -1) return stops.at(-1).slice(1).map(parseHex);
  const [from, ...fromColors] = stops[upper - 1];
  const [to, ...toColors] = stops[upper];
  return fromColors.map(
    (color, index) => mix(parseHex(color), parseHex(toColors[index]), (position - from) / (to - from))
  );
}

// src/i18n.js
var HU = {
  "panorama.name": "Időkép panoráma",
  "panorama.description": "A következő órák vagy napok egyetlen égbolt-panorámán: hőmérséklet, felhőzet, csapadék, szél, napkelte és napnyugta.",
  "daily.name": "Időkép napi előrejelzés",
  "daily.description": "Legfeljebb 30 nap hőmérséklete, csapadéka és időjárási jelenségei.",
  "daily.title": "A következő {count} nap",
  "summary.name": "Időkép mai áttekintés",
  "summary.description": "Várható csapadék, időjárási jelenségek, a legközelebbi észlelés és a vihar esélye.",
  "summary.title": "Mai áttekintés",
  "alerts.name": "Időkép riasztások",
  "alerts.description": "Sárga, narancs és piros figyelmeztetések, valamint a riasztások típusonként.",
  "alerts.title": "Riasztások",
  "stations.name": "Időkép időjárás-állomások",
  "stations.description": "Az Időkép-állomások mérései iránytűvel.",
  "stations.title": "Időjárás-állomások mérései",
  "locations.name": "Időkép helyszínek",
  "locations.description": "Több település időjárása egymás mellett.",
  "locations.title": "Több helyszín egyszerre",
  "form.entity": "Helyszín",
  "form.entities": "Helyszínek",
  "form.title": "Cím",
  "form.hide_title": "Cím elrejtése",
  "form.hours": "Órák száma",
  "form.days": "Napok száma",
  "form.hide_phenomena": "Időjárási jelenségek elrejtése",
  "form.hide_precipitation": "Csapadék elrejtése",
  "form.forecast_type": "Előrejelzés",
  "form.current_options": "Az aktuális időjárás elemei",
  "form.forecast_options": "Az előrejelzés elemei",
  "form.look_options": "Megjelenés",
  "form.min_height": "Legkisebb magasság (px)",
  "form.fade_start": "Az ég halványodásának kezdete (%)",
  "form.fade_end": "Az ég halványodásának vége (%)",
  "form.hide_land": "Domb elrejtése",
  "form.hide_background": "Kártya hátterének és keretének elrejtése",
  "form.hide_source": "Időkép-link elrejtése",
  "form.hide_name": "Helyszín nevének elrejtése",
  "form.hide_current_temperature": "Aktuális hőmérséklet elrejtése",
  "form.hide_condition": "Időjárás leírásának elrejtése",
  "form.hide_short_forecast": "Rövid előrejelzés elrejtése",
  "form.hide_alert": "Figyelmeztetés elrejtése",
  "form.hide_temperature": "Hőmérséklet elrejtése",
  "form.hide_icons": "Időjárásikonok elrejtése",
  "form.hide_wind": "Szélirány és szélsebesség elrejtése",
  "form.hide_wind_description": "Szél leírásának elrejtése",
  "form.hide_sun": "Napkelte és napnyugta elrejtése",
  "form.hide_day_names": "Napok nevének elrejtése",
  "form.hide_times": "Órák vagy dátumok elrejtése",
  "form.items": "Megjelenített adatok",
  "form.hide_levels": "Figyelmeztetési szintek elrejtése",
  "form.hide_types": "Riasztástípusok elrejtése",
  "form.only_active": "Csak az érvényben lévők",
  "form.station": "Állomás",
  "form.hide_stations": "Állomások listájának elrejtése",
  "helper.entity": "Az Időkép helyszín időjárás entitása",
  "helper.title": "Üresen hagyva az alapértelmezett cím látszik",
  "helper.items": "Ha egyet sem választasz, mindegyik látszik",
  "helper.forecast_type": "Üresen hagyva óránkénti",
  "helper.hours": "Csak óránkénti előrejelzésnél",
  "helper.days": "Csak napi előrejelzésnél",
  "helper.hide_wind": "Csak óránkénti előrejelzésnél",
  "helper.hide_wind_description": "Csak óránkénti előrejelzésnél",
  "helper.hide_sun": "Csak óránkénti előrejelzésnél",
  "helper.hide_day_names": "Csak óránkénti előrejelzésnél",
  "helper.hide_icons": "Csak napi előrejelzésnél",
  "helper.hide_temperature": "Csak óránkénti és napi előrejelzésnél",
  "helper.hide_precipitation": "Csak óránkénti és napi előrejelzésnél",
  "helper.hide_times": "Csak óránkénti és napi előrejelzésnél",
  "helper.min_height": "Mindegyik módban. 0 esetén a kártya a rendelkezésre álló helyet tölti ki, üresen hagyva az alapértelmezett magasság marad",
  "helper.fade_start": "Mindegyik módban. Felülről mérve ettől a magasságtól halványul az ég; üresen 0, ha a vége meg van adva",
  "helper.fade_end": "Mindegyik módban. Felülről mérve innentől teljesen átlátszó az ég; üresen 100, ha a kezdete meg van adva",
  "helper.hide_land": "Mindegyik módban",
  "helper.hide_background": "Mindegyik módban",
  "helper.hide_source": "Mindegyik módban. Ha elrejted, máshol tüntesd fel a forrást",
  "helper.station": "Üresen hagyva mindig az az állomás látszik, amelyiknek friss adata van",
  "error.entity": "Adj meg egy Időkép helyszínt (az Időkép integráció weather entitását)",
  "error.entities": "Adj meg legalább egy Időkép helyszínt (az Időkép integráció weather entitását)",
  "error.number": "A(z) {name} értéke {min} és {max} közötti egész szám legyen",
  "error.items": "Ismeretlen adat: {value}",
  "error.forecast_type": "Ismeretlen előrejelzés: {value} (hourly, daily vagy current lehet)",
  "error.fade": "A fade_start ({start}) legyen kisebb, mint a fade_end ({end})",
  "error.not_found": "Az entitás nem található: {entity}",
  "error.no_integration": "Az Időkép integráció nincs telepítve vagy beállítva, ezért a kártyának nincs mit mutatnia",
  details: "Részletek",
  "source.place": "Időkép: {name}, új lapon nyílik meg",
  "source.home": "Időkép, új lapon nyílik meg",
  sunrise: "Napkelte",
  sunset: "Napnyugta",
  "wind.unit": "szél, {unit}",
  "wind.speed": "Szélsebesség {value} {unit}",
  "temperature.low": "legalacsonyabb",
  "precipitation.chance": "Csapadék esélye {value}%",
  "precipitation.unit": "Csapadék, {unit}",
  "forecast.loading": "Az előrejelzés betöltése…",
  "forecast.missing": "Az előrejelzés most nem elérhető",
  "alert.unknown": "A figyelmeztetések most nem elérhetők",
  "alert.none": "Nincs figyelmeztetés érvényben",
  "alert.no_entity": "Ehhez a helyszínhez nincs riasztásszenzor, vagy mindegyik le van tiltva",
  "alert.yellow": "Sárga figyelmeztetés",
  "alert.orange": "Narancs figyelmeztetés",
  "alert.red": "Piros figyelmeztetés",
  "alert.active": "Figyelmeztetés érvényben",
  "alert.count": "{count} érvényben",
  "alert.no": "Nincs",
  "alert.now": "{name}, most",
  "alert.today": "{name}, a mai napra",
  "type.thunderstorm": "zivatar",
  "type.wind": "szél",
  "type.rain": "eső",
  "type.freezing_rain": "ónos eső",
  "type.blowing_snow": "hófúvás",
  "type.snow": "havazás",
  "type.fog": "köd",
  "type.frost": "fagy",
  "type.heat": "hőség",
  "item.precipitation": "csapadék várható ma",
  "item.phenomenon_today": "időjárási jelenség ma",
  "item.phenomenon_tomorrow": "időjárási jelenség holnap",
  "item.observation": "legközelebbi észlelés",
  "item.storm": "a következő órában",
  "item.no_entity": "{name}: a szenzor hiányzik vagy le van tiltva",
  "option.hourly": "Óránkénti",
  "option.daily": "Napi",
  "option.current": "Csak a mostani ég",
  "option.storm": "Vihar a következő órában",
  "observation.none": "nincs közeli észlelés",
  "observation.unavailable": "a legközelebbi észlelés most nem elérhető",
  "storm.on": "Vihar jöhet",
  "storm.off": "Nem lesz vihar",
  "station.none": "Ehhez a helyszínhez nincs időjárás-állomás.",
  "station.not_found": "A kiválasztott állomás nem ehhez a helyszínhez tartozik, vagy már törölték.",
  "station.temperature": "hőmérséklet",
  "station.humidity": "páratartalom",
  "station.pressure": "légnyomás",
  "station.wind_bearing": "szélirány",
  "station.wind_speed": "szélerő",
  "station.wind_gust": "széllökés",
  "station.precipitation_intensity": "csapadékintenzitás",
  "station.precipitation_24h": "csapadék az elmúlt 24 órában",
  "station.measured": "Mérve: {time}",
  "station.stale": "nincs friss mérés",
  "station.shown": "ezt mutatja",
  "station.at": "{value} az állomáson mérve",
  "compass.n": "É",
  "compass.e": "K",
  "compass.s": "D",
  "compass.w": "Ny"
};
var EN = {
  "panorama.name": "Időkép panorama",
  "panorama.description": "The next hours or days as one panorama of the sky: temperature, clouds, precipitation, wind, sunrise and sunset.",
  "daily.name": "Időkép daily forecast",
  "daily.description": "Temperature, precipitation and weather phenomena for up to 30 days.",
  "daily.title": "The next {count} days",
  "summary.name": "Időkép today",
  "summary.description": "Expected precipitation, weather phenomena, the nearest observation and the chance of a storm.",
  "summary.title": "Today",
  "alerts.name": "Időkép alerts",
  "alerts.description": "Yellow, orange and red alerts, and the level of each type.",
  "alerts.title": "Alerts",
  "stations.name": "Időkép weather stations",
  "stations.description": "Measurements of Időkép stations with a compass.",
  "stations.title": "Weather station measurements",
  "locations.name": "Időkép locations",
  "locations.description": "The weather of several places side by side.",
  "locations.title": "Several locations at once",
  "form.entity": "Location",
  "form.entities": "Locations",
  "form.title": "Title",
  "form.hide_title": "Hide title",
  "form.hours": "Number of hours",
  "form.days": "Number of days",
  "form.hide_phenomena": "Hide weather phenomena",
  "form.hide_precipitation": "Hide precipitation",
  "form.forecast_type": "Forecast",
  "form.current_options": "Parts of the current weather",
  "form.forecast_options": "Parts of the forecast",
  "form.look_options": "Appearance",
  "form.min_height": "Minimum height (px)",
  "form.fade_start": "Start of the sky's fade (%)",
  "form.fade_end": "End of the sky's fade (%)",
  "form.hide_land": "Hide land",
  "form.hide_background": "Hide background and border of the card",
  "form.hide_source": "Hide Időkép link",
  "form.hide_name": "Hide name of the location",
  "form.hide_current_temperature": "Hide current temperature",
  "form.hide_condition": "Hide description of the weather",
  "form.hide_short_forecast": "Hide short forecast",
  "form.hide_alert": "Hide alert",
  "form.hide_temperature": "Hide temperature",
  "form.hide_icons": "Hide weather icons",
  "form.hide_wind": "Hide wind direction and speed",
  "form.hide_wind_description": "Hide description of the wind",
  "form.hide_sun": "Hide sunrise and sunset",
  "form.hide_day_names": "Hide names of the days",
  "form.hide_times": "Hide hours or dates",
  "form.items": "Displayed data",
  "form.hide_levels": "Hide alert levels",
  "form.hide_types": "Hide alert types",
  "form.only_active": "Only active ones",
  "form.station": "Station",
  "form.hide_stations": "Hide list of stations",
  "helper.entity": "The weather entity of the Időkép location",
  "helper.title": "Leave empty for the default title",
  "helper.items": "Everything is shown if you select nothing",
  "helper.forecast_type": "Hourly if empty",
  "helper.hours": "Only in the hourly forecast",
  "helper.days": "Only in the daily forecast",
  "helper.hide_wind": "Only in the hourly forecast",
  "helper.hide_wind_description": "Only in the hourly forecast",
  "helper.hide_sun": "Only in the hourly forecast",
  "helper.hide_day_names": "Only in the hourly forecast",
  "helper.hide_icons": "Only in the daily forecast",
  "helper.hide_temperature": "Only in the hourly and the daily forecast",
  "helper.hide_precipitation": "Only in the hourly and the daily forecast",
  "helper.hide_times": "Only in the hourly and the daily forecast",
  "helper.min_height": "In every mode. With 0 the card fills the space it is given; leave empty for the default height",
  "helper.fade_start": "In every mode. The sky starts to fade at this height, measured from the top; 0 if empty and the end is set",
  "helper.fade_end": "In every mode. The sky is transparent from this height, measured from the top; 100 if empty and the start is set",
  "helper.hide_land": "In every mode",
  "helper.hide_background": "In every mode",
  "helper.hide_source": "In every mode. If you hide it, credit the source somewhere else",
  "helper.station": "Leave empty to always show a station that has fresh data",
  "error.entity": "Set an Időkép location (a weather entity of the Időkép integration)",
  "error.entities": "Set at least one Időkép location (a weather entity of the Időkép integration)",
  "error.number": "{name} must be a whole number between {min} and {max}",
  "error.items": "Unknown item: {value}",
  "error.forecast_type": "Unknown forecast: {value} (use hourly, daily or current)",
  "error.fade": "fade_start ({start}) must be less than fade_end ({end})",
  "error.not_found": "Entity not found: {entity}",
  "error.no_integration": "The Időkép integration is not installed or set up, so the card has nothing to show",
  details: "Details",
  "source.place": "Időkép: {name}, opens in a new tab",
  "source.home": "Időkép, opens in a new tab",
  sunrise: "Sunrise",
  sunset: "Sunset",
  "wind.unit": "wind, {unit}",
  "wind.speed": "Wind speed {value} {unit}",
  "temperature.low": "lowest",
  "precipitation.chance": "Chance of precipitation {value}%",
  "precipitation.unit": "Precipitation, {unit}",
  "forecast.loading": "Loading the forecast…",
  "forecast.missing": "The forecast is not available now",
  "alert.unknown": "Alerts are not available now",
  "alert.none": "No alerts in effect",
  "alert.no_entity": "This location has no alert sensors, or all of them are disabled",
  "alert.yellow": "Yellow alert",
  "alert.orange": "Orange alert",
  "alert.red": "Red alert",
  "alert.active": "Alert in effect",
  "alert.count": "{count} in effect",
  "alert.no": "None",
  "alert.now": "{name}, now",
  "alert.today": "{name}, for today",
  "type.thunderstorm": "thunderstorm",
  "type.wind": "wind",
  "type.rain": "rain",
  "type.freezing_rain": "freezing rain",
  "type.blowing_snow": "blowing snow",
  "type.snow": "snow",
  "type.fog": "fog",
  "type.frost": "frost",
  "type.heat": "heat",
  "item.precipitation": "precipitation expected today",
  "item.phenomenon_today": "weather phenomenon today",
  "item.phenomenon_tomorrow": "weather phenomenon tomorrow",
  "item.observation": "nearest observation",
  "item.storm": "in the next hour",
  "item.no_entity": "{name}: the sensor is missing or disabled",
  "option.hourly": "Hourly",
  "option.daily": "Daily",
  "option.current": "Only the present sky",
  "option.storm": "Storm in the next hour",
  "observation.none": "no observation nearby",
  "observation.unavailable": "the nearest observation is not available now",
  "storm.on": "Storm possible",
  "storm.off": "No storm",
  "station.none": "This location has no weather station.",
  "station.not_found": "The selected station belongs to another location or was deleted.",
  "station.temperature": "temperature",
  "station.humidity": "humidity",
  "station.pressure": "pressure",
  "station.wind_bearing": "wind direction",
  "station.wind_speed": "wind speed",
  "station.wind_gust": "wind gust",
  "station.precipitation_intensity": "precipitation intensity",
  "station.precipitation_24h": "precipitation in the last 24 hours",
  "station.measured": "Measured: {time}",
  "station.stale": "no fresh measurement",
  "station.shown": "shown now",
  "station.at": "{value} measured at the station",
  "compass.n": "N",
  "compass.e": "E",
  "compass.s": "S",
  "compass.w": "W"
};
function translate(language, key, values = {}) {
  const strings = String(language || "").startsWith("hu") ? HU : EN;
  return (strings[key] ?? key).replace(
    /\{(\w+)\}/g,
    (match, name) => name in values ? values[name] : match
  );
}
var pageLanguage = () => globalThis.document?.documentElement?.lang || "hu";
var pageText = (key, values) => translate(pageLanguage(), key, values);

// src/location.js
var UNKNOWN_STATES = ["unknown", "unavailable"];
var STATION_SENSOR = /^sensor\.(temperature$|station_)/;
var DEVICE_PREFIX = /^Időkép\s+/;
var HOME_PAGE = "https://www.idokep.hu/";
var DOMAINS = ["idokep_hu", "idokep"];
var isIdokep = (entry) => DOMAINS.includes(entry?.platform);
function idokepWeatherEntities(hass) {
  const weathers = Object.values(hass.entities ?? {}).filter(
    (entry) => entry.entity_id.startsWith("weather.")
  );
  return DOMAINS.flatMap(
    (domain) => weathers.filter((entry) => entry.platform === domain).map((entry) => entry.entity_id)
  );
}
var hasIdokep = (hass) => Object.values(hass.entities ?? {}).some(isIdokep);
function weatherOf(hass, entityId) {
  const deviceId = hass.entities?.[entityId]?.device_id;
  if (!deviceId) return void 0;
  const weathers = idokepWeatherEntities(hass);
  const ofDevice = weathers.find((id) => hass.entities[id].device_id === deviceId);
  if (ofDevice) return ofDevice;
  const entry = configEntry(hass, deviceId);
  return entry && weathers.find((id) => configEntry(hass, hass.entities[id].device_id) === entry);
}
var configEntry = (hass, deviceId) => {
  const device = hass.devices?.[deviceId];
  return device?.primary_config_entry ?? device?.config_entries?.[0];
};
function deviceEntities(hass, deviceId) {
  const found = {};
  for (const entry of Object.values(hass.entities ?? {})) {
    if (entry.device_id === deviceId && isIdokep(entry) && entry.translation_key) {
      found[`${entry.entity_id.split(".")[0]}.${entry.translation_key}`] = entry.entity_id;
    }
  }
  return found;
}
var Location = class {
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
    const name = device?.name_by_user || device?.name || this.attribute(this.weather, "friendly_name") || this.weather;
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
      ...this.stations.flatMap((station) => Object.values(station.entities))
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
      if (!Object.keys(entities).some((key) => STATION_SENSOR.test(key))) continue;
      const device = this.hass.devices[deviceId];
      const title = (device.name ?? "").replace(DEVICE_PREFIX, "");
      this._stations.push({
        deviceId,
        entities,
        // The value of the `station` attribute of the common sensors.
        title,
        // The user name in the brackets identifies a person, so it isn't shown.
        name: device.name_by_user || title.replace(/\s*\([^)]*\)$/, "")
      });
    }
    return this._stations;
  }
  /**
   * @param {string | undefined} entityId
   * @returns {Entity | undefined}
   */
  stateObj(entityId) {
    return entityId ? this.hass.states[entityId] : void 0;
  }
  /** Return the state, or null if it is missing, unknown or unavailable. */
  state(entityId) {
    const state = this.stateObj(entityId)?.state;
    return state === void 0 || UNKNOWN_STATES.includes(state) ? null : state;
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
    return unit && value.endsWith(unit) ? { value: value.slice(0, -unit.length).trim(), unit } : { value, unit: "" };
  }
  condition(condition) {
    if (!condition) return "";
    return this.hass.localize?.(`component.weather.entity_component._.state.${condition}`) || condition;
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
        ...zone && { timeZone: zone }
      }).format(new Date(value))
    );
  }
  /** The most severe alert now, or null if the location has no alert sensor. */
  get alert() {
    const entity = this.binarySensor("weather_alert");
    if (!entity) return null;
    const state = this.state(entity);
    if (state !== "on") {
      const text2 = this.t(state === "off" ? "alert.none" : "alert.unknown");
      return { active: false, known: state === "off", level: null, text: text2, entity };
    }
    const alerts = this.attribute(entity, "alerts") ?? [];
    const worst = ["red", "orange", "yellow"].map((level3) => alerts.find((alert) => alert?.level === level3)).find(Boolean);
    const level2 = worst?.level ?? null;
    const text = worst?.description || this.t(level2 ? `alert.${level2}` : "alert.active");
    return { active: true, known: true, level: level2, text, entity };
  }
  /** Text to show instead of a forecast that has no items. */
  missingForecast(forecast) {
    const loading = forecast === void 0 && this.state(this.weather) !== null;
    return this.t(loading ? "forecast.loading" : "forecast.missing");
  }
};

// src/styles.js
var BASE_STYLES = `
:host {
  display: block;
  height: 100%;
  --ground: var(--idokep-ground-color, var(--card-background-color, #fff));
  --ink: var(--primary-text-color, #212121);
  --soft: var(--secondary-text-color, #727272);
  --line: var(--divider-color, #e0e0e0);
  --rain: var(--idokep-rain-color, #3d8fc9);
  --accent: var(--idokep-accent-color, #3a8fa8);
  --flag: var(--idokep-phenomenon-color, #d9752b);
}
ha-card {
  position: relative;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  container: card / inline-size;
  color: var(--ink);
}
ha-card * { box-sizing: border-box; }
ha-icon { flex: none; --mdc-icon-size: 24px; }
[data-entity] { cursor: pointer; }
:is([tabindex], a):focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; border-radius: 6px; }
.body { padding: 16px; }
h2 { margin: 0 0 14px; font-size: 20px; font-weight: 500; line-height: 1.25; }
.scroll { overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
strong { font-weight: 600; }
.source { display: block; width: fit-content; margin: -8px 16px 12px auto; font-size: 12px; line-height: 1.35; color: var(--soft); text-decoration: none; }
.source:hover { text-decoration: underline; }
.empty { color: var(--soft); }
.yellow { --level: #ffd43b; --on-level: #1b1500; }
.orange { --level: #ff9a3d; --on-level: #1b1500; }
.red { --level: #d92d3f; --on-level: #fff; }
`;

// src/card.js
var GLOBAL_KEYS = ["entities", "devices", "locale", "localize", "formatEntityState", "config"];
var isWeather = (value) => typeof value === "string" && value.startsWith("weather.");
function checkWholeNumber(config, name, min, max) {
  const value = config[name];
  if (value === void 0) return;
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(pageText("error.number", { name, min, max }));
  }
}
var idokepFilter = (filter) => DOMAINS.map((integration) => ({ integration, ...filter }));
var ENTITY_FIELD = {
  name: "entity",
  required: true,
  selector: { entity: { filter: idokepFilter({ domain: "weather" }) } }
};
var TITLE_FIELDS = [
  { name: "title", selector: { text: {} } },
  { name: "hide_title", selector: { boolean: {} } }
];
var wholeNumberField = (name, min, max) => ({
  name,
  selector: { number: { min, max, step: 1, mode: "box" } }
});
function configForm(schema, helpers = []) {
  return {
    schema,
    computeLabel: ({ name }) => pageText(`form.${name}`),
    computeHelper: ({ name }) => helpers.includes(name) ? pageText(`helper.${name}`) : void 0
  };
}
async function end(stop) {
  try {
    await stop?.();
  } catch {
  }
}
var IdokepCard = class extends HTMLElement {
  /** Key of the card in the translations. */
  static key = "";
  static styles = "";
  /** Forecasts that the card always needs. */
  static forecasts = (
    /** @type {string[]} */
    []
  );
  static cardSize = 4;
  /** @type {GridOptions} */
  static gridOptions = { columns: 12, min_columns: 6 };
  /**
   * @param {Hass} hass
   * @returns {CardConfig}
   */
  static getStubConfig(hass) {
    return { entity: idokepWeatherEntities(hass)[0] ?? "" };
  }
  /** @type {CardConfig} */
  _config;
  /** @type {Hass} */
  _hass;
  /** @type {Location[]} */
  _locations = [];
  /** @type {{ hourly?: Hour[], daily?: Day[] }} */
  _forecasts = {};
  _subscriptions = /* @__PURE__ */ new Map();
  /** The class of the card, for its static properties. */
  get _class() {
    return (
      /** @type {typeof IdokepCard} */
      this.constructor
    );
  }
  /** The content of the card, as HTML. */
  content() {
    return "";
  }
  /** Throw an error for a configuration that can't be shown. */
  checkConfig(config) {
    if (!isWeather(config.entity)) throw new Error(pageText("error.entity"));
  }
  /** Forecasts to subscribe to: "hourly" and/or "daily". */
  forecastTypes() {
    return this._class.forecasts;
  }
  weatherEntities() {
    return [this._config.entity];
  }
  setConfig(config) {
    this.checkConfig(config);
    if (this._config?.entity !== config.entity) this._forecasts = {};
    this._config = config;
    this._locations = [];
    this._update();
  }
  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (!old || !this._locations.length || GLOBAL_KEYS.some((key) => old[key] !== hass[key])) {
      this._locations = [];
      this._update();
      return;
    }
    for (const location of this._locations) location.update(hass);
    const changed = this._watched.some((id) => old.states[id] !== hass.states[id]);
    if (changed) this._update();
  }
  get hass() {
    return this._hass;
  }
  /** Home Assistant tells the kind of view here; sections set the height of the card. */
  set layout(layout) {
    this.toggleAttribute("in-grid", layout === "grid");
  }
  get location() {
    return this._locations[0];
  }
  getCardSize() {
    return this._class.cardSize;
  }
  getGridOptions() {
    return { ...this._class.gridOptions };
  }
  connectedCallback() {
    this._update();
  }
  disconnectedCallback() {
    for (const key of [...this._subscriptions.keys()]) this._unsubscribe(key);
  }
  _update() {
    if (!this._hass || !this._config) return;
    if (!this._locations.length) {
      this._locations = this.weatherEntities().map((id) => new Location(this._hass, id));
      this._watched = this._locations.flatMap((location) => location.entityIds);
    }
    this._subscribe();
    this._render();
  }
  _subscribe() {
    const wanted = /* @__PURE__ */ new Set();
    if (this.isConnected) {
      for (const type2 of this.forecastTypes()) {
        for (const id of this.weatherEntities()) {
          const state = this._hass.states[id]?.state;
          if (state && state !== "unavailable") wanted.add(`${type2} ${id}`);
        }
      }
    }
    for (const key of [...this._subscriptions.keys()]) {
      if (!wanted.has(key)) this._unsubscribe(key);
    }
    for (const key of wanted) {
      const current = this._subscriptions.get(key);
      const [type2, id] = key.split(" ");
      if (current && !(current.failed && current.stateObj !== this._hass.states[id])) continue;
      this._startSubscription(key, type2, id);
    }
  }
  async _startSubscription(key, type2, id) {
    const subscription = { failed: false, stateObj: this._hass.states[id] };
    this._subscriptions.set(key, subscription);
    const active = () => this._subscriptions.get(key) === subscription;
    try {
      const stop = await this._hass.connection.subscribeMessage(
        (message) => {
          if (!active()) return;
          this._forecasts[type2] = message.forecast ?? [];
          this._render();
        },
        { type: "weather/subscribe_forecast", forecast_type: type2, entity_id: id }
      );
      if (active()) subscription.stop = stop;
      else end(stop);
    } catch {
      subscription.failed = true;
    }
  }
  _unsubscribe(key) {
    end(this._subscriptions.get(key)?.stop);
    this._subscriptions.delete(key);
  }
  _title(values) {
    const { title, hide_title: hidden } = this._config;
    if (hidden) return "";
    const text = title || this.location.t(`${this._class.key}.title`, values);
    return `<h2>${escapeHtml(text)}</h2>`;
  }
  /** A link to the source of the data: the page of the location, or the home page for several. */
  _source() {
    const [location, ...others] = this._locations;
    const [page, text] = others.length ? [HOME_PAGE, location.t("source.home")] : [location.page, location.t("source.place", { name: location.name })];
    return `<a class="source" href="${escapeHtml(page)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(text)}" aria-label="${escapeHtml(text)}">Időkép</a>`;
  }
  _html() {
    const missing = this.weatherEntities().filter((id) => !this._hass.states[id]);
    const texts = missing.length && !hasIdokep(this._hass) ? [this.location.t("error.no_integration")] : missing.map((entity) => this.location.t("error.not_found", { entity }));
    const warnings = texts.map(
      (text) => `<ha-alert alert-type="warning">${escapeHtml(text)}</ha-alert>`
    );
    const nothingLeft = missing.length === this.weatherEntities().length;
    return warnings.join("") + (nothingLeft ? "" : this.content() + this._source());
  }
  _render() {
    if (!this._hass || !this._locations.length) return;
    if (!this.shadowRoot) this._createRoot();
    const html = this._html();
    if (html === this._rendered) return;
    this._rendered = html;
    this._replaceContent(html);
  }
  _createRoot() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${BASE_STYLES}${this._class.styles}</style><ha-card></ha-card>`;
    this._card = root.querySelector("ha-card");
    root.addEventListener("click", (event) => this._open(event));
    root.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (this._open(event)) event.preventDefault();
    });
  }
  /** Replace the markup but keep the scroll position and the focus. */
  _replaceContent(html) {
    const scrolled = this._card.querySelector(".scroll")?.scrollLeft ?? 0;
    const focusable = () => Array.from(
      this._card.querySelectorAll("[tabindex]"),
      (node) => (
        /** @type {HTMLElement} */
        node
      )
    );
    const onSource = this.shadowRoot.activeElement?.matches(".source");
    const focused = focusable().indexOf(
      /** @type {HTMLElement} */
      this.shadowRoot.activeElement
    );
    this._card.innerHTML = html;
    const source2 = (
      /** @type {HTMLElement | null} */
      this._card.querySelector(".source")
    );
    const scroller = this._card.querySelector(".scroll");
    if (scroller) scroller.scrollLeft = scrolled;
    if (onSource) source2?.focus({ preventScroll: true });
    else if (focused >= 0) focusable()[focused]?.focus({ preventScroll: true });
  }
  _open(event) {
    const target = event.composedPath().find((node) => node.dataset?.entity);
    if (!target) return false;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: target.dataset.entity },
        bubbles: true,
        composed: true
      })
    );
    return true;
  }
};

// src/alerts.js
var LEVELS = ["yellow", "orange", "red"];
var TYPE_ICONS = {
  thunderstorm: "weather-lightning",
  wind: "weather-windy",
  rain: "weather-pouring",
  freezing_rain: "weather-snowy-rainy",
  blowing_snow: "weather-snowy-heavy",
  snow: "weather-snowy",
  fog: "weather-fog",
  frost: "snowflake-alert",
  heat: "thermometer-high"
};
var MISSING = "–";
function level(location, name) {
  const entity = location.binarySensor(`alert_${name}`);
  const state = location.state(entity);
  const active = state === "on";
  const alerts = active ? location.attribute(entity, "alerts") ?? [] : [];
  const texts = [...new Set(alerts.map((alert) => alert?.description).filter(Boolean))];
  const value = active ? location.t("alert.count", { count: alerts.length || 1 }) : state && location.t("alert.no");
  const text = texts.join(", ") || location.t(`alert.${name}`);
  return {
    active,
    unknown: state === null,
    text,
    html: `<div class="alert ${name}${active ? " active" : ""}"${opens(entity)}>${icon("alert")}<div><strong>${escapeHtml(value ?? MISSING)}</strong><span>${escapeHtml(text)}</span></div></div>`
  };
}
function type(location, name) {
  const entity = location.sensor(`alert_${name}`);
  const state = location.state(entity);
  const active = LEVELS.includes(state);
  const now = LEVELS.includes(location.attribute(entity, "now"));
  const label = location.t(`type.${name}`);
  const text = active ? location.t(now ? "alert.now" : "alert.today", { name: label }) : label;
  return {
    active,
    unknown: state === null,
    text,
    html: `<div class="type${active ? ` active ${state}` : ""}"${opens(entity)}>${icon(TYPE_ICONS[name])}<strong>${escapeHtml(location.formatted(entity) ?? MISSING)}</strong><span>${escapeHtml(text)}</span></div>`
  };
}
function summary(location, levels, types) {
  const overall = location.alert;
  if (overall?.active) return overall.text;
  const active = [...levels, ...types].filter((item) => item.active);
  if (active.length) return active.map((item) => item.text).join(", ");
  const unknown = overall ? !overall.known : levels.some((item) => item.unknown);
  return location.t(unknown || types.some((item) => item.unknown) ? "alert.unknown" : "alert.none");
}
function renderAlerts(location, config) {
  if (config.hide_levels && config.hide_types) return "";
  const names = ["weather_alert", ...LEVELS.map((name) => `alert_${name}`)];
  const exists = names.some((name) => location.binarySensor(name)) || Object.keys(TYPE_ICONS).some((name) => location.sensor(`alert_${name}`));
  if (!exists) return `<div class="empty">${escapeHtml(location.t("alert.no_entity"))}</div>`;
  const levels = LEVELS.map((name) => level(location, name));
  const types = Object.keys(TYPE_ICONS).filter((name) => location.sensor(`alert_${name}`)).map((name) => type(location, name));
  const group = (items, hidden, className) => {
    const visible = items.filter((item) => !hidden && (item.active || !config.only_active));
    return visible.length ? `<div class="${className}">${visible.map((item) => item.html).join("")}</div>` : "";
  };
  const content = group(levels, config.hide_levels, "levels") + group(types, config.hide_types, "types");
  return content || `<div class="empty">${escapeHtml(summary(location, levels, types))}</div>`;
}
var IdokepAlertsCard = class extends IdokepCard {
  static key = "alerts";
  static cardSize = 5;
  static getConfigForm() {
    const toggles = ["hide_levels", "hide_types", "only_active"];
    return configForm(
      [
        ENTITY_FIELD,
        ...TITLE_FIELDS,
        ...toggles.map((name) => ({ name, selector: { boolean: {} } }))
      ],
      ["entity", "title"]
    );
  }
  content() {
    return `<div class="body">${this._title()}${renderAlerts(this.location, this._config)}</div>`;
  }
  static styles = `
.levels { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 16px; }
.alert { display: flex; gap: 10px; align-items: flex-start; }
.alert ha-icon { opacity: .4; }
.alert.active ha-icon { color: var(--level); opacity: 1; }
.alert strong, .type strong { display: block; font-size: 18px; line-height: 1.25; }
.alert span, .type span { display: block; margin-top: 2px; font-size: 14px; line-height: 1.35; color: var(--soft); }
.types { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; margin: 0 -10px; }
.levels + .types { margin-top: 16px; }
.type { padding: 10px; border-radius: 8px; }
.type ha-icon { color: var(--accent); }
.type strong { margin-top: 6px; }
.type.active { background: var(--level); color: var(--on-level); }
.type.active ha-icon, .type.active span { color: inherit; }
`;
};

// src/daily.js
var MAX_DAYS = 30;
var PHENOMENON_ICONS = {
  cold_front: "snowflake-variant",
  fog: "weather-fog",
  warm_front: "white-balance-sunny",
  wind: "weather-windy"
};
var TEMPERATURE_COLORS = [
  [-12, "#8E7BD6"],
  [0, "#4E9FD6"],
  [8, "#3FB39B"],
  [18, "#E3BC45"],
  [28, "#EC7F3B"],
  [37, "#CF3B4E"]
];
var MIN_TEMPERATURE_RANGE = 6;
var phenomenonIcon = (type2) => icon(PHENOMENON_ICONS[type2] ?? "alert-circle-outline");
var dayOf = (item) => item.datetime.slice(0, 10);
function phenomenaByDay(location) {
  const list = location.attribute(location.sensor("next_phenomenon"), "phenomena") ?? [];
  const days = /* @__PURE__ */ new Map();
  for (const phenomenon2 of list) {
    days.set(phenomenon2.date, [...days.get(phenomenon2.date) ?? [], phenomenon2]);
  }
  return days;
}
function temperatureColor(value, fahrenheit) {
  const [rgb] = colorsAt(TEMPERATURE_COLORS, fahrenheit ? (value - 32) / 1.8 : value);
  return `rgb(${rgb})`;
}
function renderDaily(location, forecast, config) {
  const days = (forecast ?? []).slice(0, config.days ?? MAX_DAYS);
  if (!days.length) {
    return `<div class="empty">${escapeHtml(location.missingForecast(forecast))}</div>`;
  }
  const fahrenheit = location.attribute(location.weather, "temperature_unit") === "°F";
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const phenomena = config.hide_phenomena ? /* @__PURE__ */ new Map() : phenomenaByDay(location);
  const temperatures = days.flatMap((day) => [day.temperature, day.templow]).filter(isNumber);
  const low = Math.min(...temperatures);
  const high = Math.max(...temperatures, low + MIN_TEMPERATURE_RANGE);
  const top = (value) => (high - value) / (high - low) * 100;
  const wettest = Math.max(
    MIN_PRECIPITATION_SCALE[unit] ?? MIN_PRECIPITATION_SCALE.mm,
    ...days.map((day) => day.precipitation ?? 0)
  );
  const range = (day) => {
    const max = day.temperature;
    if (!isNumber(max)) return "";
    const min = isNumber(day.templow) ? day.templow : max;
    const colors = [max, min].map((value) => temperatureColor(value, fahrenheit));
    const style = `top:${top(max).toFixed(1)}%;bottom:${(100 - top(min)).toFixed(1)}%;background:linear-gradient(${colors})`;
    return `<i style="${style}"></i><b style="top:${top(max).toFixed(1)}%">${degrees(max)}</b>` + (isNumber(day.templow) ? `<span style="top:${top(min).toFixed(1)}%">${degrees(min)}</span>` : "");
  };
  const column2 = (day, index) => {
    const date = noonOf(day);
    const format = (options) => date.toLocaleDateString(location.language, options);
    const events = phenomena.get(dayOf(day)) ?? [];
    const rain = day.precipitation || 0;
    const rainText = location.number(rain, { maximumFractionDigits: unit === "in" ? 2 : 1 });
    const weekend = date.getDay() % 6 === 0;
    const label = [
      format({ month: "long", day: "numeric", weekday: "long" }),
      location.condition(day.condition),
      ...[day.temperature, day.templow].filter(isNumber).map(degrees),
      ...events.map((event) => event.description),
      rain && `${rainText} ${unit}`
    ].filter(Boolean);
    return `<li class="day${weekend ? " weekend" : ""}" title="${escapeHtml(label.join(", "))}"><span class="hidden">${escapeHtml(label.join(", "))}</span><div aria-hidden="true">
${config.hide_phenomena ? "" : `<div class="phenomenon">${events.length ? phenomenonIcon(events[0].type) : ""}</div>`}
${icon(weatherIcon(day.condition), "condition")}
<div class="range">${range(day)}</div>
${config.hide_precipitation ? "" : `<div class="rain">${rain ? `<i style="height:${(rain / wettest * 100).toFixed(0)}%"></i><span>${rainText}</span>` : ""}</div>`}
<div class="date">${date.getDate()}</div>
<div class="weekday">${escapeHtml(index === 0 || date.getDate() === 1 ? format({ month: "short" }) : format({ weekday: "short" }))}</div></div></li>`;
  };
  const shown = new Map(
    days.flatMap((day) => phenomena.get(dayOf(day)) ?? []).map((event) => [`${event.type} ${event.description}`, event])
  );
  const legend = [...shown.values()].map(
    (event) => `<span>${phenomenonIcon(event.type)}${escapeHtml(event.description)}</span>`
  );
  if (!config.hide_precipitation) {
    legend.push(
      `<span><i class="swatch"></i>${escapeHtml(location.t("precipitation.unit", { unit }))}</span>`
    );
  }
  return `${legend.length ? `<div class="legend">${legend.join("")}</div>` : ""}
<div class="scroll" tabindex="0"><ol class="days" style="--days:${days.length}">${days.map(column2).join("")}</ol></div>`;
}
var IdokepDailyCard = class extends IdokepCard {
  static key = "daily";
  static forecasts = ["daily"];
  static cardSize = 8;
  /** @type {GridOptions} */
  static gridOptions = { columns: "full", min_columns: 6 };
  static getStubConfig(hass) {
    return { ...super.getStubConfig(hass), days: MAX_DAYS };
  }
  static getConfigForm() {
    return configForm(
      [
        ENTITY_FIELD,
        wholeNumberField("days", 1, MAX_DAYS),
        ...TITLE_FIELDS,
        { name: "hide_phenomena", selector: { boolean: {} } },
        { name: "hide_precipitation", selector: { boolean: {} } }
      ],
      ["entity", "title"]
    );
  }
  checkConfig(config) {
    super.checkConfig(config);
    checkWholeNumber(config, "days", 1, MAX_DAYS);
  }
  content() {
    const forecast = this._forecasts.daily;
    const count = Math.min(forecast?.length ?? 0, this._config.days ?? MAX_DAYS);
    const title = count ? this._title({ count }) : "";
    return `<div class="body">${title}${renderDaily(this.location, forecast, this._config)}</div>`;
  }
  static styles = `
.legend { display: flex; flex-wrap: wrap; gap: 6px 20px; margin-bottom: 12px; font-size: 14px; color: var(--soft); }
.legend span { display: flex; align-items: center; gap: 6px; }
.legend ha-icon, .phenomenon { color: var(--flag); --mdc-icon-size: 20px; }
.swatch { width: 10px; height: 14px; background: var(--rain); border-radius: 2px; }
.scroll { margin: 0 -16px; padding: 0 16px; }
.days { display: flex; min-width: calc(var(--days) * 34px); margin: 0; padding: 0; list-style: none; }
.day { position: relative; flex: 1; text-align: center; }
.hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.phenomenon { height: 24px; }
.condition { color: var(--soft); --mdc-icon-size: 22px; }
.range { position: relative; height: 150px; margin: 28px 0 30px; }
.range i { position: absolute; left: 50%; width: 10px; min-height: 10px; margin-left: -5px; border-radius: 5px; }
.range b, .range span { position: absolute; left: 0; right: 0; font-size: 14px; line-height: 1; }
.range b { margin-top: -19px; font-weight: 600; }
.range span { margin-top: 13px; color: var(--soft); }
.rain { position: relative; height: 52px; margin-bottom: 8px; padding-top: 16px; border-bottom: 1px solid var(--line); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }
.rain i { width: 10px; min-height: 2px; background: var(--rain); border-radius: 2px 2px 0 0; order: 2; }
.rain span { font-size: 11px; line-height: 14px; color: var(--soft); }
.date { font-size: 15px; font-weight: 500; line-height: 1.25; }
.weekday { font-size: 12px; line-height: 1.3; color: var(--soft); }
.weekend .date, .weekend .weekday { font-weight: 700; color: var(--ink); }
`;
};

// src/locations.js
function renderPlace(location) {
  const { weather } = location;
  const condition = location.state(weather);
  const temperature = location.attribute(weather, "temperature");
  const alert = location.alert;
  const text = alert?.active ? alert.text : location.formatted(weather) ?? "";
  const measured = location.formatted(location.sensor("measured_temperature"));
  return `<div class="place"${opens(weather)}>${icon(weatherIcon(condition))}
<b>${isNumber(temperature) ? degrees(temperature) : "–"}</b>
<div><strong>${escapeHtml(location.name)}</strong><span${alert?.active ? ` class="alert ${alert.level ?? ""}"` : ""}>${escapeHtml(text)}</span>${measured === null ? "" : `<span>${escapeHtml(location.t("station.at", { value: measured }))}</span>`}</div></div>`;
}
var IdokepLocationsCard = class extends IdokepCard {
  static key = "locations";
  static cardSize = 3;
  static getStubConfig(hass) {
    return { entities: idokepWeatherEntities(hass) };
  }
  static getConfigForm() {
    return configForm(
      [
        {
          name: "entities",
          required: true,
          selector: {
            entity: {
              multiple: true,
              reorder: true,
              filter: idokepFilter({ domain: "weather" })
            }
          }
        },
        ...TITLE_FIELDS
      ],
      ["title"]
    );
  }
  checkConfig({ entities }) {
    const valid = Array.isArray(entities) && entities.length > 0 && entities.every((id) => typeof id === "string" && id.startsWith("weather."));
    if (!valid) throw new Error(pageText("error.entities"));
  }
  weatherEntities() {
    return this._config.entities;
  }
  content() {
    const places = this._locations.filter((location) => location.stateObj(location.weather));
    return `<div class="body">${this._title()}<div class="places">${places.map(renderPlace).join("")}</div></div>`;
  }
  static styles = `
.places { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
.place { display: flex; align-items: center; gap: 12px; }
.place ha-icon { color: var(--accent); --mdc-icon-size: 38px; }
.place b { font-size: 40px; font-weight: 300; line-height: 1; }
.place strong { display: block; font-size: 17px; line-height: 1.3; }
.place span { display: block; font-size: 14px; line-height: 1.35; color: var(--soft); }
.place .alert { width: fit-content; padding: 1px 8px; border-radius: 4px; background: var(--level); color: var(--on-level); }
`;
};

// src/weather.js
var image = (svg) => `data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (character) => `%${character.charCodeAt(0).toString(16)}`)}`;
var TILE = { width: 900, height: 520 };
function heads() {
  let seed = 23;
  const random = () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
  const circles = [];
  for (let row2 = 0; row2 < 5; row2 += 1) {
    const bottom = 60 + row2 * 104;
    for (let tower = 0; tower < 4; tower += 1) {
      const middle = (tower + 0.5 * (row2 % 2) + 0.35 * random()) * 225;
      for (let i = 0; i < 13; i += 1) {
        const side = random() * 2 - 1;
        const up = random() * (1 - side ** 2);
        const radius = 30 + 34 * random() * (1 - 0.6 * up);
        circles.push([middle + side * 125, bottom - up * 92, radius, bottom - up * 60]);
      }
    }
  }
  return circles.sort((one, other) => one[3] - other[3]).flatMap(
    ([x, y, radius]) => [-1, 0, 1].flatMap(
      (column2) => [-1, 0, 1].map((row2) => [x + column2 * TILE.width, y + row2 * TILE.height, radius, row2])
    )
  ).sort((one, other) => one[3] - other[3]).filter(
    ([x, y, radius]) => x > -radius - 40 && x < TILE.width + radius + 40 && y > -radius - 40 && y < TILE.height + radius + 40
  ).map(
    ([x, y, radius]) => `<circle cx='${Math.round(x)}' cy='${Math.round(y)}' r='${Math.round(radius)}'/>`
  ).join("");
}
var BILLOWS = image(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${TILE.width}' height='${TILE.height}'><radialGradient id='g' cx='.42' cy='.2' r='.85'><stop stop-color='#fff'/><stop offset='.3' stop-color='#bbb' stop-opacity='.95'/><stop offset='.65' stop-color='#444' stop-opacity='.8'/><stop offset='1' stop-color='#000' stop-opacity='0'/></radialGradient><filter id='f' filterUnits='userSpaceOnUse' x='-40' y='-40' width='${TILE.width + 80}' height='${TILE.height + 80}' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' x='0' y='0' width='${TILE.width}' height='${TILE.height}' baseFrequency='.02 .024' numOctaves='4' seed='8' stitchTiles='stitch'/><feTile result='n'/><feDisplacementMap in='SourceGraphic' in2='n' scale='46' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='1.6'/><feColorMatrix type='luminanceToAlpha'/></filter><g filter='url(#f)' fill='url(#g)'><path fill='#000' d='M-40-40h${TILE.width + 80}v${TILE.height + 80}h-${TILE.width + 80}z'/>${heads()}</g></svg>`
);
var fixed = (value) => value.toFixed(1);
function jagged([x, y], length, lean, steps, random) {
  const points = [[x, y]];
  for (let step = 1; step <= steps; step += 1) {
    const [lastX, lastY] = points[step - 1];
    points.push([
      lastX + lean + (random() - 0.5) * 17,
      lastY + length / steps * (0.7 + 0.6 * random())
    ]);
  }
  return points;
}
var line = (points) => `M${points.map(([x, y]) => `${fixed(x)} ${fixed(y)}`).join("L")}`;
function bolt(position, random, scale = 1) {
  const lean = (random() - 0.5) * 5;
  const trunk = jagged([60, -6], 200, lean, 15, random);
  const branches = [3, 6, 9].map((start, index) => {
    const side = (index % 2 ? 1 : -1) * (5 + 4 * random());
    return line(jagged(trunk[start], 62 - 12 * index, side, 6, random));
  });
  const style = `left:${position.toFixed(2)}%;--scale:${scale}`;
  return `<div class="flash" style="${style}"></div><svg class="bolt" viewBox="0 0 120 200" style="${style}"><path class="branch" d="${branches.join("")}"/><path d="${line(trunk)}"/></svg>`;
}
function iceCube(x, y, random) {
  const depth = random();
  return `<b class="ice" style="left:${x.toFixed(2)}%;top:${fixed(y)}%;opacity:${(0.55 + 0.45 * depth).toFixed(2)};--size:${fixed(5 + 8 * depth ** 2)}px;--turn:${Math.round(random() * 120)}deg"></b>`;
}
function gusts(count, width, random) {
  let html = "";
  for (let i = 0; i < count; i += 1) {
    const length = width * (0.5 + random());
    const x = random() * (100 + length) - length;
    const y = 6 + i * 7 % count * (80 / count) + random() * 4;
    html += `<i style="left:${x.toFixed(2)}%;top:${fixed(y)}%;width:${length.toFixed(2)}%;opacity:${(0.35 + 0.65 * random()).toFixed(2)}"></i>`;
  }
  return html;
}
var WEATHER_STYLES = `
.storm { --billows: url("${BILLOWS}"); }
.storm > div { position: absolute; inset: 0; }
.storm .base { opacity: .93; -webkit-mask-image: linear-gradient(#000 35%, rgba(0,0,0,.6) 80%); mask-image: linear-gradient(#000 35%, rgba(0,0,0,.6) 80%); }
/* These stand still: moving so large a drawing is slow on a tablet. */
.storm .billows { -webkit-mask: var(--billows) 0 0 / ${TILE.width}px ${TILE.height}px; mask: var(--billows) 0 0 / ${TILE.width}px ${TILE.height}px; }
.dust > div { position: absolute; inset: 0; }
.dust .haze { opacity: .72; }
.dust .swirls { opacity: .75; -webkit-mask: var(--texture) 0 0 / 1500px 210px; mask: var(--texture) 0 0 / 1500px 210px; }
.sky > .flash { inset: auto; top: 0; width: 320px; height: 260px; transform: translate(-50%, -50%) scale(var(--scale)); background: radial-gradient(closest-side, rgba(232,232,255,.6), rgba(176,184,236,.24) 45%, transparent); }
.bolt { position: absolute; top: 0; height: clamp(110px, 62%, 320px); aspect-ratio: 3 / 5; transform: translateX(-50%) scale(var(--scale)); transform-origin: top; overflow: visible; fill: none; stroke: #fbfaff; stroke-width: 2.6; stroke-linejoin: round; stroke-linecap: round; filter: drop-shadow(0 0 3px #d9d4ff) drop-shadow(0 0 12px rgba(168,160,255,.95)); }
.bolt .branch { stroke-width: 1.2; opacity: .85; }
.sky .ice { border-radius: 0; clip-path: polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%); background: conic-gradient(from -60deg, #fff 120deg, #a9c9da 0 240deg, #d8eaf3 0); transform: rotate(var(--turn)); }
.gusts > i { position: absolute; height: 2px; border-radius: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.34) 60%, transparent); }
.downpour > i { background: repeating-linear-gradient(100deg, transparent 0 5px, rgba(225,240,248,.4) 5px 6.5px, transparent 6.5px 13px), repeating-linear-gradient(100deg, transparent 0 17px, rgba(235,246,252,.42) 17px 18.6px, transparent 19px 31px); }
`;

// src/panorama.js
var MIN_HOURS = 6;
var MAX_HOURS = 36;
var MIN_DAYS = 3;
var MAX_DAYS2 = 30;
var DEFAULT_DAYS = 14;
var MAX_MIN_HEIGHT = 1e3;
var FORECAST_TYPES = ["hourly", "daily", "current"];
var CURRENT_OPTIONS = [
  "hide_name",
  "hide_current_temperature",
  "hide_condition",
  "hide_short_forecast",
  "hide_alert"
];
var FORECAST_OPTIONS = [
  "hide_temperature",
  "hide_precipitation",
  "hide_icons",
  "hide_wind",
  "hide_wind_description",
  "hide_sun",
  "hide_day_names",
  "hide_times"
];
var LOOK_OPTIONS = ["hide_land", "hide_background", "hide_source"];
var MINUTE = 6e4;
var HOUR = 36e5;
var DAY = 24 * HOUR;
var HOURLY_OPTIONS = ["hide_wind", "hide_wind_description", "hide_sun", "hide_day_names"];
var DAILY_OPTIONS = ["hide_icons"];
var ANY_FORECAST_OPTIONS = ["hide_temperature", "hide_precipitation", "hide_times"];
var SKY_STEP = 5 * MINUTE;
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
var PRESENT_MIN_HEIGHT = 2 * ROW_HEIGHT + ROW_GAP;
var ANIMATION_CYCLE = 10080;
var HOUR_WIDTH = 27.5;
var DAY_WIDTH = 46;
var NOW_WIDTH = 247.5;
var NO_NOW_WIDTH = { hourly: 82.5, daily: 130 };
var DAYLIGHT = 170;
var SKY_COLORS = [
  [-170, "#0B1B3A", "#1B3A5C"],
  [-75, "#17305E", "#3F5686"],
  [0, "#2F5C92", "#8FA0B8"],
  [75, "#3A79AC", "#A6CADB"],
  [170, "#2F7DB2", "#A9D8EA"]
];
var CLOUD_COLORS = {
  shade: { day: [126, 150, 164], night: [25, 42, 62] },
  puffs: { day: [236, 243, 246], night: [92, 116, 140] }
};
var STORM_COLORS = {
  base: { day: [40, 49, 62], night: [13, 19, 32] },
  billows: { day: [128, 140, 154], night: [62, 74, 98] }
};
var DUST_COLORS = {
  haze: { day: [178, 138, 88], night: [66, 50, 36] },
  swirls: { day: [222, 190, 142], night: [112, 88, 62] }
};
var CLOUDINESS = {
  cloudy: 0.95,
  exceptional: 0.8,
  fog: 0.55,
  hail: 1,
  lightning: 1,
  "lightning-rainy": 1,
  partlycloudy: 0.42,
  pouring: 1,
  rainy: 1,
  snowy: 0.95,
  "snowy-rainy": 1,
  windy: 0.35,
  "windy-variant": 0.6
};
var STORMINESS = { hail: 1, lightning: 1, "lightning-rainy": 1, pouring: 0.85, rainy: 0.55 };
var RAIN = ["rainy", "snowy-rainy", "lightning-rainy"];
var DOWNPOUR = ["pouring"];
var HAIL = ["hail"];
var WIND = ["windy", "windy-variant"];
var DUST = ["exceptional"];
var SNOW = ["snowy", "snowy-rainy"];
var LIGHTNING = ["lightning", "lightning-rainy"];
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var cloudiness = (condition) => CLOUDINESS[condition] ?? 0;
var storminess = (condition) => STORMINESS[condition] ?? 0;
var oneOf = (conditions) => (condition) => conditions.includes(condition) ? 1 : 0;
function randomNumbers() {
  let seed = 7;
  return () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
}
var Timeline = class {
  /**
   * @param {(Hour | Day)[]} items
   * @param {number} columnWidth
   * @param {number} nowWidth the space on the left for the current weather, in pixels
   */
  constructor(items, columnWidth, nowWidth) {
    this.items = items;
    this.count = items.length;
    this.columnWidth = columnWidth;
    this.now = nowWidth / columnWidth;
    this.columns = this.count + this.now;
  }
  /** Position of the left edge of a column; add 0.5 for its middle. */
  column(index) {
    return (index + this.now) / this.columns * 100;
  }
  /** Number of columns from the first one to a position, negative over the current weather. */
  offset(position) {
    return position / 100 * this.columns - this.now;
  }
  /** Index of the column at a position, negative over the current weather. */
  indexAt(position) {
    return Math.floor(this.offset(position));
  }
  /** How much of the sky the clouds cover at a position. */
  cloudsAt(position) {
    return cloudiness(this.items[clamp(this.indexAt(position), 0, this.count - 1)].condition);
  }
};
var HourTimeline = class extends Timeline {
  constructor(hours, nowWidth) {
    super(hours, HOUR_WIDTH, nowWidth);
    this.first = Date.parse(hours[0].datetime);
    this.start = this.first - HOUR / 2;
    this.end = this.first + (this.count - 0.5) * HOUR;
  }
  position(time) {
    return this.column((time - this.first) / HOUR + 0.5);
  }
  /** How much of the sky the clouds cover at the hour nearest to a time. */
  cloudsAtTime(time) {
    const index = clamp(Math.round((time - this.first) / HOUR), 0, this.count - 1);
    return cloudiness(this.items[index].condition);
  }
  /** Minutes since sunrise or until sunset at a position. */
  sunMinutes(position, sun) {
    return sun.minutes(this.start + Math.max(0, this.offset(position)) * HOUR);
  }
};
var DayTimeline = class extends Timeline {
  constructor(days, nowWidth, time) {
    super(days, DAY_WIDTH, nowWidth);
    this.time = time;
  }
  sunMinutes(position, sun) {
    const now = Math.min(DAYLIGHT, sun.minutes(this.time));
    return now + (DAYLIGHT - now) * clamp(this.offset(position) + 1, 0, 1);
  }
};
var Present = class extends Timeline {
  constructor(condition, time) {
    super([{ datetime: "", condition }], 1, 0);
    this.condition = condition;
    this.time = time;
    this.clouds = condition === "fog" ? 1 : cloudiness(condition);
  }
  cloudsAt() {
    return this.clouds;
  }
  sunMinutes(_position, sun) {
    if (sun.known) return sun.minutes(this.time);
    if (this.condition === "clear-night") return -DAYLIGHT;
    return this.condition ? DAYLIGHT : 0;
  }
};
var Sun = class {
  constructor(sunrise, sunset) {
    this.rise = Date.parse(sunrise);
    this.set = Date.parse(sunset);
    this.known = !Number.isNaN(this.rise) && !Number.isNaN(this.set);
  }
  /** Move the times to the last sunrise before `time` and the sunset after that sunrise. */
  around(time) {
    if (!this.known) return this;
    const dayLength = ((this.set - this.rise) % DAY + DAY) % DAY;
    this.rise = time - ((time - this.rise) % DAY + DAY) % DAY;
    this.set = this.rise + dayLength;
    return this;
  }
  /** Minutes since sunrise or until sunset, whichever is less; negative at night. */
  minutes(time) {
    if (!this.known) return 100;
    return Math.max(
      ...[-1, 0, 1, 2].map(
        (day) => Math.min(time - (this.rise + day * DAY), this.set + day * DAY - time) / 6e4
      )
    );
  }
};
var darkness = (minutes) => clamp((-minutes - 15) / 70, 0, 1);
function skyGradients(timeline, sun) {
  const zenith = [];
  const horizon = [];
  const steps = Math.round(timeline.columns * 3);
  for (let step = 0; step <= steps; step += 1) {
    const position = step / steps * 100;
    const [top, bottom] = colorsAt(SKY_COLORS, timeline.sunMinutes(position, sun));
    zenith.push(`rgb(${top}) ${position.toFixed(2)}%`);
    horizon.push(`rgb(${bottom}) ${position.toFixed(2)}%`);
  }
  return `<div style="background:linear-gradient(90deg,${zenith})"></div><div class="horizon" style="background:linear-gradient(90deg,${horizon})"></div>`;
}
var SEVERE_LAYERS = ["storm", "dust", "gusts", "rainfall downpour"];
function weatherLayer(timeline, current, className, weight, content = "<i></i>") {
  const weights = timeline.items.map((item) => weight(item.condition));
  const at = (index) => weights[clamp(index, 0, weights.length - 1)];
  const now = weight(current);
  if (!now && !weights.some(Boolean)) return "";
  const stops = weights.map((_, i) => {
    const smooth = timeline instanceof DayTimeline ? at(i) : (at(i - 2) + 2 * at(i - 1) + 3 * at(i) + 2 * at(i + 1) + at(i + 2)) / 9;
    const opacity = SEVERE_LAYERS.includes(className) ? Math.max(smooth, at(i)) : smooth;
    return `rgba(0,0,0,${opacity.toFixed(2)}) ${timeline.column(i + 0.5).toFixed(2)}%`;
  });
  const mask = `linear-gradient(90deg,rgba(0,0,0,${now}) ${timeline.column(-2).toFixed(2)}%,${stops})`;
  return `<div class="${className}" style="-webkit-mask-image:${mask};mask-image:${mask}">${content}</div>`;
}
function cloudGradient(timeline, sun, { day, night }) {
  const stop = (index) => {
    const position = timeline.column(index);
    const color = mix(day, night, darkness(timeline.sunMinutes(position, sun)));
    return `rgb(${color}) ${position.toFixed(2)}%`;
  };
  const stops = timeline.items.map((_, index) => stop(index + 0.5));
  if (!(timeline instanceof HourTimeline)) stops.unshift(stop(-1));
  return `linear-gradient(90deg,${stops})`;
}
var FLAKES = 900;
var PRESENT_FLAKES = 260;
var HAILSTONES = 700;
var PRESENT_HAILSTONES = 110;
var dot = (x, y, opacity, size) => `<b style="left:${x.toFixed(2)}%;top:${y.toFixed(1)}%;opacity:${opacity.toFixed(2)};--size:${size.toFixed(1)}px"></b>`;
function stars(timeline, sun, random, moons) {
  let html = "";
  for (let i = 0; i < 150; i += 1) {
    const x = random() * 100;
    const y = random() ** 1.4 * 62;
    const size = 1 + random() * 1.6;
    const dark = darkness(timeline.sunMinutes(x, sun));
    const opacity = dark * (1 - timeline.cloudsAt(x)) * (0.35 + 0.65 * random());
    if (opacity > 0.08) html += dot(x, y, opacity, size);
  }
  return moons.reduce((content, position) => {
    const mask = `radial-gradient(circle at ${position.toFixed(2)}% 19%,transparent 28px,#000 29px)`;
    return `<div class="stars" style="-webkit-mask-image:${mask};mask-image:${mask}">${content}</div>`;
  }, html);
}
var flake = (x, y, depth) => dot(x, y, 0.4 + 0.6 * depth, 2 + depth * 3);
function snowflakes(timeline, random) {
  if (!timeline.items.some((item) => SNOW.includes(item.condition))) return "";
  let html = "";
  for (let i = 0; i < FLAKES; i += 1) {
    const x = random() * 100;
    const y = 18 + random() * 66;
    const depth = random();
    const item = timeline.items[timeline.indexAt(x)];
    if (item && SNOW.includes(item.condition)) html += flake(x, y, depth);
  }
  return html;
}
function hailstones(timeline, current, random) {
  const conditions = timeline.items.map((item) => item.condition);
  if (![current, ...conditions].some((condition) => HAIL.includes(condition))) return "";
  let html = "";
  for (let i = 0; i < HAILSTONES; i += 1) {
    const x = random() * 100;
    const y = 24 + random() * 56;
    const index = timeline.indexAt(x);
    if (HAIL.includes(index < 0 ? current : conditions[index])) html += iceCube(x, y, random);
  }
  return html;
}
function lightning(timeline, random) {
  const step = timeline instanceof DayTimeline ? 1 : 3;
  let hours = 0;
  let html = "";
  timeline.items.forEach((item, index) => {
    hours = LIGHTNING.includes(item.condition) ? hours + 1 : 0;
    if (hours && (hours - 1) % step === 0) html += bolt(timeline.column(index + 0.5), random, 0.55);
  });
  return html;
}
function moon(time, position, opacity) {
  const lunation = 29.530588;
  const newMoon = Date.UTC(2e3, 0, 6, 18, 14);
  const phase = ((time - newMoon) / DAY / lunation % 1 + 1) % 1;
  const cosine = Math.cos(2 * Math.PI * phase);
  const waxing = phase < 0.5;
  const radius = 24;
  const lit = `M0 ${-radius}A${radius} ${radius} 0 0 ${waxing ? 1 : 0} 0 ${radius}A${Math.abs(radius * cosine).toFixed(2)} ${radius} 0 0 ${cosine > 0 === waxing ? 0 : 1} 0 ${-radius}Z`;
  return `<svg class="moon" viewBox="-26 -26 52 52" style="left:${position.toFixed(2)}%;opacity:${opacity.toFixed(2)}"><circle r="${radius}" fill-opacity=".16"/><path d="${lit}"/></svg>`;
}
var sunDisc = (position, height, clouds) => `<div class="sun${clouds > 0.5 ? " veiled" : ""}" style="left:${position.toFixed(2)}%;top:${(40 - 22 * height).toFixed(1)}%;opacity:${(1 - 0.8 * clouds).toFixed(2)}"></div>`;
function sunAndMoon(timeline, sun) {
  const moons = [];
  let html = "";
  if (!sun.known) return { html, moons };
  const noon = (sun.rise + sun.set) / 2;
  const halfDay = (sun.set - sun.rise) / 2;
  for (const day of [0, 1, 2]) {
    const from = Math.max(sun.rise + day * DAY, timeline.start);
    const to = Math.min(sun.set + day * DAY, timeline.end);
    if (to - from > 1.5 * HOUR) {
      const time = Math.min(to - HOUR, Math.max(from + HOUR, noon + day * DAY));
      const height = Math.max(0, 1 - ((time - noon - day * DAY) / halfDay) ** 2);
      const clouds = timeline.cloudsAtTime(time);
      html += sunDisc(timeline.position(time), height, clouds);
    }
    const dusk = Math.max(sun.set + (day - 1) * DAY + HOUR, timeline.start);
    const dawn = Math.min(sun.rise + day * DAY - HOUR, timeline.end);
    if (dawn - dusk > 2.5 * HOUR) {
      let best = { time: dusk, score: Infinity };
      for (let time = dusk; time <= dawn; time += HOUR / 2) {
        const offCenter = Math.abs((time - dusk) / (dawn - dusk) - 0.35);
        const score = timeline.cloudsAtTime(time) + offCenter * 0.3;
        if (score < best.score) best = { time, score };
      }
      const clouds = timeline.cloudsAtTime(best.time);
      if (clouds <= 0.5) {
        const position = timeline.position(best.time);
        moons.push(position);
        html += moon(best.time, position, 1 - 0.75 * clouds);
      }
    }
  }
  return { html, moons };
}
function presentLight(present, sun) {
  const moons = [];
  if (!sun.known) return { html: "", moons };
  const { time, clouds } = present;
  const minutes = sun.minutes(time);
  const glow = clamp(1 - Math.abs(minutes) / 75, 0, 1) * (1 - 0.6 * clouds);
  let html = glow ? `<div class="dusk" style="opacity:${glow.toFixed(2)}"></div>` : "";
  const dayLength = sun.set - sun.rise;
  const elapsed = time - sun.rise;
  if (elapsed < dayLength) {
    const progress = elapsed / dayLength;
    html += sunDisc(10 + 80 * progress, 1 - (2 * progress - 1) ** 2, clouds);
  } else if (clouds <= 0.5) {
    const progress = (elapsed - dayLength) / (DAY - dayLength);
    moons.push(10 + 80 * progress);
    html += moon(time, moons[0], (1 - 0.75 * clouds) * darkness(minutes));
  }
  return { html, moons };
}
function twilight(timeline, sun) {
  if (!sun.known) return "";
  return [0, 1, 2].flatMap((day) => [sun.rise + day * DAY, sun.set + day * DAY]).filter((time) => time > timeline.start - 2 * HOUR && time < timeline.end + 2 * HOUR).map(
    (time) => `<div class="glow" style="left:${timeline.position(time).toFixed(2)}%;opacity:${(1 - 0.6 * timeline.cloudsAtTime(time)).toFixed(2)}"></div>`
  ).join("");
}
var SUN_LABEL_COLUMNS = 4.5;
var NARROW_SUN_LABEL_COLUMNS = 2.8;
function sunLabels(location, timeline, sun) {
  return [
    ["sunrise", sun.rise],
    ["sunset", sun.set]
  ].filter(([, time]) => time > timeline.start + HOUR && time < timeline.end - HOUR).map(([key, time]) => {
    const [left, right] = [time - timeline.start, timeline.end - time].map((room2) => room2 / HOUR);
    const room = right >= SUN_LABEL_COLUMNS ? right : Math.max(left, right);
    if (room < NARROW_SUN_LABEL_COLUMNS) return "";
    const side = room === right ? "" : " before";
    const narrow = room < SUN_LABEL_COLUMNS ? " narrow" : "";
    const text = `${location.t(key)} ${location.time(time).replace(/\s/g, " ")}`;
    return `<div class="sun-label${side}${narrow}" style="left:${timeline.position(time).toFixed(2)}%"><span>${escapeHtml(text)}</span></div>`;
  }).join("");
}
var MIDDLE = 64;
function curveHeights(items) {
  const known = items.flatMap((item, index) => isNumber(item.temperature) ? [index] : []);
  if (!known.length) return items.map(() => MIDDLE);
  const values = known.map((index) => items[index].temperature);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = Math.max(high - low, 7);
  return items.map((_, index) => {
    const before = known.filter((item) => item <= index).at(-1) ?? known[0];
    const after = known.find((item) => item >= index) ?? known.at(-1);
    const [from, to] = [items[before].temperature, items[after].temperature];
    const value = after > before ? from + (to - from) * (index - before) / (after - before) : from;
    return MIDDLE - (value - (low + high) / 2) / range * 24;
  });
}
function curve(points) {
  const at = (index) => points[clamp(index, 0, points.length - 1)];
  let path = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const controls = [
      [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6],
      [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6],
      to
    ];
    path += `C${controls.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(2)}`).join(" ")}`;
  }
  return path;
}
var landscape = (layers, line2 = "") => `<svg class="land" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${layers.join("")}${line2}</svg>`;
function land(timeline, heights, showLand, showLine) {
  const ridge = (layer) => heights.map((height, index) => [
    timeline.column(index + 0.5) * 10,
    MIDDLE + (height - MIDDLE) * (1 - layer * 0.22) + layer * 7
  ]);
  const layers = [0, 1, 2, 3].map((layer) => {
    const points = ridge(layer);
    const plain = [
      timeline.now / timeline.columns * 500,
      Math.max(70 + layer * 6, points[0][1] + 2)
    ];
    const path = curve([[0, 72 + layer * 6], plain, ...points, [1e3, points.at(-1)[1]]]);
    return `<path class="layer${layer}" d="${path}L1000 101L0 101Z"/>`;
  });
  const top = ridge(0);
  const line2 = showLine ? `<path class="ridge" d="${curve([...top, [1e3, top.at(-1)[1]]])}"/>` : "";
  return landscape(showLand ? layers : [], line2);
}
var flatLand = () => landscape(
  [72, 78, 84, 90].map(
    (height, layer) => `<path class="layer${layer}" d="M0 ${height}L1000 ${height}L1000 101L0 101Z"/>`
  )
);
function windTexts(timeline) {
  const runs = [];
  timeline.items.forEach((hour, index) => {
    const text = hour.wind_description ?? "";
    const last = runs.at(-1);
    if (last?.text === text) last.count += 1;
    else runs.push({ text, index, count: 1 });
  });
  return runs.filter(({ text, count }) => text && count * timeline.columnWidth >= text.length * 6.8).map(
    ({ text, index, count }) => `<span style="left:${timeline.column(index).toFixed(2)}%;width:${(count / timeline.columns * 100).toFixed(2)}%">${escapeHtml(text)}</span>`
  ).join("");
}
var BAR_HEIGHT = 62;
var barHeight = (ratio) => Math.round(ratio * BAR_HEIGHT);
var bar = (size, label) => `<div class="chance" style="${size}">${label ? `<span>${escapeHtml(label)}</span>` : ""}</div>`;
var row = (hidden, className, content) => hidden ? "" : `<div class="${className}">${content}</div>`;
function column(timeline, index, { height, labelled, temperature, heading, details, chart, axis }) {
  const side = height > 55 ? " up" : "";
  const edge = index < 4 ? " first" : index > timeline.count - 5 ? " last" : "";
  const texts = details.filter(Boolean);
  return `<div class="hour${labelled ? " labelled" : ""}${temperature ? "" : " unknown"}${edge}${side}" tabindex="${index ? -1 : 0}" role="img" aria-label="${escapeHtml([heading, ...texts].join(", "))}" style="--y:${height.toFixed(1)}%"><div class="degrees">${temperature}</div>
<div class="tip"><strong>${escapeHtml(heading)}</strong>${texts.map((text) => `<span>${escapeHtml(text)}</span>`).join("")}</div>${chart}
<div class="axis">${axis}</div></div>`;
}
function hourColumn(location, timeline, height, hour, index, config) {
  const { datetime, precipitation_probability: chance, wind_speed: wind } = hour;
  const labelled = location.hour(datetime) % 3 === 0;
  const unit = (name) => location.attribute(location.weather, name) ?? "";
  const temperature = isNumber(hour.temperature) ? degrees(hour.temperature) : "";
  const title = [location.date(datetime, { weekday: "long" }), location.time(datetime)].join(" ");
  const arrow = isNumber(hour.wind_bearing) ? `<svg viewBox="-8 -8 16 16" style="transform:rotate(${hour.wind_bearing + 180}deg) scale(${isNumber(wind) ? Math.min(1.7, 0.8 + wind / 40).toFixed(2) : 1})"><path d="M0 -6.5L4 5L0 2.6L-4 5Z"/></svg>` : "";
  return column(timeline, index, {
    height,
    labelled,
    temperature: config.hide_temperature ? "" : temperature,
    heading: [title, temperature].filter(Boolean).join(", "),
    details: [
      location.condition(hour.condition),
      hour.wind_description,
      isNumber(wind) && location.t("wind.speed", { value: Math.round(wind), unit: unit("wind_speed_unit") }),
      chance && location.t("precipitation.chance", { value: chance }),
      hour.precipitation && `${location.number(hour.precipitation)} ${unit("precipitation_unit")}`
    ],
    chart: chance >= 5 && !config.hide_precipitation ? bar(`height:${barHeight(chance / 100)}px`, labelled && `${chance}%`) : "",
    axis: row(config.hide_wind, "arrow", arrow) + row(config.hide_wind, "speed", labelled && isNumber(wind) ? Math.round(wind) : "") + row(
      config.hide_times,
      "time",
      labelled ? escapeHtml(location.date(datetime, { hour: "numeric" })) : ""
    )
  });
}
function hourly(location, hours, config, nowWidth, sun) {
  const timeline = new HourTimeline(hours, nowWidth);
  const heights = curveHeights(hours);
  const windUnit = location.attribute(location.weather, "wind_speed_unit") ?? "km/h";
  const hasWind = !config.hide_wind && hours.some((hour) => isNumber(hour.wind_speed));
  const timesHeight = config.hide_times ? 0 : 20;
  const axisHeight = timesHeight + (config.hide_wind ? 0 : 35);
  const windTextHeight = config.hide_wind_description ? 0 : 24;
  return {
    timeline,
    heights,
    base: axisHeight + windTextHeight + 16,
    glow: twilight(timeline, sun),
    lights: sunAndMoon(timeline, sun),
    overlay: (config.hide_sun ? "" : sunLabels(location, timeline, sun)) + (config.hide_wind_description ? "" : `<div class="winds" style="bottom:${axisHeight + 16}px">${windTexts(timeline)}</div>`) + (hasWind ? rowName(timeline, timesHeight + 7, location.t("wind.unit", { unit: windUnit })) : "") + (config.hide_day_names ? "" : dayLabels(location, timeline, config)),
    columns: hours.map(
      (hour, index) => hourColumn(location, timeline, heights[index], hour, index, config)
    )
  };
}
function daily(location, days, config, nowWidth, now) {
  const timeline = new DayTimeline(days, nowWidth, now);
  const heights = curveHeights(days).map((height) => height - 8);
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const wettest = Math.max(
    MIN_PRECIPITATION_SCALE[unit] ?? MIN_PRECIPITATION_SCALE.mm,
    ...days.map((day) => day.precipitation ?? 0)
  );
  const hasRain = !config.hide_precipitation && days.some((day) => day.precipitation > 0);
  const hasLow = !config.hide_temperature && days.some((day) => isNumber(day.templow));
  const datesHeight = config.hide_times ? 0 : 36;
  const lowHeight = hasLow ? 22 : 0;
  const base = datesHeight + lowHeight + (config.hide_icons ? 0 : 28) + 16;
  const columns = days.map((day, index) => {
    const date = noonOf(day);
    const format = (options) => date.toLocaleDateString(location.language, options);
    const temperature = isNumber(day.temperature) ? degrees(day.temperature) : "";
    const low = isNumber(day.templow) ? degrees(day.templow) : "";
    const rain = location.number(day.precipitation ?? 0, {
      maximumFractionDigits: unit === "in" ? 2 : 1
    });
    const month = index === 0 || date.getDate() === 1;
    const weekend = date.getDay() % 6 === 0;
    return column(timeline, index, {
      height: heights[index],
      labelled: true,
      temperature: config.hide_temperature ? "" : temperature,
      heading: [format({ month: "long", day: "numeric", weekday: "long" }), temperature, low].filter(Boolean).join(", "),
      details: [location.condition(day.condition), day.precipitation > 0 && `${rain} ${unit}`],
      chart: day.precipitation > 0 && !config.hide_precipitation ? bar(`--part:${(day.precipitation / wettest).toFixed(3)}`, rain) : "",
      axis: row(config.hide_icons, "icon", icon(weatherIcon(day.condition))) + row(!hasLow, "low", low) + row(
        config.hide_times,
        `date${weekend ? " weekend" : ""}`,
        `<b>${date.getDate()}</b><span>${escapeHtml(format(month ? { month: "short" } : { weekday: "short" }))}</span>`
      )
    });
  });
  return {
    timeline,
    heights,
    base,
    glow: "",
    lights: { html: "", moons: [] },
    overlay: (hasRain ? rowName(timeline, base, location.t("precipitation.unit", { unit }), " over") : "") + (hasLow ? rowName(timeline, datesHeight + 9, location.t("temperature.low")) : ""),
    columns
  };
}
var rowName = (timeline, bottom, text, className = "") => `<div class="row-name${className}" style="right:${(100 - timeline.column(-0.3)).toFixed(2)}%;bottom:${bottom}px">${escapeHtml(text)}</div>`;
function dayLabels(location, timeline, config) {
  const hours = timeline.items;
  const day = (hour) => location.date(hour.datetime, { year: "numeric", month: "numeric", day: "numeric" });
  return hours.map((hour, index) => {
    if (!index || index > hours.length - 4 || day(hour) === day(hours[index - 1])) return "";
    const chance = config.hide_precipitation ? 0 : Math.max(
      ...hours.slice(index, index + 3).map((item) => item.precipitation_probability ?? 0)
    );
    const above = chance >= 5 ? barHeight(chance / 100) + 26 : 2;
    return `<div class="day" style="left:${timeline.column(index).toFixed(2)}%;bottom:calc(var(--base) + ${above}px)">${escapeHtml(location.date(hour.datetime, { weekday: "long" }))}</div>`;
  }).join("");
}
function currentWeather(location, config) {
  const { weather, alert } = location;
  const temperature = location.attribute(weather, "temperature");
  const forecast = location.state(location.sensor("short_forecast"));
  const description = location.state(location.sensor("condition_hu")) ?? location.condition(location.state(weather));
  const shield = alert?.known ? "shield-check-outline" : "help-circle-outline";
  const label = [
    location.name,
    location.formatted(weather),
    isNumber(temperature) && degrees(temperature),
    location.t("details")
  ];
  const parts = [
    !config.hide_name && `<div class="name">${escapeHtml(location.name)}</div>`,
    !config.hide_current_temperature && `<div class="temperature" aria-label="${escapeHtml(label.filter(Boolean).join(", "))}"${opens(weather)}>${isNumber(temperature) ? degrees(temperature).replace("°", "<sup>°</sup>") : "–"}</div>`,
    !config.hide_condition && `<div class="condition">${escapeHtml(description)}</div>`,
    !config.hide_short_forecast && forecast && `<div class="forecast">${escapeHtml(forecast)}</div>`,
    !config.hide_alert && alert && `<div class="alert ${alert.level ?? ""}"${opens(alert.entity)}>${icon(alert.active ? "alert" : shield)}<span>${escapeHtml(alert.text)}</span></div>`
  ];
  return `<div class="now">${parts.filter(Boolean).join("\n")}</div>`;
}
var forecastType = (config) => config.forecast_type ?? "hourly";
function fadeOf({ fade_start: start, fade_end: end2 }) {
  return start === void 0 && end2 === void 0 ? null : [start ?? 0, end2 ?? 100];
}
function fadeStyle(config) {
  const fade = fadeOf(config);
  if (!fade) return "";
  const mask = `linear-gradient(#000 ${fade[0]}%,transparent ${fade[1]}%)`;
  return ` style="-webkit-mask-image:${mask};mask-image:${mask}"`;
}
var fadeFog = (fog, config) => fog && fadeOf(config) ? `<div class="fade"${fadeStyle(config)}>${fog}</div>` : fog;
function landClass(config) {
  if (!config.hide_land) return "";
  return fadeOf(config) ? " no-land" : " no-land on-sky";
}
var colored = (timeline, sun, colors) => Object.entries(colors).map(
  ([name, color]) => `<div class="${name}" style="background:${cloudGradient(timeline, sun, color)}"></div>`
).join("");
function weatherLayers(timeline, sun, condition, windStripes) {
  const layer = (...args) => weatherLayer(timeline, condition, ...args);
  return [
    layer("clouds", cloudiness, colored(timeline, sun, CLOUD_COLORS)),
    layer("storm", storminess, colored(timeline, sun, STORM_COLORS)),
    layer("dust", oneOf(DUST), colored(timeline, sun, DUST_COLORS)),
    layer("rainfall", oneOf(RAIN)),
    layer("rainfall downpour", oneOf(DOWNPOUR)),
    layer("gusts", oneOf([...WIND, ...DUST]), windStripes)
  ].join("");
}
var FOG = "<i></i><i></i><i></i>";
var sunOf = (location) => new Sun(location.state(location.sensor("sunrise")), location.state(location.sensor("sunset")));
function renderPresent(location, config, now) {
  const time = Math.floor(now / SKY_STEP) * SKY_STEP;
  const sun = sunOf(location).around(time);
  const condition = location.state(location.weather);
  const present = new Present(condition, time);
  const random = randomNumbers();
  const layer = (...args) => weatherLayer(present, condition, ...args);
  let weather = "";
  if (condition) {
    const light = presentLight(present, sun);
    weather = stars(present, sun, random, light.moons) + light.html;
    weather += weatherLayers(present, sun, condition, gusts(16, 45, random));
    if (SNOW.includes(condition)) {
      for (let i = 0; i < PRESENT_FLAKES; i += 1) {
        weather += flake(random() * 100, random() * 100, random());
      }
    }
    if (HAIL.includes(condition)) {
      for (let i = 0; i < PRESENT_HAILSTONES; i += 1) {
        weather += iceCube(random() * 100, random() * 100, random);
      }
    }
    if (LIGHTNING.includes(condition)) {
      weather += bolt(74, random, 0.7) + bolt(33, random);
    }
  }
  return `<div class="panorama current${landClass(config)}">
<div class="sky"${fadeStyle(config)}>${skyGradients(present, sun)}${weather}</div>
${config.hide_land ? "" : flatLand()}${fadeFog(layer("fog", oneOf(["fog"]), FOG), config)}
${currentWeather(location, config)}</div>`;
}
function renderPanorama(location, forecasts, config, now = Date.now()) {
  if (forecastType(config) === "current") return renderPresent(location, config, now);
  const isDaily = forecastType(config) === "daily";
  const hours = (forecasts.hourly ?? []).filter((hour) => Date.parse(hour.datetime) > now - HOUR).slice(0, config.hours ?? MAX_HOURS);
  const days = (forecasts.daily ?? []).slice(0, config.days ?? DEFAULT_DAYS);
  const current = currentWeather(location, config);
  if ((isDaily ? days : hours).length < 2) {
    const text = CURRENT_OPTIONS.every((name) => config[name]) ? `<div class="now"><div class="condition">${escapeHtml(location.missingForecast(isDaily ? forecasts.daily : forecasts.hourly))}</div></div>` : current;
    return `<div class="panorama waiting${landClass(config)}"><div class="sky"${fadeStyle(config)}></div>${text}</div>`;
  }
  const sun = sunOf(location);
  const nowWidth = CURRENT_OPTIONS.every((name) => config[name]) ? NO_NOW_WIDTH[forecastType(config)] : NOW_WIDTH;
  const { timeline, heights, base, glow, lights, overlay, columns } = isDaily ? daily(location, days, config, nowWidth, now) : hourly(location, hours, config, nowWidth, sun);
  const random = randomNumbers();
  const condition = location.state(location.weather);
  const layer = (...args) => weatherLayer(timeline, condition, ...args);
  const showLine = !config.hide_temperature && timeline.items.some((item) => isNumber(item.temperature));
  return `<div class="scroll"><div class="panorama${landClass(config)}" style="min-width:${Math.round(timeline.columns * timeline.columnWidth)}px;--base:${base}px">
<div class="sky"${fadeStyle(config)}>${skyGradients(timeline, sun)}${glow}${stars(timeline, sun, random, lights.moons)}${lights.html}
${weatherLayers(timeline, sun, condition, gusts(64, 9, random))}${snowflakes(timeline, random)}${hailstones(timeline, condition, random)}${lightning(timeline, random)}</div>
${land(timeline, heights, !config.hide_land, showLine)}${fadeFog(layer("fog", oneOf(["fog"]), FOG), config)}${overlay}
<div class="hours${isDaily ? " daily" : ""}" style="left:${timeline.column(0).toFixed(2)}%">${columns.join("")}</div>
${current}</div></div>`;
}
var CLOUD_TEXTURE = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='900' height='420'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.0045 .013' numOctaves='5' seed='11' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3.4 0 0 0 -1.55'/></filter><rect width='900' height='420' filter='url(#f)'/></svg>"
).replace(/[()']/g, (character) => `%${character.charCodeAt(0).toString(16)}`);
var switches = (name, options, fields = []) => ({
  name,
  type: "expandable",
  flatten: true,
  schema: [...fields, ...options.map((option) => ({ name: option, selector: { boolean: {} } }))]
});
var IdokepPanoramaCard = class extends IdokepCard {
  /** @type {ReturnType<typeof setInterval> | undefined} */
  _clock;
  static key = "panorama";
  static cardSize = 11;
  /** @type {GridOptions} */
  static gridOptions = { columns: "full", rows: 9, min_rows: 7, min_columns: 6 };
  static getStubConfig(hass) {
    return { ...super.getStubConfig(hass), forecast_type: "hourly", hours: MAX_HOURS };
  }
  static getConfigForm() {
    const options = FORECAST_TYPES.map((value) => ({
      value,
      label: pageText(`option.${value}`)
    }));
    return configForm(
      [
        ENTITY_FIELD,
        { name: "forecast_type", selector: { select: { mode: "list", options } } },
        wholeNumberField("hours", MIN_HOURS, MAX_HOURS),
        wholeNumberField("days", MIN_DAYS, MAX_DAYS2),
        switches("current_options", CURRENT_OPTIONS),
        switches("forecast_options", FORECAST_OPTIONS),
        switches("look_options", LOOK_OPTIONS, [
          wholeNumberField("min_height", 0, MAX_MIN_HEIGHT),
          wholeNumberField("fade_start", 0, 100),
          wholeNumberField("fade_end", 0, 100)
        ])
      ],
      [
        ...["entity", "forecast_type", "hours", "days", "min_height", "fade_start", "fade_end"],
        ...HOURLY_OPTIONS,
        ...DAILY_OPTIONS,
        ...ANY_FORECAST_OPTIONS,
        ...LOOK_OPTIONS
      ]
    );
  }
  checkConfig(config) {
    super.checkConfig(config);
    checkWholeNumber(config, "hours", MIN_HOURS, MAX_HOURS);
    checkWholeNumber(config, "days", MIN_DAYS, MAX_DAYS2);
    if (!FORECAST_TYPES.includes(forecastType(config))) {
      throw new Error(pageText("error.forecast_type", { value: config.forecast_type }));
    }
    checkWholeNumber(config, "min_height", 0, MAX_MIN_HEIGHT);
    checkWholeNumber(config, "fade_start", 0, 100);
    checkWholeNumber(config, "fade_end", 0, 100);
    const [start, end2] = fadeOf(config) ?? [0, 100];
    if (start >= end2) throw new Error(pageText("error.fade", { start, end: end2 }));
  }
  get _isPresent() {
    return forecastType(this._config) === "current";
  }
  setConfig(config) {
    super.setConfig(config);
    this.toggleAttribute("current", this._isPresent);
    this.toggleAttribute("no-background", Boolean(config.hide_background));
    const height = config.min_height;
    if (height === void 0) this.style.removeProperty("--panorama-min-height");
    else this.style.setProperty("--panorama-min-height", `${height}px`);
  }
  getGridOptions() {
    const options = super.getGridOptions();
    const height = this._config.min_height ?? (this._isPresent ? PRESENT_MIN_HEIGHT : 0);
    const needed = Math.max(1, Math.ceil((height + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
    return {
      ...options,
      rows: Math.max(options.rows, needed),
      min_rows: this._isPresent ? needed : Math.max(options.min_rows, needed)
    };
  }
  _update() {
    super._update();
    const wanted = this.isConnected && this._config && this._isPresent;
    if (wanted) this._clock ??= setInterval(() => this._render(), MINUTE);
    else this._stopClock();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopClock();
  }
  _stopClock() {
    clearInterval(this._clock);
    this._clock = void 0;
  }
  _source() {
    return this._config.hide_source ? "" : super._source();
  }
  connectedCallback() {
    super.connectedCallback();
    if (this._card) this._setPhase();
  }
  _replaceContent(html) {
    super._replaceContent(html);
    this._setPhase();
  }
  /** Let the new clouds go on from where the old ones were. */
  _setPhase() {
    const seconds = Date.now() / 1e3 % ANIMATION_CYCLE;
    this._card.style.setProperty("--phase", `-${seconds.toFixed(3)}s`);
  }
  forecastTypes() {
    return this._isPresent ? [] : [forecastType(this._config)];
  }
  content() {
    return renderPanorama(this.location, this._forecasts, this._config);
  }
  _createRoot() {
    super._createRoot();
    this.shadowRoot.addEventListener("keydown", (event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      const hour = (
        /** @type {HTMLElement} */
        event.target.closest?.(".hour")
      );
      if (!step || !hour) return;
      event.preventDefault();
      const next = step > 0 ? hour.nextElementSibling : hour.previousElementSibling;
      next?.focus();
    });
  }
  static styles = `
ha-card { min-height: var(--panorama-min-height, 440px); --texture: url("data:image/svg+xml,${CLOUD_TEXTURE}"); }
:host([in-grid]) .panorama { min-height: var(--panorama-min-height, 440px); }
:host([in-grid][current]) :is(ha-card, .panorama) { min-height: var(--panorama-min-height, ${PRESENT_MIN_HEIGHT}px); }
:host([no-background]) ha-card { background: none; border: none; border-radius: 0; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
.scroll { height: 100%; }
@media (hover: none) { .scroll { scrollbar-width: none; } }
.panorama { position: relative; height: 100%; min-height: var(--panorama-min-height, 560px); overflow: hidden; container-type: size; color: #fff; }
.sky, .sky > div, .fade, .fog, .fog > i, .stars, .clouds > div, .rainfall > i { position: absolute; inset: 0; }
.waiting .sky { background: linear-gradient(#2f7db2, #a9d8ea 80%, var(--ground) 80%); }
.waiting.no-land .sky { background: linear-gradient(#2f7db2, #a9d8ea); }
.sky .horizon { -webkit-mask-image: linear-gradient(transparent 6%, #000 72%); mask-image: linear-gradient(transparent 6%, #000 72%); }
.sky b { position: absolute; width: var(--size); height: var(--size); border-radius: 50%; background: #fff; }
.sky .glow { inset: auto; top: 62%; width: 26%; height: 84%; transform: translate(-50%, -50%); background: radial-gradient(closest-side, rgba(255,176,106,.95), rgba(240,130,110,.6) 38%, rgba(190,100,140,.22) 70%, transparent); }
.sky .dusk { background: linear-gradient(transparent 5%, rgba(190,100,140,.3) 30%, rgba(240,130,110,.55) 55%, rgba(255,176,106,.85)); }
.sky .sun { --size: 92px; inset: auto; width: var(--size); height: var(--size); margin: calc(var(--size) / -2); border-radius: 50%; background: #fff6d8; box-shadow: 0 0 40px 14px rgba(255,241,190,.75); }
/* Not a wide shadow, because Chromium draws a visible edge on it. */
.sun::before { content: ""; position: absolute; inset: -200px; border-radius: 50%; background: radial-gradient(closest-side, transparent calc(var(--size) / 2 - 1px), rgba(255,226,150,.4) calc(var(--size) / 2), rgba(255,226,150,.27) 38%, rgba(255,226,150,.1) 65%, rgba(255,226,150,.03) 84%, transparent); }
.current .sky .sun { --size: clamp(48px, 26cqh, 92px); }
.sky .sun.veiled { background: rgba(255,250,235,.55); filter: blur(16px); }
.moon { position: absolute; top: 19%; width: 62px; height: 62px; margin: -31px; fill: #f3efdf; filter: drop-shadow(0 0 16px rgba(243,239,223,.55)); }
.shade { opacity: .62; }
.clouds .puffs { inset: -4%; opacity: .8; -webkit-mask: var(--texture) 0 0 / 900px 420px; mask: var(--texture) 0 0 / 900px 420px; }
.rainfall > i { background: repeating-linear-gradient(102deg, transparent 0 11px, rgba(225,240,248,.42) 11px 12px, transparent 12px 23px); -webkit-mask-image: linear-gradient(transparent 22%, #000 45%); mask-image: linear-gradient(transparent 22%, #000 45%); }
${WEATHER_STYLES}.land { position: absolute; inset: 0; width: 100%; height: 100%; fill: var(--ground); }
.layer0, .layer1 { fill-opacity: .42; }
.layer2 { fill-opacity: .55; }
.ridge { fill: none; stroke: #fff; stroke-width: 2.5; vector-effect: non-scaling-stroke; }
.fade, .fog { pointer-events: none; }
.fog > i { inset: auto -4%; height: 26%; background: linear-gradient(transparent, rgba(235,243,246,.9) 50%, transparent); -webkit-mask: var(--texture) 0 0 / 1300px 260px; mask: var(--texture) 0 0 / 1300px 260px; }
.fog > i:nth-child(1) { top: 40%; opacity: .75; }
.fog > i:nth-child(2) { top: 52%; height: 30%; -webkit-mask: none; mask: none; opacity: .55; }
.fog > i:nth-child(3) { top: 60%; height: 28%; -webkit-mask-position: 500px 0; mask-position: 500px 0; opacity: .9; }
/* The present sky can become transparent low on the card, so its weather is higher. */
.current .rainfall > i { -webkit-mask-image: linear-gradient(transparent, #000 25%); mask-image: linear-gradient(transparent, #000 25%); }
.current .fog > i:nth-child(1) { top: 6%; height: 40%; }
.current .fog > i:nth-child(2) { top: 14%; height: 60%; }
.current .fog > i:nth-child(3) { top: 45%; height: 50%; }
.sun-label { position: absolute; top: 16%; width: 1px; height: 28%; background: linear-gradient(transparent, rgba(255,255,255,.7)); }
.sun-label span { position: absolute; left: 8px; bottom: 0; white-space: nowrap; font-size: 14px; font-weight: 500; text-shadow: 0 1px 8px rgba(10,30,50,.5); }
.sun-label.before span { left: auto; right: 8px; text-align: right; }
.sun-label.narrow span { width: min-content; white-space: normal; }
.hours { position: absolute; inset: 0; display: flex; }
.hour { position: relative; flex: 1; outline-offset: -3px; }
.degrees { position: absolute; left: 50%; top: calc(var(--y) - 34px); transform: translateX(-50%); font-size: 18px; font-weight: 600; opacity: 0; text-shadow: 0 1px 8px rgba(8,28,44,.55); }
.hour::before { content: ""; position: absolute; left: 50%; top: var(--y); width: 9px; height: 9px; margin: -4.5px; border-radius: 50%; background: #fff; opacity: 0; }
.hour:is(.labelled, :hover, :focus) .degrees, .hour:is(.labelled, :hover, :focus)::before { opacity: 1; }
.unknown::before { display: none; }
.hour:is(:hover, :focus)::after { content: ""; position: absolute; left: 50%; top: var(--y); bottom: 9%; border-left: 1px solid var(--ink); opacity: .5; }
.tip { position: absolute; z-index: 4; left: 50%; top: calc(var(--y) + 14px); transform: translateX(-50%); display: none; flex-direction: column; gap: 2px; padding: 10px 14px; border-radius: 8px; background: var(--ink); color: var(--ground); font-size: 14px; line-height: 1.35; white-space: nowrap; pointer-events: none; }
.up .tip { top: auto; bottom: calc(100% - var(--y) + 38px); }
.first .tip { left: 0; transform: none; }
.last .tip { left: auto; right: 0; transform: none; }
.hour:is(:hover, :focus) .tip { display: flex; }
.axis { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; color: var(--ink); }
.row-name.over { color: var(--ink); }
.icon { height: 28px; color: var(--soft); --mdc-icon-size: 22px; }
.low { height: 22px; font-size: 15px; line-height: 20px; color: var(--soft); }
.date { height: 36px; line-height: 18px; }
.date b { display: block; font-size: 15px; font-weight: 500; }
.date span { display: block; font-size: 12px; white-space: nowrap; color: var(--soft); }
.weekend :is(b, span) { font-weight: 700; color: var(--ink); }
.arrow { height: 18px; }
.arrow svg { display: block; width: 13px; height: 13px; margin: 0 auto; fill: var(--accent); }
.speed { height: 17px; font-size: 13px; line-height: 15px; color: var(--soft); }
.time { position: relative; left: 50%; width: max-content; height: 20px; transform: translateX(-50%); font-size: 15px; font-weight: 500; white-space: nowrap; }
/* Texts can be wider than a column; the last one must not reach over the edge. */
.hours:not(.daily) > :last-child :is(.degrees, .time) { left: min(50%, 100% - 26px); }
.hours:not(.daily) > :last-child .chance span { left: auto; right: -7px; transform: none; }
.row-name { position: absolute; white-space: nowrap; font-size: 13px; line-height: 15px; color: var(--soft); }
.winds { position: absolute; left: 0; right: 0; height: 18px; }
.winds span { position: absolute; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; font-size: 13px; color: var(--soft); }
.day { position: absolute; padding-left: 10px; border-left: 1px solid var(--soft); font-size: 15px; font-weight: 600; line-height: 1.2; color: var(--ink); }
.chance { position: absolute; left: 50%; bottom: var(--base); width: 12px; margin-left: -6px; background: var(--rain); opacity: .9; border-radius: 2px 2px 0 0; }
.daily .degrees { font-size: 16px; }
/* Shorter in a low card, so that the bars don't cover the temperatures. */
.daily .chance { min-height: 2px; height: calc(var(--part) * 62px); height: calc(var(--part) * clamp(20px, 32cqh - var(--base) - 8px, 62px)); }
/* On the sky the colors of the theme would be hard to read. */
.on-sky { --ink: #fff; --soft: #fff; text-shadow: 0 0 6px rgba(8,28,44,.8); }
.on-sky .tip { --ink: #0c2233; --ground: #fff; text-shadow: none; }
.chance span { position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); font-size: 13px; font-weight: 600; line-height: 1.5; color: var(--ink); }
.now { position: absolute; left: 20px; top: 18px; max-width: 230px; pointer-events: none; text-shadow: 0 1px 18px rgba(8,34,54,.45); }
.now [data-entity] { pointer-events: auto; }
.source { position: absolute; top: 10px; right: 12px; margin: 0; padding: 1px 8px; border-radius: 10px; background: rgba(8,28,44,.55); color: #fff; }
/* A long name of a place would reach under the link. */
@container card (max-width: 400px) { .now { top: 32px; } }
.name { font-size: 26px; font-weight: 600; line-height: 1.2; }
.temperature { width: max-content; font-size: 84px; font-size: clamp(84px, min(22cqh, 9.5cqw), 150px); font-weight: 300; line-height: 1; letter-spacing: -.05em; }
.current .temperature { font-size: clamp(40px, min(30cqh, 22cqw), 150px); }
.temperature sup { font-size: .55em; line-height: 0; vertical-align: .52em; }
.now .condition { margin-top: 6px; font-size: 22px; font-weight: 600; line-height: 1.25; }
.now .forecast { margin-top: 3px; font-size: 15px; line-height: 1.35; }
.now .alert { display: flex; align-items: center; gap: 8px; width: fit-content; margin-top: 12px; font-size: 14px; font-weight: 500; line-height: 1.3; }
.now .alert:is(.yellow, .orange, .red) { padding: 8px 12px; border-radius: 8px; background: var(--level); color: var(--on-level); text-shadow: none; }
@media (prefers-reduced-motion: no-preference) {
  .fog > i { animation: drift 48s ease-in-out infinite alternate; }
  .fog > i:nth-child(2) { animation-duration: 70s; animation-direction: alternate-reverse; }
  .puffs { animation: drift 90s ease-in-out infinite alternate; }
  .current :is(.puffs, .fog > i) { animation-delay: var(--phase); }
  @keyframes drift { from { transform: translateX(-2.5%); } to { transform: translateX(2.5%); } }
}
`;
};

// src/stations.js
var MISSING2 = "–";
var STATION_KEYS = {
  temperature: "temperature",
  humidity: "station_humidity",
  pressure: "station_pressure",
  wind_bearing: "station_wind_bearing",
  wind_speed: "station_wind_speed",
  wind_gust: "station_wind_gust",
  precipitation_intensity: "station_precipitation_intensity",
  precipitation_24h: "station_precipitation_24h"
};
function source(location, deviceId) {
  const own = (station) => (key) => station?.entities[`sensor.${STATION_KEYS[key]}`];
  if (deviceId) return own(location.stations.find((item) => item.deviceId === deviceId));
  const single = own(location.stations.length === 1 ? location.stations[0] : void 0);
  return (key) => location.sensor(`measured_${key}`) ?? single(key);
}
function compass(location, entity) {
  const bearing = location.state(entity);
  const ticks = Array.from({ length: 24 }, (_, index) => {
    const end2 = index % 6 ? -42 : -38;
    return `<path d="M0 -46V${end2}" transform="rotate(${index * 15})"/>`;
  });
  const needle = bearing === null ? "" : `<path class="needle" transform="rotate(${Number(bearing) + 180})" d="M0 -32L11 22L0 13L-11 22Z"/>`;
  const letter = (name, x, y) => `<text x="${x}" y="${y}">${location.t(`compass.${name}`)}</text>`;
  const label = [location.t("station.wind_bearing"), location.formatted(entity) ?? MISSING2];
  return `<svg class="compass" viewBox="-60 -60 120 120" aria-label="${escapeHtml(label.join(": "))}"${opens(entity)}><g class="ticks">${ticks.join("")}</g>${letter("n", 0, -50)}${letter("e", 54, 4)}${letter("s", 0, 58)}${letter("w", -54, 4)}${needle}</svg>`;
}
function stationRow(location, station, shown, now) {
  const time = station.entities["sensor.station_measured_at"];
  const measuredAt = location.state(time);
  const temperature = location.formatted(station.entities["sensor.temperature"]);
  const text = [
    temperature,
    measuredAt && location.t("station.measured", { time: location.timeOfDay(measuredAt, now) })
  ].filter(Boolean);
  return `<li><div${opens(time)}><b>${escapeHtml(station.name)}</b><span>${escapeHtml(text.join(", ") || location.t("station.stale"))}</span>${shown ? `<em>${escapeHtml(location.t("station.shown"))}</em>` : ""}</div></li>`;
}
function renderStations(location, config, now = Date.now()) {
  if (!location.stations.length) {
    return `<div class="empty">${escapeHtml(location.t("station.none"))}</div>`;
  }
  if (config.station && !location.stations.some((item) => item.deviceId === config.station)) {
    return `<ha-alert alert-type="warning">${escapeHtml(location.t("station.not_found"))}</ha-alert>`;
  }
  const entityOf = source(location, config.station);
  const measure = (key) => {
    const entity = entityOf(key);
    const { value, unit } = location.measurement(entity) ?? { value: MISSING2, unit: "" };
    return `<div class="value"${opens(entity)}><strong>${escapeHtml(value)}${unit && ` <small>${escapeHtml(unit)}</small>`}</strong><span>${escapeHtml(location.t(`station.${key}`))}</span></div>`;
  };
  const temperature = entityOf("temperature");
  const degrees2 = location.measurement(temperature);
  const main = `<div class="temperature" aria-label="${escapeHtml(location.formatted(temperature) ?? MISSING2)}"${opens(temperature)}>${escapeHtml(degrees2?.value ?? MISSING2)}${degrees2 ? "<sup>°</sup>" : ""}</div>`;
  const active = location.attribute(temperature, "station");
  const isShown = (station) => config.station ? station.deviceId === config.station : station.title === active;
  const list = config.hide_stations || location.stations.length < 2 ? "" : `<ul>${location.stations.map((station) => stationRow(location, station, isShown(station), now)).join("")}</ul>`;
  return `<div class="measurements">${main}
<div>${measure("humidity")}${measure("pressure")}</div>
<div class="wind">${compass(location, entityOf("wind_bearing"))}<div>${measure("wind_speed")}${measure("wind_gust")}</div></div>
<div>${measure("precipitation_intensity")}${measure("precipitation_24h")}</div></div>${list}`;
}
var IdokepStationsCard = class extends IdokepCard {
  static key = "stations";
  static cardSize = 5;
  static getStubConfig(hass) {
    const station = Object.values(hass.entities ?? {}).find(
      (entry) => isIdokep(entry) && /^station_/.test(entry.translation_key)
    );
    const entity = station && weatherOf(hass, station.entity_id);
    return entity ? { entity } : super.getStubConfig(hass);
  }
  static getConfigForm() {
    return configForm(
      [
        ENTITY_FIELD,
        {
          name: "station",
          selector: { device: { filter: idokepFilter({ model: "Weather station" }) } }
        },
        ...TITLE_FIELDS,
        { name: "hide_stations", selector: { boolean: {} } }
      ],
      ["entity", "station", "title"]
    );
  }
  content() {
    return `<div class="body">${this._title()}${renderStations(this.location, this._config)}</div>`;
  }
  static styles = `
.measurements { display: grid; grid-template-columns: repeat(4, auto); justify-content: space-between; gap: 24px; align-items: center; }
.temperature { width: max-content; font-size: 84px; font-weight: 300; line-height: 1; letter-spacing: -.03em; }
.temperature sup { font-size: .55em; line-height: 0; }
.value + .value { margin-top: 14px; }
.value strong { display: block; font-size: 20px; line-height: 1.25; }
.value small { font-size: .7em; font-weight: 500; }
.value span { display: block; font-size: 14px; line-height: 1.35; color: var(--soft); }
.wind { display: flex; align-items: center; gap: 18px; }
.compass { flex: none; width: 120px; height: 120px; }
.ticks path { stroke: var(--soft); stroke-width: 1.2; }
.compass text { font-size: 11px; font-weight: 600; text-anchor: middle; fill: var(--ink); }
.needle { fill: var(--accent); }
ul { list-style: none; margin: 18px 0 0; padding: 0; font-size: 14px; }
li { border-top: 1px solid var(--line); }
li div { display: flex; flex-wrap: wrap; gap: 2px 16px; padding: 8px 0; line-height: 1.4; }
li b { min-width: 10em; font-weight: 600; }
li span { color: var(--soft); }
li em { font-style: normal; font-weight: 600; }
@container (max-width: 760px) { .measurements { grid-template-columns: 1fr 1fr; justify-content: stretch; } }
@container (max-width: 560px) { .temperature { font-size: 64px; } .wind { grid-column: 1 / -1; order: 1; } }
`;
};

// src/summary.js
var MISSING3 = "–";
var capitalize = (text) => text && text[0].toUpperCase() + text.slice(1);
var phenomenon = (key) => (location) => {
  const entity = location.sensor(key);
  return { entity, value: location.formatted(entity), label: location.t(`item.${key}`) };
};
var ITEMS = {
  precipitation: (location) => {
    const amount = location.attribute(location.weather, "precipitation");
    return {
      entity: location.weather,
      // The attribute is always in mm, whatever the unit of the forecast is.
      value: isNumber(amount) ? `${location.number(amount)} mm` : null,
      label: location.t("item.precipitation")
    };
  },
  phenomenon_today: phenomenon("phenomenon_today"),
  phenomenon_tomorrow: phenomenon("phenomenon_tomorrow"),
  observation: (location) => {
    const entity = location.sensor("nearest_observation");
    const attribute = (name) => location.attribute(entity, name);
    const place = attribute("place");
    if (!place) {
      const none = location.stateObj(entity)?.state === "unknown";
      const label = location.t(none ? "observation.none" : "observation.unavailable");
      return { entity, value: null, label };
    }
    const temperature = attribute("temperature");
    return {
      entity,
      value: capitalize(attribute("description")) || location.formatted(entity),
      label: [
        place,
        isNumber(attribute("distance")) && `${location.number(attribute("distance"))} km`,
        isNumber(temperature) && `${location.number(temperature)} °C`
      ].filter(Boolean).join(", ")
    };
  },
  storm: (location) => {
    const entity = location.binarySensor("storm_expected_1h");
    const state = location.state(entity);
    return {
      entity,
      icon: "weather-lightning",
      active: state === "on",
      value: state && location.t(state === "on" ? "storm.on" : "storm.off"),
      label: location.t("item.storm")
    };
  }
};
var SUMMARY_ITEMS = Object.keys(ITEMS);
var nameKey = (name) => name === "storm" ? "option.storm" : `item.${name}`;
function renderSummary(location, config) {
  const names = config.items?.length ? config.items : SUMMARY_ITEMS;
  const items = names.map((name) => {
    const item = ITEMS[name](location);
    const label = item.entity ? item.label : location.t("item.no_entity", { name: location.t(nameKey(name)) });
    return `<div class="fact${item.active ? " active" : ""}"${opens(item.entity)}>${item.icon ? icon(item.icon) : ""}<div><strong>${escapeHtml(item.value ?? MISSING3)}</strong><span>${escapeHtml(label)}</span></div></div>`;
  });
  return `<div class="facts">${items.join("")}</div>`;
}
var IdokepSummaryCard = class extends IdokepCard {
  static key = "summary";
  static cardSize = 3;
  static getStubConfig(hass) {
    return { ...super.getStubConfig(hass), items: [...SUMMARY_ITEMS] };
  }
  static getConfigForm() {
    const options = SUMMARY_ITEMS.map((value) => ({
      value,
      label: capitalize(pageText(nameKey(value)))
    }));
    return configForm(
      [
        ENTITY_FIELD,
        ...TITLE_FIELDS,
        { name: "items", selector: { select: { multiple: true, mode: "list", options } } }
      ],
      ["entity", "title", "items"]
    );
  }
  checkConfig(config) {
    super.checkConfig(config);
    if (config.items === void 0) return;
    const unknown = [config.items].flat().find((name) => !SUMMARY_ITEMS.includes(name));
    if (!Array.isArray(config.items) || unknown !== void 0) {
      throw new Error(pageText("error.items", { value: unknown ?? config.items }));
    }
  }
  content() {
    return `<div class="body">${this._title()}${renderSummary(this.location, this._config)}</div>`;
  }
  static styles = `
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; }
.fact { display: flex; gap: 10px; align-items: flex-start; }
.fact ha-icon { color: var(--rain); opacity: .5; }
.fact.active ha-icon { opacity: 1; }
.fact strong { display: block; font-size: 20px; line-height: 1.25; }
.fact span { display: block; margin-top: 2px; font-size: 14px; line-height: 1.35; color: var(--soft); }
`;
};

// src/index.js
var DOCUMENTATION = "https://github.com/FabianGabor/ha-idokep-hu-cards#kártyák";
var isWeather2 = (entry) => entry.entity_id.startsWith("weather.");
var hasKey = (pattern) => (entry) => pattern.test(entry.translation_key ?? "");
var isForecast = hasKey(/^(short_forecast|(next_)?phenomenon.*)$/);
var isSummary = hasKey(/^(phenomenon_.*|nearest_observation|storm_expected_1h)$/);
var locationOf = (matches) => (hass, entry, entity) => matches(entry) ? { entity } : null;
function stationConfig(hass, entry, entity) {
  if (hass.entities[entity].device_id !== entry.device_id) {
    return { entity, station: entry.device_id };
  }
  return hasKey(/^measured_/)(entry) ? { entity } : null;
}
var CARDS = [
  [IdokepPanoramaCard, locationOf(isWeather2)],
  [IdokepDailyCard, locationOf((entry) => isWeather2(entry) || isForecast(entry))],
  [IdokepSummaryCard, locationOf((entry) => isWeather2(entry) || isSummary(entry))],
  [IdokepAlertsCard, locationOf(hasKey(/^(alert_.*|weather_alert)$/))],
  [IdokepStationsCard, stationConfig],
  [IdokepLocationsCard, () => null]
];
globalThis.customCards ??= [];
for (const [card, suggest] of CARDS) {
  const type2 = `idokep-${card.key}-card`;
  if (customElements.get(type2)) continue;
  customElements.define(type2, card);
  globalThis.customCards.push({
    type: type2,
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
      const entry = hass.entities?.[entityId];
      if (!isIdokep(entry)) return null;
      const weather = weatherOf(hass, entityId);
      const config = weather && suggest(hass, entry, weather);
      return config ? { config: { type: `custom:${type2}`, ...config } } : null;
    }
  });
}
