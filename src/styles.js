/** Styles shared by the cards. The colors follow the theme of Home Assistant.
 * Themes can still have the variables from before the cards were renamed. */

export const BASE_STYLES = `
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
