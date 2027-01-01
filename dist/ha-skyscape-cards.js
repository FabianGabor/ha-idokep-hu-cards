/*! Skyscape Weather Cards 0.0.0 | MIT | https://github.com/FabianGabor/ha-skyscape-cards */

// src/html.js
var ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
var escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ENTITIES[character]);
var isNumber = (value) => typeof value === "number" && Number.isFinite(value);
var degrees = (value) => `${Math.round(value) < 0 ? "−" : ""}${Math.abs(Math.round(value))}°`;
var MIN_PRECIPITATION_SCALE = { mm: 4, in: 0.16 };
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
  "panorama.name": "Skyscape panoráma",
  "panorama.description": "A következő órák vagy napok egyetlen égbolt-panorámán: hőmérséklet, felhőzet, csapadék, szél, napkelte és napnyugta.",
  "daily.name": "Skyscape napi előrejelzés",
  "daily.description": "Legfeljebb 30 nap hőmérséklete, csapadéka és időjárási jelenségei.",
  "daily.title": "A következő {count} nap",
  "summary.name": "Skyscape mai áttekintés",
  "summary.description": "Várható csapadék, időjárási jelenségek, a legközelebbi észlelés és a vihar esélye.",
  "summary.title": "Mai áttekintés",
  "day.name": "Skyscape szöveges előrejelzés",
  "day.description": "A nap előrejelzése szövegben, öltözködési tanáccsal.",
  "day.title": "Mai előrejelzés",
  "day.wear": "Mit vegyek fel?",
  "day.no_entity": "Ehhez a helyszínhez nincs szöveges előrejelzés szenzor, vagy le van tiltva",
  "day.unknown": "A szöveges előrejelzés most nem elérhető",
  "rain.name": "Skyscape egyórás esőjelzés",
  "rain.description": "Várható-e eső a következő órában, percről percre.",
  "rain.title": "Eshet-e 1 órán belül?",
  "rain.none": "Nem várható eső a következő órában",
  "rain.now": "Már most várható eső",
  "rain.from": "Várható eső kezdete: {time}",
  "rain.minutes": "{count} p",
  "rain.scale": "Az Időkép saját, mértékegység nélküli skálája",
  "rain.no_entity": "Ehhez a helyszínhez nincs egyórás esőjelzés szenzor, vagy le van tiltva",
  "rain.unknown": "Az egyórás esőjelzés most nem elérhető",
  "alerts.name": "Skyscape riasztások",
  "alerts.description": "Sárga, narancs és piros figyelmeztetések, valamint a riasztások típusonként.",
  "alerts.title": "Riasztások",
  "stations.name": "Skyscape időjárás-állomások",
  "stations.description": "Az Időkép-állomások mérései iránytűvel.",
  "stations.title": "Időjárás-állomások mérései",
  "locations.name": "Skyscape helyszínek",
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
  "form.sun_size": "A Nap mérete (%)",
  "form.moon_size": "A Hold mérete (%)",
  "form.cloud_motion": "Felhők mozgása",
  "form.hide_land": "Domb elrejtése",
  "form.hide_background": "Kártya hátterének és keretének elrejtése",
  "form.hide_source": "Időkép-link elrejtése",
  "form.hide_animation": "Mozgás kikapcsolása",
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
  "form.hide_row_names": "Sorok feliratának elrejtése",
  "form.items": "Megjelenített adatok",
  "form.hide_levels": "Figyelmeztetési szintek elrejtése",
  "form.hide_types": "Riasztástípusok elrejtése",
  "form.only_active": "Csak az érvényben lévők",
  "form.hide_dress": "Öltözködési tanács elrejtése",
  "form.station": "Állomás",
  "form.hide_stations": "Állomások listájának elrejtése",
  "helper.entity": "A helyszín időjárás entitása",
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
  "helper.hide_row_names": "Csak óránkénti és napi előrejelzésnél",
  "helper.min_height": "Mindegyik módban. 0 esetén a kártya a rendelkezésre álló helyet tölti ki, üresen hagyva az alapértelmezett magasság marad",
  "helper.fade_start": "Mindegyik módban. Felülről mérve ettől a magasságtól halványul az ég; üresen 0, ha a vége meg van adva",
  "helper.fade_end": "Mindegyik módban. Felülről mérve innentől teljesen átlátszó az ég; üresen 100, ha a kezdete meg van adva",
  "helper.sun_size": "Mindegyik módban. 50 és 200 között, üresen 100",
  "helper.moon_size": "Mindegyik módban. 50 és 200 között, üresen 100",
  "helper.cloud_motion": "Csak a mostani ég módban. A lassú és az álló felhők kevésbé terhelik a készüléket, a villám és a csapadék marad; üresen élő",
  "helper.hide_land": "Mindegyik módban",
  "helper.hide_background": "Mindegyik módban",
  "helper.hide_source": "Mindegyik módban, csak Időkép helyszínnél. Ha elrejted, máshol tüntesd fel a forrást",
  "helper.hide_animation": "Mindegyik módban. Az ég állóképként látszik, ez kevesebbet fogyaszt",
  "helper.station": "Üresen hagyva mindig az az állomás látszik, amelyiknek friss adata van",
  "error.entity": "Adj meg egy Időkép helyszínt (az Időkép integráció weather entitását)",
  "error.weather": "Adj meg egy időjárás entitást (weather)",
  "error.entities": "Adj meg legalább egy időjárás entitást (weather)",
  "error.only_idokep": "Ez a kártya csak az Időkép integráció helyszíneivel működik, mert más forrás nem ad ilyen adatokat",
  "error.number": "A(z) {name} értéke {min} és {max} közötti egész szám legyen",
  "error.items": "Ismeretlen adat: {value}",
  "error.forecast_type": "Ismeretlen előrejelzés: {value} (hourly, daily vagy current lehet)",
  "error.cloud_motion": "Ismeretlen felhőmozgás: {value} (normal, slow vagy still lehet)",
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
  "forecast.no_hourly": "Ez a forrás nem ad óránkénti előrejelzést",
  "forecast.no_daily": "Ez a forrás nem ad napi előrejelzést",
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
  "option.normal": "Élő",
  "option.slow": "Lassú, kisebb terheléssel",
  "option.still": "Álló, a legkisebb terheléssel",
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
  "panorama.name": "Skyscape panorama",
  "panorama.description": "The next hours or days as one panorama of the sky: temperature, clouds, precipitation, wind, sunrise and sunset.",
  "daily.name": "Skyscape daily forecast",
  "daily.description": "Temperature, precipitation and weather phenomena for up to 30 days.",
  "daily.title": "The next {count} days",
  "summary.name": "Skyscape today",
  "summary.description": "Expected precipitation, weather phenomena, the nearest observation and the chance of a storm.",
  "summary.title": "Today",
  "day.name": "Skyscape written forecast",
  "day.description": "The forecast of the day in words, with what to wear.",
  "day.title": "Forecast of the day",
  "day.wear": "What to wear?",
  "day.no_entity": "This location has no written forecast sensor, or it is disabled",
  "day.unknown": "The written forecast is not available now",
  "rain.name": "Skyscape rain within an hour",
  "rain.description": "Whether it will rain in the next hour, minute by minute.",
  "rain.title": "Rain within an hour?",
  "rain.none": "No rain is expected in the next hour",
  "rain.now": "Rain is expected right now",
  "rain.from": "Rain is expected from {time}",
  "rain.minutes": "{count} min",
  "rain.scale": "Időkép's own scale without a unit",
  "rain.no_entity": "This location has no rain sensor for the next hour, or it is disabled",
  "rain.unknown": "The rain of the next hour is not available now",
  "alerts.name": "Skyscape alerts",
  "alerts.description": "Yellow, orange and red alerts, and the level of each type.",
  "alerts.title": "Alerts",
  "stations.name": "Skyscape weather stations",
  "stations.description": "Measurements of Időkép stations with a compass.",
  "stations.title": "Weather station measurements",
  "locations.name": "Skyscape locations",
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
  "form.sun_size": "Size of the sun (%)",
  "form.moon_size": "Size of the moon (%)",
  "form.cloud_motion": "Motion of the clouds",
  "form.hide_land": "Hide land",
  "form.hide_background": "Hide background and border of the card",
  "form.hide_source": "Hide Időkép link",
  "form.hide_animation": "Turn off motion",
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
  "form.hide_row_names": "Hide names of the rows",
  "form.items": "Displayed data",
  "form.hide_levels": "Hide alert levels",
  "form.hide_types": "Hide alert types",
  "form.only_active": "Only active ones",
  "form.hide_dress": "Hide what to wear",
  "form.station": "Station",
  "form.hide_stations": "Hide list of stations",
  "helper.entity": "The weather entity of the location",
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
  "helper.hide_row_names": "Only in the hourly and the daily forecast",
  "helper.min_height": "In every mode. With 0 the card fills the space it is given; leave empty for the default height",
  "helper.fade_start": "In every mode. The sky starts to fade at this height, measured from the top; 0 if empty and the end is set",
  "helper.fade_end": "In every mode. The sky is transparent from this height, measured from the top; 100 if empty and the start is set",
  "helper.sun_size": "In every mode. Between 50 and 200, 100 if empty",
  "helper.moon_size": "In every mode. Between 50 and 200, 100 if empty",
  "helper.cloud_motion": "Only for the present sky. Slow and still clouds are less work for the device, lightning and rain stay; live if empty",
  "helper.hide_land": "In every mode",
  "helper.hide_background": "In every mode",
  "helper.hide_source": "In every mode, only for locations of Időkép. If you hide it, credit the source somewhere else",
  "helper.hide_animation": "In every mode. The sky is a still picture, which uses less power",
  "helper.station": "Leave empty to always show a station that has fresh data",
  "error.entity": "Set an Időkép location (a weather entity of the Időkép integration)",
  "error.weather": "Set a weather entity",
  "error.entities": "Set at least one weather entity",
  "error.only_idokep": "This card works only with locations of the Időkép integration, because other sources have no such data",
  "error.number": "{name} must be a whole number between {min} and {max}",
  "error.items": "Unknown item: {value}",
  "error.forecast_type": "Unknown forecast: {value} (use hourly, daily or current)",
  "error.cloud_motion": "Unknown motion of the clouds: {value} (use normal, slow or still)",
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
  "forecast.no_hourly": "This source has no hourly forecast",
  "forecast.no_daily": "This source has no daily forecast",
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
  "option.normal": "Live",
  "option.slow": "Slow, for less work",
  "option.still": "Still, for the least work",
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
var SUN = "sun.sun";
var DEVICE_PREFIX = /^Időkép\s+/;
var DAY = 864e5;
var HOME_PAGE = "https://www.idokep.hu/";
var DOMAINS = ["idokep_hu", "idokep"];
var isIdokep = (entry) => DOMAINS.includes(entry?.platform);
var FORECAST_FEATURES = { daily: 1, hourly: 2 };
function supportsForecast(stateObj, type2) {
  const features = stateObj?.attributes.supported_features;
  return typeof features !== "number" || (features & FORECAST_FEATURES[type2]) !== 0;
}
function idokepWeatherEntities(hass) {
  const weathers = Object.values(hass.entities ?? {}).filter(
    (entry) => entry.entity_id.startsWith("weather.")
  );
  return DOMAINS.flatMap(
    (domain) => weathers.filter((entry) => entry.platform === domain).map((entry) => entry.entity_id)
  );
}
function weatherEntities(hass) {
  const locations = idokepWeatherEntities(hass);
  if (locations.length) return locations;
  return Object.keys(hass.states ?? {}).filter((id) => id.startsWith("weather."));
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
    const own = !this.isIdokep && this.attribute(this.weather, "friendly_name");
    const name = own || device?.name_by_user || device?.name || this.attribute(this.weather, "friendly_name") || this.weather;
    return name.replace(DEVICE_PREFIX, "");
  }
  get isIdokep() {
    return isIdokep(this.hass.entities?.[this.weather]);
  }
  supportsForecast(type2) {
    return supportsForecast(this.stateObj(this.weather), type2);
  }
  /**
   * The weather to draw. For Időkép "exceptional" is a dust storm, but elsewhere it can be
   * anything unusual, so only a cloudy sky is drawn for it.
   */
  drawn(condition) {
    return condition === "exceptional" && !this.isIdokep ? "cloudy" : condition;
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
      ...this._hasSunSensors ? [] : [SUN],
      ...this.stations.flatMap((station) => Object.values(station.entities))
    ];
  }
  get _hasSunSensors() {
    return Boolean(this.sensor("sunrise") && this.sensor("sunset"));
  }
  /**
   * Sunrise and the sunset after it: from the sensors of the location, or for the home from
   * the sun of Home Assistant. NaN if unknown, and where the sun doesn't rise and set every day.
   *
   * @param {number} now
   * @returns {{ rise: number, set: number }}
   */
  sunTimes(now) {
    if (this._hasSunSensors) {
      const time = (key) => Date.parse(this.state(this.sensor(key)));
      return { rise: time("sunrise"), set: time("sunset") };
    }
    const [rise, set] = ["next_rising", "next_setting"].map(
      (name) => Date.parse(this.attribute(SUN, name))
    );
    if (!(Math.max(rise, set) < now + 1.1 * DAY)) return { rise: NaN, set: NaN };
    return { rise: rise < set ? rise : rise - DAY, set };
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
  /** The date (YYYY-MM-DD) of a day of the forecast. */
  dayOf({ datetime }) {
    if (!/T.*(Z|[+-]\d\d:?\d\d)$/.test(datetime)) return datetime.slice(0, 10);
    const { time_zone: timeZone } = this.hass.config ?? {};
    const parts = new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...timeZone && { timeZone }
    }).formatToParts(new Date(datetime));
    return ["year", "month", "day"].map((type2) => parts.find((part) => part.type === type2)?.value).join("-");
  }
  /** Noon of a day of the forecast, so that no time zone moves the date. */
  noonOf(day) {
    return /* @__PURE__ */ new Date(`${this.dayOf(day)}T12:00:00`);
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
  missingForecast(forecast, type2) {
    if (!this.supportsForecast(type2)) return this.t(`forecast.no_${type2}`);
    const loading = forecast === void 0 && this.state(this.weather) !== null;
    return this.t(loading ? "forecast.loading" : "forecast.missing");
  }
};

