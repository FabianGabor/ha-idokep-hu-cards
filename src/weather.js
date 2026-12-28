/** The drawings of severe weather in the sky of the panorama. */

/** @typedef {() => number} Random a source of numbers from 0 to 1 */

/** An image for a style sheet, inside url("…"). */
const image = (svg) =>
  `data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (character) => `%${character.charCodeAt(0).toString(16)}`)}`;

const TILE = { width: 900, height: 520 };

/** Rows of round heads, one in front of the other, as in the towering clouds of a storm. */
function heads() {
  let seed = 23;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const circles = [];
  for (let row = 0; row < 5; row += 1) {
    const bottom = 60 + row * 104;
    for (let tower = 0; tower < 4; tower += 1) {
      const middle = (tower + 0.5 * (row % 2) + 0.35 * random()) * 225;
      for (let i = 0; i < 13; i += 1) {
        const side = random() * 2 - 1;
        const up = random() * (1 - side ** 2);
        const radius = 30 + 34 * random() * (1 - 0.6 * up);
        circles.push([middle + side * 125, bottom - up * 92, radius, bottom - up * 60]);
      }
    }
  }
  // Those lower down are in front. A head over the edge of the tile goes on at the other side.
  return circles
    .sort((one, other) => one[3] - other[3])
    .flatMap(([x, y, radius]) =>
      [-1, 0, 1].flatMap((column) =>
        [-1, 0, 1].map((row) => [x + column * TILE.width, y + row * TILE.height, radius, row]),
      ),
    )
    .sort((one, other) => one[3] - other[3])
    .filter(
      ([x, y, radius]) =>
        x > -radius - 40 &&
        x < TILE.width + radius + 40 &&
        y > -radius - 40 &&
        y < TILE.height + radius + 40,
    )
    .map(
      ([x, y, radius]) =>
        `<circle cx='${Math.round(x)}' cy='${Math.round(y)}' r='${Math.round(radius)}'/>`,
    )
    .join("");
}

/**
 * The light on towering clouds, as an alpha mask: every head is bright at the top and
 * dark below, and turbulence makes its edge ragged.
 */
const BILLOWS = image(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${TILE.width}' height='${TILE.height}'><radialGradient id='g' cx='.42' cy='.2' r='.85'><stop stop-color='#fff'/><stop offset='.3' stop-color='#bbb' stop-opacity='.95'/><stop offset='.65' stop-color='#444' stop-opacity='.8'/><stop offset='1' stop-color='#000' stop-opacity='0'/></radialGradient><filter id='f' filterUnits='userSpaceOnUse' x='-40' y='-40' width='${TILE.width + 80}' height='${TILE.height + 80}' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' x='0' y='0' width='${TILE.width}' height='${TILE.height}' baseFrequency='.02 .024' numOctaves='4' seed='8' stitchTiles='stitch'/><feTile result='n'/><feDisplacementMap in='SourceGraphic' in2='n' scale='46' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='1.6'/><feColorMatrix type='luminanceToAlpha'/></filter><g filter='url(#f)' fill='url(#g)'><path fill='#000' d='M-40-40h${TILE.width + 80}v${TILE.height + 80}h-${TILE.width + 80}z'/>${heads()}</g></svg>`,
);

const fixed = (value) => value.toFixed(1);

/**
 * A jagged line downwards from a point; every step goes on roughly in the same direction.
 *
 * @param {number[]} start
 * @param {number} length
 * @param {number} lean
 * @param {number} steps
 * @param {Random} random
 */
function jagged([x, y], length, lean, steps, random) {
  const points = [[x, y]];
  for (let step = 1; step <= steps; step += 1) {
    const [lastX, lastY] = points[step - 1];
    points.push([
      lastX + lean + (random() - 0.5) * 17,
      lastY + (length / steps) * (0.7 + 0.6 * random()),
    ]);
  }
  return points;
}

const line = (points) => `M${points.map(([x, y]) => `${fixed(x)} ${fixed(y)}`).join("L")}`;

/**
 * A flash of lightning with its branches, from the top edge of the sky, and the cloud that it lights up from inside.
 *
 * @param {number} position in % of the width
 * @param {Random} random
 * @param {number} scale
 */
export function bolt(position, random, scale = 1) {
  const lean = (random() - 0.5) * 5;
  const trunk = jagged([60, -6], 200, lean, 15, random);
  const branches = [3, 6, 9].map((start, index) => {
    const side = (index % 2 ? 1 : -1) * (5 + 4 * random());
    return line(jagged(trunk[start], 62 - 12 * index, side, 6, random));
  });
  const style = `left:${position.toFixed(2)}%;--scale:${scale}`;
  return `<div class="flash" style="${style}"></div><svg class="bolt" viewBox="0 0 120 200" style="${style}"><path class="branch" d="${branches.join("")}"/><path d="${line(trunk)}"/></svg>`;
}

/**
 * A small cube of ice.
 *
 * @param {number} x in % of the width
 * @param {number} y in % of the height
 * @param {Random} random
 */
export function iceCube(x, y, random) {
  const depth = random();
  return `<b class="ice" style="left:${x.toFixed(2)}%;top:${fixed(y)}%;opacity:${(0.55 + 0.45 * depth).toFixed(2)};--size:${fixed(5 + 8 * depth ** 2)}px;--turn:${Math.round(random() * 120)}deg"></b>`;
}

/**
 * Faint stripes that the wind draws across the sky.
 *
 * @param {number} count
 * @param {number} width the usual length of a stripe in % of the width
 * @param {Random} random
 */
export function gusts(count, width, random) {
  let html = "";
  for (let i = 0; i < count; i += 1) {
    const length = width * (0.5 + random());
    const x = random() * (100 + length) - length;
    // One in every slice of the height, so they are never in a heap.
    const y = 6 + ((i * 7) % count) * (80 / count) + random() * 4;
    html += `<i style="left:${x.toFixed(2)}%;top:${fixed(y)}%;width:${length.toFixed(2)}%;opacity:${(0.35 + 0.65 * random()).toFixed(2)}"></i>`;
  }
  return html;
}

export const WEATHER_STYLES = `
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
