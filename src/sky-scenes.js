/** The weather as numbers for the programs of the living sky: colors, light, and what falls or blows. */

/**
 * What the present sky has to show.
 *
 * @typedef {object} PresentSky
 * @property {string} condition the weather, in the words of Home Assistant
 * @property {number} darkness 0 in the daytime, 1 at night
 * @property {number} warmth how red the low sun makes a clear sky, from 0 to 1
 * @property {number[]} sun its place from the bottom left corner, as parts of the card
 * @property {number} sunlight how much of the light of the sun there is, from 0 to 1
 * @property {number[] | null} moon its place and its phase, which is 0 at the new moon and 0.5 when
 *   full; null if nobody knows where it is
 */

/** @typedef {Record<string, number | number[]>} Scene */

/** The place of the horizon and the way to the light that every sky of a kind shares. */
const FAIR = { open: 1, gap: 0.8, wind: 0.1, stars: 1, sunDir: [0.5, 0.5, -0.35] };
const GREY = { gap: -0.04, wind: 0.13, sunDir: [-0.3, 0.6, -0.12] };
const STORMY = { storm: 1, wind: 0.13, sunDir: [-0.8, -0.12, 0.3] };

const FAIR_DAY = {
  glow: [1, 0.86, 0.6],
  sunCol: [0.5, 0.475, 0.44],
  ambTop: [0.14, 0.19, 0.26],
  ambLow: [0.075, 0.11, 0.16],
  haze: [0.2, 0.33, 0.5],
  skyTop: [0.015, 0.085, 0.3],
  skyLow: [0.1, 0.3, 0.56],
};
const FAIR_NIGHT = {
  sunCol: [0.085, 0.105, 0.16],
  ambTop: [0.016, 0.022, 0.041],
  ambLow: [0.01, 0.014, 0.027],
  haze: [0.014, 0.022, 0.044],
  skyTop: [0.0025, 0.0055, 0.018],
  skyLow: [0.011, 0.022, 0.052],
};
const DUSK = {
  glow: [1, 0.42, 0.14],
  sunCol: [0.72, 0.3, 0.14],
  ambTop: [0.1, 0.09, 0.19],
  ambLow: [0.14, 0.08, 0.13],
  haze: [0.24, 0.1, 0.12],
  skyTop: [0.03, 0.05, 0.17],
  skyLow: [0.5, 0.17, 0.08],
};
const GREY_DAY = {
  heavy: 0.55,
  sunCol: [0.225, 0.24, 0.248],
  ambTop: [0.085, 0.1, 0.116],
  ambLow: [0.058, 0.07, 0.082],
  haze: [0.125, 0.147, 0.166],
  skyTop: [0.09, 0.107, 0.124],
  skyLow: [0.24, 0.28, 0.31],
};
const GREY_NIGHT = {
  heavy: 0.8,
  sunCol: [0.052, 0.066, 0.105],
  ambTop: [0.014, 0.019, 0.034],
  ambLow: [0.01, 0.0135, 0.025],
  haze: [0.013, 0.0175, 0.032],
  skyTop: [0.009, 0.012, 0.023],
  skyLow: [0.02, 0.027, 0.047],
};
const SNOWY_DAY = {
  heavy: 0.45,
  sunCol: [0.165, 0.18, 0.2],
  ambTop: [0.096, 0.111, 0.131],
  ambLow: [0.074, 0.087, 0.104],
  haze: [0.14, 0.16, 0.184],
  skyTop: [0.1, 0.117, 0.14],
  skyLow: [0.16, 0.183, 0.21],
};
const STORM_DAY = {
  puff: 1,
  shade: 1.55,
  sunCol: [0.27, 0.28, 0.267],
  ambTop: [0.04, 0.052, 0.06],
  ambLow: [0.009, 0.0125, 0.015],
  haze: [0.045, 0.057, 0.063],
  skyTop: [0.04, 0.05, 0.056],
  skyLow: [0.052, 0.065, 0.07],
};
const STORM_NIGHT = {
  puff: 0.55,
  shade: 1.25,
  sunCol: [0.1, 0.125, 0.19],
  ambTop: [0.012, 0.0155, 0.028],
  ambLow: [0.003, 0.004, 0.008],
  haze: [0.012, 0.016, 0.029],
  skyTop: [0.01, 0.0135, 0.025],
  skyLow: [0.014, 0.0185, 0.033],
};

const CLEAR = { always: { ...FAIR, gap: 2.2 }, day: FAIR_DAY, night: FAIR_NIGHT };

