/** The lightning of the living sky: when it strikes, how bright it is, and the drawing of its channel. */

/** Seconds between two strikes. */
export const STRIKE_EVERY = 5;

/** Pseudo-random numbers from 0 to 1 that are always the same for a seed. */
function numbers(seed) {
  let state = (seed * 7919 + 13) % 2147483647;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

/**
 * The lightning at a moment: which strike it is, how long ago it began, and the light of the
 * distant lightning behind the clouds.
 */
export function stormAt(time) {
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

/** Weather without lightning. */
export const NO_STRIKE = { index: 0, since: Infinity, distant: 0 };

/**
 * The clouds are painted before the lightning lights them up, so its place changes while it is
 * dark: between two strikes for the channel, and early in the five seconds for the distant light.
 */
export const strikeNear = (time) => Math.floor((time + 1.6) / STRIKE_EVERY);
export const distantNear = (time) => Math.floor((time - 0.8) / STRIKE_EVERY);

/** The strike of a still picture, at its brightest. */
export const stillStrike = (time) => ({ index: strikeNear(time), since: 0.11, distant: 0 });

/** Seconds in which the channel comes down. */
const LEADER = 0.09;
const LENGTH = 1.6;

/**
 * Brightness of a strike by the seconds since it began: the channel comes down, then it lights
 * up twice. More flashes in a second could be harmful to people with photosensitive epilepsy.
 */
export function strikeLight(since) {
  if (since < 0 || since > LENGTH) return { reveal: 1, sky: 0, main: 0, branches: 0 };
  if (since < LEADER) {
    const part = since / LEADER;
    return { reveal: 1 - part * 1.05, sky: 0.12 * part, main: 0.1, branches: 0.28 };
  }
  const time = since - LEADER;
  const pulse = (start, power, fall) =>
    time < start ? 0 : power * Math.exp(-(time - start) / fall);
  return {
    reveal: -0.1,
    sky: pulse(0, 1, 0.15) + pulse(0.26, 0.45, 0.28),
    main: pulse(0, 1, 0.12) + pulse(0.26, 0.6, 0.2) + pulse(0, 0.05, 0.4),
    branches: pulse(0, 1, 0.09) + pulse(0.26, 0.12, 0.1),
  };
}

/** Where the distant lightning is on the picture, from the bottom left corner. */
export function distantPlace(index) {
  const random = numbers(index + 211);
  return [random(), 0.4 + 0.5 * random()];
}

/** The unit of the picture in pixels: its height, or less if it is tall. */
export const unitOf = (width, height) => Math.min(height, width * 1.2);

/**
 * The channel of a strike in the space of the clouds: it is born inside them at some
 * distance, leaves their base, and comes down.
 *
 * @param {number} index of the strike
 * @param {{ width: number, height: number, focal: number }} view
 */
export function channelOf(index, { width, height, focal }) {
  const random = numbers((index + 3) * 17 + 5);
  random();
  const distance = 0.98 + 0.5 * random();
  const half = ((0.5 * width) / unitOf(width, height)) * (distance / focal);
  const x = (random() - 0.5) * 1.15 * half;
  return { top: [x, 1, distance], base: [x + (random() - 0.5) * 0.12, 0.45, distance] };
}

/** A path between two points that is as rough from near as from far. */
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

/** Small sharp kinks on a path, but not at its ends. */
const kinked = (points, much, random) =>
  points.map(([x, y], index) =>
    index === 0 || index === points.length - 1
      ? [x, y]
      : [x + (random() - 0.5) * much, y + (random() - 0.5) * much * 0.5],
  );

/** The channel and its branches as paths in the space of the clouds, all of them at one distance. */
function strikePaths(from, edge, random) {
  const foot = Math.max(-edge, Math.min(edge, from[0] + (random() - 0.5) * 0.42));
  const lean = foot - from[0];
  const main = kinked(
    fractal([from[0], from[1]], [foot, -0.05], 0.18, random, 8),
    0.006,
    random,
  ).map(([x, y]) => [
    Math.abs(x) > edge ? Math.sign(x) * (edge + (Math.abs(x) - edge) * 0.25) : x,
    y,
  ]);
  const branches = [];
  // They go on downwards, away from the channel, and get thinner; only few come near the ground.
  const grow = (start, level, length, width, side) => {
    const angle = side * (0.32 + 0.5 * random()) + lean * 0.4;
    const end = [
      start[0] + Math.sin(angle) * length,
      Math.max(0.02, start[1] - Math.cos(angle) * length),
    ];
    const points = kinked(fractal(start, end, 0.27, random, 7 - level), 0.005, random);
    branches.push({ points, width, level });
    for (let i = 0; i < [0, 5, 3, 1, 0][level]; i += 1) {
      const next = points[Math.floor(points.length * (0.15 + 0.7 * random()))];
      const nextLength = length * (0.25 + 0.3 * random());
      grow(next, level + 1, nextLength, width * 0.62, random() < 0.72 ? side : -side);
    }
  };
  const count = 6 + Math.floor(random() * 4);
  let side = random() < 0.5 ? -1 : 1;
  for (let i = 0; i < count; i += 1) {
    const start = main[Math.floor(main.length * (0.22 + (0.6 * (i + 0.8 * random())) / count))];
    grow(start, 1, start[1] * (0.22 + 0.5 * random() ** 1.6), 1, side);
    if (random() < 0.7) side = -side;
  }
  return { main, branches };
}

/** Widths and strengths of the light around the channel, each drawn smaller by a factor. */
const GLOWS = [
  { shrink: 4, width: 5, alpha: 0.5 },
  { shrink: 12, width: 12, alpha: 0.3 },
  { shrink: 32, width: 32, alpha: 0.3 },
];

/**
 * Draw a strike: the channel is red, its branches are green and the light around them is blue,
 * so the program that puts the sky together can give each its own brightness.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {number} index of the strike
 * @param {{ width: number, height: number, focal: number, horizon: number }} view
 */
export function drawStrike(canvas, index, view) {
  const { width: w, height: h, focal, horizon } = view;
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  const seed = index + 3;
  const random = numbers(seed * 31 + 7);
  const unit = unitOf(w, h);
  const { top } = channelOf(index, view);
  const distance = top[2];
  const scale = ((1.4 / distance) ** 0.8 * Math.min(w, h)) / 400;
  const { main, branches } = strikePaths(top, ((0.44 * w) / unit) * (distance / focal), random);
  const onScreen = ([x, y]) => [
    w / 2 + ((x * focal) / distance) * unit,
    h / 2 - ((y * focal) / distance - horizon) * unit,
  ];
  /** The width and the color are functions of the way along the path. */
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
    for (const { points, level } of branches) {
      if (level > 2) continue;
      const color = (part) => `rgb(0,0,${Math.round(75 * (1 - part))})`;
      stroke(context, points, () => width * 0.3, color);
    }
    const blue = () => "rgb(0,0,255)";
    stroke(context, main, () => width, blue);
    // Many weak copies around the place make a smooth blur; not every browser has one for a canvas.
    g.globalAlpha = alpha / 16;
    for (let copy = 0; copy < 16; copy += 1) {
      const angle = copy * 2.4;
      const radius = (Math.sqrt(copy / 16) * width * 1.5 * Math.min(w, h)) / 400;
      const [x, y] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
      g.drawImage(small, x, y, small.width * shrink, small.height * shrink);
    }
  }
  g.globalAlpha = 1;
  g.lineCap = g.lineJoin = "round";
  g.globalCompositeOperation = "lighten";
  for (const { points, width, level } of branches) {
    const green = (part) =>
      `rgb(0,${Math.round([0, 205, 150, 110, 80][level] * (1 - 0.75 * part))},0)`;
    stroke(g, points, (part) => width * (1 - 0.65 * part), green, 3);
  }
  // Some places of the channel are brighter than others.
  const bright = (part) => 0.8 + 0.2 * Math.sin(part * 23 + seed) * Math.sin(part * 57 + seed * 2);
  const faintRed = (part) => `rgb(${Math.round(85 * bright(part))},0,0)`;
  g.globalCompositeOperation = "lighter";
  stroke(g, main, () => 2.6, faintRed);
  const red = () => "rgb(205,0,0)";
  stroke(g, main, (part) => 1.25 * bright(part), red);
}
