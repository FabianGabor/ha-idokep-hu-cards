/**
 * Card that shows the next hours or days as one panorama of the sky.
 *
 * Every hour or day is a column of the same width. The space on the left is empty: the
 * current weather is written over it. When all of that is hidden, only the names of the rows
 * need room there, if there are any. The land is the temperature curve.
 *
 * It can also show only the present sky, for example as the background of other cards.
 */

import {
  checkWholeNumber,
  configForm,
  SkyscapeCard,
  WEATHER_FIELD,
  wholeNumberField,
} from "./card.js";
import {
  colorsAt,
  degrees,
  escapeHtml,
  icon,
  isNumber,
  MIN_PRECIPITATION_SCALE,
  mix,
  opens,
  weatherIcon,
} from "./html.js";
import { pageText } from "./i18n.js";
import { supportsForecast } from "./location.js";
import { MOON_SURFACE } from "./sky-moon.js";
import { hasScene, sceneOf } from "./sky-scenes.js";
import { LivingSky } from "./sky.js";
import { bolt, gusts, iceCube, WEATHER_STYLES } from "./weather.js";

/** @import { CardConfig, Day, Entity, GridOptions, Hour } from "./types.js" */
/** @import { Location } from "./location.js" */
/** @import { PresentSky } from "./sky-scenes.js" */

const MIN_HOURS = 6;
const MAX_HOURS = 36;
const MIN_DAYS = 3;
const MAX_DAYS = 30;
const DEFAULT_DAYS = 14;
const MAX_MIN_HEIGHT = 1000;
/** Sizes of the sun and the moon in percent of the usual ones. */
const SIZE_OPTIONS = ["sun_size", "moon_size"];
const MIN_SIZE = 50;
const MAX_SIZE = 200;
/** "current" is not a forecast: it shows only the present sky. */
const FORECAST_TYPES = ["hourly", "daily", "current"];
/** How the clouds of the living sky move. */
const CLOUD_MOTIONS = ["normal", "slow", "still"];
/** Options that hide a part of the current weather. */
const CURRENT_OPTIONS = [
  "hide_name",
  "hide_current_temperature",
  "hide_condition",
  "hide_short_forecast",
  "hide_alert",
];
/** Options that hide a part of the forecast. */
const FORECAST_OPTIONS = [
  "hide_temperature",
  "hide_precipitation",
  "hide_icons",
  "hide_wind",
  "hide_wind_description",
  "hide_sun",
  "hide_day_names",
  "hide_times",
  "hide_row_names",
];
/** Options for the look of the card, with every kind of forecast. */
const LOOK_OPTIONS = ["hide_land", "hide_background", "hide_source", "hide_animation"];
const MINUTE = 6e4;
const HOUR = 36e5;
const DAY = 24 * HOUR;
/** Those that only one kind of forecast has. */
const HOURLY_OPTIONS = ["hide_wind", "hide_wind_description", "hide_sun", "hide_day_names"];
const DAILY_OPTIONS = ["hide_icons"];
/** Those that every forecast has, but not the present sky. */
const ANY_FORECAST_OPTIONS = [
  "hide_temperature",
  "hide_precipitation",
  "hide_times",
  "hide_row_names",
];
/** The present sky changes in steps of this length, so other updates leave it alone. */
const SKY_STEP = 5 * MINUTE;
/** The least height of a section's row and the gap between two, in pixels. */
const ROW_HEIGHT = 56;
const ROW_GAP = 8;
/** The least height of the present sky in a section: two rows. */
const PRESENT_MIN_HEIGHT = 2 * ROW_HEIGHT + ROW_GAP;
/** After so many losses of the graphics card the sky is drawn without it. */
const MAX_SKY_LOSSES = 3;
/** Seconds after which every animation of the sky is at its start again. */
const ANIMATION_CYCLE = 10080;
/** Widths in pixels: a narrower card scrolls, in a wider one everything grows. */
const HOUR_WIDTH = 27.5;
const DAY_WIDTH = 46;
const NOW_WIDTH = 247.5;
/** Room for the names of the rows when the whole current weather is hidden. */
const NO_NOW_WIDTH = { hourly: 82.5, daily: 130 };
/** Without them too, just enough that the texts of the first column are not cut. */
const EDGE_WIDTH = 12;
/** Minutes since sunrise from which the sky has the colors of the day. */
const DAYLIGHT = 170;

/** Colors at the zenith and the horizon by minutes since sunrise or until sunset. */
const SKY_COLORS = [
  [-170, "#0B1B3A", "#1B3A5C"],
  [-75, "#17305E", "#3F5686"],
  [0, "#2F5C92", "#8FA0B8"],
  [75, "#3A79AC", "#A6CADB"],
  [170, "#2F7DB2", "#A9D8EA"],
];
const CLOUD_COLORS = {
  shade: { day: [126, 150, 164], night: [25, 42, 62] },
  puffs: { day: [236, 243, 246], night: [92, 116, 140] },
};
/** The towering clouds of a storm: what is in shadow and what is lit. */
const STORM_COLORS = {
  base: { day: [40, 49, 62], night: [13, 19, 32] },
  billows: { day: [128, 140, 154], night: [62, 74, 98] },
};
const DUST_COLORS = {
  haze: { day: [178, 138, 88], night: [66, 50, 36] },
  swirls: { day: [222, 190, 142], night: [112, 88, 62] },
};
/** How much of the sky the clouds cover. */
const CLOUDINESS = {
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
  "windy-variant": 0.6,
};
/** How much the clouds tower. */
const STORMINESS = { hail: 1, lightning: 1, "lightning-rainy": 1, pouring: 0.85, rainy: 0.55 };
const RAIN = ["rainy", "snowy-rainy", "lightning-rainy"];
const DOWNPOUR = ["pouring"];
const HAIL = ["hail"];
const WIND = ["windy", "windy-variant"];
/** Időkép has a dust storm in place of what Home Assistant calls exceptional; see `drawn`. */
const DUST = ["exceptional"];
const SNOW = ["snowy", "snowy-rainy"];
const LIGHTNING = ["lightning", "lightning-rainy"];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const cloudiness = (condition) => CLOUDINESS[condition] ?? 0;
const storminess = (condition) => STORMINESS[condition] ?? 0;
const oneOf = (conditions) => (condition) => (conditions.includes(condition) ? 1 : 0);

