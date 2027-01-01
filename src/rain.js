/** Card with the rain expected in the next hour, minute by minute. */

import { configForm, ENTITY_FIELD, SkyscapeCard, TITLE_FIELDS } from "./card.js";
import { escapeHtml, isNumber, opens } from "./html.js";

/** @import { Location } from "./location.js" */

const MINUTE = 6e4;
/** The scale has no unit; a full bar is at least this much. */
const MIN_SCALE = 100;
const MARKS = [10, 20, 30, 40, 50];
/** "No rain" needs minutes this far ahead, with no longer step between two of them. */
const DRY_WINDOW = 50 * MINUTE;
const MAX_STEP = 1.5 * MINUTE;

/**
 * @param {Location} location
 * @param {number} now
 */
export function renderRain(location, now) {
  const empty = (key) => `<div class="empty">${escapeHtml(location.t(key))}</div>`;
  const entity = location.binarySensor("rain_within_hour");
  if (!entity) return empty("rain.no_entity");
  const state = location.state(entity);
  const attribute = location.attribute(entity, "forecast");
  const minutes = (Array.isArray(attribute) ? attribute : [])
    .map((item) => ({ time: Date.parse(item?.datetime), value: item?.intensity }))
    .filter(({ time, value }) => time > now - MINUTE && isNumber(value) && value >= 0)
    .filter(({ time }) => time <= now + 60 * MINUTE);
  // Never claim a dry hour without its minutes.
  if ((state !== "on" && state !== "off") || !minutes.length) return empty("rain.unknown");
  const first = minutes.find(({ value }) => value > 0);
  if (!first) {
    // From now on, so that a gap at the start counts as well.
    const covered =
      minutes.at(-1).time >= now + DRY_WINDOW &&
      minutes.every(({ time }, i) => time - (minutes[i - 1]?.time ?? now) <= MAX_STEP);
    if (!covered) return empty("rain.unknown");
    return `<div class="rain"${opens(entity)}><p>${escapeHtml(location.t("rain.none"))}</p></div>`;
  }
  const text =
    first.time <= now
      ? location.t("rain.now")
      : location.t("rain.from", { time: location.time(first.time) });
  const scale = Math.max(MIN_SCALE, ...minutes.map(({ value }) => value));
  // The place of a bar is its time, so that a missing minute leaves a gap.
  const place = (time) => (Math.max(0, time - now) / (60 * MINUTE)) * 100;
  const bars = minutes
    .filter(({ time, value }) => value > 0 && place(time) < 100)
    .map(
      ({ time, value }) =>
        `<i style="left:${place(time).toFixed(2)}%;height:${((value / scale) * 100).toFixed(1)}%"></i>`,
    )
    .join("");
  const marks = MARKS.map(
    (mark) =>
      `<span style="left:${(mark / 60) * 100}%">${escapeHtml(location.t("rain.minutes", { count: mark }))}</span>`,
  ).join("");
  return `<div class="rain"${opens(entity)}><p>${escapeHtml(text)}</p><div class="chart" role="img" aria-label="${escapeHtml(text)}">${bars}</div><div class="marks" aria-hidden="true">${marks}</div><small>${escapeHtml(location.t("rain.scale"))}</small></div>`;
}

export class SkyscapeRainCard extends SkyscapeCard {
  static key = "rain";
  static cardSize = 4;

  static getConfigForm() {
    return configForm([ENTITY_FIELD, ...TITLE_FIELDS], ["entity", "title"]);
  }

  /** @type {ReturnType<typeof setInterval> | undefined} */
  _clock;

  _update() {
    super._update();
    // The bars move with the time, not only with the entity.
    if (this.isConnected && this._config && !this._clock) {
      this._clock = setInterval(() => this._render(), MINUTE);
      // Node would wait for it at the end of the tests; browsers have no such thing.
      /** @type {{ unref?: () => void }} */ (this._clock).unref?.();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._clock);
    this._clock = undefined;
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
}