// src/styles.js
var BASE_STYLES = `
:host {
  display: block;
  height: 100%;
  --ground: var(--skyscape-ground-color, var(--idokep-ground-color, var(--card-background-color, #fff)));
  --ink: var(--primary-text-color, #212121);
  --soft: var(--secondary-text-color, #727272);
  --line: var(--divider-color, #e0e0e0);
  --rain: var(--skyscape-rain-color, var(--idokep-rain-color, #3d8fc9));
  --accent: var(--skyscape-accent-color, var(--idokep-accent-color, #3a8fa8));
  --flag: var(--skyscape-phenomenon-color, var(--idokep-phenomenon-color, #d9752b));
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
var WEATHER_FIELD = {
  name: "entity",
  required: true,
  selector: { entity: { filter: { domain: "weather" } } }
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
var SkyscapeCard = class extends HTMLElement {
  /** Key of the card in the translations. */
  static key = "";
  static styles = "";
  /** Whether the card works with every weather entity, not only with those of Időkép. */
  static anySource = false;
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
    const entities = this.anySource ? weatherEntities(hass) : idokepWeatherEntities(hass);
    return { entity: entities[0] ?? "" };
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
      /** @type {typeof SkyscapeCard} */
      this.constructor
    );
  }
  /** The content of the card, as HTML. */
  content() {
    return "";
  }
  /** Throw an error for a configuration that can't be shown. */
  checkConfig(config) {
    if (isWeather(config.entity)) return;
    throw new Error(pageText(this._class.anySource ? "error.weather" : "error.entity"));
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
          const stateObj = this._hass.states[id];
          const available = stateObj && stateObj.state !== "unavailable";
          if (available && supportsForecast(stateObj, type2)) wanted.add(`${type2} ${id}`);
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
  /** A link to Időkép: the page of the location, or the home page for several. */
  _source() {
    const [location, ...others] = this._locations.filter(({ isIdokep: isIdokep2 }) => isIdokep2);
    if (!location) return "";
    const [page, text] = others.length ? [HOME_PAGE, location.t("source.home")] : [location.page, location.t("source.place", { name: location.name })];
    return `<a class="source" href="${escapeHtml(page)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(text)}" aria-label="${escapeHtml(text)}">Időkép</a>`;
  }
  _warning(text) {
    return `<ha-alert alert-type="warning">${escapeHtml(text)}</ha-alert>`;
  }
  _html() {
    const missing = this.weatherEntities().filter((id) => !this._hass.states[id]);
    const texts = missing.length && !this._class.anySource && !hasIdokep(this._hass) ? [this.location.t("error.no_integration")] : missing.map((entity) => this.location.t("error.not_found", { entity }));
    const { entities } = this._hass;
    if (entities && !missing.length && !this._class.anySource && !this.location.isIdokep) {
      return this._warning(this.location.t("error.only_idokep"));
    }
    const nothingLeft = missing.length === this.weatherEntities().length;
    return texts.map(this._warning).join("") + (nothingLeft ? "" : this.content() + this._source());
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
var SkyscapeAlertsCard = class extends SkyscapeCard {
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
    return `<div class="empty">${escapeHtml(location.missingForecast(forecast, "daily"))}</div>`;
  }
  const fahrenheit = location.attribute(location.weather, "temperature_unit") === "°F";
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const hidePhenomena = config.hide_phenomena || !location.sensor("next_phenomenon");
  const hideRain = config.hide_precipitation || !days.some((day) => isNumber(day.precipitation));
  const phenomena = hidePhenomena ? /* @__PURE__ */ new Map() : phenomenaByDay(location);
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
    const date = location.noonOf(day);
    const format = (options) => date.toLocaleDateString(location.language, options);
    const events = phenomena.get(location.dayOf(day)) ?? [];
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
${hidePhenomena ? "" : `<div class="phenomenon">${events.length ? phenomenonIcon(events[0].type) : ""}</div>`}
${icon(weatherIcon(day.condition), "condition")}
<div class="range">${range(day)}</div>
${hideRain ? "" : `<div class="rain">${rain ? `<i style="height:${(rain / wettest * 100).toFixed(0)}%"></i><span>${rainText}</span>` : ""}</div>`}
<div class="date">${date.getDate()}</div>
<div class="weekday">${escapeHtml(index === 0 || date.getDate() === 1 ? format({ month: "short" }) : format({ weekday: "short" }))}</div></div></li>`;
  };
  const shown = new Map(
    days.flatMap((day) => phenomena.get(location.dayOf(day)) ?? []).map((event) => [`${event.type} ${event.description}`, event])
  );
  const legend = [...shown.values()].map(
    (event) => `<span>${phenomenonIcon(event.type)}${escapeHtml(event.description)}</span>`
  );
  if (!hideRain) {
    legend.push(
      `<span><i class="swatch"></i>${escapeHtml(location.t("precipitation.unit", { unit }))}</span>`
    );
  }
  return `${legend.length ? `<div class="legend">${legend.join("")}</div>` : ""}
<div class="scroll" tabindex="0"><ol class="days" style="--days:${days.length}">${days.map(column2).join("")}</ol></div>`;
}
var SkyscapeDailyCard = class extends SkyscapeCard {
  static key = "daily";
  static anySource = true;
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
        WEATHER_FIELD,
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

// src/day.js
function renderDay(location, config) {
  const empty = (key) => `<div class="empty">${escapeHtml(location.t(key))}</div>`;
  const entity = location.sensor("day_forecast");
  if (!entity) return empty("day.no_entity");
  const value = (name) => location.attribute(entity, name);
  const available = location.stateObj(entity)?.state !== "unavailable";
  const title = available ? value("title") : null;
  const text = available ? value("text") : null;
  if (!title && !text) return empty("day.unknown");
  const image2 = String(value("dress_image") ?? "");
  const dress = value("dress_title");
  const picture = image2.startsWith("https://") ? `<img src="${escapeHtml(image2)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : "";
  const wear = !config.hide_dress && dress ? `<figure>${picture}<figcaption><strong>${escapeHtml(location.t("day.wear"))}</strong><span>${escapeHtml(dress)}</span></figcaption></figure>` : "";
  const byline = [value("author"), value("updated")].filter(Boolean).join(" · ");
  return `<div class="day"${opens(entity)}>${title ? `<h3>${escapeHtml(title)}</h3>` : ""}<div class="columns">${wear}${text ? `<p>${escapeHtml(text)}</p>` : ""}</div>${byline ? `<small>${escapeHtml(byline)}</small>` : ""}</div>`;
}
var SkyscapeDayCard = class extends SkyscapeCard {
  static key = "day";
  static cardSize = 5;
  static getConfigForm() {
    return configForm(
      [ENTITY_FIELD, ...TITLE_FIELDS, { name: "hide_dress", selector: { boolean: {} } }],
      ["entity", "title"]
    );
  }
  content() {
    return `<div class="body">${this._title()}${renderDay(this.location, this._config)}</div>`;
  }
  static styles = `
h3 { margin: 0 0 12px; font-size: 18px; font-weight: 600; line-height: 1.3; }
.columns { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
p { flex: 3 1 200px; margin: 0; line-height: 1.5; }
figure { flex: 1 1 110px; max-width: 160px; margin: 0; text-align: center; }
img { display: block; width: 100%; height: auto; margin-bottom: 6px; border-radius: 10px; }
figcaption strong, figcaption span { display: block; font-size: 14px; line-height: 1.35; }
figcaption span, small { color: var(--soft); }
small { display: block; margin-top: 12px; font-size: 12px; }
`;
};

// src/locations.js
var CLOUDY_NIGHT = "weather-night-partly-cloudy";
function renderPlace(location) {
  const { weather } = location;
  const condition = location.state(weather);
  const night = location.attribute(weather, "icon") === `mdi:${CLOUDY_NIGHT}`;
  const temperature = location.attribute(weather, "temperature");
  const alert = location.alert;
  const text = alert?.active ? alert.text : location.formatted(weather) ?? "";
  const measured = location.formatted(location.sensor("measured_temperature"));
  return `<div class="place"${opens(weather)}>${icon(night ? CLOUDY_NIGHT : weatherIcon(condition))}
<b>${isNumber(temperature) ? degrees(temperature) : "–"}</b>
<div><strong>${escapeHtml(location.name)}</strong><span${alert?.active ? ` class="alert ${alert.level ?? ""}"` : ""}>${escapeHtml(text)}</span>${measured === null ? "" : `<span>${escapeHtml(location.t("station.at", { value: measured }))}</span>`}</div></div>`;
}
var SkyscapeLocationsCard = class extends SkyscapeCard {
  static key = "locations";
  static anySource = true;
  static cardSize = 3;
  static getStubConfig(hass) {
    return { entities: weatherEntities(hass) };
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
              filter: { domain: "weather" }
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

// src/sky-moon.js
var MOON_SURFACE = "data:image/webp;base64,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";

// src/sky-scenes.js
var FAIR = { open: 1, gap: 0.8, wind: 0.1, stars: 1, sunDir: [0.5, 0.5, -0.35] };
var GREY = { gap: -0.04, wind: 0.13, sunDir: [-0.3, 0.6, -0.12] };
var STORMY = { storm: 1, wind: 0.13, sunDir: [-0.8, -0.12, 0.3] };
var FAIR_DAY = {
  glow: [1, 0.86, 0.6],
  sunCol: [0.5, 0.475, 0.44],
  ambTop: [0.14, 0.19, 0.26],
  ambLow: [0.075, 0.11, 0.16],
  haze: [0.2, 0.33, 0.5],
  skyTop: [0.015, 0.085, 0.3],
  skyLow: [0.1, 0.3, 0.56]
};
var FAIR_NIGHT = {
  sunCol: [0.085, 0.105, 0.16],
  ambTop: [0.016, 0.022, 0.041],
  ambLow: [0.01, 0.014, 0.027],
  haze: [0.014, 0.022, 0.044],
  skyTop: [25e-4, 55e-4, 0.018],
  skyLow: [0.011, 0.022, 0.052]
};
var DUSK = {
  glow: [1, 0.42, 0.14],
  sunCol: [0.72, 0.3, 0.14],
  ambTop: [0.1, 0.09, 0.19],
  ambLow: [0.14, 0.08, 0.13],
  haze: [0.24, 0.1, 0.12],
  skyTop: [0.03, 0.05, 0.17],
  skyLow: [0.5, 0.17, 0.08]
};
var GREY_DAY = {
  heavy: 0.55,
  sunCol: [0.225, 0.24, 0.248],
  ambTop: [0.085, 0.1, 0.116],
  ambLow: [0.058, 0.07, 0.082],
  haze: [0.125, 0.147, 0.166],
  skyTop: [0.09, 0.107, 0.124],
  skyLow: [0.24, 0.28, 0.31]
};
var GREY_NIGHT = {
  heavy: 0.8,
  sunCol: [0.052, 0.066, 0.105],
  ambTop: [0.014, 0.019, 0.034],
  ambLow: [0.01, 0.0135, 0.025],
  haze: [0.013, 0.0175, 0.032],
  skyTop: [9e-3, 0.012, 0.023],
  skyLow: [0.02, 0.027, 0.047]
};
var SNOWY_DAY = {
  heavy: 0.45,
  sunCol: [0.165, 0.18, 0.2],
  ambTop: [0.096, 0.111, 0.131],
  ambLow: [0.074, 0.087, 0.104],
  haze: [0.14, 0.16, 0.184],
  skyTop: [0.1, 0.117, 0.14],
  skyLow: [0.16, 0.183, 0.21]
};
var STORM_DAY = {
  puff: 1,
  shade: 1.55,
  sunCol: [0.27, 0.28, 0.267],
  ambTop: [0.04, 0.052, 0.06],
  ambLow: [9e-3, 0.0125, 0.015],
  haze: [0.045, 0.057, 0.063],
  skyTop: [0.04, 0.05, 0.056],
  skyLow: [0.052, 0.065, 0.07]
};
var STORM_NIGHT = {
  puff: 0.55,
  shade: 1.25,
  sunCol: [0.1, 0.125, 0.19],
  ambTop: [0.012, 0.0155, 0.028],
  ambLow: [3e-3, 4e-3, 8e-3],
  haze: [0.012, 0.016, 0.029],
  skyTop: [0.01, 0.0135, 0.025],
  skyLow: [0.014, 0.0185, 0.033]
};
var CLEAR = { always: { ...FAIR, gap: 2.2 }, day: FAIR_DAY, night: FAIR_NIGHT };
var SCENES = {
  sunny: CLEAR,
  "clear-night": CLEAR,
  partlycloudy: { always: FAIR, day: FAIR_DAY, night: FAIR_NIGHT },
  cloudy: { always: GREY, day: GREY_DAY, night: GREY_NIGHT },
  fog: {
    always: { ...GREY, mist: 0.93 },
    day: { ...GREY_DAY, heavy: 0.2, haze: [0.215, 0.237, 0.255] },
    night: { ...GREY_NIGHT, haze: [0.032, 0.04, 0.06] }
  },
  rainy: {
    always: { ...GREY, rain: 1.1 },
    day: {
      heavy: 0.95,
      sunCol: [0.165, 0.183, 0.19],
      ambTop: [0.05, 0.061, 0.07],
      ambLow: [0.034, 0.042, 0.049],
      haze: [0.085, 0.103, 0.115],
      skyTop: [0.06, 0.075, 0.086],
      skyLow: [0.11, 0.13, 0.143]
    },
    night: GREY_NIGHT
  },
  pouring: {
    always: { ...GREY, rain: 1.9, wind: 0.17 },
    day: {
      heavy: 1,
      sunCol: [0.115, 0.13, 0.136],
      ambTop: [0.031, 0.039, 0.045],
      ambLow: [0.028, 0.035, 0.041],
      haze: [0.058, 0.071, 0.079],
      skyTop: [0.035, 0.046, 0.054],
      skyLow: [0.075, 0.09, 0.098]
    },
    night: { ...GREY_NIGHT, heavy: 1, sunCol: [0.04, 0.051, 0.083] }
  },
  "lightning-rainy": {
    always: { ...STORMY, rain: 1.7, wind: 0.21, flash: 1 },
    day: STORM_DAY,
    night: STORM_NIGHT
  },
  lightning: { always: { ...STORMY, flash: 1 }, day: STORM_DAY, night: STORM_NIGHT },
  hail: {
    always: { ...STORMY, rain: 0.35, ice: 1 },
    day: { ...STORM_DAY, sunCol: [0.27, 0.3, 0.275], haze: [0.05, 0.064, 0.064] },
    night: STORM_NIGHT
  },
  snowy: {
    always: { ...GREY, snow: 1, wind: 0.1 },
    day: SNOWY_DAY,
    night: {
      ...GREY_NIGHT,
      sunCol: [0.062, 0.077, 0.118],
      ambTop: [0.02, 0.026, 0.044],
      ambLow: [0.015, 0.02, 0.035],
      haze: [0.026, 0.033, 0.053]
    }
  },
  "snowy-rainy": {
    always: { ...GREY, rain: 0.6, snow: 0.75 },
    day: {
      ...SNOWY_DAY,
      sunCol: [0.15, 0.165, 0.178],
      ambTop: [0.066, 0.078, 0.091],
      ambLow: [0.048, 0.058, 0.068],
      haze: [0.1, 0.117, 0.132]
    },
    night: GREY_NIGHT
  },
  windy: {
    always: { ...FAIR, gap: 1, speed: 3.2, gust: 0.8 },
    day: FAIR_DAY,
    night: FAIR_NIGHT
  },
  "windy-variant": {
    always: { ...FAIR, gap: 0.62, speed: 3.2, gust: 1, stars: 0.8 },
    day: {
      glow: [0.5, 0.45, 0.36],
      sunCol: [0.33, 0.33, 0.325],
      ambTop: [0.115, 0.145, 0.18],
      ambLow: [0.07, 0.09, 0.118],
      haze: [0.19, 0.27, 0.36],
      skyTop: [0.03, 0.1, 0.26],
      skyLow: [0.14, 0.28, 0.44]
    },
    night: FAIR_NIGHT
  },
  // Időkép has a dust storm in place of what Home Assistant calls exceptional.
  exceptional: {
    always: { ...GREY, dust: 1, gust: 0.5, speed: 3 },
    day: {
      heavy: 0.2,
      sunCol: [0.42, 0.31, 0.19],
      ambTop: [0.2, 0.14, 0.085],
      ambLow: [0.15, 0.1, 0.06],
      haze: [0.29, 0.182, 0.088],
      skyTop: [0.25, 0.17, 0.1],
      skyLow: [0.4, 0.26, 0.14]
    },
    night: {
      heavy: 0.8,
      sunCol: [0.07, 0.053, 0.038],
      ambTop: [0.026, 0.02, 0.015],
      ambLow: [0.018, 0.014, 0.01],
      haze: [0.06, 0.041, 0.025],
      skyTop: [0.02, 0.015, 0.011],
      skyLow: [0.04, 0.028, 0.018]
    }
  }
};
var NOTHING = {
  storm: 0,
  open: 0,
  gap: 0,
  heavy: 0,
  speed: 1,
  puff: 0,
  shade: 0,
  flash: 0,
  rain: 0,
  snow: 0,
  ice: 0,
  gust: 0,
  mist: 0,
  dust: 0,
  stars: 0,
  glow: [0, 0, 0]
};
var isBetween = (one, other, part) => one + (other - one) * part;
function blend(one, other, part) {
  const scene = {};
  for (const name of Object.keys({ ...one, ...other })) {
    const [from, to] = [one[name] ?? NOTHING[name], other[name] ?? NOTHING[name]];
    scene[name] = Array.isArray(from) ? from.map((value, index) => isBetween(value, to[index], part)) : isBetween(from, to, part);
  }
  return scene;
}
var hasScene = (condition) => Object.hasOwn(SCENES, condition ?? "");
function sceneOf(present, { sunSize = 1, moonSize = 1 } = {}) {
  const { condition, darkness: darkness2, warmth, sun, sunlight, moon: moon2 } = present;
  const { always, day, night } = SCENES[condition];
  const evening = always.open ? blend(day, DUSK, warmth) : day;
  const scene = { ...NOTHING, ...always, ...blend(evening, night, darkness2) };
  return {
    ...scene,
    night: darkness2,
    sun,
    sunSize,
    moonSize,
    glow: scene.open ? evening.glow.map((value) => value * sunlight) : NOTHING.glow,
    stars: scene.stars * darkness2,
    moon: moon2 ?? [0, 0, 0],
    moonlight: moon2 ? scene.open * darkness2 : 0
  };
}

// src/sky-lightning.js
var STRIKE_EVERY = 5;
function numbers(seed) {
  let state = (seed * 7919 + 13) % 2147483647;
  return () => (state = state * 16807 % 2147483647) / 2147483647;
}
function stormAt(time) {
  const index = Math.floor(time / STRIKE_EVERY);
  const random = numbers(index + 11);
  const start = index * STRIKE_EVERY + 0.5 + 0.8 * random();
  let distant = 0;
  for (const sheet of [start + 1.6 + 0.6 * random(), start + 2.6 + 0.5 * random()]) {
    const since = time - sheet;
    if (since >= 0) distant = 1.3 * (1 - Math.exp(-since / 0.05)) * Math.exp(-since / 0.24);
  }
  return { index, since: time - start, distant };
}
var NO_STRIKE = { index: 0, since: Infinity, distant: 0 };
var strikeNear = (time) => Math.floor((time + 1.6) / STRIKE_EVERY);
var distantNear = (time) => Math.floor((time - 0.8) / STRIKE_EVERY);
var stillStrike = (time) => ({ index: strikeNear(time), since: 0.11, distant: 0 });
var LEADER = 0.09;
var LENGTH = 1.6;
function strikeLight(since) {
  if (since < 0 || since > LENGTH) return { reveal: 1, sky: 0, main: 0, branches: 0 };
  if (since < LEADER) {
    const part = since / LEADER;
    return { reveal: 1 - part * 1.05, sky: 0.12 * part, main: 0.1, branches: 0.28 };
  }
  const time = since - LEADER;
  const pulse = (start, power, fall) => time < start ? 0 : power * Math.exp(-(time - start) / fall);
  return {
    reveal: -0.1,
    sky: pulse(0, 1, 0.15) + pulse(0.26, 0.45, 0.28),
    main: pulse(0, 1, 0.12) + pulse(0.26, 0.6, 0.2) + pulse(0, 0.05, 0.4),
    branches: pulse(0, 1, 0.09) + pulse(0.26, 0.12, 0.1)
  };
}
function distantPlace(index) {
  const random = numbers(index + 211);
  return [random(), 0.4 + 0.5 * random()];
}
var unitOf = (width, height) => Math.min(height, width * 1.2);
function channelOf(index, { width, height, focal }) {
  const random = numbers((index + 3) * 17 + 5);
  random();
  const distance = 0.98 + 0.5 * random();
  const half = 0.5 * width / unitOf(width, height) * (distance / focal);
  const x = (random() - 0.5) * 1.15 * half;
  return { top: [x, 1, distance], base: [x + (random() - 0.5) * 0.12, 0.45, distance] };
}
function fractal(from, to, roughness, random, depth) {
  let points = [from, to];
  let rough = roughness;
  for (let round = 0; round < depth; round += 1) {
    const finer = [points[0]];
    for (let i = 1; i < points.length; i += 1) {
      const [one, other] = [points[i - 1], points[i]];
      const [dx, dy] = [other[0] - one[0], other[1] - one[1]];
      const aside = (random() + random() - 1) * rough;
      const along = 0.35 + 0.3 * random();
      finer.push([one[0] + dx * along - dy * aside, one[1] + dy * along + dx * aside], other);
    }
    points = finer;
    rough *= 0.93;
  }
  return points;
}
var kinked = (points, much, random) => points.map(
  ([x, y], index) => index === 0 || index === points.length - 1 ? [x, y] : [x + (random() - 0.5) * much, y + (random() - 0.5) * much * 0.5]
);
function strikePaths(from, edge, random) {
  const foot = Math.max(-edge, Math.min(edge, from[0] + (random() - 0.5) * 0.42));
  const lean = foot - from[0];
  const main = kinked(
    fractal([from[0], from[1]], [foot, -0.05], 0.18, random, 8),
    6e-3,
    random
  ).map(([x, y]) => [
    Math.abs(x) > edge ? Math.sign(x) * (edge + (Math.abs(x) - edge) * 0.25) : x,
    y
  ]);
  const branches = [];
  const grow = (start, level2, length, width, side2) => {
    const angle = side2 * (0.32 + 0.5 * random()) + lean * 0.4;
    const end2 = [
      start[0] + Math.sin(angle) * length,
      Math.max(0.02, start[1] - Math.cos(angle) * length)
    ];
    const points = kinked(fractal(start, end2, 0.27, random, 7 - level2), 5e-3, random);
    branches.push({ points, width, level: level2 });
    for (let i = 0; i < [0, 5, 3, 1, 0][level2]; i += 1) {
      const next = points[Math.floor(points.length * (0.15 + 0.7 * random()))];
      const nextLength = length * (0.25 + 0.3 * random());
      grow(next, level2 + 1, nextLength, width * 0.62, random() < 0.72 ? side2 : -side2);
    }
  };
  const count = 6 + Math.floor(random() * 4);
  let side = random() < 0.5 ? -1 : 1;
  for (let i = 0; i < count; i += 1) {
    const start = main[Math.floor(main.length * (0.22 + 0.6 * (i + 0.8 * random()) / count))];
    grow(start, 1, start[1] * (0.22 + 0.5 * random() ** 1.6), 1, side);
    if (random() < 0.7) side = -side;
  }
  return { main, branches };
}
var GLOWS = [
  { shrink: 4, width: 5, alpha: 0.5 },
  { shrink: 12, width: 12, alpha: 0.3 },
  { shrink: 32, width: 32, alpha: 0.3 }
];
function drawStrike(canvas, index, view) {
  const { width: w, height: h, focal, horizon } = view;
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  const seed = index + 3;
  const random = numbers(seed * 31 + 7);
  const unit = unitOf(w, h);
  const { top } = channelOf(index, view);
  const distance = top[2];
  const scale = (1.4 / distance) ** 0.8 * Math.min(w, h) / 400;
  const { main, branches } = strikePaths(top, 0.44 * w / unit * (distance / focal), random);
  const onScreen = ([x, y]) => [
    w / 2 + x * focal / distance * unit,
    h / 2 - (y * focal / distance - horizon) * unit
  ];
  const stroke = (context, points, widthAt, colorAt, step = 5) => {
    const seen = points.map(onScreen);
    for (let i = 0; i < seen.length - 1; i += step) {
      const part = i / seen.length;
      context.strokeStyle = colorAt(part);
      context.lineWidth = Math.max(0.55, widthAt(part) * scale);
      context.beginPath();
      context.moveTo(...seen[i]);
      for (const point of seen.slice(i + 1, i + step + 1)) context.lineTo(...point);
      context.stroke();
    }
  };
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "lighter";
  g.imageSmoothingQuality = "high";
  const small = document.createElement("canvas");
  for (const { shrink, width, alpha } of GLOWS) {
    small.width = Math.ceil(w / shrink);
    small.height = Math.ceil(h / shrink);
    const context = small.getContext("2d");
    context.scale(1 / shrink, 1 / shrink);
    context.lineCap = context.lineJoin = "round";
    context.globalCompositeOperation = "lighten";
    for (const { points, level: level2 } of branches) {
      if (level2 > 2) continue;
      const color = (part) => `rgb(0,0,${Math.round(75 * (1 - part))})`;
      stroke(context, points, () => width * 0.3, color);
    }
    const blue = () => "rgb(0,0,255)";
    stroke(context, main, () => width, blue);
    g.globalAlpha = alpha / 16;
    for (let copy = 0; copy < 16; copy += 1) {
      const angle = copy * 2.4;
      const radius = Math.sqrt(copy / 16) * width * 1.5 * Math.min(w, h) / 400;
      const [x, y] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
      g.drawImage(small, x, y, small.width * shrink, small.height * shrink);
    }
  }
  g.globalAlpha = 1;
  g.lineCap = g.lineJoin = "round";
  g.globalCompositeOperation = "lighten";
  for (const { points, width, level: level2 } of branches) {
    const green = (part) => `rgb(0,${Math.round([0, 205, 150, 110, 80][level2] * (1 - 0.75 * part))},0)`;
    stroke(g, points, (part) => width * (1 - 0.65 * part), green, 3);
  }
  const bright = (part) => 0.8 + 0.2 * Math.sin(part * 23 + seed) * Math.sin(part * 57 + seed * 2);
  const faintRed = (part) => `rgb(${Math.round(85 * bright(part))},0,0)`;
  g.globalCompositeOperation = "lighter";
  stroke(g, main, () => 2.6, faintRed);
  const red = () => "rgb(205,0,0)";
  stroke(g, main, (part) => 1.25 * bright(part), red);
}

// src/sky-shaders.js
var HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
`;
var WIDER = "#define WIDER 1.08\n";
var TURNS = `const mat3 R1 = mat3(.36, .48, -.80, -.80, .60, .0, .48, .64, .60);
const mat3 R2 = mat3(.0, .80, .60, -.80, .36, -.48, -.60, -.48, .64);
`;
var VERTEX = `#version 300 es
in vec2 corner;
void main() {
  gl_Position = vec4(corner, 0., 1.);
}`;
var NOISE = `${HEAD}uniform float z;
out vec4 o;
uniform float size;
uvec3 h3(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}
vec3 hash(vec3 p, float n) {
  return vec3(h3(uvec3(mod(p, n)) + uvec3(n * 7.))) / 4294967295.;
}
float worley(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p);
  float m = 9.;
  for (int x = -1; x < 2; x++)
    for (int y = -1; y < 2; y++)
      for (int k = -1; k < 2; k++) {
        vec3 g = vec3(x, y, k);
        vec3 r = g + hash(i + g, n) - f;
        m = min(m, dot(r, r));
      }
  return 1. - clamp(sqrt(m), 0., 1.);
}
float grad(vec3 i, vec3 f, vec3 c, float n) {
  return dot(hash(i + c, n) * 2. - 1., f - c);
}
float perlin(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 e = vec2(0, 1);
  return mix(mix(mix(grad(i, f, e.xxx, n), grad(i, f, e.yxx, n), u.x),
                 mix(grad(i, f, e.xyx, n), grad(i, f, e.yyx, n), u.x), u.y),
             mix(mix(grad(i, f, e.xxy, n), grad(i, f, e.yxy, n), u.x),
                 mix(grad(i, f, e.xyy, n), grad(i, f, e.yyy, n), u.x), u.y),
             u.z);
}
`;
var LUMPS = `
void main() {
  vec3 p = vec3(gl_FragCoord.xy, z) / size;
  float pf = 0., a = .5;
  for (float f = 3.; f < 49.; f *= 2.) {
    pf += a * perlin(p, f);
    a *= .5;
  }
  pf = clamp(.5 + pf * 1.05, 0., 1.);
  float w2 = worley(p, 8.) * .625 + worley(p, 16.) * .25 + worley(p, 32.) * .125;
  o = vec4(balls(p, 5.), balls(p + .37, 9.), w2, pf);
}`;
var FAIR_NOISE = `${NOISE}// Domes of very different sizes; where two meet there is a sharp seam.
float balls(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p);
  float s = 0.;
  for (int x = -1; x < 2; x++)
    for (int y = -1; y < 2; y++)
      for (int k = -1; k < 2; k++) {
        vec3 g = vec3(x, y, k);
        vec3 h = hash(i + g, n);
        vec3 h2 = hash(i + g + vec3(3., 1., 2.), n);
        float r = mix(.45, 1.05, h2.x);
        vec3 d = (g + .12 + h * .76 - f) / r;
        s = max(s, sqrt(max(0., 1. - dot(d, d))) * r);
      }
  return clamp(s * .95, 0., 1.);
}${LUMPS}`;
var STORM_NOISE = `${NOISE}// Balls of very different sizes that grow into each other; some places have none.
float balls(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p);
  float s = 0.;
  for (int x = -1; x < 2; x++)
    for (int y = -1; y < 2; y++)
      for (int k = -1; k < 2; k++) {
        vec3 g = vec3(x, y, k);
        vec3 h = hash(i + g, n);
        vec3 h2 = hash(i + g + vec3(3., 1., 2.), n);
        float r = mix(.35, 1.0, h2.x * h2.x) * step(.22, h2.y);
        if (r > 0.) {
          float v = max(0., 1. - length(g + .15 + h * .7 - f) / r) * r;
          s += v * v * v * v * v * v;
        }
      }
  return clamp(pow(s, 1. / 6.) * 1.25, 0., 1.);
}${LUMPS}`;
var DETAIL_NOISE = `${NOISE}float fbm(vec3 p, float f) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) {
    s += a * perlin(p, f);
    f *= 2.;
    a *= .53;
  }
  return clamp(.5 + s * 1.05, 0., 1.);
}
void main() {
  vec3 p = vec3(gl_FragCoord.xy, z) / size;
  float w = worley(p, 5.) * .55 + worley(p, 11.) * .29 + worley(p, 23.) * .16;
  o = vec4(fbm(p, 4.), fbm(p + .37, 4.), w, fbm(p + .71, 7.));
}`;
var CLOUDS = `${HEAD}${WIDER}${TURNS}uniform sampler3D N, M;
uniform vec2 res;
uniform float time;
uniform float speed, gap, open, heavy;
uniform vec3 sunDir, sunCol, ambTop, ambLow, haze;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
vec3 W;
// Every octave is turned differently and has a scale that never lines up with the others.

float dens(vec3 p, bool fine) {
  vec3 q = (p + W) * vec3(.72, 1.12, .8);
  vec3 w1 = texture(N, R1 * q * .031 + .17).rga - .5;
  q += vec3(w1.z, w1.x * .6, w1.z) * 2.1;
  float a = texture(N, R2 * q * .047).a, m = texture(N, R1 * q * .113 + .41).a;
  float bill = 1. - abs(2. * m - 1.);
  float f = a * 1.35 + m * .38 + bill * .30;
  if (fine) {
    vec3 q2 = q + vec3(m - .5, a - .5, .0) * .9;
    float n = texture(N, R2 * q2 * .29 + vec3(0., 0., time * .004)).a;
    f += (n - .5) * .62 + (1. - abs(2. * n - 1.) - .6) * .24;
    float e = texture(M, R1 * q2 * .40 + vec3(0., time * .004, 0.)).x;
    f += (e - .5) * .36 + (1. - abs(2. * e - 1.) - .6) * .10;
    float g = texture(M, R2 * q2 * .93).x;
    f += (g - .5) * .15;
  }
  float d = (f - 1.08 - gap * .35 + (p.z - 1.75) * .36) * 5.5;
  return clamp(d, 0., 1.) * (1. - open * smoothstep(1.9, 2.6, p.z));
}
// How full the cloud is at a place, not cut off inside it: its slope tells which way a surface faces.
float body(vec3 p) {
  vec3 q = (p + W) * vec3(.72, 1.12, .8);
  vec3 w1 = texture(N, R1 * q * .031 + .17).rga - .5;
  q += vec3(w1.z, w1.x * .6, w1.z) * 2.1;
  float a = texture(N, R2 * q * .047).a, m = texture(N, R1 * q * .113 + .41).a;
  vec3 q2 = q + vec3(m - .5, a - .5, .0) * .9;
  float n = texture(N, R2 * q2 * .29).a, e = texture(M, R1 * q2 * .40).x;
  return a * 1.35 + m * .38 + (1. - abs(2. * m - 1.)) * .30 + (n - .5) * .62 +
         (1. - abs(2. * n - 1.)) * .24 + (e - .5) * .36;
}
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}
void main() {
  W = vec3(time * .035, time * -.006, time * .02) * speed;
  vec2 uv = (gl_FragCoord.xy - .5 * res) * WIDER / min(res.y, res.x * 1.2);
  vec3 col = vec3(0.);
  float tr = 1.;
  const int S = 28;
  float t = .55, dt = 3.3 / float(S), nearness = 0.;
  t += dt * fract(ign(gl_FragCoord.xy));
  float up = smoothstep(-.6, .6, uv.y);
  // Whole parts of a storm are darker than others.
  float gloom =
      mix(mix(.62, 1.15,
              smoothstep(.36, .64, texture(N, R2 * (vec3(uv * vec2(1., 1.5), 0.) + W) * .075).a)),
          1., open);
  for (int i = 0; i < S; i++) {
    vec3 p = vec3(0.);
    p.xy = uv * 1.9 * (.75 + .25 * t);
    p.z = t;
    float d = dens(p, true);
    if (d > .01) {
      float sh = dens(p + sunDir * .07, true) * .9 + dens(p + sunDir * .2, true) * 1.3 +
                 dens(p + sunDir * .65, false) * 1.6 + dens(p + sunDir * 1.2, false) * 1.4;
      float ao = dens(p + vec3(0., .0, -.22), true);
      vec3 c = mix(ambLow, ambTop, up) * (1. - .75 * ao) +
               sunCol * 1.25 * gloom * (exp(-sh * 1.35) + .07 * exp(-sh * .35)) * (.55 + .45 * up);
      if (heavy > 0.) {
        vec3 u = vec3(-.08, .19, -.07);
        float k = body(p + u) - body(p - u), k2 = body(p + u * .3) - body(p - u * .3);
        c *= clamp(1. - k * 2.3 - k2 * 2.9, .26, 2.3);
      }
      c *= mix(1., (.62 + .38 * gloom) * (1. - .38 * smoothstep(.45, 1., up)), heavy);
      float far = smoothstep(1.2, 3.6, t);
      c = mix(c, haze, far * mix(.5, .28, heavy));
      float a = 1. - exp(-d * dt * 16.);
      nearness += tr * a / (.75 + .25 * t);
      col += tr * a * c;
      tr *= 1. - a;
      if (tr < .02)
        break;
    }
    t += dt;
  }
  o0 = vec4(sqrt(clamp(col, 0., 1.)), tr);
  o1 = vec4(0., 0., (nearness + tr * .8) * .75, 1.);
}`;
var STORM = `${HEAD}${WIDER}${TURNS}uniform sampler3D N;
uniform vec2 res;
uniform float time, horizon, focal, puff, shade, flash;
uniform vec3 L1, L2, L3, sunDir, sunCol, ambTop, ambLow, haze;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;

vec3 W;
// x: density, y: how far the cloud hangs down here
vec4 T(vec3 p) {
  p = p * 96. - .5;
  vec3 i = floor(p), f = p - i;
  return texture(N, (i + f * f * (3. - 2. * f) + .5) / 96.);
}
vec4 dens(vec3 p, bool fine) {
  float fold = 0.;
  vec3 s = (vec3(p.x, p.y * 1.1, p.z) + W) * (.75 + focal * .8);
  float a = texture(N, R2 * (vec3(p.x, p.y * .4, p.z) + W) * .085).a,
        m = texture(N, R1 * s * .14 + .4).a, n = texture(N, R2 * s * .33 + .7).a;
  vec3 b = s + vec3(m - .5, a - .5, n - .5) * .8 + vec3(n - .5, 0., m - .5) * .35;
  b.y -= time * .10;
  float v = T(b * mix(.185, .155, puff) + .3).r, v2 = T(R1 * b * .34).g;
  float hang = clamp((a - .42) * 1.75, -.12, .3) + v * mix(.72, 1.0, puff) +
               v2 * mix(.34, .42, puff) * (.4 + v) - puff * .22;
  if (fine) {
    vec3 c = b + vec3(n - .5, .5 - n, m - .5) * .3;
    float e = texture(N, R1 * c * .62 + vec3(0., time * .006, 0.)).a,
          f = texture(N, R2 * c * 1.35).a, g = texture(N, R1 * c * 2.9).a;
    float k = texture(N, R2 * c * 6.1).a;
    fold = (.55 - 2. * abs(e - .5) * 2.) * .09 + (.55 - 2. * abs(f - .5) * 2.) * .08 +
           (g - .5) * .16 + (k - .5) * .10;
    // Heads like a cauliflower: small balls sitting on the big ones, with dark seams between them.
    if (puff > 0.) {
      float u = texture(N, R2 * c * .78 + .2).r, u2 = texture(N, R1 * c * 1.25 + .6).g;
      fold = mix(fold, (u - .42) * .20 + (u2 - .42) * .12 + (g - .5) * .10 + (k - .5) * .07, puff);
    }
    hang += fold;
  }
  float inside = p.y - 1.32 + hang;
  return vec4(clamp(inside * 12., 0., 1.), hang, fold, inside);
}
float lamp(vec3 p, vec3 l) {
  vec3 v = l - p;
  float r = length(v);
  v /= r;
  float s = dens(p + v * .08, true).x + dens(p + v * min(.25, r), false).x * 1.4 +
            dens(p + v * min(.6, r), false).x * 1.8;
  return exp(-s * .95) / (.10 + r * r * 1.9);
}
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}
void main() {
  W = vec3(time * .05, 0., time * .035);
  vec2 uv = (gl_FragCoord.xy - .5 * res) * WIDER / min(res.y, res.x * 1.2);
  vec3 rd = normalize(vec3(uv.x, uv.y + horizon, focal));
  vec3 col = vec3(0.);
  float tr = 1.;
  vec2 li = vec2(0.);
  o1 = vec4(0.);
  float height = 0.;
  float t = .28 / max(rd.y, .012), end = min(1.6 / rd.y, t + 34.);
  const int S = 46;
  float dt;
  t += .02 * ign(gl_FragCoord.xy);
  if (rd.y > .006)
    for (int i = 0; i < S; i++) {
      vec3 p = rd * t;
      vec4 h = dens(p, true);
      // Long steps far from the cloud, short ones close to it, or its edge would look like a comb.
      dt = h.w < 0. ? clamp(-h.w * .42, .010 * t + .004, .5 + .12 * t)
                    : min(.03 + .012 * t, .09 + .02 * t) * (tr < .5 ? 1.6 : 1.);
      if (t > end)
        break;
      if (h.x > .01) {
        vec4 near = dens(p + sunDir * .17, true);
        float sh = dens(p + sunDir * .06, true).x * .8 + near.x * 1.2 +
                   dens(p + sunDir * .42, false).x * 1.5 + dens(p + sunDir * .95, false).x * 1.5;
        // Folds between the pouches are nearly black.
        float open = smoothstep(.0, .85, h.y);
        vec3 c = mix(ambLow, ambTop, mix(open * open, .35 + .65 * open, puff)) +
                 sunCol * (exp(-sh * shade) + .06 * exp(-sh * .3)) *
                     mix(.25 + .75 * open, .5 + .5 * open, puff);
        c *= clamp(.85 + h.z * (5. + puff * 2.5), .3 + puff * .25, 1.6);
        // Round bodies stay round in the shade too: brighter where they turn to the light.
        float turn = smoothstep(-.10, .17, h.w - near.w);
        c *= mix(1., .62 + .95 * turn, puff);
        c *= 1. + puff * (1. - open) *
                      clamp((texture(N, R1 * (p + W) * 1.1).a - .5) * 2.6 +
                                (texture(N, R2 * (p + W) * 2.7).a - .5) * 1.3,
                            -.45, .7);
        c += puff * ambTop * turn * turn * 1.1;
        c *= 1. - puff * .38 * smoothstep(.30, .66, rd.y);
        float fog = 1. - exp(-t * t * .020);
        c = mix(c, haze, fog);
        float a = 1. - exp(-h.x * min(dt, .25) * 20.);
        col += tr * a * c;
        if (flash > 0.)
          li += tr * a * (1. - fog * .7) * clamp(.85 + h.z * 3.5, .4, 1.4) *
                vec2(lamp(p, L1 + (L3 - L1) *
                                      clamp(dot(p - L1, L3 - L1) / dot(L3 - L1, L3 - L1), 0., 1.)),
                     lamp(p, L2));
        height += tr * a * p.y;
        tr *= 1. - a;
        if (tr < .02)
          break;
      }
      t += dt;
    }
  height += tr * 1.5;
  float low = smoothstep(.006, .030,
                         rd.y + (texture(N, vec3(uv * vec2(.5, .1) + W.xy * .1, .3)).a - .5) * .02);
  tr = mix(1., tr, low);
  col *= low;
  li *= low;
  o0 = vec4(sqrt(clamp(col, 0., 1.)), tr);
  o1 = vec4(sqrt(clamp(li * .25, 0., 1.)), height / 1.5, 1.);
}`;
var STAR_VERTEX = `${HEAD}layout(location = 0) in vec3 place;
layout(location = 1) in vec2 kind;
uniform vec3 right, up, away;
uniform vec2 res;
out vec4 light;
out float halo;
void main() {
  float unit = min(res.x, res.y);
  // A long card shows more of the sky, but not what is behind the viewer.
  float zoom = max(unit * 1.8, max(res.x, res.y) * .42);
  vec3 v = vec3(dot(place, right), dot(place, up), dot(place, away));
  vec2 p = v.xy / (1. + v.z) * zoom / res * 2.;
  float bright = pow(10., -.248 * (kind.x - 2.));
  float warm = clamp((kind.y + .2) / 1.8, 0., 1.);
  vec3 tint = vec3(.67 + .33 * min(1., warm * 2.2),
                   .78 + .16 * min(1., warm * 2.) - .36 * max(0., warm - .5),
                   1. - .78 * max(0., warm - .25));
  light = vec4(tint, min(1., .28 + .66 * bright));
  halo = .22 * smoothstep(1.7, .6, kind.x);
  float radius = max(1., unit / 420.) * (.62 + .62 * min(2.6, bright)) * 1.7;
  gl_PointSize = 2. * radius * (halo > 0. ? 3.2 : 1.) + 1.;
  halo = halo > 0. ? halo : -1.;
  gl_Position = vec4(v.z < -.5 ? vec2(9.) : p, 0., 1.);
}`;
var STAR = `${HEAD}in vec4 light;
in float halo;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float core = d * (halo > 0. ? 3.2 : 1.);
  float a = light.a * exp(-core * core * 3.2);
  if (halo > 0.)
    a += halo * (1. - smoothstep(0., 1., d));
  o = vec4(light.rgb * a * step(d, 1.), 1.);
}`;
var FINAL = `${HEAD}${WIDER}uniform sampler2D C0, C1, D0, D1, BT;
uniform float mixed, mixedLight, horizon, focal, boltAt;
uniform vec2 moveC, moveD;
uniform vec2 past;
uniform vec2 res;
uniform float time, quick, night, rain, wind;
uniform vec4 fl;
uniform float reveal;
uniform vec3 skyTop, skyLow, haze, glow;
uniform vec2 sun;
out vec4 o;
uint scramble(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return v.x;
}
float h2(vec2 p) {
  return float(scramble(floatBitsToUint(p + vec2(.5, .25))) >> 8u) / 16777216.;
}
float h1(float n) {
  return h2(vec2(n, 7.));
}
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x),
             f.y);
}
float streaks(vec2 p, float s, float speed, float len, float seed) {
  p.x += p.y * wind;
  p *= s;
  float c = floor(p.x);
  float r = h1(c + seed);
  float y = p.y * len + quick * speed * (.8 + .4 * r) + r * 37.;
  float k = h2(vec2(c, floor(y) + seed));
  float f = fract(y);
  float x = abs(fract(p.x) - .5 - (k - .5) * .6);
  return smoothstep(.055, .0, x) * smoothstep(0., .75, f) * smoothstep(1., .93, f) * step(.45, k) *
         (.4 + .6 * k);
}
uniform float snow, ice, gust, mist, dust, stars;
uniform float moonlight;
uniform vec3 moon;
float fb(vec2 p) {
  return vn(p) * .5 + vn(p * 2.03 + 7.1) * .27 + vn(p * 4.1 + 3.7) * .15 + vn(p * 8.3 + 1.9) * .08;
}
uniform sampler2D STARS;
// The air makes the stars twinkle.
vec3 starry(vec2 q, vec2 p) {
  vec3 c = texture(STARS, q).rgb;
  return c * c * 2.2 * (.62 + .66 * vn(p * 34. + vec2(quick * 1.9, -quick * 1.3)));
}
uniform sampler2D MOON;
uniform float moonSize, sunSize;
// The moon with its real surface and phase, shining into the air around it. A veil of clouds
// spreads its light, so its edge and its seas get blurred too.
vec3 lunar(vec2 p, float veil) {
  float m = min(res.x, res.y), R = .1 * moonSize;
  vec2 d = (p - moon.xy) * res / m;
  float phase = moon.z * 6.2832, l = length(d);
  float full = .5 - .5 * cos(phase), whole = full * full;
  // The light comes from the part that the sun shines on.
  vec2 e = d - vec2(sin(phase) * R * .75 * (1. - whole), 0.);
  float v = length(e * vec2(mix(1.25, 1., full), mix(.8, 1., full))) - R * mix(.35, 1., whole);
  float w = .9 * R * (1. - whole), x = .5 * (v + sqrt(v * v + w * w)) / .062;
  vec3 c = vec3(.62, .72, .95) * (.25 + .75 * full) *
           (.30 * exp(-x * 2.6) + .10 * exp(-x * .75) + .022 / (.35 + x * x * .10));
  float soft = 1.2 / (R * m) + .45 * veil;
  if (l > R * (1. + soft))
    return c;
  e = d / R;
  float z = sqrt(max(0., 1. - dot(e, e)));
  // It leans to the left when it rises and to the right when it sets.
  float a = (moon.x - .5) * 1.5;
  vec2 k = mat2(cos(a), sin(a), -sin(a), cos(a)) * e;
  float s = pow(texture(MOON, k * vec2(.5, -.5) + .5, veil * 3.).r, 2.5) * 1.45;
  s = mix(s, .55, veil * .8) * mix(1., .3 + .7 * z, veil);
  a *= .6;
  k = mat2(cos(a), sin(a), -sin(a), cos(a)) * e;
  // Its dust sends the light back to where it came from, so the edge of the full moon is not dark.
  float lit = smoothstep(-.03, .42, dot(vec3(k, z), vec3(sin(phase), 0., -cos(phase))) + (s - .5) * .06);
  vec3 body = s * (lit * mix(1., .90 + .10 * z, full) * vec3(1.275, 1.231, 1.125) + vec3(.010, .013, .020)) +
              lit * vec3(.05, .055, .06);
  float air = mix(mix(.8, .10, min(lit * 2., 1.)), 1., veil);
  return mix(c, body + c * air, smoothstep(1. + soft, 1. - soft, l / R));
}
// Snowflakes near and far, swaying as they fall.
float flakes(vec2 p, float s, float v, float seed, float soft) {
  p.x += p.y * (wind * .8 + gust * .5) + sin(quick * .45 + seed + p.y * 3.) * .035;
  p *= s;
  p.y += quick * v;
  vec2 k = floor(p), f = fract(p) - .5;
  float a = h2(k + seed), b = h2(k + seed * 1.7 + 4.);
  vec2 o =
      (vec2(b, h2(k + seed + 21.)) - .5) * .56 + vec2(sin(quick * (.7 + a) + b * 40.), 0.) * .07;
  float r = .05 + .10 * a * b;
  vec2 d = f - o;
  return smoothstep(r, r * soft, length(d)) * step(.30, a) * (.5 + .5 * b);
}
// Small cubes of ice, tumbling: three faces of different brightness.
vec2 cubes(vec2 p, float s, float v, float seed) {
  p.x += p.y * wind * .8;
  p *= s;
  float col = floor(p.x);
  p.y += quick * v * (.85 + .3 * h1(col + seed));
  vec2 k = floor(p), f = fract(p) - .5;
  float a = h2(k + seed), b = h2(k + seed * 1.7 + 4.);
  if (a < .66)
    return vec2(0.);
  vec2 d = f - (vec2(b, h2(k + seed + 21.)) - .5) * .5;
  float t = quick * (3. + 5. * b) + a * 40., co = cos(t), si = sin(t);
  d = mat2(co, -si, si, co) * d;
  float r = .10 + .09 * b;
  d /= r;
  vec2 q = abs(d);
  float hex = max(q.x * .866 + q.y * .5, q.y);
  float inside = smoothstep(1., .86, hex);
  float an = atan(d.y, d.x) + 3.1416;
  float face = floor(mod(an / 2.0944 + .25, 3.));
  float edge = smoothstep(.12, .0, abs(fract(an / 2.0944 + .25) - .5) - .40);
  return vec2(inside, (face < .5    ? 1.
                       : face < 1.5 ? .62
                                    : .36) +
                          .25 * (1. - edge) + .35 * smoothstep(.72, .95, hex));
}
// Wind made visible: soft, long wisps that stream sideways, thicker and thinner, never a clean line.
float wisps(vec2 p, float s, float v, float seed) {
  p.y += .07 * sin(p.x * 1.3 + seed + quick * .22) + .03 * sin(p.x * 3.1 + seed * 2. - quick * .35);
  float x = p.x - quick * v;
  float a = vn(vec2(x * .85 + seed, p.y * s)), b = vn(vec2(x * 1.9 + seed * 3., p.y * s * 2.3)),
        c = vn(vec2(x * 4.3 + seed * 5., p.y * s * 4.1));
  float gate = smoothstep(.32, .80, vn(vec2(x * .55 + seed * 7., p.y * 2.1 + seed)));
  return smoothstep(.40, .92, a * .52 + b * .32 + c * .16) * gate;
}
vec3 tone(vec3 c) {
  return (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
}
// Where a point of the ceiling was some seconds ago.
vec2 drift(vec2 q, float s) {
  float m = min(res.y, res.x * 1.2);
  vec2 uv = (q - .5) * res / m;
  float y = max(uv.y + horizon, .03);
  vec3 p = vec3(uv.x, y, focal) / y;
  p.xz += vec2(.05, .035) * s;
  p /= max(p.z, .05) / focal;
  return q + (p.xy - vec2(uv.x, y)) * m / res;
}
void main() {
  vec2 q = gl_FragCoord.xy / res;
  float m = min(res.x, res.y);
  vec2 uv = (gl_FragCoord.xy - .5 * res) / m;
  // Two pictures of the clouds, both moved to where they are now, fade into each other.
  vec2 e = .95 * (1. - .2 * 4. * mixed * (1. - mixed)) / vec2(textureSize(C0, 0)),
       k0 = (q - .5) / WIDER + .5, kc, kd;
  if (horizon > 0.) {
    kc = (drift(q, past.x) - .5) / WIDER + .5;
    kd = (drift(q, past.y) - .5) / WIDER + .5;
  } else {
    // Near clouds move faster than far ones: how near each point is has been painted next to the light.
    kc = k0 + moveC * texture(C1, k0).b;
    kd = k0 + moveD * texture(D1, k0).b;
  }
  vec4 c0 = vec4(0.), d0 = vec4(0.);
  vec2 l = vec2(0.), l2 = vec2(0.);
  for (int i = 0; i < 4; i++) {
    vec2 k = e * vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.);
    c0 += texture(C0, kc + k) * .25;
    l += texture(C1, kc + k).rg * .25;
    d0 += texture(D0, kd + k) * .25;
    l2 += texture(D1, kd + k).rg * .25;
  }
  c0.rgb *= c0.rgb;
  d0.rgb *= d0.rgb;
  c0 = mix(c0, d0, mixed);
  l = mix(l * l, l2 * l2, mixedLight) * 4.;
  vec3 sky = mix(skyLow, skyTop, smoothstep(0., .8, q.y));
  float sd = length((q - sun) * res / m), sc = sd / sunSize;
  sky += glow * (.020 / (.035 + sd * sd * 3.2) + .0032 / (.0022 + sc * sc * 1.6) +
                 exp(-sc * sc * 620.) * 2.6 + exp(-sc * sc * 150.) * .9);
  if (stars > 0.) {
    float disc = length((q - moon.xy) * res / m);
    sky += starry(q, uv) * stars * smoothstep(.02, .35, q.y) *
           mix(1., smoothstep(.97, 1.03, disc / (.1 * moonSize)), step(.001, moonlight));
  }
  if (moonlight > 0.)
    sky += lunar(q, smoothstep(.15, .9, 1. - c0.a)) * moonlight;
  vec2 sv = (q - sun) * res / m;
  vec2 way = sv / max(length(sv), 1e-4);
  if (horizon > 0.) {
    float y = (q.y - .5) * res.y / min(res.y, res.x * 1.2) + horizon;
    sky = mix(skyLow, skyTop, smoothstep(0., .35, abs(y)));
  }
  vec3 c = sky * c0.a + c0.rgb + glow * (1. - c0.a) * c0.a * .35 / (.1 + sd * sd * 5.);
  if (moonlight > 0.) {
    // Thin clouds near the moon catch its light.
    float md = max(length((q - moon.xy) * res / m) - .1 * moonSize, 0.);
    c += moonlight * (.5 - .5 * cos(moon.z * 6.2832)) * vec3(.60, .70, .95) * (1. - c0.a) *
         (.1 + .9 * c0.a) * (.16 * exp(-md * 9.) + .07 * exp(-md * 3.));
  }
  if (glow.x > 0.) {
    float seen = 0.;
    for (int i = 0; i < 5; i++)
      seen += texture(C0, (sun - .5) / WIDER + .5 + vec2(i % 2, i / 2) * .03 - .03).a * .2;
    float ray = .55 + .45 * vn(way * 3.4 + 20. + quick * .03) +
                .35 * (vn(way * 9. + 40. - quick * .04) - .5);
    c += glow * (.12 + .88 * seen) *
         (.055 * ray / (.10 + sd * 1.5 + sd * sd * 3.) * (1. - smoothstep(.35, 1.1, sd)) +
          .35 * exp(-sc * sc * 90.));
  }
  vec3 b = texture(BT, vec2(q.x, 1. - q.y)).rgb;
  float show = smoothstep(reveal - .05, reveal, q.y);
  if (horizon > 0.) {
    float up = (q.y - .5) * res.y / min(res.y, res.x * 1.2) + horizon,
          hang = mix(texture(C1, kc).b, texture(D1, kd).b, mixed) * 1.5;
    float hid = smoothstep(.02, .30, boltAt - hang * focal / max(up, .03));
    float rise = up * boltAt / focal + (vn(q * vec2(9., 14.)) - .5) * .22;
    hid = max(hid, smoothstep(.50, .86, rise));
    b *= vec3(1. - hid, 1. - hid, 1. - .72 * hid);
  }
  vec3 blue = vec3(.50, .58, 1.), vio = vec3(.72, .66, 1.);
  if (horizon > 0.)
    l *= .5;
  l.x /= 1. + l.x * 1.6;
  c += mix(.6, 1., night) * l.x * fl.x * mix(vio, vec3(.86, .9, 1.), .45) +
       l.y / (1. + l.y * 1.9) * fl.y * vio * .8;
  c += (c0.rgb * .9 + .008) * fl.x * blue;
  // curtains of rain far away
  float cur = vn(vec2((uv.x + uv.y * wind) * 3. + time * .12, uv.y * .6 + time * .35)) *
              vn(vec2((uv.x + uv.y * wind) * 9. - time * .2, uv.y * 1.3 + time * .9));
  float low = smoothstep(.75, .0, q.y);
  c = mix(c, haze * (1. + fl.x * 5. + fl.y * 1.5),
          rain * low * (.25 + .6 * cur) * (horizon > 0. ? .5 : 1.));
  // mist: banks that drift slowly, thickest low down
  if (mist > 0.) {
    float a = fb(vec2(uv.x * 1.1 - time * .022, uv.y * 2.6 + time * .006)),
          b = fb(vec2(uv.x * 2.1 + time * .035, uv.y * 4.6) + 9.);
    float m2 = clamp(
        mist * (.80 + .34 * smoothstep(.85, .15, q.y) + (a - .5) * .75 + (b - .5) * .30), 0., .985);
    c = mix(c, haze * (1.02 + (a - .5) * .75 + (b - .5) * .38 + .20 * q.y), m2);
  }
  // dust: brown clouds of it race by near the ground
  if (dust > 0.) {
    float a = fb(vec2(uv.x * .9 - time * .16, uv.y * 2.2 + .3 * sin(uv.x * 1.3 + time * .1))),
          b = fb(vec2(uv.x * 2.3 - time * .36, uv.y * 4.4 + a * 1.4) + 5.);
    float m2 = clamp(
        dust * (.52 + .55 * smoothstep(.95, .1, q.y) + (a - .5) * 1.0 + (b - .5) * .55), 0., .97);
    c = mix(c, haze * (.72 + a * .55 + b * .35), m2);
    vec2 p = vec2(uv.x - quick * .55, uv.y + .02 * sin(uv.x * 7. + quick));
    vec2 k = floor(p * 46.), f = fract(p * 46.) - .5;
    float g = h2(k);
    c += dust * step(.93, g) *
         smoothstep(.20, .02,
                    length((f - (vec2(h2(k + 3.), h2(k + 8.)) - .5) * .5) * vec2(.45, 1.))) *
         haze * .9;
  }
  if (gust > 0.) {
    float w = wisps(uv, 11., .62, 3.) * .75 + wisps(uv + .31, 19., .95, 17.) * .55 +
              wisps(uv - .17, 6., .42, 29.) * .6;
    c += gust * .80 * w * mix(vec3(.30, .33, .36), vec3(.055, .065, .09), night) * (1. - .5 * dust);
  }
  // the flash itself
  float hal = b.b * b.b;
  c += show *
       (b.r * b.r * fl.z * vec3(1., .97, 1.) * 9. + b.g * b.g * fl.w * vec3(.80, .82, 1.) * 4.5 +
        hal * (fl.z * .8 + fl.w * .2) * vio * 2.4);
  // rain near the eye
  float r = streaks(uv + .3, 70., 6.4, .75, 3.) * .10 + streaks(uv, 46., 5.6, .62, 11.) * .15 +
            streaks(uv - .2, 27., 4.9, .5, 23.) * .2 + streaks(uv + .1, 13., 4.2, .36, 31.) * .13;
  r *= mix(1.4, 2.2, night);
  if (snow > 0.) {
    float f = flakes(uv + .17, 30., 1.5, 3., .3) * .55 + flakes(uv - .4, 21., 1.35, 11., .3) * .7 +
              flakes(uv + .6, 14., 1.15, 23., .35) * .85 + flakes(uv - .2, 8.5, .95, 31., .2) * .8 +
              flakes(uv + .35, 4.6, .72, 47., .0) * .34;
    c = mix(c, mix(vec3(.86, .90, .96), vec3(.25, .29, .39), night), clamp(snow * f, 0., .95));
  }
  if (ice > 0.) {
    vec3 lit = mix(vec3(.80, .90, 1.), vec3(.23, .28, .40), night);
    vec2 a = cubes(uv + .1, 24., 16., 3.);
    c = mix(c, lit * a.y, a.x * .6 * ice);
    a = cubes(uv - .33, 16., 12., 19.);
    c = mix(c, lit * a.y, a.x * .8 * ice);
    a = cubes(uv + .57, 10., 9., 37.);
    c = mix(c, lit * a.y, a.x * .92 * ice);
  }
  if (rain > 1.)
    r += (rain - 1.) *
         (streaks(uv + .45, 58., 7.4, .5, 41.) * .14 + streaks(uv - .37, 34., 6.6, .4, 53.) * .2 +
          streaks(uv + .73, 18., 5.8, .32, 61.) * .2);
  float amb = mix(.5, .12, night);
  c += rain * r * (amb * vec3(.8, .9, 1.) + (fl.x * 1.1 + fl.y * .3) * vec3(.75, .8, 1.));
  c *= 1. - .28 * pow(length(vec2(q.x - .5, (q.y - .6) * .8)) * 1.35, 2.2);
  c = tone(c * 1.15);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  c += (h2(gl_FragCoord.xy + fract(time) * 61.) - .5) / 160.;
  o = vec4(c, 1.);
}`;

// src/sky-stars.js
var CATALOG = "B0h+6BEzQkTmtSlCHpj6GjquYJx0qjx5kcaKNj0yTTivQD6C6zd39EEvp1FZB0hdXxGDr0oiJD9rCkrIA5Yaq04bstN5DFNIu4REp1MaDTE3F1bMJY9O8Fka5a/U2lztuVJpJ1+V6vRY1l9AfIgQrGIas9ytP2I7X5xzqmSMKGzUEGUpbEpC12kd0VDYLGs1ioWvr2zST7vTy20bzTnuCG0cAjo7KG4lWWL2nW45xTtP/m8gIez2vXArlDxF/XAeB1dvvXAkm4myTnEwUyQeRnJiTMSmz3Iv/3XWVnKcKUzi2nN1HpNZRXQoVllRrHSq+LuJw3Rb6z81P3U6UbPunnXDtEYQF3YySF0Rs3Y25dk3sHYm/RqHfXdyCUTA5nca6GTT83jCnBb+IHilOG7nG3ijwAe15nmY08kF23olhZbbzHqXfgHpKHouZgwXMnrQ0z1n8nohWZ5IaHrEQfISvnrTi7uqEXpCdCGYOXsyBxaHO3u7Dn5+FHw7FQpiVX0tYYcmu34w+FW/x34XCmOlrH5FK6aRJX81bGHswn/Y7I49TX84SdmcOH91NAeBT3+nZr9oSH/KBjuU/4AgogEuU4BYwpHQtIEhuqow4IEmlrPGz4GkypxcvYEjpZu3xIIiqXVKT4I1VZ0TJoKT2+fjDYPK47wdyYQhrASCxISe536CS4Q2Lrfj6YU4AfZ+J4XY807L1oYqTuMDWIZM7mOksoYkjN3FL4aYLvZiFYcyaCDABYjVRrEk8Yg2ipSAvYgg13fdHIk/oqsm5IksJzvw5olHfIGsuIklz4JV54knIsv71Yo4BqPO8oor36cJCYunYRRDHYtCYjwV0Iwm8z9VNIwqHYYZ34yLQg+1VIxCY5TfGYxsvZ9Yw4wgzTSkLo3H+3KBuo2MnIbHno0gzbqOy40gt03Vy43Uu8MO1o685NLtDo7JOK3O+o7Q766BVo6NTnJypY4caIf2/Y5Xojuw944dVI5gzI45YZ5x6Y5BEL1sBo+nuzbZ+I9CCrA4Ho+R8Lc9FI+msYJirZAfvrqNSZCRP6YcxpAcWzrP4pCDArJxLJBzlARck5FwDLFS2JEd+cRA3JGYWgJaFZEfrVbS3ZFgzqnNppFSoCnWLJFN1bnpsZHG/rrduZEkcSjmIZIpDotpD5KPXehS6ZJEHRVrqZJPqtJ3P5IyFUSpH5LUXaNrn5Iz9e1Dq5K9sR9Sx5I/Z8xw4pJYfk+oC5Mo9onjNZMmdqpH25MgSSpEOJMeb64D3JNQnOUq+JOF2iA+S5N6YGh+pJRNUPKAKpSH4UjTuJSrT4XG6JQxsuuN/5STUSoB7ZXRBzy7HZUjJ2hvIZWDCME31ZWUCI5q35aOy72Sx5Zloct/E5YzCBczMZZADXeTPpakr6MEZZY447N/ypYelul1y5Yqoic0Q5YmnEO51ZciNEt83pcqzYEx4Je3rzWgPZdoOog5oJcgCZvfNZdFIdBRJ5ifEtk365iBz0dXI5i8o25cOpjS5swmX5iVIsNOzJnQLl9cCJmUfXM66Zmtsnthp5kuA9x/vZmWZT6zzZql3F+PQ5pIF7VEsZrNAbjuIpo62p/KxJodvmNdMJrNjWXMr5vMArjDM5vCt0ZBw5so12WsSJti5bZpXJsmHsgL2psnfjb8OZsj5JyhpJtMhzPKCZxiTjaK4JzE67QvDZymMr7oy5ypTeKCKpyVVPwsbZyZzaPXxp0b7a1n+Z2TysPs+52QGOU6Y50ekUjlqJ1IWNfY/p0r3U8bw57Jd5Z62p6fuaBy3J7Ze8r4LZ4tZiial57R/gZmK56xP7nY3J4fYvTB6Z45ojc26Z8nHG2CnZ8rb6TsUp+ntjCYsp8qXHBBqZ8ppUKmH5/S2bm4sJ8jwAtNvqCK7CCfNqDLvoI0UKA6frcyw6Be1L9C8qCV58sX2aCnOy0lqKCO3XezFaAyblMK3aCsVhSJWaAjrzmh/KAaDUgiEqBet1pjVaCIM89hBKFSCKQowaEfpl0HCaF21pAq/6E9lTv4DaIitG3AqaLM44nHBKLPmezYUaLOwy9SFqJEtg8Vw6LMyiqREaIoeJNgxaIcL6K8tqKOY932VqKNCvI7D6IpGhSYKaNjsKoByqMdmL37JqN9U93noqNC82EUraMfom3uIKNRx8si+aMotW1ZPKQ1uwhNUaRtMgyu8aSmw1R+taQgwqLZLqSSCB2NBKQ7fZNFxKQh+GuTF6QvS7K8NqSOgBKW6aV7+Uq32KXfnniKLqW+WaDNOKWSzMRbv6UgTPPWt6U63EhJ0qUmPk7qHqVXgPMYXaWbHdVpG6XPjvOZIqWPsCdF8qaOUWfpDaZmHGpEs6Yr58jrLqYyQ8pS4qale+y3CKY7wS/5GqaXRVjrDKbGM3sz06aR0qgt+6YuBLxZ6qZM2S150KYnrj0o66Y8yJg7v6YgvsNIZqZj4tbuoqZ9dAOX86erRRiQt6cmxng466eh+bOKyqcdklJPIqePpWBQQqcz/pq2Kqe04KMCzafL4k1DF6c9i9hc7qeKbBFiRKiydzhg9qgmPT1v4KhiWX57AqhmzIMQq6i98A5+9KicYknCL6g8f1yUtaghdWUYx6hXlaZv2Ki63bqqqqgoOB5WJqgoaSSyDKiLjWyh7qiXEotim6ipd737pKimRBCUFamTvSjTIakrtlKbyqndX7RuxKm9rfWFO6kocX0qoqlCAtyGFKlcLy76FaqUm2WuWKpWNqiwFao5LsGPuaooy+/5/6pb86TuKKpS36Yg1qogHZaHWqotFN/MraqvxTPiB6oiFV1V0aogF9MQGqq1A/c64qqqkwbLS6senRRtt6uGxjXDOaulC2gZqKuXhX0xQ6uoIeeS6KtSeCNn4avTmr8hKauQY/ieBKuOUDRvA6sgXD8U7KtU81PxxquXCalMBqtBTsFzDatCgNQCCauI2yWz8qyK+ifpIawo6j9WTKyX4ODGPazT1SSwDawqjp2pAqwy2b76T6yoYOcsk6yXBfRX9azV0RN38aykkK7vGqxQoeKANaxZvWDFvayn2b3PA6w2UDsgqK1ydT6k4q2UIEUc9q0ngMtt4a2X88+/SK1BO/C2Rq01WR6aTq3bCSjgO61cvi6rGK2UOTxY/K0f6Vn/oq2jjlxmvq11hLP5rK3OYdxgFq0svuR84K2W6uukI61eOUzcnK2XPk8XJ62YEWkGU61PLXQ9ra2QppxOE602z92m8q0ysCEVP66UJXQdMK6akXhXLK5vJiI8165oklFP2q4iMKbSDq5Ntc0NS66Rwte7Qa6x/TAG1a6Sn29mra5Smaf6JK40A/xVQa6UsxXjA680WmPBM68563p/Ya/TKrDKAq80WbyyQK8gTm9T6K/EB5XMxK8c2J3YkK/B3CfepK+j4SdoLa80vy9yFq+RH1+4qq8ogHAWDa8jTHEvvK9QxoWQmq8iV8FyKK8wcsJj4q9GO9PQYq+LKC2GxLCevT0wuLBD7kP70LCISW3ExLA39IUkYrAmtIa9u7A3CaoGFrBiN8SdHrCnQsZo9LC2FwokNrA/dDHj67Ce4jofzrCjaa1xprCgnbANkbCOVb9iNLC5hO4N/rAsJihEIrAshF1Bv7A0GZX/wLAd/ZwL+LBYHarr1rAe/9NqAbBxrAGrv7CXLxQiG7AtYWmTJLCsH6J2u7AvLfdfwLCWXR9987GfoEn+3bHgjmJBA7EsioMQ/7E1rdRWMbGYFmdl/rG1EXlfs7EiMJCVyLGpOitsCLE15VmC+rEx/IRdubEf6aDWvbEkUaY067GXLa4hQbEjY7V+K7Iwhc7n5rJJ0OJhB7JpqQSTwrJEORD+urKT+x4ySrJ+IDFJ+7IdGlLmmbKZ3HYRrbKs4Kvv4rItHcAfBLI1KAxQsrImAFKS8rKYdFJI17JCR12IGbKef9/kObI18hXYZbIyhkbs5LKaNSwYQ7Mw2T/Lw7OlHWDCOrNgAWJeqLMgsc57wbMq6s7ixrMoFdgZQ7PDa/m847Oe8S4q0LPFfT4NN7OjqU1voLN+dlxZzrOQEoJbtrMiD6m20LMucNV4mbMv3+/WwrOY8PIkIbOdfCpVMrM0C+YdQLOKVhVc4rTNpEIt97S2AW/ll7RXJ49UTbRDb/gbrrRbb2ChorRAlnnPDrRczayi5LQ6bhJIR7QowjJs+7QjZkvtHLSMTU1a2rQjy5zayrQiAatcUrRnMq54ubSep8eOm7Sjj9q1KrRaUV4I2bWxf4E63bVTmcoxFbWe98ru97WeaRiZL7U08TX/VLWOo11yKLWXtYmYr7Ug+MCEA7WIPdvlD7Um4f+nCbVcxyxi9rVTfH0vCbXI0JnqSLVk9PDW/7UqnSHFRbZuoFjVk7ZbOl0GxLaJF3l7CLYsdpM3FrbK/Zi5yrYvEpx/urYjfPPj7LbPsDQBE7amDlHSJbbMwnki57ZIIINuoLbSR4P/pbYhGJ2Jzra6QrU+tbbDLpiQ97ZlkqFTwLYiHaNQrbY72u8lUraAagggIragMxlzn7Y1Whx2ALYdbSDH3rZCokkS77bAIGa1rLYxS3VE5rae1snNPba+D+HE57Yx7ePaG7ah5TsRDbeRqqiDGbfUNRE6OrdoMR06RbdlbFPKvrciIMX/ureWc8ytyLemkBz0x7eXVksE6rcnB1yMw7c9J2kf67eO+XB1kbfQmn34qbeMh6a+oremWsyyyrc2ffXRtbeSXxwAoLgsUS0TRLiQbECRDbhD7YBIDLiTftQfxbicjN4l2rjV9e96wrjPlzkF9biQJkVsHLgmkql56LiWh9123Lhd2/KPjbhHcPzpB7hlfSUxErihPCitIbgtB1wFCLgyOYEjpbhV26UZLLglParMJbit8OcQJLhcge0WNbjDx0xP/7gyi7k9NLgxhPxYPrgrvEC3ILmG2E+yLLlScasC8LlgBboB3rlO3gV/WLk/yygYzbmPqe0O9bmUoJeN8bm2P5jQQLk7IrFszrnMV+04ULlO5fH42bkodZOOz7rKHsjlHLpizjpdCLokxlTT37p6oG+fM7qNu7CtO7ox+PIeEbpknfQ+0rqRKyVLVLpcLS9aH7pA17Jdc7qMmNqWWLpGs+QUpLpjUx7jNbtUVChO37tdJVRbvLsl16s/zLsgea8M5rtIscNSZLspY8hT+bufSMmMqLsjscnjM7vQc90zK7ubGeNmN7s84fd+97vMkQPFpLtsXlKeKLuix4w0J7trypKI0btZoJUsArs+OqwxP7suU7L+krucz8vhy7tmvOepUrv/UuhXRbsmOQxNeburIRrrvLskLR2D7LsmQ4N4kLsmAIYpOrttP7Ayz7shsrzl7bs7Kfg487uheA0ln7xi1ivORrwxATFKDrxEMDEHOryn9jax87wfZVm8PLzNgImAx7xIOppzarzBFOjzVbxhWwxvQrwzvRLhDLyQiyNvw7x5AiaU4bwnhC2Zt7xRRzRLXbwxu1+tELxA1burybyeRcBeHrxbV+viWrxYMQsYC7yRUx05DrxRbi2BDLwtczGYEbw+LTJIILwn5YvSubwgS6OtvLwpy84AwbxVod2tFryaTvr4CLycWC8VILxMmGZecrzHfm9Q1LzBMroA1rxat9eMT7w99ONU6LyLceyoLrxhjvbNwrxcjiaRAL1s0Dh47b0aqHHPsb2YvX5R0L0o1admbb02NLCj6L2O0Ot/7L0qRfCD0r0zHfzZPL0qawq31r0jVxrmC70tCShoIr0npCgZy70uMy82Gb03/T+ZQL3cBV3IBL0fjnTOIr0053vX/r2UK35Mpr0jtIU56b1Z8pi1sL06edhp7r2Pjlz2q70mH5pYir20W6SQNL1R/Kun4r2FJtxy/r2RfSbFQ74s2zFW5L7SDzsmGr7/vEJ7Kb6YlF3z7L6MpGVMIL7MioD3pr5OcYynGL5g4ZOa0b4jg565wr4jCbnv7b42rE+NDL7AcYksu764/ZkvwL5dELiX2r6Ih8F3pr5JiMO3Mr6mjgZrL74m2wY4Kb6JpAyOTb5DSz2Po75IqkUR374aAVkKk76m4WIVr77SjGaYur5DpJXfv75uxKYkxL6/DLrTBb7G9sfiNL5FXMiRGb5B6udmGL6m6+8WQ77aESK+G76ZqjOEDL4zOEaBtb4wL0ooUr6HvlaCn74n8l02CL4uyoTBJ76jK6Oa1b6gELvDeb40IcSGqb7ElM2gNb6w/ueP0b4tnAV3p78stQcxr780pRdxDL+KbyV+Q7+7gCsNH7+cEjRV+L9MrzfN7b8pkD9izr8i+0kE6L8s3FbO+7+TaJYXxr8eMtEx/r8qWQCL97/V8UKVzr+U/k3o3L8lXHWfxL8+j8FFHb8iSdVlzr8jcIw2+L8x6tZIbb8t9/n54r/EMvvRyr8oNBTjvsDSziglXMDthjtYDcAiAD+DHMBtOkR1BsBIvFVIA8CvEmwPDsDDhKDxAsCZRbRMDsApEblP4sBZy9FVGcCA99GTGMCaiOPWtMBFLAruIMCQN1OH28Ar8Fbw5MAiIMp0ocBnTOqrssBQ3UiYtMCMpkyIKsCwbplwyMAgzLq4JMDBvL90KsBYL+MTMcAovfYEasCChPgW88AkrvhA0sChWUHFFMEivEZa5sGkE006wcG3M03x2sEh1VdDx8Gnv3VhHME3Rp6u2MG7QqhXCsFuUMDWAcE32+5yScGY2PnpIMFwNCj77sHSYi099cGE2jSXS8EwHc0NN8EjztUI2cHWk9lELcG3D90zFcFQ0t3u+MHWmgJg5cHWqAirCsHImS2brMGe4TEhxcFUfUP8UsE1uFCl4MFmWldJyMHRolhzzMFIIpsLucEgxc+vIsHICBK4B8K5Dx5u0sKUhTdP78IoH0L7E8IgOVyzBMKsBGD9xcJz/nAPr8LSznK+jsIfTHjd+sJHYbDQ4cI/bs0oZ8KwutBgCsKogBrJXsJBpynY+8J1sjcGBMKnlGGSSMJPaHfn38I0cIHCuMIigK8gvcIrAfTF0cIuWh3i5cJiniPZKMLNEzVpAsK7AkUv0sIh2UVQCsI0BVXAusIg6mDnmcJvYmTSJMKsMWYzScI1bX56wMKygJvUKcJWgJ/j+cJSk+ITDsJnwetkyMK58wfmQ8Ir0yqXqMLIWi/3FcJMgkhkA8KgFGx6/8IvKKSVrMJD9K7T48KWBvZfBcImhfac3sKLrhW3Y8NCoDAk1sOT0keaEsOn5kw/vsNSB1RZycMf/WuQMcNFk5wXF8MyJdGgRsNaROHW3MPS2edrKMNlz/yBAsNG7vyM68Mv/P/Io8MqTTzMBcMoMT4EscOeo10rsMMhYm4wscMo3X1vHMNpEpOMGMNlI9gdJ8OwteEC8MOPG+VV4cOLKOyc0cM3Iu3ZN8O83/FDPsO2QgO7M8M3vQxQKsOfEz4ZN8ORM2VyzcO//2bCqcMrY6epG8M41tVyX8O1Kt38tsNOmOag5MMgh++kpMMvAP/cUMOp2h0hKcShsY48qsQk744/pcSEu5gy7cQ/yqDlJcSu/8Fgv8SXh86Q6cQ6Zd35UMRoU+U+IcTUFvCkPMQpnAV0p8RB2wjEOcQkA0Ct+8SqT1HTzsQqu5fUSMRJEbrZ+MRYyr3d2MRuw91RM8QqkPd6RcRQkTjuLsSvO0a138QusGVW/sQ9FmYvM8SNIWYzYsSAeJ7cGsR6LKIr5MQrHqQrzMQiytTL2cTElPY7DcTOhPryEcSQqgCf58QtUSXMUsRjHjYazsSorkpAbMS690/iEMSyQ2kHTMQ2YabHwMQgVq4D3sR+cMH718SQdOdIZMShaO5xQcQoBu+URcQ7fh5NMcXNciqoqcXR0D7UJsUxKWETNsWaCXh6IMXY+5lowMUjrLuavsUwmt4bJsWGLOEBQ8XPmCZdx8WYL6+8E8UyN68H38VJyrx2ZcVdvMnYH8WAJ8wNx8WdLNTdIcUtoDsy+cUgMGmLvsWnaHLUqsXc2oy9q8Urz5MEW8XP26y62MUhELyV9MU/AfljIcVEWQcxv8aRnSeHy8ap9ChQZMY4GzpaBMYee1x2WsaoL2Ub/MZbJ26dssbSk3cuq8Zo0aipJMaBiKli3MYr5Me1N8ZEMdEC3cYqCP5x2MYy6S26RsY2lGuh7cYpwHTGy8aXYJ3bF8aTgaSIycYyXamzO8ZqV85pXMY18wD598aZCgNlNsY4MBR8BMaPAiK0N8aiak80RcYyT1Ug5sY7E6bZ8caWXNuSMcbREwo5U8eSpyo63scm4jVcHsdCAzu79ccYbmGj28fROnZRCsdTf3Y3qMeVg3uxs8cqP4iQsMcjt4nTrMcjnK869MdEFsDP+sdZ9cWAxMeV/8npBcdC3B8DHsc3aFIM2MfVGlQ7uscbGV3U9ceGzWJjy8dhF4fFx8cq6ZHlTMfVkp+4XMfREKnK28crTKvBrsdLlMVsqMcmGsmEU8eomv9bI8fQjClk3cckbTRGDsc6skBSHMdK9pKst8eSAKeFM8coU6cywcdbh7PW8MdierhxNMc2TcFIDMeRYs96AMdsnNujFMc+UPF8SMdLFPZjRsecDx33JsgmrzDgFMhMJTapFcgs9D5Ip8iY7E1YzMgoIFB21MiM9VAb2Mgnim/yrshhKIBNCcg+PavFusiMtAyUHciYexP58MhTSUfqDcgb5Emv48hXnU3L2MjRB10xHsgzAWHOnMgjQ3S8PMgu+obC9Miukodbu8ieEqecz8iS5MBn1sh/NsP52cjVNcRw88iPh9UHJ8hEHA2SIsibOSWfRcgoUC3uOMiXpjFiFshBGEH/6sg3gVfRGMhn8WFRWchYA8COF8ivMcWE68g64sfJN8hDa9D2YciBO+Cj0siLsxBMU8iVbxTfoMiPIhbN1sgiyB/HN8g4WV/ctcgm1maKBsi1tGpQC8jRjXH3LMiEWZA098jTy5DuRMg/Sa5Wkcjaq9FnKsiTtub09MhEavKF5ci6Zi+xFMmUvDhkOMlxelFV3MkoQlPMvcmajVUL/snGjnHGrMnOHYg/qsmbfOf8R8kmROslsMmckvsTxMk6+Dgi4skt23s38skre3wkz8krRLRuxMlehMdF88lWmNQE28l91+E/DslMV/SddsnAQPuX4sk08x+HDMknOSV+p8lbATQKFMnjUDYur8lnnzp3/snRJztFLclO0mN828nVIGR018mLS30y5smSyIvZu8kj6pRxpsmeUNTmC8mYMOPC0sk5Gfdr4Ml1Rw/PX8qbNDl2/8ohaD52NMrU1UGzssobVlfS7cqQ22SU4MqlRm+HL8pMD3DDmso2k3DZOMpIxYAsp8oqr4MFGcqXyY0OOcpRKqu9QMopSbhg/8qiled45cqJ4xm0RsrLt0mIEspSXleNw8pCqXWC/MrR0qt6wMpJQ6xRM8qYst5e88pSpgWsTMooIQ5XJso1ChuQ6spfaRyvw8o4jiNTXMoncSXd+Mop71bLqcpeqVx2vcpAdGAbX8rM8I1A5sp5GZfatMqQHamAHcrL97+C3sovOMvOxMovUdBzMMoj+N/UQsoqQev4/MooEPwHwMo6RU0evMop6X0LosrKIJQa08onNZg8SMpKdadU5MrPl6cwz8ojqdvPqspPpfjIX8qGlgVfu8s0Th5wlsu4aB534suNqD6cAsu8WkN7Ycs061RY1ctBV2fT3ssmLXJYpcskvHizNcs9RYSCSMuKeop7GMvPjI+K6cug4JNwMMvTW5nLrcuCPrmzoMuphLyCustcjc0VHsssvuZNV8tLmfbRI8uy2wcV8cuW/CC+T8uYPzzb9ctAakhNC8u+hGMp78uPuXrH+8vLqomW8svR57uxYMtdjMB/9Mtby8U4UMtv99WlysvAf9h8NctYAtkP7sstd9rz5stZHPPvdMuwSQCgk8uvbAlk/svN2BY9Ncs+LygUWct9GjDGFstDUjVf7stNkDuP98sZ1lZuSMs3u1eEzcsn3Gfz2MtmLW5iG8tfAIRZJMtmzI2xB8vWBJl1wMtRcJn52Mu067pN3ss0Qb6fx8tMFMjGpMtGde7XJ8sxn++aBsuamQJqHMzP9xQvIcxPBjSdM8y/V1nPu8wjuWM+qMyPYY2GoMwqHKklMsyWCbCv3MwmE75r08wvDMAlBswoDNj9I8wgaey7ZcyOce3bxcyBegcIR8wobwn1Vcxo0SKZ88xJgC5kQcww8y6IGMxBlzXp9cwi/kbAO8yu2WFoXsxj4WL4S8xGpGOQ8syNgnIOpswlMobTH8wz8YvZJszG6JYNbcy7iJjvMcycDp1OJczZYKArI8zJ663D18wzariMLswhs9fWQcw8zd5rPswlseOdxsw1Ke/wAcwhF/I3KcwxDzfvFcxRxzeFocyxcTjuzsyVpT9/JMwpZFWcpswhPGa4N8yVtXm78MzOWZre/Mx3gsQd48y1L9zQHcwvCd7ZQMxr1BRdvc2IuDceNs1F/EYc7M3EhUmP480drVCT6826o25uxc2gHXC5Ts1ot4Smt80kVJEKM81KL5dJI81oE6sSIM05l65yAc1Ua7OqQM07hrUQ+s3Gn8QzXM2orMlDZM2lyOAU5M1Dfu4qEc0lHfD88M0tffjuRM3Zwvzy5s2ExwnuUs2slQ/aP81cXhxO781fbh3qoM04PUw8yM0gn002383SI1mE0c3A4FxPtc0hTItaus01rKADQ81zSKJswc0gwq/lOs2zMbYE0M1MMch+Jc2qJcrH982cccrRy81aCBCkCM27rxczPs3GXRghMM1vcSO9BM12JS0HDc2CrTxAF80mrlEhys0fnVttrs2Ub3UWBc2kYn2dC81D2JjuFs2td7AoEM3I8bHUWs2ruLLZT81YJtUq282KZvLDxc2Zx/LEtM2ogvaPU80sHyKeaM42VCMgMM7H+U+f385KQWwkt84mz4zXys53I6OMps6wbr+lwc6otsPABM6NZcqOtc4t9wSV0c7VRCNY4M6MOEiXU846ZFxu1s6M6HB5as6Suo0Wos7GfZnhC84zvZx6C86VmK5xK86TurAQws43jrHORM7OEruWTc5ODr2C4c5h4cfhzc4hockE4M6/bs183M5rBNx5qc5fresdB87Cow4GQM6ethveB86KpiKYHc4xOi2U8c6mBE12wM4ywFyU6c6cNF8T2c5Ao2mI286qSXFz2c7V/3J2pc4j6dI25M6cL+YwNs6e8hm37s4vPzrZHs4kDD6MIs6Yxz530M4j/E133c4i738Aks4tcodlDs46t4pLK86mobSZW85inL9Wxc7Uvcdd9M6hzc1Z5c6X7dBcvM6gs/17Us6ixP8A+86P0/9oTs4rAQJA6s9jijO4NM/DvDmZAs8eJD7KEc8roVGiMM9b3lIIGs/APnB2tM9kWHEu7c//mn0Mx890jX5OpM8meongHc+Mk5gVjs9KSrbrEc8+DruaTc9LitKINM+RN95/0M+WpfHqNs8drPpWUs8mrgitR88pOQ9468+t4zwTAs+kPkpqP881A4kw0M8vM43jrM9jRqu3yc8joqsn5M8wuq9ync9qv9PMH88jId7+vs/H2ByGOM9sVTDw/8+2ljXN488tqDY4Gs90jkPc+8/TfEwL+s+YvUxLN8/Dh3FE6M+OdYcRrM8u2pBKNM9aLKAF9M8ymaKt089XD7IN58+gSLaZTM9hjtS+Sc8+m9rx+8+m3dtq/M/TifDWqM/TfPRmDM8yvhRS4NDBVEAZ8dAl40DS6NBGbURQRdDxXEtGutBAMVDkc9DVx2LDydCeSHae2dBXsoRZJtBOvJAlBdA1gZPnHdDBVZ2DztAzTaR88dBfN8HvwtBMnMPiHtDRpcVvv9AodslPR9CMUN2JI9ComCzyxNBTvC3wHNBMTC6cMNCRNDVINdA2AlEgttC7UFKQUtA8SVXT+tCqdl+1rNAggmde3tBnEnva1tBomnywqNCh6IKsIdCSMYm7JtB2zIpET9BXQ5cT6dDaZ57E/NCVTKH5ItBdzazZ8dA7OtEe9tAtpdajtdDRAtfOM9Ak69fCM9BBud1XMNCzVPgi9dDTJ/1KKdCQiBedKtB/1R96MdCuAUp8u9DZnk5C5dAu9VUWJ9CjMF5JwNA2wWlF5dDO9W40XNAtL3AImdDaR4x939CbG413ONCcpK+1YNAtq8o0LdDE39dfFdA5rdrXRNApeOw70tBjugchQtBDPQ7jUdB2NSqyWNArmDxq/tAeJUKvFtAjTXoEBNCWLYZ4YtC1WKrr69AqEK0ts9CYx62IatBZmdQfNtAppdWBrNC66/PoPNDOH/rEAdA2lf3nBND/4hEQOdErGBLtO9FwWhtM2NEt0CPvPNE3uS8BF9GkwzgTH9GQFT9WTtE3iJOA5tGcRqr+TNFNQ6uh29GtE8E/H9HYFcKs3tGcHsIqLNHWwPmWV9HaXg35v9FrnxSXYNEqiSfDL9Et5iocqtG9SS52JtGlMz/Ny9GgLVSkJdE8wG7rodElnoOpBNGnuY9gE9F5WJqH1tErKaeB3tG0sa2XudGB5LXRE9HSX/sNLNG8aPwA7NFMhP1HQdGfQxLQ+tG8Ahd6JNFUyR/mpdE/hTaPSNFUmjtt+NFkoDti+NEo2VGJ6tHMc1x17tHAd3WVCNFDNn4/ndG6zIS5JdE7pqWEOdE77Kr6KdEtQMSwUtE6AMrpBdFGUs5i+NGQnNTBUtHQzQA58dLUvhWgTNIr/ST/RNIpgycW09IiKCrvVdLClTH07tI5ZDn8BNIoBknBOtKwC0msz9K8L0sK+tIeOk8LDdKVtFfM6dKdEGEpB9Kp+GHowNJIrmXkD9KbZHkmPdKW74J+LtKkF5JHs9Isg5djA9Im8KOavNJmIKSYKtJslKpMxdKVeMKPWtJe9c6oKdImGtbs0tKrKuwg0NLIs/TwRdLktPh88tIwdSswU9JkrTlyGNJoV0Gdy9IozUK17NIq+klA7NKo9k2PRdI7nmadCdKbdnklzdLEEn0gqNKAlqXGbNLMGqz5F9KP1r911dLXVMEePdKNzcke4NK57MoBQtJFJM0mUdKm0dDOG9Ip7NJuL9Jikv+VpdI41gHKQNJa/QQqGdLQqhFrPtKKuDUN29KcEjj4LdJIAELEo9LSL0OCVtLq909CJ9Ki9VMyz9JhglvEudK0Embst9IgU3IjYdK/W3wJpNKCYYN1stLSmITfNtKSWoVQYdLU8rhlGdLXYNPrGtI8+NQ36tI4yy9ZEtNItzmTNNPC52VO4tOYhnDnvdOak3QeL9OguZSpJtPCu57XytMiCqMBZdO7D75pR9M2IL47bNNm1cMURdPU+MfmAtMsMsr04tNAKc+J3dNKfeiN1NM2gBbZH9M+lzMy6dOVlEAK29O4qE2LzNMi1lKF69NUklobwdMhPXXbONNwP4bYGdOlEZLD89PU/pe5r9Mr3rOsItOvq7XM0tMopbhHD9PMlMcaTtMru853s9M0HtAU/NPjq9OEStOzCN91J9PGagA11tMjFwzLPdM93RK8tNM14SKiR9OhJTLEy9NZ1j+P8tNFQUGYqNOw7EJCEdNdqUedPtPG1046I9OMr1HbGNPUTVJ6wNN/hVZYwNPH2YBllNPHz4w56dNgIo+wltOh5o8NuNM4A6NHqtMqb6N8AtNogKVsOdPRe6mk49MxSOPNPdMskubVONNGierpZtNeYfEO+tOkZyNyRtQrvyjxIdQqNzZIutTG5DjBL9RP3kYxvNSW3lFfetTSSlwi4NR6QMH6KtRntuyNU9RFB/c0DNTG8/iRB9Sq2v1aX9QzfyfmWNTXEjgc2tQrNDkq3dR0jkEwn9QrHELK9tQe+ERO+dQgxFD93tRhl1i7o9SjxGtjvdSKfHUkN9RMUJlZj9QnPbdXwdSJ7dEFQNRdOtJT6dRSk9V2RtSiL9zqIdQlPd71PdRGfd5tt9SiX+JjndTQqv7jGtTR0gVdp9Q2tQjTF9RkRSJR/tRsJjDJwNQfwzGlStSesDm//tSSY0oI0NQjC025FtTX4k+LJ9Q+GVPYydQnr2WqDdS6BmYtjtQkKmfY69QjVmma9NQ22nDHCdSO+3pprNSZmpeq2dSjG7FtStQvCLdYOdSyBLvRX9SessWnv9Ql6MuSD9QsStwvDtR43OhvKtQzleuVV9RKbQYtTNQolSisD9QmoTE4FtRAzTN+GtRHWDlrb9RlQDp7MNS+0kHhltR5d0hZ89Tm21T4wdQhPlpYtdRMo2i4QNRwDXAb/9Qkt3Cc3tTSIXE9rNSnY3KcINQ2fXmX5dRetombr9Qpa5+3p9QwuskP6tRAj9Y1IdQiMdpk5tQteunx7NRYB/GQZ9RaowikltW43RQOGdWOVSX7TdU0ZTUuctW0+0VJ/tUlkk7AHNXLW09BuNWaLFU439Wh0VfszNUgUl6RvtUerWTwtNUoRmhWUNXR4Wiwv9UofHmopNUs2IL0FNU5Hamn+9VAoayi1tWjA74IJNWk98OkydXIQNYdHNWcJefbPNXSb+l1JNUivetNP9XPOu7ijtWyzPUhPNU7cPlREdW2C/2HDtXbhR/oLNUxDCQrHdWtdCx8cdVt6S5ODdU5ND7sodUlAH5i2tXRq42y09WSopkvCNU+46oPGdWV97KhodUqpLnlwdUtlMEwHNVE982HAdWkCOcoA9WZAOg689WhWfUUUNWXmf6pjNWP7g+V4dU1iikoz9Ul4za8+dVgjEngYNUn+01VzNUhQWq8OdVi23bjqNVGUI8YyNWo3qmHn9WhT8SPN9U3ycccytU5TMyqa9VRdNzaqtVo9N0kwtVWEup5WdXNl+12xdWPifHeT9XMgfLPOtWSVRQ9xNYspCD+q9ZViTZ0+dYslkwwu9avlk6yM9aeb1Jwxtag3FN8AtYm6mLAwdbWAGYWu9YnIHJqXNarMXTDTNa6/XpOrNZdW4ZQxtZIS4hQF9a5Lr0ct9Z3vcOZKNZHl8Uf5tY0O8aQ8NaPItBUJ9Yo6dAm8daivdOmDtZqXdtmwdaWge6h4dac9PUiz9ZQUwC++9YlkgIP9dbS1Q0VBdY5URp00NY7YyTTWtb+mzts+NY05lhGJtZj8VmjCtaPL3tJ1NbQvpasPdbH8qBAxtaXKKaP2Na1Ya1ivdYnDbl0ItYyvsz1T9aX1+Cvk9Zjz//UtdaiigaQPtbROg3c9NZfaCXxD9YuzyiJLtY4AzoordaVnUCxG9Yo30hzvtZgD0kGX9Yj0kq3t9bXUEtnD9a9b0sysNYvS1E4+tZeHVP+LtbV9FTov9awPFZzEtY0wFfrvdYkBHMvsNYqanr9w9Yv6nvSqdagK4ImbdZWuIPs7Nab6Y3eRdYtz5jQ/NaYRKbcNtbXHao80NY/ibjZ3daba8pYq9a6G806A9YrMs/XG9aWJNTkUNYmptgyMdZ0y9weotYspAwxLNZMoxUfwdbFChvVMtbFJUNa6Naz9lLCNNbRGV3wudYekl5+PdaTfmEKXtbJo2ebZdaZEm2qotZIoXYKxNY1HHwOqdYup4BUxNZc74MModZGEozl8NakA5MFzdYxg5043NZSWJ6B6dZamqK1XtZp26KnxdZqF6WXAtZK0bISDNbMUtUXNNYlV9yvANacdNx+5tbXoN2tFtZka/dDDNZAwQNlNddeTxmITtdXZh/I+tc6UCOgRtcrYT65tteSlEWT7tew31N17NduDFiGp9c7qmEAH9eT63BGUNdVZJTj/def26D1pdeQlqSyFdfXH6YW89cpwcUryNc6EuSUCdc4Y+c/7Nd1/PPVDddjZwWM3tc/6QgI8ddlIww7Tdd4GBxnZteMUx2AEddJ4C68+tc5gFPG59eyzV+UvddN5V/qrNdcS3/i59cwZIEElteyUoSzJNc6Voez7dddJYoAuNcrz75DONeny8tlttdnG8/MENd+Uc8SM9cmLtHaPteP7uAKs9eqx+L14temd/5p5dcm0wM/19eXBQVuPtc2TRJQY9cw1yvQJtcmaDQRENc+aTeQFtfKADullNejZjxrJNcjgz2S0tcXo0p+oNe+DU836dcuIVmyzNcf31lCt9cicFxktdcjjWJgVtduaXL5QNdSaHjUAtfJ6HkKptdke5ekYdfRN593q9emXcm5tteSotGXB9cyqNN0NtfYF9gPIdeY79poadc8qOezZdecvP1eudciVxmC3thvrBlSRtiUrjbYptjXwECR9tgr10RsANipRFXNqtjiSFwFndgzMl7n0diK6G8m/Ngtvnt8YdiTpo1BDdhsLqEk6djRTKgIWNg4JbBUqdiu9bnMuNic3tdaKNhFON9ME9iicuM6W9guivFqWdg6u/gU7diMXPna6thGWwXXKdhNRAbz+thrpC1kS9g3vzBt9NjdGz84VNgzpELwGthdPUUNsNifikfQGNg4GEsOItiRY0t3xNhGf03eU9iemU8oHthgClf0wdghgFxhx9gvylwkwNhDwXxM0tjGqIPC4NgpsItYMtgsEpXi3NgppK6IL9jV1sRHANhjfcgux9iAI8pELtht/cu1LdhXJOGF0tigOuF+Ntidu/gT7diBDgypxdhCHA2nCthSkBxKs9hb6ivIKNhWyz/HANgzTETJ79itxEQmUtjMdUcc89jK3XlJzdiUgo3049iXh5C18diS8agXA9iYeLk/vdgo1vDh4thf9AcO4dlVURYJa9mRxR8W/NkzQy0UDtkqWjGG/NlObTbuUtkqNjnKOtklp0U8ENlEeUicRNmjA0v099nbp0/DCdlIHlN1vtkjPVW9yNlag1+MFdlBmnfDpdkqD3oPqtkqYICIPNlOHIjKCtlS3ZjWqdlOsZ1WttmUKbNhB9ky1Mhr49m+3sjGLdk8u87uJNkmmNUoW9nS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";
var LATITUDE = 47.2;
var LONGITUDE = 19.4;
var ALTITUDE = 38;
var RADIAN = Math.PI / 180;
function readStars() {
  const bytes = Uint8Array.from(atob(CATALOG), (character) => character.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const stars2 = new Float32Array(bytes.length / 6 * 5);
  for (let from = 0, to = 0; from < bytes.length; from += 6, to += 5) {
    const ascension = view.getUint16(from, true) / 65536 * 360 * RADIAN;
    const declination = view.getInt16(from + 2, true) / 360 * RADIAN;
    stars2[to] = Math.cos(declination) * Math.cos(ascension);
    stars2[to + 1] = Math.cos(declination) * Math.sin(ascension);
    stars2[to + 2] = Math.sin(declination);
    stars2[to + 3] = view.getUint8(from + 4) / 30 - 2;
    stars2[to + 4] = view.getUint8(from + 5) / 100 - 0.5;
  }
  return stars2;
}
function starView(time) {
  const days = time / 864e5 - 10957.5;
  const turned = (280.46061837 + 360.98564736629 * days + LONGITUDE) % 360 * RADIAN;
  const [cos, sin] = [Math.cos(turned), Math.sin(turned)];
  const inward = (90 - LATITUDE) * RADIAN;
  const tilt = ALTITUDE * RADIAN - inward;
  const south = [cos, sin, 0];
  const pole = [0, 0, 1];
  const between = (a, b) => south.map((value, index) => value * a + pole[index] * b);
  return {
    right: [sin, -cos, 0],
    up: between(-Math.sin(tilt), Math.cos(tilt)),
    away: between(Math.cos(tilt), Math.sin(tilt))
  };
}

// src/sky-renderer.js
var CLOUD_SCALE = 0.6;
var NOISE_SIZE = 96;
var DETAIL_SIZE = 128;
var SLICES = 8;
var SLOW_START = 16;
var STILL_CLOUDS = 26;
var STILL_EVERY = 60;
var QUICK_CYCLE = 600;
var STAR_STEP = 2e3;
function cloudsAt(time, motion, flash) {
  if (motion === "normal") {
    const step2 = Math.floor(time);
    const part = time - step2;
    return {
      step: step2,
      part,
      moved: 1,
      mixedLight: part,
      timeOf: Number,
      strikeOf: strikeNear,
      distantOf: distantNear
    };
  }
  const isStill = motion === "still";
  const every = isStill && !flash ? STILL_EVERY : STRIKE_EVERY;
  const step = Math.floor(time / every);
  return {
    step,
    part: time / every - step,
    moved: isStill ? 0 : 1,
    // The strike of these five seconds is only in the first picture.
    mixedLight: 0,
    timeOf: isStill ? () => STILL_CLOUDS : (index) => SLOW_START + index,
    strikeOf: Number,
    distantOf: Number
  };
}
var SkyRenderer = class {
  /** @type {Record<string, { clouds: Program, noise: WebGLTexture, detail?: WebGLTexture }>} */
  _kinds = {};
  /** @type {Program | undefined} */
  _final;
  /** @type {Program | undefined} */
  _starProgram;
  /** @type {number | undefined} the time of the stars that are drawn */
  _starStep;
  /** @type {WebGLTexture | undefined} */
  _moon;
  /** @type {number | undefined} the strike that is drawn */
  _strike;
  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
      // Without a graphics card the drawings are better than a few pictures a second.
      failIfMajorPerformanceCaveat: true
    });
    if (!gl) throw new Error("WebGL 2 is not available");
    this._gl = gl;
    this._parallel = gl.getExtension("KHR_parallel_shader_compile");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this._pictures = [0, 1, 2].map(() => ({
      light: this._texture(),
      depth: this._texture(),
      target: gl.createFramebuffer(),
      step: null,
      rows: 0
    }));
    this._stars = this._starMap();
    this._strikeTexture = this._texture();
    this._strikeCanvas = document.createElement("canvas");
    this._moonImage = new Image();
    this._moonImage.src = MOON_SURFACE;
  }
  /**
   * Get ready for a scene, in steps short enough for one frame each.
   *
   * @param {Scene} scene
   */
  *prepare({ storm }) {
    const kind = storm ? "storm" : "fair";
    if (this._kinds[kind]) return;
    while (!this._moonImage.complete) yield;
    this._moon ??= this._surface(this._moonImage);
    const [noiseSource, cloudSource] = storm ? [STORM_NOISE, STORM] : [FAIR_NOISE, CLOUDS];
    const [finalSource, starSource] = this._final ? ["", ""] : [FINAL, STAR];
    const sources = [noiseSource, cloudSource, storm ? "" : DETAIL_NOISE, finalSource, starSource];
    const started = sources.map(
      (source2) => source2 && this._compile(source2, source2 === STAR ? STAR_VERTEX : VERTEX)
    );
    yield;
    for (const program of started) while (program && !this._isCompiled(program)) yield;
    const programs = started.map((program) => program && this._link(program));
    const [noise, clouds, detail, final, stars2] = programs;
    this._final ??= final;
    this._starProgram ??= stars2;
    const parts = { clouds, noise: yield* this._noise(noise, NOISE_SIZE) };
    if (detail) parts.detail = yield* this._noise(detail, DETAIL_SIZE);
    this._kinds[kind] = parts;
  }
  resize(width, height) {
    const gl = this._gl;
    const { canvas } = this;
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    this._cloudWidth = Math.max(1, Math.round(width * CLOUD_SCALE));
    this._cloudHeight = Math.max(1, Math.round(height * CLOUD_SCALE));
    for (const { light, depth, target } of this._pictures) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      [light, depth].forEach((texture, index) => {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        const [w, h] = [this._cloudWidth, this._cloudHeight];
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        const attachment = gl.COLOR_ATTACHMENT0 + index;
        gl.framebufferTexture2D(gl.FRAMEBUFFER, attachment, gl.TEXTURE_2D, texture, 0);
      });
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    gl.bindTexture(gl.TEXTURE_2D, this._stars.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this._starStep = void 0;
    this._strike = void 0;
    this.repaint();
  }
  /** Paint all clouds again, for example for another weather. */
  repaint() {
    for (const picture of this._pictures) picture.step = null;
  }
  /**
   * Draw the sky at a moment.
   *
   * @param {Scene} scene
   * @param {number} time in seconds
   * @param {{ index: number, since: number, distant: number }} strike
   * @param {number} now the real time, for the stars
   * @param {string} [motion] of the clouds: normal, slow or still
   */
  render(scene, time, strike, now, motion = "normal") {
    const gl = this._gl;
    const pictures = this._pictures;
    const view = this._view(scene);
    const { width, height, horizon, focal } = view;
    const clouds = cloudsAt(time, motion, Boolean(scene.flash));
    const { step, part, moved } = clouds;
    if (pictures[0].step !== step && pictures[1].step === step) {
      pictures.push(pictures.shift());
    }
    this._paint(scene, view, pictures[0], clouds, step, 1);
    this._paint(scene, view, pictures[1], clouds, step + 1, 1);
    this._paint(scene, view, pictures[2], clouds, step + 2, part / 0.9);
    if (scene.stars) this._drawStars(now);
    const { index, since, distant } = scene.flash ? strike : NO_STRIKE;
    if (scene.flash && index !== this._strike) {
      this._strike = index;
      drawStrike(this._strikeCanvas, index, view);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this._strikeTexture);
      const canvas = this._strikeCanvas;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    }
    const flash = strikeLight(since);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(this._final.program);
    const textures = {
      C0: pictures[0].light,
      C1: pictures[0].depth,
      D0: pictures[1].light,
      D1: pictures[1].depth,
      BT: this._strikeTexture,
      MOON: this._moon,
      STARS: this._stars.texture
    };
    Object.entries(textures).forEach(
      ([name, texture], unit) => this._bind(this._final, name, unit, gl.TEXTURE_2D, texture)
    );
    this._set(this._final, {
      ...scene,
      res: [width, height],
      time,
      quick: time % QUICK_CYCLE,
      horizon,
      focal,
      mixed: part,
      mixedLight: clouds.mixedLight,
      past: [part * moved, (part - 1) * moved],
      moveC: this._drift(scene, view, part * moved),
      moveD: this._drift(scene, view, (part - 1) * moved),
      boltAt: channelOf(index, view).top[2],
      reveal: flash.reveal,
      fl: [flash.sky, distant, flash.main, flash.branches]
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /** Browsers allow only a few skies on a page, so an unused one has to be given back. */
  release() {
    this._gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  /** The horizon of a storm is low on the card. A tall card looks through a longer lens. */
  _view(scene) {
    const { width, height } = this.canvas;
    const unit = unitOf(width, height);
    return {
      width,
      height,
      horizon: scene.storm ? 0.42 * height / unit : 0,
      focal: Math.max(0.95, 0.85 * height / unit)
    };
  }
  /** How far the clouds move in some seconds at the distance where most of them are. */
  _drift(scene, { width, height }, seconds) {
    const unit = unitOf(width, height);
    const moved = seconds * Number(scene.speed) / 2.05 / 1.08;
    return [0.035 * moved * unit / width, -6e-3 * moved * unit / height];
  }
  /** Paint the clouds of a step up to a part of the picture. */
  _paint(scene, view, picture, { timeOf, strikeOf, distantOf }, step, part) {
    const gl = this._gl;
    const { clouds, noise, detail } = this._kinds[scene.storm ? "storm" : "fair"];
    if (picture.step !== step) {
      picture.step = step;
      picture.rows = 0;
    }
    const [width, height] = [this._cloudWidth, this._cloudHeight];
    const rows = Math.min(height, Math.ceil(height * part));
    if (rows <= picture.rows) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, picture.target);
    gl.viewport(0, 0, width, height);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, picture.rows, width, rows - picture.rows);
    gl.useProgram(clouds.program);
    this._bind(clouds, "N", 0, gl.TEXTURE_3D, noise);
    if (detail) this._bind(clouds, "M", 1, gl.TEXTURE_3D, detail);
    const { horizon, focal } = view;
    this._set(clouds, { ...scene, horizon, focal, res: [width, height], time: timeOf(step) });
    if (scene.flash) {
      const { top, base } = channelOf(strikeOf(step), view);
      this._set(clouds, { L1: top, L3: base, L2: this._distant(view, distantOf(step)) });
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    picture.rows = rows;
  }
  /** What is needed for a picture of all stars. */
  _starMap() {
    const gl = this._gl;
    const stars2 = readStars();
    const points = gl.createVertexArray();
    gl.bindVertexArray(points);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, stars2, gl.STATIC_DRAW);
    for (const [index, size, offset] of [
      [0, 3, 0],
      [1, 2, 12]
    ]) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, gl.FLOAT, false, 20, offset);
    }
    gl.bindVertexArray(null);
    const texture = this._texture();
    return { count: stars2.length / 5, points, texture, target: gl.createFramebuffer() };
  }
  _drawStars(now) {
    const step = Math.floor(now / STAR_STEP);
    if (step === this._starStep) return;
    this._starStep = step;
    const gl = this._gl;
    const { count, points, texture, target } = this._stars;
    const { width, height } = this.canvas;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this._starProgram.program);
    this._set(this._starProgram, { ...starView(step * STAR_STEP), res: [width, height] });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(points);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  }
  /** The place of a distant lightning in the space of the clouds. */
  _distant({ width, height, horizon, focal }, index) {
    const unit = unitOf(width, height);
    const [x, y] = distantPlace(index);
    const up = Math.max(0.12, (y - 0.5) * height / unit + horizon);
    return [(x - 0.5) * width / unit / up * 1.12, 1.12, focal / up * 1.12];
  }
  _compile(source2, vertex) {
    const gl = this._gl;
    const program = gl.createProgram();
    const shaders = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, source2]
    ].map(([type2, text]) => {
      const shader = gl.createShader(
        /** @type {number} */
        type2
      );
      gl.shaderSource(
        shader,
        /** @type {string} */
        text
      );
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.bindAttribLocation(program, 0, "corner");
    gl.linkProgram(program);
    return { program, shaders };
  }
  _isCompiled({ program }) {
    const parallel = this._parallel;
    return !parallel || this._gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
  }
  /** @returns {Program} */
  _link({ program, shaders }) {
    const gl = this._gl;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = shaders.map((shader) => gl.getShaderInfoLog(shader));
      throw new Error([gl.getProgramInfoLog(program), ...logs].filter(Boolean).join("\n"));
    }
    const places = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i += 1) {
      const { name } = gl.getActiveUniform(program, i);
      places[name] = gl.getUniformLocation(program, name);
    }
    return { program, places };
  }
  _texture() {
    const gl = this._gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
    return texture;
  }
  /** The surface of the moon, which is mostly drawn smaller than its picture. */
  _surface(image2) {
    const gl = this._gl;
    const texture = this._texture();
    const picture = image2.naturalWidth ? image2 : new ImageData(new Uint8ClampedArray(4).fill(225), 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return texture;
  }
  /** A block of noise, worked out by the graphics card slice by slice. */
  *_noise({ program, places }, size) {
    const gl = this._gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, texture);
    gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, size, size, size);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const target = gl.createFramebuffer();
    for (let slice = 0; slice < size; slice += 1) {
      if (slice % SLICES === 0) {
        yield;
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        gl.viewport(0, 0, size, size);
        gl.useProgram(program);
        gl.uniform1f(places.size, size);
      }
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, slice);
      gl.uniform1f(places.z, slice + 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.deleteFramebuffer(target);
    return texture;
  }
  _bind({ places }, name, unit, target, texture) {
    const gl = this._gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, texture);
    gl.uniform1i(places[name], unit);
  }
  /** Set the numbers of the program in use; it doesn't have to know all of them. */
  _set({ places }, values) {
    const gl = this._gl;
    for (const [name, value] of Object.entries(values)) {
      const place = places[name];
      if (!place) continue;
      if (Array.isArray(value)) gl[`uniform${value.length}fv`](place, value);
      else gl.uniform1f(place, value);
    }
  }
};