/** Pseudo-random numbers that are the same at every render, so nothing jumps. */
function randomNumbers() {
  let seed = 7;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Horizontal positions (in %) of the forecast, which has a column for every item. */
class Timeline {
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
    /** Without the current weather the space on the left belongs to the first column. */
    this.hasCurrent = nowWidth === NOW_WIDTH;
    this.columns = this.count + this.now;
  }

  /** Position of the left edge of a column; add 0.5 for its middle. */
  column(index) {
    return ((index + this.now) / this.columns) * 100;
  }

  /** Number of columns from the first one to a position, negative over the current weather. */
  offset(position) {
    return (position / 100) * this.columns - this.now;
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
}

/**
 * A timeline of hours, on which every time has its position.
 *
 * Some sources have a forecast only for every third hour or so, and the steps can change.
 */
class HourTimeline extends Timeline {
  constructor(hours, nowWidth) {
    const times = hours.map((hour) => Date.parse(hour.datetime));
    // The usual step, because some hours can be missing.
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
}

/** A timeline of days: the real sky over the current weather, daylight over the days. */
class DayTimeline extends Timeline {
  constructor(days, nowWidth, time) {
    super(days, DAY_WIDTH, nowWidth);
    this.time = time;
  }

  sunMinutes(position, sun) {
    if (!this.hasCurrent) return DAYLIGHT;
    const now = Math.min(DAYLIGHT, sun.minutes(this.time));
    return now + (DAYLIGHT - now) * clamp(this.offset(position) + 1, 0, 1);
  }
}

/** A single moment over the whole width of the card. */
class Present extends Timeline {
  constructor(condition, time) {
    super([{ datetime: "", condition }], 1, 0);
    this.condition = condition;
    this.time = time;
    // Neither the stars nor the disc of the sun can be seen through fog.
    this.clouds = condition === "fog" ? 1 : cloudiness(condition);
  }

  cloudsAt() {
    return this.clouds;
  }

  sunMinutes(_position, sun) {
    if (sun.known) return sun.minutes(this.time);
    if (this.condition === "clear-night") return -DAYLIGHT;
    // Colors between day and night when nothing is known.
    return this.condition ? DAYLIGHT : 0;
  }
}

/** Sunrise and sunset of the first day, repeated for the days after it. */
class Sun {
  constructor(sunrise, sunset) {
    this.rise = sunrise;
    this.set = sunset;
    this.known = !Number.isNaN(this.rise) && !Number.isNaN(this.set);
  }

  /** Move the times to the last sunrise before `time` and the sunset after that sunrise. */
  around(time) {
    if (!this.known) return this;
    const dayLength = (((this.set - this.rise) % DAY) + DAY) % DAY;
    this.rise = time - ((((time - this.rise) % DAY) + DAY) % DAY);
    this.set = this.rise + dayLength;
    return this;
  }

  /** Minutes since sunrise or until sunset, whichever is less; negative at night. */
  minutes(time) {
    if (!this.known) return 100;
    return Math.max(
      ...[-1, 0, 1, 2].map(
        (day) => Math.min(time - (this.rise + day * DAY), this.set + day * DAY - time) / 6e4,
      ),
    );
  }
}

/** 0 in the daytime, 1 when it is completely dark. */
const darkness = (minutes) => clamp((-minutes - 15) / 70, 0, 1);

function skyGradients(timeline, sun) {
  const zenith = [];
  const horizon = [];
  const steps = Math.round(timeline.columns * 3);
  for (let step = 0; step <= steps; step += 1) {
    const position = (step / steps) * 100;
    const [top, bottom] = colorsAt(SKY_COLORS, timeline.sunMinutes(position, sun));
    zenith.push(`rgb(${top}) ${position.toFixed(2)}%`);
    horizon.push(`rgb(${bottom}) ${position.toFixed(2)}%`);
  }
  return `<div style="background:linear-gradient(90deg,${zenith})"></div><div class="horizon" style="background:linear-gradient(90deg,${horizon})"></div>`;
}

/** Severe weather, which has to be seen even if it lasts only an hour. */
const SEVERE_LAYERS = ["storm", "dust", "gusts", "rainfall downpour"];

/** A layer that is visible only at the hours for which `weight` is not zero. */
function weatherLayer(timeline, current, className, weight, content = "<i></i>") {
  const weights = timeline.items.map((item) => weight(item.condition));
  const at = (index) => weights[clamp(index, 0, weights.length - 1)];
  const now = timeline.hasCurrent ? weight(current) : weights[0];
  if (!now && !weights.some(Boolean)) return "";
  const stops = weights.map((_, i) => {
    // The weather changes slowly between hours, but every day has its own.
    const smooth =
      timeline instanceof DayTimeline
        ? at(i)
        : (at(i - 2) + 2 * at(i - 1) + 3 * at(i) + 2 * at(i + 1) + at(i + 2)) / 9;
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
  // Over the current weather the sky can be different from the first day. The present is
  // a single column, but a gradient needs two colors.
  if (!(timeline instanceof HourTimeline)) stops.unshift(stop(-1));
  return `linear-gradient(90deg,${stops})`;
}

/** Number of snowflakes over a whole forecast, and over the present sky. */
const FLAKES = 900;
const PRESENT_FLAKES = 260;
const HAILSTONES = 700;
const PRESENT_HAILSTONES = 110;

const dot = (x, y, opacity, size) =>
  `<b style="left:${x.toFixed(2)}%;top:${y.toFixed(1)}%;opacity:${opacity.toFixed(2)};--size:${size.toFixed(1)}px"></b>`;

/**
 * @param {HourTimeline | DayTimeline | Present} timeline
 * @param {Sun} sun
 * @param {() => number} random
 * @param {number[]} moons positions of the moons, which hide the stars behind them
 */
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

const flake = (x, y, depth) => dot(x, y, 0.4 + 0.6 * depth, 2 + depth * 3);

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

/** Hail over its hours or days, and over the current weather if it is falling now. */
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

/** Every day with lightning has a bolt; of the hours the first one, and every third after it. */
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

/** 0 at the new moon, 0.5 when it is full. */
function moonPhase(time) {
  const lunation = 29.530588;
  const newMoon = Date.UTC(2000, 0, 6, 18, 14);
  return ((((time - newMoon) / DAY / lunation) % 1) + 1) % 1;
}

/**
 * The moon with its real surface. Its dark side is as dark as the sky around it, so only the
 * lit part is drawn, and the edge between them is soft.
 */
function moon(time, position, opacity) {
  const phase = moonPhase(time);
  const cosine = Math.cos(2 * Math.PI * phase);
  const waxing = phase < 0.5;
  const radius = 24;
  const lit = `M0 ${-radius}A${radius} ${radius} 0 0 ${waxing ? 1 : 0} 0 ${radius}A${Math.abs(radius * cosine).toFixed(2)} ${radius} 0 0 ${cosine > 0 === waxing ? 0 : 1} 0 ${-radius}Z`;
  const left = position.toFixed(2);
  // There can be a moon for every night.
  const id = `moon-${left.replace(".", "-")}`;
  // The disc is a bit smaller than the lit part, so its outer edge stays sharp.
  return `<svg class="moon" viewBox="-23 -23 46 46" style="left:${left}%;opacity:${opacity.toFixed(2)}"><filter id="${id}-soft"><feGaussianBlur stdDeviation="1"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-23" y="-23" width="46" height="46"><path d="${lit}" filter="url(#${id}-soft)"/></mask><g mask="url(#${id})"><image x="-22" y="-22" width="44" height="44" href="${MOON_SURFACE}"/></g></svg>`;
}

const sunDisc = (position, height, clouds) =>
  `<div class="sun${clouds > 0.5 ? " veiled" : ""}" style="left:${position.toFixed(2)}%;top:${(40 - 22 * height).toFixed(1)}%;opacity:${(1 - 0.8 * clouds).toFixed(2)}"></div>`;

/** The sun near noon and the moon at the clearest hour of each night. */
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

/** The light of the present sky: it crosses the card between sunrise and sunset. */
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
  return [0, 1, 2]
    .flatMap((day) => [sun.rise + day * DAY, sun.set + day * DAY])
    .filter((time) => time > timeline.start - 2 * HOUR && time < timeline.end + 2 * HOUR)
    .map(
      (time) =>
        `<div class="glow" style="left:${timeline.position(time).toFixed(2)}%;opacity:${(1 - 0.6 * timeline.cloudsAtTime(time)).toFixed(2)}"></div>`,
    )
    .join("");
}

/** Hour-wide columns that the text next to the line of the sunset needs in one line and in two. */
const SUN_LABEL_COLUMNS = 4.5;
const NARROW_SUN_LABEL_COLUMNS = 2.8;

/** Sunrise and sunset are labelled only on the day the sensors are about. */
function sunLabels(location, timeline, sun) {
  return [
    ["sunrise", sun.rise],
    ["sunset", sun.set],
  ]
    .filter(([, time]) => time > timeline.start + HOUR && time < timeline.end - HOUR)
    .map(([key, time]) => {
      // The text must not reach over the edge of the card or the current weather.
      const width = timeline.columnWidth / HOUR_WIDTH;
      const left = (timeline.indexOf(time) + 0.5) * width;
      const right = timeline.count * width - left;
      const room = right >= SUN_LABEL_COLUMNS ? right : Math.max(left, right);
      if (room < NARROW_SUN_LABEL_COLUMNS) return "";
      const side = room === right ? "" : " before";
      const narrow = room < SUN_LABEL_COLUMNS ? " narrow" : "";
      const text = `${location.t(key)} ${location.time(time).replace(/\s/g, "\u00a0")}`;
      return `<div class="sun-label${side}${narrow}" style="left:${timeline.position(time).toFixed(2)}%"><span>${escapeHtml(text)}</span></div>`;
    })
    .join("");
}

/** Height (in %) of the middle of the temperature curve. */
const MIDDLE = 64;

/**
 * Vertical position (in %) of every column on the temperature curve.
 *
 * A column without a temperature is on the line between its neighbours; without any
 * temperature the ground is flat.
 */
function curveHeights(items) {
  const known = items.flatMap((item, index) => (isNumber(item.temperature) ? [index] : []));
  if (!known.length) return items.map(() => MIDDLE);
  const values = known.map((index) => items[index].temperature);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = Math.max(high - low, 7);
  return items.map((_, index) => {
    const before = known.filter((item) => item <= index).at(-1) ?? known[0];
    const after = known.find((item) => item >= index) ?? known.at(-1);
    const [from, to] = [items[before].temperature, items[after].temperature];
    const value =
      after > before ? from + ((to - from) * (index - before)) / (after - before) : from;
    return MIDDLE - ((value - (low + high) / 2) / range) * 24;
  });
}

/** A smooth curve through the points, in SVG path syntax. */
function curve(points) {
  const at = (index) => points[clamp(index, 0, points.length - 1)];
  let path = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const controls = [
      [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6],
      [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6],
      to,
    ];
    path += `C${controls.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(2)}`).join(" ")}`;
  }
  return path;
}

const landscape = (layers, line = "") =>
  `<svg class="land" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${layers.join("")}${line}</svg>`;

function land(timeline, heights, showLand, showLine) {
  const ridge = (layer) =>
    heights.map((height, index) => [
      timeline.column(index + 0.5) * 10,
      MIDDLE + (height - MIDDLE) * (1 - layer * 0.22) + layer * 7,
    ]);
  // The land goes on under the current weather, or up to the left edge like the curve.
  const start = (points, layer) => {
    if (!timeline.hasCurrent) return [[0, points[0][1]]];
    const plain = Math.max(70 + layer * 6, points[0][1] + 2);
    return [
      [0, 72 + layer * 6],
      [(timeline.now / timeline.columns) * 500, plain],
    ];
  };
  const end = (points) => [1000, points.at(-1)[1]];
  const layers = [0, 1, 2, 3].map((layer) => {
    const points = ridge(layer);
    const path = curve([...start(points, layer), ...points, end(points)]);
    return `<path class="layer${layer}" d="${path}L1000 101L0 101Z"/>`;
  });
  const top = ridge(0);
  const line = showLine
    ? `<path class="ridge" d="${curve([...(timeline.hasCurrent ? [] : start(top, 0)), ...top, end(top)])}"/>`
    : "";
  return landscape(showLand ? layers : [], line);
}

/** Flat land, as high as it is under the current weather next to a forecast. */
const flatLand = () =>
  landscape(
    [72, 78, 84, 90].map(
      (height, layer) =>
        `<path class="layer${layer}" d="M0 ${height}L1000 ${height}L1000 101L0 101Z"/>`,
    ),
  );

/** The words of Időkép for the wind, once for neighbouring hours that share them. */
function windTexts(timeline) {
  const runs = [];
  timeline.items.forEach((hour, index) => {
    const text = hour.wind_description ?? "";
    const last = runs.at(-1);
    if (last?.text === text) last.count += 1;
    else runs.push({ text, index, count: 1 });
  });
  return runs
    .filter(({ text, count }) => text && count * timeline.columnWidth >= text.length * 6.8)
    .map(
      ({ text, index, count }) =>
        `<span style="left:${timeline.column(index).toFixed(2)}%;width:${((count / timeline.columns) * 100).toFixed(2)}%">${escapeHtml(text)}</span>`,
    )
    .join("");
}

/** Height in pixels of a precipitation bar. */
const BAR_HEIGHT = 62;
const barHeight = (ratio) => Math.round(ratio * BAR_HEIGHT);

const bar = (size, label) =>
  `<div class="chance" style="${size}">${label ? `<span>${escapeHtml(label)}</span>` : ""}</div>`;

/** A row under the chart, or nothing if the row is hidden. */
const row = (hidden, className, content) =>
  hidden ? "" : `<div class="${className}">${content}</div>`;

/** A column with its details, which open when it is pointed at or focused. */
function column(timeline, index, { height, labelled, temperature, heading, details, chart, axis }) {
  // Low on the card the details open upwards, otherwise they would be cut off.
  const side = height > 55 ? " up" : "";
  const edge = index < 4 ? " first" : index > timeline.count - 5 ? " last" : "";
  const texts = details.filter(Boolean);
  return `<div class="hour${labelled ? " labelled" : ""}${temperature ? "" : " unknown"}${edge}${side}" tabindex="${index ? -1 : 0}" role="img" aria-label="${escapeHtml([heading, ...texts].join(", "))}" style="--y:${height.toFixed(1)}%"><div class="degrees">${temperature}</div>
<div class="tip"><strong>${escapeHtml(heading)}</strong>${texts.map((text) => `<span>${escapeHtml(text)}</span>`).join("")}</div>${chart}
<div class="axis">${axis}</div></div>`;
}

/**
 * The precipitation bars of hours: the chance, or the amount if the source has no chance.
 * An amount that would be written as zero has no bar.
 */
function rainOf(location, hours, config) {
  const byChance = hours.some((hour) => isNumber(hour.precipitation_probability));
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const digits = unit === "in" ? 2 : 1;
  const wettest = Math.max(
    MIN_PRECIPITATION_SCALE[unit] ?? MIN_PRECIPITATION_SCALE.mm,
    ...hours.map((hour) => hour.precipitation ?? 0),
  );
  /** @param {Hour} hour */
  const ratio = ({ precipitation_probability: chance, precipitation: amount }) => {
    if (config.hide_precipitation) return 0;
    if (byChance) return chance >= 5 ? chance / 100 : 0;
    return Number(amount?.toFixed(digits)) > 0 ? amount / wettest : 0;
  };
  return {
    ratio,
    label: (hour) =>
      byChance
        ? `${hour.precipitation_probability}%`
        : location.number(hour.precipitation, { maximumFractionDigits: digits }),
    /** The unit has to be written out if the bars are amounts. */
    unit: !byChance && hours.some((hour) => ratio(hour) > 0) ? unit : null,
  };
}

/**
 * @param {Location} location
 * @param {HourTimeline} timeline
 * @param {number} height
 * @param {Hour} hour
 * @param {number} index
 * @param {CardConfig} config
 * @param {ReturnType<typeof rainOf>} rain
 */
function hourColumn(location, timeline, height, hour, index, config, rain) {
  const { datetime, precipitation_probability: chance, wind_speed: wind } = hour;
  // Longer steps have wide columns, and their hours may never be divisible by three.
  const labelled = location.hour(datetime) % 3 === 0 || timeline.columnWidth > 1.5 * HOUR_WIDTH;
  const unit = (name) => location.attribute(location.weather, name) ?? "";
  const temperature = isNumber(hour.temperature) ? degrees(hour.temperature) : "";
  const title = [location.date(datetime, { weekday: "long" }), location.time(datetime)].join(" ");
  const arrow = isNumber(hour.wind_bearing)
    ? `<svg viewBox="-8 -8 16 16" style="transform:rotate(${hour.wind_bearing + 180}deg) scale(${isNumber(wind) ? Math.min(1.7, 0.8 + wind / 40).toFixed(2) : 1})"><path d="M0 -6.5L4 5L0 2.6L-4 5Z"/></svg>`
    : "";
  return column(timeline, index, {
    height,
    labelled,
    temperature: config.hide_temperature ? "" : temperature,
    heading: [title, temperature].filter(Boolean).join(", "),
    details: [
      location.condition(hour.condition),
      hour.wind_description,
      isNumber(wind) &&
        location.t("wind.speed", { value: Math.round(wind), unit: unit("wind_speed_unit") }),
      chance && location.t("precipitation.chance", { value: chance }),
      hour.precipitation && `${location.number(hour.precipitation)} ${unit("precipitation_unit")}`,
    ],
    chart:
      rain.ratio(hour) > 0
        ? bar(`height:${barHeight(rain.ratio(hour))}px`, labelled && rain.label(hour))
        : "",
    axis:
      row(config.hide_wind, "arrow", arrow) +
      row(config.hide_wind, "speed", labelled && isNumber(wind) ? Math.round(wind) : "") +
      row(
        config.hide_times,
        "time",
        labelled ? escapeHtml(location.date(datetime, { hour: "numeric" })) : "",
      ),
  });
}

/** The items with the weather that is drawn in the sky; the texts keep the original. */
const drawnItems = (location, items) =>
  items.map((item) => ({ ...item, condition: location.drawn(item.condition) }));

/** The parts of the panorama that only hours have. */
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
    overlay:
      (config.hide_sun ? "" : sunLabels(location, timeline, sun)) +
      (hasWindText
        ? `<div class="winds" style="bottom:${axisHeight + 16}px">${windTexts(timeline)}</div>`
        : "") +
      (hasNames && rain.unit
        ? rowName(timeline, base, location.t("precipitation.unit", { unit: rain.unit }), " over")
        : "") +
      (hasNames && hasWind
        ? rowName(timeline, timesHeight + 7, location.t("wind.unit", { unit: windUnit }))
        : "") +
      (config.hide_day_names ? "" : dayLabels(location, timeline, rain)),
    columns: hours.map((hour, index) =>
      hourColumn(location, timeline, heights[index], hour, index, config, rain),
    ),
  };
}

/** The parts of the panorama that only days have. */
function daily(location, days, config, roomFor, now) {
  // Higher than the hours, because more rows and bars are under it.
  const heights = curveHeights(days).map((height) => height - 8);
  const unit = location.attribute(location.weather, "precipitation_unit") ?? "mm";
  const wettest = Math.max(
    MIN_PRECIPITATION_SCALE[unit] ?? MIN_PRECIPITATION_SCALE.mm,
    ...days.map((day) => day.precipitation ?? 0),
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
      maximumFractionDigits: unit === "in" ? 2 : 1,
    });
    const month = index === 0 || date.getDate() === 1;
    const weekend = date.getDay() % 6 === 0;
    return column(timeline, index, {
      height: heights[index],
      labelled: true,
      temperature: config.hide_temperature ? "" : temperature,
      heading: [format({ month: "long", day: "numeric", weekday: "long" }), temperature, low]
        .filter(Boolean)
        .join(", "),
      details: [location.condition(day.condition), day.precipitation > 0 && `${rain} ${unit}`],
      chart:
        day.precipitation > 0 && !config.hide_precipitation
          ? bar(`--part:${(day.precipitation / wettest).toFixed(3)}`, rain)
          : "",
      axis:
        row(config.hide_icons, "icon", icon(weatherIcon(day.condition))) +
        row(!hasLow, "low", low) +
        row(
          config.hide_times,
          `date${weekend ? " weekend" : ""}`,
          `<b>${date.getDate()}</b><span>${escapeHtml(format(month ? { month: "short" } : { weekday: "short" }))}</span>`,
        ),
    });
  });
  return {
    timeline,
    heights,
    base,
    glow: "",
    lights: { html: "", moons: [] },
    overlay:
      (hasNames && hasRain
        ? rowName(timeline, base, location.t("precipitation.unit", { unit }), " over")
        : "") +
      (hasNames && hasLow ? rowName(timeline, datesHeight + 9, location.t("temperature.low")) : ""),
    columns,
  };
}

/** The name of a row, on the left of the first column. */
const rowName = (timeline, bottom, text, className = "") =>
  `<div class="row-name${className}" style="right:${(100 - timeline.column(-0.3)).toFixed(2)}%;bottom:${bottom}px">${escapeHtml(text)}</div>`;

/** The name of the day at every midnight, above the precipitation bars, if there is room for it. */
function dayLabels(location, timeline, rain) {
  const hours = timeline.items;
  const day = (hour) =>
    location.date(hour.datetime, { year: "numeric", month: "numeric", day: "numeric" });
  return hours
    .map((hour, index) => {
      if (!index || index > hours.length - 4 || day(hour) === day(hours[index - 1])) return "";
      const ratio = Math.max(...hours.slice(index, index + 3).map(rain.ratio));
      const above = ratio > 0 ? barHeight(ratio) + 26 : 2;
      return `<div class="day" style="left:${timeline.column(index).toFixed(2)}%;bottom:calc(var(--base) + ${above}px)">${escapeHtml(location.date(hour.datetime, { weekday: "long" }))}</div>`;
    })
    .join("");
}

/**
 * @param {Location} location
 * @param {CardConfig} config
 */
function currentWeather(location, config) {
  const { weather, alert } = location;
  const temperature = location.attribute(weather, "temperature");
  const forecast = location.state(location.sensor("short_forecast"));
  const description =
    location.state(location.sensor("condition_hu")) ?? location.condition(location.state(weather));
  const shield = alert?.known ? "shield-check-outline" : "help-circle-outline";
  const label = [
    location.name,
    location.formatted(weather),
    isNumber(temperature) && degrees(temperature),
    location.t("details"),
  ];
  const parts = [
    !config.hide_name && `<div class="name">${escapeHtml(location.name)}</div>`,
    !config.hide_current_temperature &&
      `<div class="temperature" aria-label="${escapeHtml(label.filter(Boolean).join(", "))}"${opens(weather)}>${isNumber(temperature) ? degrees(temperature).replace("°", "<sup>°</sup>") : "–"}</div>`,
    !config.hide_condition && `<div class="condition">${escapeHtml(description)}</div>`,
    !config.hide_short_forecast &&
      forecast &&
      `<div class="forecast">${escapeHtml(forecast)}</div>`,
    !config.hide_alert &&
      alert &&
      `<div class="alert ${alert.level ?? ""}"${opens(alert.entity)}>${icon(alert.active ? "alert" : shield)}<span>${escapeHtml(alert.text)}</span></div>`,
  ];
  return `<div class="now">${parts.filter(Boolean).join("\n")}</div>`;
}

const forecastType = (config) => config.forecast_type ?? "hourly";

/** The most detailed forecast that a weather entity has; without any only its present sky.
 * @param {Entity | undefined} stateObj
 */
export const bestForecast = (stateObj) =>
  ["hourly", "daily"].find((type) => supportsForecast(stateObj, type)) ?? "current";

/** Heights (in %) between which the sky becomes transparent, or null if it doesn't. */
function fadeOf({ fade_start: start, fade_end: end }) {
  return start === undefined && end === undefined ? null : [start ?? 0, end ?? 100];
}

/** The style attribute of a layer that belongs to the sky. */
function fadeStyle(config) {
  const fade = fadeOf(config);
  if (!fade) return "";
  const mask = `linear-gradient(#000 ${fade[0]}%,transparent ${fade[1]}%)`;
  return ` style="-webkit-mask-image:${mask};mask-image:${mask}"`;
}

/** The fog is in front of the land, so it has to become transparent separately. */
const fadeFog = (fog, config) =>
  fog && fadeOf(config) ? `<div class="fade"${fadeStyle(config)}>${fog}</div>` : fog;

function landClass(config) {
  if (!config.hide_land) return "";
  // Without land the texts under the curve are on the sky, unless the sky ends above them.
  return fadeOf(config) ? " no-land" : " no-land on-sky";
}

/** Clouds or dust as the content of their layer: one part for each of the colors. */
const colored = (timeline, sun, colors) =>
  Object.entries(colors)
    .map(
      ([name, color]) =>
        `<div class="${name}" style="background:${cloudGradient(timeline, sun, color)}"></div>`,
    )
    .join("");

/** The layers of the weather that have the same drawing over every column. */
function weatherLayers(timeline, sun, condition, windStripes) {
  const layer = (...args) => weatherLayer(timeline, condition, ...args);
  return [
    layer("clouds", cloudiness, colored(timeline, sun, CLOUD_COLORS)),
    layer("storm", storminess, colored(timeline, sun, STORM_COLORS)),
    layer("dust", oneOf(DUST), colored(timeline, sun, DUST_COLORS)),
    layer("rainfall", oneOf(RAIN)),
    layer("rainfall downpour", oneOf(DOWNPOUR)),
    layer("gusts", oneOf([...WIND, ...DUST]), windStripes),
  ].join("");
}

const FOG = "<i></i><i></i><i></i>";

function sunOf(location, now) {
  const { rise, set } = location.sunTimes(now);
  return new Sun(rise, set);
}

/**
 * The coming hours. Steps shorter than an hour are left out, and the item of the present is
 * the one that the next one has not replaced yet.
 *
 * @param {Hour[]} forecast
 * @param {number} count number of hours
 * @param {number} now
 */
function comingHours(forecast, count, now) {
  /** @type {{ hour: Hour, time: number }[]} */
  const kept = [];
  for (const hour of forecast) {
    const time = Date.parse(hour.datetime);
    const last = kept.at(-1)?.time ?? -Infinity;
    if (time - last >= HOUR) kept.push({ hour, time });
  }
  const coming = kept.filter(({ time }, index) => (kept[index + 1]?.time ?? time + HOUR) > now);
  return coming
    .filter(({ time }, index) => index < 2 || time < coming[0].time + count * HOUR)
    .map(({ hour }) => hour);
}

const skyTime = (now) => Math.floor(now / SKY_STEP) * SKY_STEP;

/**
 * What the living sky has to show now, or null if the weather is unknown.
 *
 * @param {Location} location
 * @param {number} now
 * @returns {PresentSky | null}
 */
export function presentSky(location, now) {
  const condition = location.drawn(location.state(location.weather));
  if (!hasScene(condition)) return null;
  const time = skyTime(now);
  const sun = sunOf(location, time).around(time);
  const minutes = new Present(condition, time).sunMinutes(0, sun);
  const present = { condition, darkness: darkness(minutes), warmth: 0, sun: [0, 0], sunlight: 0 };
  // Nobody knows where the sun and the moon are without the times of the sunrise and sunset.
  if (!sun.known) return { ...present, moon: null };
  const dayLength = sun.set - sun.rise;
  const elapsed = time - sun.rise;
  // Shortly before the sunrise it is below the horizon on the left, not on the right.
  const isMorning = elapsed > (dayLength + DAY) / 2;
  const day = (isMorning ? elapsed - DAY : elapsed) / dayLength;
  const night = clamp((elapsed - dayLength) / (DAY - dayLength), 0, 1);
  const place = (part) => [0.1 + 0.8 * part, 0.45 + 0.35 * (1 - (2 * part - 1) ** 2)];
  return {
    ...present,
    warmth: clamp(1 - Math.abs(minutes) / 75, 0, 1),
    sun: place(day),
    sunlight: clamp((minutes + 8) / 16, 0, 1),
    moon: [...place(night), moonPhase(time)],
  };
}

/**
 * Only the present sky, the same over the whole width.
 *
 * @param {Location} location
 * @param {CardConfig} config
 * @param {number} now
 * @param {boolean} living whether the living sky will be put into it
 */
function renderPresent(location, config, now, living) {
  const time = skyTime(now);
  const sun = sunOf(location, time).around(time);
  const condition = location.drawn(location.state(location.weather));
  const present = new Present(condition, time);
  const random = randomNumbers();
  const layer = (...args) => weatherLayer(present, condition, ...args);
  let weather = "";
  // Stars or a bright sun would tell that the sky is clear.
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

/**
 * @param {Location} location
 * @param {{ hourly?: Hour[], daily?: Day[] }} forecasts
 * @param {CardConfig} config
 */
export function renderPanorama(location, forecasts, config, now = Date.now(), living = false) {
  if (forecastType(config) === "current") return renderPresent(location, config, now, living);
  const isDaily = forecastType(config) === "daily";
  const hours = comingHours(forecasts.hourly ?? [], config.hours ?? MAX_HOURS, now);
  const days = (forecasts.daily ?? []).slice(0, config.days ?? DEFAULT_DAYS);
  const current = currentWeather(location, config);
  if ((isDaily ? days : hours).length < 2) {
    // Without the current weather an empty sky would look like an error, and a forecast
    // that the source doesn't have will never come.
    const never = !location.supportsForecast(forecastType(config));
    const text =
      never || CURRENT_OPTIONS.every((name) => config[name])
        ? `<div class="now"><div class="condition">${escapeHtml(location.missingForecast(isDaily ? forecasts.daily : forecasts.hourly, forecastType(config)))}</div></div>`
        : current;
    return `<div class="panorama waiting${landClass(config)}"><div class="sky"${fadeStyle(config)}></div>${text}</div>`;
  }
  const sun = sunOf(location, now);
  const noCurrent = CURRENT_OPTIONS.every((name) => config[name]);
  /** The space on the left; the names of the rows need some even without the current weather. */
  const roomFor = (hasNames) => {
    if (!noCurrent) return NOW_WIDTH;
    return hasNames ? NO_NOW_WIDTH[forecastType(config)] : EDGE_WIDTH;
  };
  const { timeline, heights, base, glow, lights, overlay, columns } = isDaily
    ? daily(location, days, config, roomFor, now)
    : hourly(location, hours, config, roomFor, sun);
  const random = randomNumbers();
  const condition = location.drawn(location.state(location.weather));
  const layer = (...args) => weatherLayer(timeline, condition, ...args);
  const showLine =
    !config.hide_temperature && timeline.items.some((item) => isNumber(item.temperature));
  return `<div class="scroll"><div class="panorama${landClass(config)}" style="min-width:${Math.round(timeline.columns * timeline.columnWidth)}px;--base:${base}px">
<div class="sky"${fadeStyle(config)}>${skyGradients(timeline, sun)}${glow}${stars(timeline, sun, random, lights.moons)}${lights.html}
${weatherLayers(timeline, sun, condition, gusts(64, 9, random))}${snowflakes(timeline, random)}${hailstones(timeline, condition, random)}${lightning(timeline, random)}</div>
${land(timeline, heights, !config.hide_land, showLine)}${fadeFog(layer("fog", oneOf(["fog"]), FOG), config)}${overlay}
<div class="hours${isDaily ? " daily" : ""}" style="left:${timeline.column(0).toFixed(2)}%">${columns.join("")}</div>
${current}</div></div>`;
}

const CLOUD_TEXTURE = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='900' height='420'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.0045 .013' numOctaves='5' seed='11' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3.4 0 0 0 -1.55'/></filter><rect width='900' height='420' filter='url(#f)'/></svg>",
).replace(/[()']/g, (character) => `%${character.charCodeAt(0).toString(16)}`);

/** A closed group of fields and switches in the visual editor; its values are options of the card. */
const switches = (name, options, fields = []) => ({
  name,
  type: "expandable",
  flatten: true,
  schema: [...fields, ...options.map((option) => ({ name: option, selector: { boolean: {} } }))],
});

export class SkyscapePanoramaCard extends SkyscapeCard {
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
    const type = bestForecast(hass.states?.[config.entity]);
    return { ...config, forecast_type: type, hours: MAX_HOURS };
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
        wholeNumberField("days", MIN_DAYS, MAX_DAYS),
        switches("current_options", CURRENT_OPTIONS),
        switches("forecast_options", FORECAST_OPTIONS),
        switches("look_options", LOOK_OPTIONS, [
          wholeNumberField("min_height", 0, MAX_MIN_HEIGHT),
          wholeNumberField("fade_start", 0, 100),
          wholeNumberField("fade_end", 0, 100),
          ...SIZE_OPTIONS.map((name) => wholeNumberField(name, MIN_SIZE, MAX_SIZE)),
          selectField("cloud_motion", CLOUD_MOTIONS),
        ]),
      ],
      [
        ...["entity", "forecast_type", "hours", "days", "min_height", "fade_start", "fade_end"],
        ...HOURLY_OPTIONS,
        ...DAILY_OPTIONS,
        ...ANY_FORECAST_OPTIONS,
        ...SIZE_OPTIONS,
        "cloud_motion",
        ...LOOK_OPTIONS,
      ],
    );
  }

  checkConfig(config) {
    super.checkConfig(config);
    checkWholeNumber(config, "hours", MIN_HOURS, MAX_HOURS);
    checkWholeNumber(config, "days", MIN_DAYS, MAX_DAYS);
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
    const [start, end] = fadeOf(config) ?? [0, 100];
    if (start >= end) throw new Error(pageText("error.fade", { start, end }));
  }

  get _isPresent() {
    return forecastType(this._config) === "current";
  }

  setConfig(config) {
    super.setConfig(config);
    this.toggleAttribute("current", this._isPresent);
    this.toggleAttribute("no-background", Boolean(config.hide_background));
    this.toggleAttribute("still", Boolean(config.hide_animation));
    const share = (size) => (size === undefined ? undefined : `${size / 100}`);
    const { min_height: height, sun_size: sunSize, moon_size: moonSize } = config;
    this._setStyle("--panorama-min-height", height === undefined ? undefined : `${height}px`);
    this._setStyle("--sun-size", share(sunSize));
    this._setStyle("--moon-size", share(moonSize));
  }

  _setStyle(name, value) {
    if (value === undefined) this.style.removeProperty(name);
    else this.style.setProperty(name, value);
  }

  getGridOptions() {
    const options = super.getGridOptions();
    const height = this._config.min_height ?? (this._isPresent ? PRESENT_MIN_HEIGHT : 0);
    // Rows that are too low for the card would let it reach over the next one.
    const needed = Math.max(1, Math.ceil((height + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
    return {
      ...options,
      rows: Math.max(options.rows, needed),
      min_rows: this._isPresent ? needed : Math.max(options.min_rows, needed),
    };
  }

  _update() {
    super._update();
    // The present sky changes with the time too, not only with the entities.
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
    this._clock = undefined;
  }

  _source() {
    return this._config.hide_source ? "" : super._source();
  }

  connectedCallback() {
    this._skyLosses = 0;
    super.connectedCallback();
    // The animations start again when the card is put back on the page.
    if (this._card) this._setPhase();
  }

  _render() {
    const ready = this.isConnected && this._hass && this._locations.length && this._isPresent;
    const present = ready ? presentSky(this.location, Date.now()) : null;
    if (present) this._startSky();
    else this._stopSky();
    super._render();
    if (!this._sky) return;
    // The canvas is not in the markup, so it has to be put back into a new one.
    const { canvas } = this._sky;
    const place = this._card.querySelector(".living > .sky");
    if (canvas.parentNode !== place) place?.append(canvas);
    const {
      sun_size: sunSize = 100,
      moon_size: moonSize = 100,
      hide_animation: still,
      cloud_motion: motion,
    } = this._config;
    const scene = sceneOf(present, { sunSize: sunSize / 100, moonSize: moonSize / 100 });
    this._sky.show(present.condition, scene, Boolean(still), motion);
  }

  _startSky() {
    if (this._sky || this._skyLosses >= MAX_SKY_LOSSES) return;
    try {
      this._sky = new LivingSky(() => {
        this._sky = undefined;
        this._skyLosses += 1;
        this._render();
      });
    } catch {
      // The drawings are there for browsers and devices that can't do it.
      this._skyLosses = MAX_SKY_LOSSES;
    }
  }

  _stopSky() {
    this._sky?.destroy();
    this._sky = undefined;
  }

  _replaceContent(html) {
    super._replaceContent(html);
    this._setPhase();
  }

  /** Let the new clouds go on from where the old ones were. */
  _setPhase() {
    const seconds = (Date.now() / 1000) % ANIMATION_CYCLE;
    /** @type {HTMLElement} */ (this._card).style.setProperty("--phase", `-${seconds.toFixed(3)}s`);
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
    // One Tab stop for all hours; the arrow keys move between them.
    this.shadowRoot.addEventListener("keydown", (/** @type {KeyboardEvent} */ event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      const hour = /** @type {HTMLElement} */ (event.target).closest?.(".hour");
      if (!step || !hour) return;
      event.preventDefault();
      const next = step > 0 ? hour.nextElementSibling : hour.previousElementSibling;
      /** @type {HTMLElement | null} */ (next)?.focus();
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
}