/** What a weather always has, and its colors in the daytime and at night. */
const SCENES = {
  sunny: CLEAR,
  "clear-night": CLEAR,
  partlycloudy: { always: FAIR, day: FAIR_DAY, night: FAIR_NIGHT },
  cloudy: { always: GREY, day: GREY_DAY, night: GREY_NIGHT },
  fog: {
    always: { ...GREY, mist: 0.93 },
    day: { ...GREY_DAY, heavy: 0.2, haze: [0.215, 0.237, 0.255] },
    night: { ...GREY_NIGHT, haze: [0.032, 0.04, 0.06] },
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
      skyLow: [0.11, 0.13, 0.143],
    },
    night: GREY_NIGHT,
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
      skyLow: [0.075, 0.09, 0.098],
    },
    night: { ...GREY_NIGHT, heavy: 1, sunCol: [0.04, 0.051, 0.083] },
  },
  "lightning-rainy": {
    always: { ...STORMY, rain: 1.7, wind: 0.21, flash: 1 },
    day: STORM_DAY,
    night: STORM_NIGHT,
  },
  lightning: { always: { ...STORMY, flash: 1 }, day: STORM_DAY, night: STORM_NIGHT },
  hail: {
    always: { ...STORMY, rain: 0.35, ice: 1 },
    day: { ...STORM_DAY, sunCol: [0.27, 0.3, 0.275], haze: [0.05, 0.064, 0.064] },
    night: STORM_NIGHT,
  },
  snowy: {
    always: { ...GREY, snow: 1, wind: 0.1 },
    day: SNOWY_DAY,
    night: {
      ...GREY_NIGHT,
      sunCol: [0.062, 0.077, 0.118],
      ambTop: [0.02, 0.026, 0.044],
      ambLow: [0.015, 0.02, 0.035],
      haze: [0.026, 0.033, 0.053],
    },
  },
  "snowy-rainy": {
    always: { ...GREY, rain: 0.6, snow: 0.75 },
    day: {
      ...SNOWY_DAY,
      sunCol: [0.15, 0.165, 0.178],
      ambTop: [0.066, 0.078, 0.091],
      ambLow: [0.048, 0.058, 0.068],
      haze: [0.1, 0.117, 0.132],
    },
    night: GREY_NIGHT,
  },
  windy: {
    always: { ...FAIR, gap: 1, speed: 3.2, gust: 0.8 },
    day: FAIR_DAY,
    night: FAIR_NIGHT,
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
      skyLow: [0.14, 0.28, 0.44],
    },
    night: FAIR_NIGHT,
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
      skyLow: [0.4, 0.26, 0.14],
    },
    night: {
      heavy: 0.8,
      sunCol: [0.07, 0.053, 0.038],
      ambTop: [0.026, 0.02, 0.015],
      ambLow: [0.018, 0.014, 0.01],
      haze: [0.06, 0.041, 0.025],
      skyTop: [0.02, 0.015, 0.011],
      skyLow: [0.04, 0.028, 0.018],
    },
  },
};

/** The numbers that a weather leaves out; every program gets all of them. */
const NOTHING = {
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
  glow: [0, 0, 0],
};

const isBetween = (one, other, part) => one + (other - one) * part;

/** Colors and numbers between two sets of them; what only one has is nothing in the other. */
function blend(one, other, part) {
  const scene = {};
  for (const name of Object.keys({ ...one, ...other })) {
    const [from, to] = [one[name] ?? NOTHING[name], other[name] ?? NOTHING[name]];
    scene[name] = Array.isArray(from)
      ? from.map((value, index) => isBetween(value, to[index], part))
      : isBetween(from, to, part);
  }
  return scene;
}

/** Whether there is a living sky for a weather. */
export const hasScene = (condition) => Object.hasOwn(SCENES, condition ?? "");

/**
 * @param {PresentSky} present
 * @param {{ sunSize?: number, moonSize?: number }} [sizes] compared to the usual ones
 * @returns {Scene}
 */
export function sceneOf(present, { sunSize = 1, moonSize = 1 } = {}) {
  const { condition, darkness, warmth, sun, sunlight, moon } = present;
  const { always, day, night } = SCENES[condition];
  // Only a sky with gaps in the clouds turns red.
  const evening = always.open ? blend(day, DUSK, warmth) : day;
  const scene = { ...NOTHING, ...always, ...blend(evening, night, darkness) };
  return {
    ...scene,
    night: darkness,
    sun,
    sunSize,
    moonSize,
    glow: scene.open ? evening.glow.map((value) => value * sunlight) : NOTHING.glow,
    stars: scene.stars * darkness,
    moon: moon ?? [0, 0, 0],
    moonlight: moon ? scene.open * darkness : 0,
  };
}
