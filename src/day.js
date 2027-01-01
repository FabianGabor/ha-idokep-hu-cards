/** Card with the written forecast of the day and what to wear. */

import { configForm, ENTITY_FIELD, SkyscapeCard, TITLE_FIELDS } from "./card.js";
import { escapeHtml, opens } from "./html.js";

/** @import { CardConfig } from "./types.js" */
/** @import { Location } from "./location.js" */

/**
 * @param {Location} location
 * @param {CardConfig} config
 */
export function renderDay(location, config) {
  const empty = (key) => `<div class="empty">${escapeHtml(location.t(key))}</div>`;
  const entity = location.sensor("day_forecast");
  if (!entity) return empty("day.no_entity");
  const value = (name) => location.attribute(entity, name);
  // An unavailable sensor keeps no attributes, but an old state object may.
  const available = location.stateObj(entity)?.state !== "unavailable";
  const title = available ? value("title") : null;
  const text = available ? value("text") : null;
  if (!title && !text) return empty("day.unknown");
  const image = String(value("dress_image") ?? "");
  const dress = value("dress_title");
  const picture = image.startsWith("https://")
    ? `<img src="${escapeHtml(image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : "";
  const wear =
    !config.hide_dress && dress
      ? `<figure>${picture}<figcaption><strong>${escapeHtml(location.t("day.wear"))}</strong><span>${escapeHtml(dress)}</span></figcaption></figure>`
      : "";
  const byline = [value("author"), value("updated")].filter(Boolean).join(" · ");
  return `<div class="day"${opens(entity)}>${title ? `<h3>${escapeHtml(title)}</h3>` : ""}<div class="columns">${wear}${text ? `<p>${escapeHtml(text)}</p>` : ""}</div>${byline ? `<small>${escapeHtml(byline)}</small>` : ""}</div>`;
}

export class SkyscapeDayCard extends SkyscapeCard {
  static key = "day";
  static cardSize = 5;

  static getConfigForm() {
    return configForm(
      [ENTITY_FIELD, ...TITLE_FIELDS, { name: "hide_dress", selector: { boolean: {} } }],
      ["entity", "title"],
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
}