// src/sky.js
var START = 20;
var CYCLE = 2e4;
var STILL_TIME = 26;
var MAX_DENSITY = 1.5;
var MAX_PIXELS = 18e5;
var MIN_FRAME = 12;
var CALM_FRAME = 48;
var QUICK_THINGS = ["rain", "snow", "ice", "flash", "gust", "dust"];
var MEASURED_FRAMES = 60;
var SLOW_FRAME = 40;
var TOO_SLOW_FRAME = 125;
var MIN_QUALITY = 0.5;
var LivingSky = class {
  /** @type {Scene | undefined} */
  _scene;
  /** @type {Generator | undefined} the steps before the first picture of a kind of weather */
  _preparation;
  /** @type {number | undefined} */
  _frame;
  _still = false;
  _motion = "normal";
  _minFrame = MIN_FRAME;
  _tooSlow = false;
  _visible = true;
  _quality = 1;
  _last = 0;
  _measured = { frames: -MEASURED_FRAMES, time: 0 };
  /**
   * Throws an error if the browser can't draw it.
   *
   * @param {() => void} onLost called when the browser takes the graphics card away
   */
  constructor(onLost) {
    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-hidden", "true");
    this._renderer = new SkyRenderer(this.canvas);
    this._onLost = onLost;
    this.canvas.addEventListener("webglcontextlost", () => this._lose());
    this._calm = matchMedia("(prefers-reduced-motion: reduce)");
    this._onCalm = () => this.redraw();
    this._calm.addEventListener("change", this._onCalm);
    this._sizes = new ResizeObserver(() => this.redraw());
    this._sizes.observe(this.canvas);
    this._views = new IntersectionObserver((entries) => {
      this._visible = entries.at(-1).isIntersecting;
      if (this._visible) this.redraw();
    });
    this._views.observe(this.canvas);
  }
  /**
   * @param {string} name of the weather; another one has other clouds
   * @param {Scene} scene
   * @param {boolean} still whether nothing should move
   * @param {string} [motion] of the clouds: normal, slow or still
   */
  show(name, scene, still, motion = "normal") {
    if (motion !== this._motion) {
      this._motion = motion;
      this._renderer.repaint();
    }
    const isCalm = motion !== "normal" && !QUICK_THINGS.some((thing) => scene[thing]);
    this._minFrame = isCalm ? CALM_FRAME : MIN_FRAME;
    if (name !== this._name) {
      this._name = name;
      this._renderer.repaint();
      this._preparation = this._renderer.prepare(scene);
    }
    this._scene = scene;
    this._still = still;
    this.redraw();
  }
  /** Draw a new picture soon, and go on if the sky moves. */
  redraw() {
    this._frame ??= requestAnimationFrame((now) => this._step(now));
  }
  destroy() {
    this._onLost = void 0;
    cancelAnimationFrame(this._frame);
    this._frame = void 0;
    this._calm.removeEventListener("change", this._onCalm);
    this._sizes.disconnect();
    this._views.disconnect();
    this._renderer.release();
    this.canvas.remove();
  }
  _lose() {
    const onLost = this._onLost;
    if (!onLost) return;
    this.destroy();
    onLost();
  }
  get _isStill() {
    return this._still || this._tooSlow || this._calm.matches;
  }
  _step(now) {
    this._frame = void 0;
    if (!this._visible || !this._scene || !this.canvas.clientWidth) return;
    try {
      if (this._preparation && !this._preparation.next().done) {
        this.redraw();
        return;
      }
      this._preparation = void 0;
      this._draw(now);
    } catch (error) {
      console.warn("Időkép: the living sky can't be drawn", error);
      this._lose();
    }
  }
  _draw(now) {
    if (this._isStill) {
      this._resize();
      this._renderer.repaint();
      this._renderer.render(this._scene, STILL_TIME, stillStrike(STILL_TIME), Date.now());
    } else {
      this.redraw();
      if (now - this._last < this._minFrame) return;
      this._measure(now - this._last);
      this._last = now;
      this._resize();
      const time = START + now / 1e3 % CYCLE;
      this._renderer.render(this._scene, time, stormAt(time), Date.now(), this._motion);
    }
    this.canvas.classList.add("ready");
  }
  _resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const density = Math.min(globalThis.devicePixelRatio || 1, MAX_DENSITY);
    const largest = Math.sqrt(MAX_PIXELS / (width * height));
    const scale = Math.min(density, largest) * this._quality;
    this._renderer.resize(
      Math.max(2, Math.round(width * scale)),
      Math.max(2, Math.round(height * scale))
    );
  }
  /** Watch the speed; the first frames and those after a pause don't count. */
  _measure(duration) {
    const measured = this._measured;
    if (duration > 1e3) return;
    measured.frames += 1;
    if (measured.frames <= 0) return;
    measured.time += duration;
    if (measured.frames < MEASURED_FRAMES) return;
    const average = measured.time / measured.frames;
    this._measured = { frames: 0, time: 0 };
    if (average <= Math.max(SLOW_FRAME, this._minFrame * 1.5)) return;
    if (this._quality > MIN_QUALITY) this._quality = Math.max(MIN_QUALITY, this._quality * 0.8);
    else if (average > TOO_SLOW_FRAME) this._tooSlow = true;
  }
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
var SIZE_OPTIONS = ["sun_size", "moon_size"];
var MIN_SIZE = 50;
var MAX_SIZE = 200;
var FORECAST_TYPES = ["hourly", "daily", "current"];
var CLOUD_MOTIONS = ["normal", "slow", "still"];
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
  "hide_times",
  "hide_row_names"
];
var LOOK_OPTIONS = ["hide_land", "hide_background", "hide_source", "hide_animation"];
var MINUTE = 6e4;
var HOUR = 36e5;
var DAY2 = 24 * HOUR;
var HOURLY_OPTIONS = ["hide_wind", "hide_wind_description", "hide_sun", "hide_day_names"];
var DAILY_OPTIONS = ["hide_icons"];
var ANY_FORECAST_OPTIONS = [
  "hide_temperature",
  "hide_precipitation",
  "hide_times",
  "hide_row_names"
];
var SKY_STEP = 5 * MINUTE;
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
var PRESENT_MIN_HEIGHT = 2 * ROW_HEIGHT + ROW_GAP;
var MAX_SKY_LOSSES = 3;
var ANIMATION_CYCLE = 10080;
var HOUR_WIDTH = 27.5;
var DAY_WIDTH = 46;
var NOW_WIDTH = 247.5;
var NO_NOW_WIDTH = { hourly: 82.5, daily: 130 };
var EDGE_WIDTH = 12;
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
    this.hasCurrent = nowWidth === NOW_WIDTH;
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
    const index = Math.floor(this.offset(position));
    return this.hasCurrent ? index : Math.max(0, index);
  }
  /** How much of the sky the clouds cover at a position. */
  cloudsAt(position) {
    return cloudiness(this.items[clamp(this.indexAt(position), 0, this.count - 1)].condition);
  }
};
var HourTimeline = class extends Timeline {
  constructor(hours, nowWidth) {
    const times = hours.map((hour) => Date.parse(hour.datetime));
    const steps = times.slice(1).map((time, index) => time - times[index]);
    const step = steps.sort((one, other) => one - other)[Math.floor(steps.length / 2)];
    super(hours, HOUR_WIDTH * (step / HOUR), nowWidth);
    this.times = times;
    this.start = this.timeAt(-0.5);
    this.end = this.timeAt(this.count - 0.5);
  }
  /** The time at an index, also between two items and beyond the first and the last one. */
  timeAt(index) {
    const from = clamp(Math.floor(index), 0, this.count - 2);
    return this.times[from] + (index - from) * (this.times[from + 1] - this.times[from]);
  }
  /** The index of a time, the inverse of `timeAt`. */
  indexOf(time) {
    const next = this.times.findIndex((item) => item > time);
    const from = clamp((next < 0 ? this.count : next) - 1, 0, this.count - 2);
    return from + (time - this.times[from]) / (this.times[from + 1] - this.times[from]);
  }
  position(time) {
    return this.column(this.indexOf(time) + 0.5);
  }
  /** How much of the sky the clouds cover at the hour nearest to a time. */
  cloudsAtTime(time) {
    const index = clamp(Math.round(this.indexOf(time)), 0, this.count - 1);
    return cloudiness(this.items[index].condition);
  }
  /** Minutes since sunrise or until sunset at a position. */
  sunMinutes(position, sun) {
    return sun.minutes(this.timeAt(Math.max(0, this.offset(position)) - 0.5));
  }
};
var DayTimeline = class extends Timeline {
  constructor(days, nowWidth, time) {
    super(days, DAY_WIDTH, nowWidth);
    this.time = time;
  }
  sunMinutes(position, sun) {
    if (!this.hasCurrent) return DAYLIGHT;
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
    this.rise = sunrise;
    this.set = sunset;
    this.known = !Number.isNaN(this.rise) && !Number.isNaN(this.set);
  }
  /** Move the times to the last sunrise before `time` and the sunset after that sunrise. */
  around(time) {
    if (!this.known) return this;
    const dayLength = ((this.set - this.rise) % DAY2 + DAY2) % DAY2;
    this.rise = time - ((time - this.rise) % DAY2 + DAY2) % DAY2;
    this.set = this.rise + dayLength;
    return this;
  }
  /** Minutes since sunrise or until sunset, whichever is less; negative at night. */
  minutes(time) {
    if (!this.known) return 100;
    return Math.max(
      ...[-1, 0, 1, 2].map(
        (day) => Math.min(time - (this.rise + day * DAY2), this.set + day * DAY2 - time) / 6e4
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
  const now = timeline.hasCurrent ? weight(current) : weights[0];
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
    const mask = `radial-gradient(circle at ${position.toFixed(2)}% 19%,transparent calc(29px * var(--moon-size, 1)),#000 calc(30px * var(--moon-size, 1)))`;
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
function moonPhase(time) {
  const lunation = 29.530588;
  const newMoon = Date.UTC(2e3, 0, 6, 18, 14);
  return ((time - newMoon) / DAY2 / lunation % 1 + 1) % 1;
}
function moon(time, position, opacity) {
  const phase = moonPhase(time);
  const cosine = Math.cos(2 * Math.PI * phase);
  const waxing = phase < 0.5;
  const radius = 24;
  const lit = `M0 ${-radius}A${radius} ${radius} 0 0 ${waxing ? 1 : 0} 0 ${radius}A${Math.abs(radius * cosine).toFixed(2)} ${radius} 0 0 ${cosine > 0 === waxing ? 0 : 1} 0 ${-radius}Z`;
  const left = position.toFixed(2);
  const id = `moon-${left.replace(".", "-")}`;
  return `<svg class="moon" viewBox="-23 -23 46 46" style="left:${left}%;opacity:${opacity.toFixed(2)}"><filter id="${id}-soft"><feGaussianBlur stdDeviation="1"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-23" y="-23" width="46" height="46"><path d="${lit}" filter="url(#${id}-soft)"/></mask><g mask="url(#${id})"><image x="-22" y="-22" width="44" height="44" href="${MOON_SURFACE}"/></g></svg>`;
}
var sunDisc = (position, height, clouds) => `<div class="sun${clouds > 0.5 ? " veiled" : ""}" style="left:${position.toFixed(2)}%;top:${(40 - 22 * height).toFixed(1)}%;opacity:${(1 - 0.8 * clouds).toFixed(2)}"></div>`;
function sunAndMoon(timeline, sun) {
  const moons = [];
  let html = "";
  if (!sun.known) return { html, moons };
  const noon = (sun.rise + sun.set) / 2;
  const halfDay = (sun.set - sun.rise) / 2;
  for (const day of [0, 1, 2]) {
    const from = Math.max(sun.rise + day * DAY2, timeline.start);
    const to = Math.min(sun.set + day * DAY2, timeline.end);
    if (to - from > 1.5 * HOUR) {
      const time = Math.min(to - HOUR, Math.max(from + HOUR, noon + day * DAY2));
      const height = Math.max(0, 1 - ((time - noon - day * DAY2) / halfDay) ** 2);
      const clouds = timeline.cloudsAtTime(time);
      html += sunDisc(timeline.position(time), height, clouds);
    }
    const dusk = Math.max(sun.set + (day - 1) * DAY2 + HOUR, timeline.start);
    const dawn = Math.min(sun.rise + day * DAY2 - HOUR, timeline.end);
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
    const progress = (elapsed - dayLength) / (DAY2 - dayLength);
    moons.push(10 + 80 * progress);
    html += moon(time, moons[0], (1 - 0.75 * clouds) * darkness(minutes));
  }
  return { html, moons };
}
function twilight(timeline, sun) {
  if (!sun.known) return "";
  return [0, 1, 2].flatMap((day) => [sun.rise + day * DAY2, sun.set + day * DAY2]).filter((time) => time > timeline.start - 2 * HOUR && time < timeline.end + 2 * HOUR).map(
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
    const width = timeline.columnWidth / HOUR_WIDTH;
    const left = (timeline.indexOf(time) + 0.5) * width;
    const right = timeline.count * width - left;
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
  const start = (points, layer) => {
    if (!timeline.hasCurrent) return [[0, points[0][1]]];
    const plain = Math.max(70 + layer * 6, points[0][1] + 2);
    return [
      [0, 72 + layer * 6],
      [timeline.now / timeline.columns * 500, plain]
    ];
  };
  const end2 = (points) => [1e3, points.at(-1)[1]];
  const layers = [0, 1, 2, 3].map((layer) => {
    const points = ridge(layer);
    const path = curve([...start(points, layer), ...points, end2(points)]);
    return `<path class="layer${layer}" d="${path}L1000 101L0 101Z"/>`;
  });
  const top = ridge(0);
  const line2 = showLine ? `<path class="ridge" d="${curve([...timeline.hasCurrent ? [] : start(top, 0), ...top, end2(top)])}"/>` : "";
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
function rainOf(location, hours, config) {
  const byChance = hours.some((hour) => isNumber(hour.precipitation_probability));
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const digits = unit === "in" ? 2 : 1;
  const wettest = Math.max(
    MIN_PRECIPITATION_SCALE[unit] ?? MIN_PRECIPITATION_SCALE.mm,
    ...hours.map((hour) => hour.precipitation ?? 0)
  );
  const ratio = ({ precipitation_probability: chance, precipitation: amount }) => {
    if (config.hide_precipitation) return 0;
    if (byChance) return chance >= 5 ? chance / 100 : 0;
    return Number(amount?.toFixed(digits)) > 0 ? amount / wettest : 0;
  };
  return {
    ratio,
    label: (hour) => byChance ? `${hour.precipitation_probability}%` : location.number(hour.precipitation, { maximumFractionDigits: digits }),
    /** The unit has to be written out if the bars are amounts. */
    unit: !byChance && hours.some((hour) => ratio(hour) > 0) ? unit : null
  };
}
function hourColumn(location, timeline, height, hour, index, config, rain) {
  const { datetime, precipitation_probability: chance, wind_speed: wind } = hour;
  const labelled = location.hour(datetime) % 3 === 0 || timeline.columnWidth > 1.5 * HOUR_WIDTH;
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
    chart: rain.ratio(hour) > 0 ? bar(`height:${barHeight(rain.ratio(hour))}px`, labelled && rain.label(hour)) : "",
    axis: row(config.hide_wind, "arrow", arrow) + row(config.hide_wind, "speed", labelled && isNumber(wind) ? Math.round(wind) : "") + row(
      config.hide_times,
      "time",
      labelled ? escapeHtml(location.date(datetime, { hour: "numeric" })) : ""
    )
  });
}
var drawnItems = (location, items) => items.map((item) => ({ ...item, condition: location.drawn(item.condition) }));
function hourly(location, hours, config, roomFor, sun) {
  const rain = rainOf(location, hours, config);
  const heights = curveHeights(hours);
  const windUnit = location.attribute(location.weather, "wind_speed_unit") ?? "km/h";
  const hasWind = !config.hide_wind && hours.some((hour) => isNumber(hour.wind_speed));
  const hasNames = !config.hide_row_names && Boolean(rain.unit || hasWind);
  const timeline = new HourTimeline(drawnItems(location, hours), roomFor(hasNames));
  const timesHeight = config.hide_times ? 0 : 20;
  const axisHeight = timesHeight + (config.hide_wind ? 0 : 35);
  const hasWindText = !config.hide_wind_description && hours.some((hour) => hour.wind_description);
  const windTextHeight = hasWindText ? 24 : 0;
  const base = axisHeight + windTextHeight + 16;
  return {
    timeline,
    heights,
    base,
    glow: twilight(timeline, sun),
    lights: sunAndMoon(timeline, sun),
    overlay: (config.hide_sun ? "" : sunLabels(location, timeline, sun)) + (hasWindText ? `<div class="winds" style="bottom:${axisHeight + 16}px">${windTexts(timeline)}</div>` : "") + (hasNames && rain.unit ? rowName(timeline, base, location.t("precipitation.unit", { unit: rain.unit }), " over") : "") + (hasNames && hasWind ? rowName(timeline, timesHeight + 7, location.t("wind.unit", { unit: windUnit })) : "") + (config.hide_day_names ? "" : dayLabels(location, timeline, rain)),
    columns: hours.map(
      (hour, index) => hourColumn(location, timeline, heights[index], hour, index, config, rain)
    )
  };
}
function daily(location, days, config, roomFor, now) {
  const heights = curveHeights(days).map((height) => height - 8);
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const wettest = Math.max(
    MIN_PRECIPITATION_SCALE[unit] ?? MIN_PRECIPITATION_SCALE.mm,
    ...days.map((day) => day.precipitation ?? 0)
  );
  const hasRain = !config.hide_precipitation && days.some((day) => day.precipitation > 0);
  const hasLow = !config.hide_temperature && days.some((day) => isNumber(day.templow));
  const hasNames = !config.hide_row_names && (hasRain || hasLow);
  const timeline = new DayTimeline(drawnItems(location, days), roomFor(hasNames), now);
  const datesHeight = config.hide_times ? 0 : 36;
  const lowHeight = hasLow ? 22 : 0;
  const base = datesHeight + lowHeight + (config.hide_icons ? 0 : 28) + 16;
  const columns = days.map((day, index) => {
    const date = location.noonOf(day);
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
    overlay: (hasNames && hasRain ? rowName(timeline, base, location.t("precipitation.unit", { unit }), " over") : "") + (hasNames && hasLow ? rowName(timeline, datesHeight + 9, location.t("temperature.low")) : ""),
    columns
  };
}
var rowName = (timeline, bottom, text, className = "") => `<div class="row-name${className}" style="right:${(100 - timeline.column(-0.3)).toFixed(2)}%;bottom:${bottom}px">${escapeHtml(text)}</div>`;
function dayLabels(location, timeline, rain) {
  const hours = timeline.items;
  const day = (hour) => location.date(hour.datetime, { year: "numeric", month: "numeric", day: "numeric" });
  return hours.map((hour, index) => {
    if (!index || index > hours.length - 4 || day(hour) === day(hours[index - 1])) return "";
    const ratio = Math.max(...hours.slice(index, index + 3).map(rain.ratio));
    const above = ratio > 0 ? barHeight(ratio) + 26 : 2;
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
var bestForecast = (stateObj) => ["hourly", "daily"].find((type2) => supportsForecast(stateObj, type2)) ?? "current";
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
function sunOf(location, now) {
  const { rise, set } = location.sunTimes(now);
  return new Sun(rise, set);
}
function comingHours(forecast, count, now) {
  const kept = [];
  for (const hour of forecast) {
    const time = Date.parse(hour.datetime);
    const last = kept.at(-1)?.time ?? -Infinity;
    if (time - last >= HOUR) kept.push({ hour, time });
  }
  const coming = kept.filter(({ time }, index) => (kept[index + 1]?.time ?? time + HOUR) > now);
  return coming.filter(({ time }, index) => index < 2 || time < coming[0].time + count * HOUR).map(({ hour }) => hour);
}
var skyTime = (now) => Math.floor(now / SKY_STEP) * SKY_STEP;
function presentSky(location, now) {
  const condition = location.drawn(location.state(location.weather));
  if (!hasScene(condition)) return null;
  const time = skyTime(now);
  const sun = sunOf(location, time).around(time);
  const minutes = new Present(condition, time).sunMinutes(0, sun);
  const present = { condition, darkness: darkness(minutes), warmth: 0, sun: [0, 0], sunlight: 0 };
  if (!sun.known) return { ...present, moon: null };
  const dayLength = sun.set - sun.rise;
  const elapsed = time - sun.rise;
  const isMorning = elapsed > (dayLength + DAY2) / 2;
  const day = (isMorning ? elapsed - DAY2 : elapsed) / dayLength;
  const night = clamp((elapsed - dayLength) / (DAY2 - dayLength), 0, 1);
  const place = (part) => [0.1 + 0.8 * part, 0.45 + 0.35 * (1 - (2 * part - 1) ** 2)];
  return {
    ...present,
    warmth: clamp(1 - Math.abs(minutes) / 75, 0, 1),
    sun: place(day),
    sunlight: clamp((minutes + 8) / 16, 0, 1),
    moon: [...place(night), moonPhase(time)]
  };
}
function renderPresent(location, config, now, living) {
  const time = skyTime(now);
  const sun = sunOf(location, time).around(time);
  const condition = location.drawn(location.state(location.weather));
  const present = new Present(condition, time);
  const random = randomNumbers();
  const layer = (...args) => weatherLayer(present, condition, ...args);
  let weather = "";
  if (condition && !living) {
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
  const fog = living ? "" : layer("fog", oneOf(["fog"]), FOG);
  return `<div class="panorama current${living ? " living" : ""}${landClass(config)}">
<div class="sky"${fadeStyle(config)}>${skyGradients(present, sun)}${weather}</div>
${config.hide_land ? "" : flatLand()}${fadeFog(fog, config)}
${currentWeather(location, config)}</div>`;
}
function renderPanorama(location, forecasts, config, now = Date.now(), living = false) {
  if (forecastType(config) === "current") return renderPresent(location, config, now, living);
  const isDaily = forecastType(config) === "daily";
  const hours = comingHours(forecasts.hourly ?? [], config.hours ?? MAX_HOURS, now);
  const days = (forecasts.daily ?? []).slice(0, config.days ?? DEFAULT_DAYS);
  const current = currentWeather(location, config);
  if ((isDaily ? days : hours).length < 2) {
    const never = !location.supportsForecast(forecastType(config));
    const text = never || CURRENT_OPTIONS.every((name) => config[name]) ? `<div class="now"><div class="condition">${escapeHtml(location.missingForecast(isDaily ? forecasts.daily : forecasts.hourly, forecastType(config)))}</div></div>` : current;
    return `<div class="panorama waiting${landClass(config)}"><div class="sky"${fadeStyle(config)}></div>${text}</div>`;
  }
  const sun = sunOf(location, now);
  const noCurrent = CURRENT_OPTIONS.every((name) => config[name]);
  const roomFor = (hasNames) => {
    if (!noCurrent) return NOW_WIDTH;
    return hasNames ? NO_NOW_WIDTH[forecastType(config)] : EDGE_WIDTH;
  };
  const { timeline, heights, base, glow, lights, overlay, columns } = isDaily ? daily(location, days, config, roomFor, now) : hourly(location, hours, config, roomFor, sun);
  const random = randomNumbers();
  const condition = location.drawn(location.state(location.weather));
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
var SkyscapePanoramaCard = class extends SkyscapeCard {
  /** @type {ReturnType<typeof setInterval> | undefined} */
  _clock;
  /** @type {LivingSky | undefined} */
  _sky;
  _skyLosses = 0;
  static key = "panorama";
  static anySource = true;
  static cardSize = 11;
  /** @type {GridOptions} */
  static gridOptions = { columns: "full", rows: 9, min_rows: 7, min_columns: 6 };
  static getStubConfig(hass) {
    const config = super.getStubConfig(hass);
    const type2 = bestForecast(hass.states?.[config.entity]);
    return { ...config, forecast_type: type2, hours: MAX_HOURS };
  }
  static getConfigForm() {
    const selectField = (name, values) => {
      const options = values.map((value) => ({ value, label: pageText(`option.${value}`) }));
      return { name, selector: { select: { mode: "list", options } } };
    };
    return configForm(
      [
        WEATHER_FIELD,
        selectField("forecast_type", FORECAST_TYPES),
        wholeNumberField("hours", MIN_HOURS, MAX_HOURS),
        wholeNumberField("days", MIN_DAYS, MAX_DAYS2),
        switches("current_options", CURRENT_OPTIONS),
        switches("forecast_options", FORECAST_OPTIONS),
        switches("look_options", LOOK_OPTIONS, [
          wholeNumberField("min_height", 0, MAX_MIN_HEIGHT),
          wholeNumberField("fade_start", 0, 100),
          wholeNumberField("fade_end", 0, 100),
          ...SIZE_OPTIONS.map((name) => wholeNumberField(name, MIN_SIZE, MAX_SIZE)),
          selectField("cloud_motion", CLOUD_MOTIONS)
        ])
      ],
      [
        ...["entity", "forecast_type", "hours", "days", "min_height", "fade_start", "fade_end"],
        ...HOURLY_OPTIONS,
        ...DAILY_OPTIONS,
        ...ANY_FORECAST_OPTIONS,
        ...SIZE_OPTIONS,
        "cloud_motion",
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
    const { cloud_motion: motion = "normal" } = config;
    if (!CLOUD_MOTIONS.includes(motion)) {
      throw new Error(pageText("error.cloud_motion", { value: motion }));
    }
    checkWholeNumber(config, "min_height", 0, MAX_MIN_HEIGHT);
    checkWholeNumber(config, "fade_start", 0, 100);
    checkWholeNumber(config, "fade_end", 0, 100);
    for (const name of SIZE_OPTIONS) checkWholeNumber(config, name, MIN_SIZE, MAX_SIZE);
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
    this.toggleAttribute("still", Boolean(config.hide_animation));
    const share = (size) => size === void 0 ? void 0 : `${size / 100}`;
    const { min_height: height, sun_size: sunSize, moon_size: moonSize } = config;
    this._setStyle("--panorama-min-height", height === void 0 ? void 0 : `${height}px`);
    this._setStyle("--sun-size", share(sunSize));
    this._setStyle("--moon-size", share(moonSize));
  }
  _setStyle(name, value) {
    if (value === void 0) this.style.removeProperty(name);
    else this.style.setProperty(name, value);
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
    this._stopSky();
  }
  _stopClock() {
    clearInterval(this._clock);
    this._clock = void 0;
  }
  _source() {
    return this._config.hide_source ? "" : super._source();
  }
  connectedCallback() {
    this._skyLosses = 0;
    super.connectedCallback();
    if (this._card) this._setPhase();
  }
  _render() {
    const ready = this.isConnected && this._hass && this._locations.length && this._isPresent;
    const present = ready ? presentSky(this.location, Date.now()) : null;
    if (present) this._startSky();
    else this._stopSky();
    super._render();
    if (!this._sky) return;
    const { canvas } = this._sky;
    const place = this._card.querySelector(".living > .sky");
    if (canvas.parentNode !== place) place?.append(canvas);
    const {
      sun_size: sunSize = 100,
      moon_size: moonSize = 100,
      hide_animation: still,
      cloud_motion: motion
    } = this._config;
    const scene = sceneOf(present, { sunSize: sunSize / 100, moonSize: moonSize / 100 });
    this._sky.show(present.condition, scene, Boolean(still), motion);
  }
  _startSky() {
    if (this._sky || this._skyLosses >= MAX_SKY_LOSSES) return;
    try {
      this._sky = new LivingSky(() => {
        this._sky = void 0;
        this._skyLosses += 1;
        this._render();
      });
    } catch {
      this._skyLosses = MAX_SKY_LOSSES;
    }
  }
  _stopSky() {
    this._sky?.destroy();
    this._sky = void 0;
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
    const living = Boolean(this._sky);
    return renderPanorama(this.location, this._forecasts, this._config, Date.now(), living);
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
.sky .sun { --size: calc(92px * var(--sun-size, 1)); inset: auto; width: var(--size); height: var(--size); margin: calc(var(--size) / -2); border-radius: 50%; background: #fff6d8; box-shadow: 0 0 40px 14px rgba(255,241,190,.75); }
/* Not a wide shadow, because Chromium draws a visible edge on it. */
.sun::before { content: ""; position: absolute; inset: calc(-200px * var(--sun-size, 1)); border-radius: 50%; background: radial-gradient(closest-side, transparent calc(var(--size) / 2 - 1px), rgba(255,226,150,.4) calc(var(--size) / 2), rgba(255,226,150,.27) 38%, rgba(255,226,150,.1) 65%, rgba(255,226,150,.03) 84%, transparent); }
.current .sky .sun { --size: calc(clamp(48px, 26cqh, 92px) * var(--sun-size, 1)); }
.sky .sun.veiled { background: rgba(255,250,235,.55); filter: blur(16px); }
.moon { position: absolute; --size: calc(62px * var(--moon-size, 1)); top: 19%; width: var(--size); height: var(--size); margin: calc(var(--size) / -2); filter: drop-shadow(0 0 12px rgba(200,215,250,.5)); }
.moon path { fill: #fff; }
.moon image { clip-path: circle(50%); filter: brightness(.92) contrast(1.4) sepia(.15); }
.shade { opacity: .62; }
.clouds .puffs { inset: -4%; opacity: .8; -webkit-mask: var(--texture) 0 0 / 900px 420px; mask: var(--texture) 0 0 / 900px 420px; }
.rainfall > i { background: repeating-linear-gradient(102deg, transparent 0 11px, rgba(225,240,248,.42) 11px 12px, transparent 12px 23px); -webkit-mask-image: linear-gradient(transparent 22%, #000 45%); mask-image: linear-gradient(transparent 22%, #000 45%); }
${WEATHER_STYLES}.land { position: absolute; inset: 0; width: 100%; height: 100%; fill: var(--ground); }
.layer0, .layer1 { fill-opacity: .42; }
.layer2 { fill-opacity: .55; }
.ridge { fill: none; stroke: #fff; stroke-width: 2.5; vector-effect: non-scaling-stroke; }
.fade, .fog { pointer-events: none; }
.sky > canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity .8s; }
.sky > canvas.ready { opacity: 1; }
/* The clouds behind the texts can be white. */
.living .now { text-shadow: 0 0 3px rgba(8,28,44,.55), 0 1px 14px rgba(8,28,44,.6); }
:host([still]) .panorama :is(i, div) { animation: none; }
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

// src/rain.js
var MINUTE2 = 6e4;
var MIN_SCALE = 100;
var MARKS = [10, 20, 30, 40, 50];
var DRY_WINDOW = 50 * MINUTE2;
var MAX_STEP = 1.5 * MINUTE2;
function renderRain(location, now) {
  const empty = (key) => `<div class="empty">${escapeHtml(location.t(key))}</div>`;
  const entity = location.binarySensor("rain_within_hour");
  if (!entity) return empty("rain.no_entity");
  const state = location.state(entity);
  const attribute = location.attribute(entity, "forecast");
  const minutes = (Array.isArray(attribute) ? attribute : []).map((item) => ({ time: Date.parse(item?.datetime), value: item?.intensity })).filter(({ time, value }) => time > now - MINUTE2 && isNumber(value) && value >= 0).filter(({ time }) => time <= now + 60 * MINUTE2);
  if (state !== "on" && state !== "off" || !minutes.length) return empty("rain.unknown");
  const first = minutes.find(({ value }) => value > 0);
  if (!first) {
    const covered = minutes.at(-1).time >= now + DRY_WINDOW && minutes.every(({ time }, i) => time - (minutes[i - 1]?.time ?? now) <= MAX_STEP);
    if (!covered) return empty("rain.unknown");
    return `<div class="rain"${opens(entity)}><p>${escapeHtml(location.t("rain.none"))}</p></div>`;
  }
  const text = first.time <= now ? location.t("rain.now") : location.t("rain.from", { time: location.time(first.time) });
  const scale = Math.max(MIN_SCALE, ...minutes.map(({ value }) => value));
  const place = (time) => Math.max(0, time - now) / (60 * MINUTE2) * 100;
  const bars = minutes.filter(({ time, value }) => value > 0 && place(time) < 100).map(
    ({ time, value }) => `<i style="left:${place(time).toFixed(2)}%;height:${(value / scale * 100).toFixed(1)}%"></i>`
  ).join("");
  const marks = MARKS.map(
    (mark) => `<span style="left:${mark / 60 * 100}%">${escapeHtml(location.t("rain.minutes", { count: mark }))}</span>`
  ).join("");
  return `<div class="rain"${opens(entity)}><p>${escapeHtml(text)}</p><div class="chart" role="img" aria-label="${escapeHtml(text)}">${bars}</div><div class="marks" aria-hidden="true">${marks}</div><small>${escapeHtml(location.t("rain.scale"))}</small></div>`;
}
var SkyscapeRainCard = class extends SkyscapeCard {
  static key = "rain";
  static cardSize = 4;
  static getConfigForm() {
    return configForm([ENTITY_FIELD, ...TITLE_FIELDS], ["entity", "title"]);
  }
  /** @type {ReturnType<typeof setInterval> | undefined} */
  _clock;
  _update() {
    super._update();
    if (this.isConnected && this._config && !this._clock) {
      this._clock = setInterval(() => this._render(), MINUTE2);
      this._clock.unref?.();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._clock);
    this._clock = void 0;
  }
  content() {
    return `<div class="body">${this._title()}${renderRain(this.location, Date.now())}</div>`;
  }
  static styles = `
p { margin: 0 0 12px; line-height: 1.4; }
.rain:last-child p:last-child { margin-bottom: 0; }
.chart { position: relative; height: 96px; border-bottom: 1px solid var(--line); }
.chart i { position: absolute; bottom: 0; width: 1.3%; min-height: 2px; border-radius: 2px 2px 0 0; background: var(--rain); }
.marks { position: relative; height: 18px; margin-top: 4px; font-size: 12px; color: var(--soft); }
.marks span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
small { display: block; margin-top: 8px; font-size: 12px; color: var(--soft); }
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
var SkyscapeStationsCard = class extends SkyscapeCard {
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
var SkyscapeSummaryCard = class extends SkyscapeCard {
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
var DOCUMENTATION = "https://github.com/FabianGabor/ha-skyscape-cards#kártyák";
var isWeather2 = (entry) => entry.entity_id.startsWith("weather.");
var hasKey = (pattern) => (entry) => pattern.test(entry.translation_key ?? "");
var isForecast = hasKey(/^(short_forecast|(next_)?phenomenon.*)$/);
var isSummary = hasKey(/^(phenomenon_.*|nearest_observation|storm_expected_1h)$/);
var locationOf = (matches) => (hass, entry, entity) => matches(entry) ? { entity } : null;
function panoramaConfig(hass, entry, entity) {
  if (!isWeather2(entry)) return null;
  const type2 = bestForecast(hass.states[entity]);
  return type2 === "hourly" ? { entity } : { entity, forecast_type: type2 };
}
var dailyConfig = (hass, entry, entity) => (isWeather2(entry) || isForecast(entry)) && supportsForecast(hass.states[entity], "daily") ? { entity } : null;
function stationConfig(hass, entry, entity) {
  if (hass.entities[entity].device_id !== entry.device_id) {
    return { entity, station: entry.device_id };
  }
  return hasKey(/^measured_/)(entry) ? { entity } : null;
}
var CARDS = [
  [SkyscapePanoramaCard, panoramaConfig],
  [SkyscapeDailyCard, dailyConfig],
  [SkyscapeSummaryCard, locationOf((entry) => isWeather2(entry) || isSummary(entry))],
  [SkyscapeDayCard, locationOf(hasKey(/^day_forecast$/))],
  [SkyscapeRainCard, locationOf(hasKey(/^rain_within_hour$/))],
  [SkyscapeAlertsCard, locationOf(hasKey(/^(alert_.*|weather_alert)$/))],
  [SkyscapeStationsCard, stationConfig],
  [SkyscapeLocationsCard, () => null]
];
globalThis.customCards ??= [];
for (const [card, suggest] of CARDS) {
  const type2 = `skyscape-${card.key}-card`;
  const oldType = `idokep-${card.key}-card`;
  if (!customElements.get(oldType)) customElements.define(oldType, class extends card {
  });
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
      const entry = hass.entities?.[entityId] ?? { entity_id: entityId };
      const own = isIdokep(entry);
      if (!own && !(card.anySource && isWeather2(entry) && hass.states[entityId])) return null;
      const weather = own ? weatherOf(hass, entityId) : entityId;
      const config = weather && suggest(hass, entry, weather);
      return config ? { config: { type: `custom:${type2}`, ...config } } : null;
    }
  });
}
