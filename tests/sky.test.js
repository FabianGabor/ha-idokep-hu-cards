/** The living sky: its scenes, its lightning, and when it runs. The pictures are tested in browsers. */

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

import { connect, disconnect, markup } from "./dom.js";
import { createHass, WEATHER, withState } from "./hass.js";

const { hasScene, sceneOf } = await import("../src/sky-scenes.js");
const { readStars, starView } = await import("../src/sky-stars.js");
const lightning = await import("../src/sky-lightning.js");
const { LivingSky } = await import("../src/sky.js");
const { Location } = await import("../src/location.js");
const { presentSky, renderPanorama } = await import("../src/panorama.js");
await import("../src/index.js");
const Panorama = customElements.get("skyscape-panorama-card");

const CONDITIONS = [
  ...["sunny", "clear-night", "partlycloudy", "cloudy", "fog", "rainy", "pouring", "hail"],
  ...["lightning", "lightning-rainy", "snowy", "snowy-rainy", "windy", "windy-variant"],
  "exceptional",
];
const NOON = Date.parse("2026-12-18T11:00:00Z");
const NIGHT = Date.parse("2026-12-18T21:00:00Z");
const present = (condition, time = NOON, hass = createHass()) =>
  presentSky(new Location(withState(hass, WEATHER, condition), WEATHER), time);
const numbersOf = (scene) => Object.values(scene).flat();

// A browser with a graphics card that notes what it is asked for

let browser;

function createContext(problems) {
  const calls = {};
  const constants = new Set(["LINK_STATUS", "ACTIVE_UNIFORMS", "COMPLETION_STATUS_KHR"]);
  const results = {
    getExtension: (name) =>
      name === "WEBGL_lose_context"
        ? { loseContext: () => (calls.released = (calls.released ?? 0) + 1) }
        : problems.parallel && { COMPLETION_STATUS_KHR: "COMPLETION_STATUS_KHR" },
    getProgramParameter: (_program, name) => {
      if (name === "ACTIVE_UNIFORMS") return 2;
      if (name === "COMPLETION_STATUS_KHR") return (calls.asked = (calls.asked ?? 0) + 1) > 6;
      return !problems.shader;
    },
    getActiveUniform: (_program, index) => ({ name: ["time", "res"][index] }),
    getUniformLocation: (_program, name) => name,
    getProgramInfoLog: () => "it does not link",
    getShaderInfoLog: () => "",
    uniform1f: (place, value) => {
      if (place === "time") (calls.times ??= []).push(value);
    },
  };
  return new Proxy(calls, {
    get(_target, name) {
      if (name === "calls") return calls;
      if (constants.has(name) || /^[A-Z]/.test(name)) return name;
      return (...args) => {
        calls[name] = (calls[name] ?? 0) + 1;
        return results[name] ? results[name](...args) : {};
      };
    },
  });
}

class FakeCanvas extends EventTarget {
  clientWidth = 400;
  clientHeight = 300;
  classes = new Set();
  classList = { add: (name) => this.classes.add(name) };
  setAttribute() {}
  remove() {
    this.parentNode = null;
  }
  getContext(type) {
    if (type === "2d") return new Proxy({}, { get: () => () => {}, set: () => true });
    if (browser.problems.webgl) return null;
    return (browser.context = createContext(browser.problems));
  }
}

class FakeObserver {
  constructor(callback) {
    browser.observers.push({ name: new.target.name, callback });
  }
  observe() {}
  disconnect() {
    browser.disconnected += 1;
  }
}

beforeEach(() => {
  browser = { problems: {}, frames: [], observers: [], disconnected: 0, now: 5000, warnings: [] };
  browser.calm = Object.assign(new EventTarget(), { matches: false });
  browser.warn = console.warn;
  console.warn = (...args) => browser.warnings.push(args);
  document.createElement = () => new FakeCanvas();
  globalThis.Image = class {
    get complete() {
      return !browser.problems.loading;
    }
    get naturalWidth() {
      return browser.problems.image ? 0 : 256;
    }
  };
  globalThis.ImageData = class {};
  globalThis.matchMedia = () => browser.calm;
  globalThis.ResizeObserver = class ResizeObserver extends FakeObserver {};
  globalThis.IntersectionObserver = class IntersectionObserver extends FakeObserver {};
  globalThis.requestAnimationFrame = (callback) => browser.frames.push(callback);
  globalThis.cancelAnimationFrame = () => (browser.frames = []);
});
afterEach(() => {
  console.warn = browser.warn;
  delete document.createElement;
  delete globalThis.devicePixelRatio;
  for (const name of [
    ...["matchMedia", "ResizeObserver", "IntersectionObserver"],
    ...["requestAnimationFrame", "cancelAnimationFrame", "Image", "ImageData"],
  ]) {
    delete globalThis[name];
  }
});

/** Let the browser draw some frames; fewer if nothing asks for one. */
function frames(count, duration = 16) {
  let drawn = 0;
  for (; drawn < count && browser.frames.length; drawn += 1) {
    browser.now += duration;
    for (const callback of browser.frames.splice(0)) callback(browser.now);
  }
  return drawn;
}
const isReady = (sky) => sky.canvas.classes.has("ready");
const start = (condition = "sunny", still = false, onLost = () => {}) => {
  const sky = new LivingSky(onLost);
  sky.show(condition, sceneOf(present(condition)), still);
  return sky;
};

// The scenes

test("every weather has a scene of proper numbers, in the daytime, at dusk and at night", () => {
  const names = Object.keys(sceneOf(present("cloudy"))).sort();
  for (const condition of CONDITIONS) {
    for (let hour = 0; hour < 24; hour += 0.5) {
      const scene = sceneOf(present(condition, NOON + hour * 36e5));
      assert.deepEqual(Object.keys(scene).sort(), names, condition);
      assert.ok(numbersOf(scene).every(Number.isFinite), `${condition} ${hour}`);
    }
  }
});

test("a weather without a scene has no living sky", () => {
  for (const condition of [undefined, null, "", "unknown", "unavailable", "toString"]) {
    assert.equal(hasScene(condition), false);
  }
  assert.equal(present("unavailable"), null);
  assert.equal(present("volcanic ash"), null);
});

test("each weather has what falls or blows in it, and nothing else", () => {
  const has = (condition) => {
    const scene = sceneOf(present(condition));
    const names = ["rain", "snow", "ice", "flash", "gust", "mist", "dust"];
    return names.filter((name) => scene[name] > 0).join(" ");
  };
  assert.deepEqual(Object.fromEntries(CONDITIONS.map((name) => [name, has(name)])), {
    ...{ sunny: "", "clear-night": "", partlycloudy: "", cloudy: "", fog: "mist" },
    ...{ rainy: "rain", pouring: "rain", "lightning-rainy": "rain flash", lightning: "flash" },
    ...{ hail: "rain ice", snowy: "snow", "snowy-rainy": "rain snow" },
    ...{ windy: "gust", "windy-variant": "gust", exceptional: "gust dust" },
  });
});

test("the sun shines only in the daytime, the moon and the stars only at night", () => {
  const [day, night] = [NOON, NIGHT].map((time) => sceneOf(present("partlycloudy", time)));
  assert.ok(day.glow[0] > 0 && day.stars === 0 && day.moonlight === 0 && day.night === 0);
  assert.ok(night.glow[0] === 0 && night.stars === 1 && night.moonlight === 1 && night.night === 1);
  for (const condition of ["cloudy", "fog", "rainy", "hail"]) {
    for (const time of [NOON, NIGHT]) {
      const scene = sceneOf(present(condition, time));
      assert.deepEqual([scene.glow, scene.stars, scene.moonlight], [[0, 0, 0], 0, 0]);
    }
  }
});

test("the sun goes from the left to the right, and it is low when it rises and sets", () => {
  const at = (time) => present("sunny", Date.parse(`2026-12-18T${time}:00Z`));
  const [rise, morning, noon, set] = ["06:35", "08:00", "10:45", "14:55"].map(at);
  assert.ok(rise.sun[0] < morning.sun[0] && morning.sun[0] < noon.sun[0]);
  assert.ok(noon.sun[0] < set.sun[0] && set.sun[0] < 0.95 && rise.sun[0] > 0.05);
  assert.ok(noon.sun[1] > morning.sun[1] && morning.sun[1] > rise.sun[1]);
  assert.ok(noon.sun[1] > set.sun[1]);
  assert.ok(noon.warmth === 0 && noon.sunlight === 1 && rise.warmth > 0.8 && set.warmth > 0.8);
});

test("the moon goes from the left to the right all night, and it is the highest at midnight", () => {
  const at = (time) => present("clear-night", Date.parse(`2026-12-${time}:00Z`)).moon;
  const night = ["18T15:00", "18T19:00", "18T22:50", "19T02:00", "19T06:20"].map(at);
  const [left, height] = [0, 1].map((index) => night.map((place) => place[index]));
  assert.ok(left.every((value, index) => index === 0 || value > left[index - 1]));
  assert.ok(left[0] < 0.15 && left[4] > 0.85);
  assert.ok(height[0] < height[1] && height[1] < height[2]);
  assert.ok(height[2] > height[3] && height[3] > height[4]);
  assert.ok(height.every((value) => value > 0.4 && value <= 0.8));
});

test("only a sky with gaps in the clouds turns red", () => {
  const dusk = Date.parse("2026-12-18T14:55:00Z");
  const isRed = (condition) => {
    const [red, , blue] = sceneOf(present(condition, dusk)).skyLow;
    return red > blue;
  };
  assert.ok(isRed("sunny") && isRed("partlycloudy"));
  assert.ok(!isRed("cloudy") && !isRed("snowy"));
});

test("without the sunrise and the sunset neither the sun nor the moon has a place", () => {
  const hass = withState(createHass(), "sensor.a1", "unavailable");
  const day = sceneOf(present("sunny", NIGHT, hass));
  assert.deepEqual([day.glow, day.moonlight, day.night], [[0, 0, 0], 0, 0]);
  // The weather itself tells that it is night.
  const night = sceneOf(present("clear-night", NOON, hass));
  assert.deepEqual([night.moonlight, night.stars, night.night], [0, 1, 1]);
});

test("the sun and the moon have their usual size unless another is given", () => {
  const sizesOf = ({ sunSize, moonSize }) => [sunSize, moonSize];
  assert.deepEqual(sizesOf(sceneOf(present("sunny"))), [1, 1]);
  assert.deepEqual(sizesOf(sceneOf(present("sunny"), { sunSize: 0.5 })), [0.5, 1]);
  assert.deepEqual(sizesOf(sceneOf(present("sunny"), { moonSize: 2 })), [1, 2]);
});

// The stars

/** Where a star is on the card: to the right, to the top, and away from the viewer. */
function placeOf([x, y, z], time) {
  const { right, up, away } = starView(time);
  return [right, up, away].map(([a, b, c]) => a * x + b * y + c * z);
}
const direction = (ascension, declination) => {
  const [a, d] = [ascension, declination].map((degrees) => (degrees * Math.PI) / 180);
  return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
};
const SIRIUS = direction(101.29, -16.72);

test("the catalog has every bright star, the brightest first", () => {
  const stars = readStars();
  assert.equal(stars.length % 5, 0);
  const rows = Array.from({ length: stars.length / 5 }, (_, i) => stars.slice(i * 5, i * 5 + 5));
  assert.ok(rows.length > 2500);
  assert.ok(rows.every((row) => Math.abs(Math.hypot(row[0], row[1], row[2]) - 1) < 1e-5));
  assert.ok(rows.every((row, index) => index === 0 || row[3] >= rows[index - 1][3]));
  assert.ok(rows.every((row) => row[3] <= 5.51 && row[4] >= -0.5 && row[4] < 2.1));
  assert.ok(SIRIUS.every((value, axis) => Math.abs(value - rows[0][axis]) < 1e-3));
  assert.ok(Math.abs(rows[0][3] + 1.44) < 0.02);
});

test("Sirius is in the south at midnight at the new year, and Polaris is always in the north", () => {
  const polaris = direction(37.95, 89.26);
  let highest = { height: -1, time: 0 };
  let before = -1;
  const newYear = Date.parse("2026-12-31T23:00:00Z");
  for (let minutes = -240; minutes <= 240; minutes += 5) {
    const time = newYear + minutes * 6e4;
    const [right, up, away] = placeOf(SIRIUS, time);
    assert.ok(right > before && away > 0, "it goes from the left to the right");
    before = right;
    if (up > highest.height) highest = { height: up, time };
    assert.ok(Math.abs(placeOf(polaris, time)[2] - Math.cos((95 * Math.PI) / 180)) < 0.03);
  }
  assert.ok(Math.abs(highest.time - newYear) < 20 * 6e4);
  // 26 degrees high, which is 12 below the middle of the card.
  assert.ok(Math.abs(highest.height - Math.sin((-12 * Math.PI) / 180)) < 0.02);
  // A star is back four minutes earlier every day.
  const day = 864e5;
  const [now, next] = [newYear, newYear + day - 236e3].map((time) => placeOf(SIRIUS, time)[0]);
  assert.ok(Math.abs(now - next) < 1e-3);
});

test("the stars are drawn again only when they have moved, and only at night", () => {
  const { now } = Date;
  try {
    let time = NIGHT;
    Date.now = () => time;
    const sky = start("clear-night");
    sky.show("clear-night", sceneOf(present("clear-night", NIGHT)), false);
    frames(100);
    const cleared = () => browser.context.calls.clear ?? 0;
    assert.equal(cleared(), 1);
    time += 3000;
    frames(10);
    assert.equal(cleared(), 2);
    sky.show("sunny", sceneOf(present("sunny", NOON)), false);
    time += 3000;
    frames(10);
    assert.equal(cleared(), 2);
    sky.destroy();
  } finally {
    Date.now = now;
  }
});

// The lightning

test("a strike comes about every five seconds, and there are never three flashes in a second", () => {
  const strikes = new Set();
  const flashes = [];
  let before = 0;
  let isRising = false;
  for (let time = 0; time < 100; time += 0.01) {
    const { index, since, distant } = lightning.stormAt(time);
    const { sky } = lightning.strikeLight(since);
    if (since >= 0 && since < 1) strikes.add(index);
    const light = Math.max(sky, distant);
    if (light > before && !isRising) flashes.push(time);
    isRising = light > before;
    before = light;
    assert.ok(sky >= 0 && sky <= 1.2 && distant >= 0 && distant <= 1.3);
  }
  assert.equal(strikes.size, 20);
  assert.ok(flashes.length >= 60, String(flashes.length));
  // The limit of the accessibility guidelines (WCAG 2.3.1) is three.
  assert.ok(flashes.every((time, index) => !(flashes[index + 2] - time < 1)));
});

test("the channel comes down before the flash, and it is dark long after it", () => {
  assert.equal(lightning.strikeLight(-1).main, 0);
  assert.ok(lightning.strikeLight(0.02).reveal > lightning.strikeLight(0.08).reveal);
  assert.ok(lightning.strikeLight(0.1).main > 0.9);
  assert.deepEqual(lightning.strikeLight(Infinity), { reveal: 1, sky: 0, main: 0, branches: 0 });
});

test("the clouds are painted for the strike that will light them up", () => {
  for (let time = 0; time < 200; time += 0.05) {
    const { index, since, distant } = lightning.stormAt(time);
    // The pictures of the last and the next second are blended.
    for (const second of [Math.floor(time), Math.floor(time) + 1]) {
      const { sky } = lightning.strikeLight(since);
      if (sky > 0.02 && second === Math.floor(time)) {
        assert.equal(lightning.strikeNear(second), index, `strike at ${time}`);
      }
      if (distant > 0.02 && second === Math.floor(time)) {
        assert.equal(lightning.distantNear(second), index, `distant light at ${time}`);
      }
    }
  }
  const { index, since } = lightning.stillStrike(26);
  assert.equal(index, lightning.strikeNear(26));
  assert.ok(lightning.strikeLight(since).main > 0.8);
});

test("the channel stays on the picture, and is always the same for a strike", () => {
  for (const [width, height] of [
    [390, 800],
    [1200, 260],
    [400, 400],
  ]) {
    const view = { width, height, focal: 1, horizon: 0.3 };
    for (let index = 0; index < 40; index += 1) {
      const lines = [];
      const context = new Proxy(
        { lineTo: (x, y) => lines.push([x, y]) },
        { get: (target, name) => target[name] ?? (() => {}), set: () => true },
      );
      lightning.drawStrike({ getContext: () => context }, index, view);
      assert.ok(lines.length > 500);
      assert.ok(lines.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)));
      const middle = lines.at(-100);
      assert.ok(middle[0] > 0 && middle[0] < width, `${width}×${height}, ${index}`);
    }
    assert.deepEqual(lightning.channelOf(3, view), lightning.channelOf(3, view));
  }
});

// The element

test("the sky appears after its preparation and goes on moving", () => {
  browser.problems.parallel = true;
  const sky = start();
  assert.equal(frames(10), 10);
  assert.equal(isReady(sky), false);
  frames(60);
  assert.equal(isReady(sky), true);
  assert.equal(frames(200), 200);
  const { times } = browser.context.calls;
  assert.ok(times.at(-1) > times[0]);
  sky.destroy();
  assert.equal(frames(5), 0);
  assert.equal(browser.context.calls.released, 1);
  assert.equal(browser.disconnected, 2);
});

test("the first picture waits for the surface of the moon, but a broken one doesn't stop it", () => {
  Object.assign(browser.problems, { loading: true, image: true });
  const sky = start("clear-night");
  frames(200);
  assert.equal(isReady(sky), false);
  browser.problems.loading = false;
  frames(100);
  assert.equal(isReady(sky), true);
  assert.deepEqual(browser.warnings, []);
  sky.destroy();
});

/** The seconds of the clouds that are painted in a minute, and the number of pictures of the sky. */
function minuteOf(condition, motion) {
  const sky = new LivingSky(() => {});
  sky.show(condition, sceneOf(present(condition)), false, motion);
  frames(100);
  const before = browser.context.calls.times.length;
  frames(3750);
  const times = browser.context.calls.times.slice(before);
  const width = sky.canvas.width;
  sky.destroy();
  // Only the clouds are painted for whole seconds.
  const clouds = new Set(times.filter(Number.isInteger));
  return { clouds, pictures: times.filter((time) => !Number.isInteger(time)).length, width };
}

test("slow and still clouds are painted much less often", () => {
  browser.now = 5001.3;
  for (const condition of ["partlycloudy", "rainy", "lightning-rainy"]) {
    assert.ok(minuteOf(condition, "normal").clouds.size >= 59, condition);
    const slow = minuteOf(condition, "slow").clouds.size;
    assert.ok(slow >= 11 && slow <= 14, `${condition} ${slow}`);
    assert.deepEqual([...minuteOf(condition, "still").clouds], [26], condition);
  }
});

test("fewer pictures are enough when nothing is quick, and that is not a slow device", () => {
  browser.now = 5001.3;
  const usual = minuteOf("sunny", "normal");
  for (const motion of ["slow", "still"]) {
    const calm = minuteOf("sunny", motion);
    assert.ok(Math.abs(calm.pictures * 3 - usual.pictures) < 60, `${calm.pictures}`);
    assert.equal(calm.width, usual.width);
    for (const condition of ["pouring", "snowy", "hail", "lightning", "windy", "exceptional"]) {
      const { pictures } = minuteOf(condition, motion);
      assert.ok(Math.abs(pictures - usual.pictures) < 20, `${condition} ${pictures}`);
    }
  }
});

test("the clouds change at once when their motion is set", () => {
  const sky = start("cloudy");
  frames(100);
  const { times } = browser.context.calls;
  sky.show("cloudy", sceneOf(present("cloudy")), false, "still");
  const before = times.length;
  frames(4);
  assert.ok(times.slice(before).includes(26));
  sky.destroy();
});

test("a display with more frames a second doesn't get more pictures", () => {
  const sky = start();
  frames(100);
  const before = browser.context.calls.bindFramebuffer;
  frames(100, 16);
  const slow = browser.context.calls.bindFramebuffer - before;
  frames(200, 8);
  const quick = browser.context.calls.bindFramebuffer - before - slow;
  assert.ok(quick <= slow * 1.1, `${quick} ${slow}`);
  sky.destroy();
});

for (const [name, prepare] of [
  ["hide_animation", () => start("lightning-rainy", true)],
  [
    "reduced motion",
    () => {
      browser.calm.matches = true;
      return start("lightning-rainy");
    },
  ],
]) {
  test(`with ${name} there is one picture, and another when something changes`, () => {
    const sky = prepare();
    assert.ok(frames(500) < 100);
    assert.equal(isReady(sky), true);
    sky.show("cloudy", sceneOf(present("cloudy")), name === "hide_animation");
    assert.ok(frames(500) > 1);
    sky.show("cloudy", sceneOf(present("cloudy", NIGHT)), name === "hide_animation");
    assert.equal(frames(500), 1);
    browser.calm.dispatchEvent(new Event("change"));
    browser.observers.find(({ name: kind }) => kind === "ResizeObserver").callback();
    assert.equal(frames(500), 1);
    sky.destroy();
  });
}

test("nothing is drawn while the card can't be seen or has no size", () => {
  const sky = start();
  frames(100);
  const { callback } = browser.observers.find(({ name }) => name === "IntersectionObserver");
  callback([{ isIntersecting: false }]);
  assert.equal(frames(100), 1);
  callback([{ isIntersecting: false }, { isIntersecting: true }]);
  assert.equal(frames(100), 100);
  sky.canvas.clientWidth = 0;
  assert.equal(frames(100), 1);
  sky.destroy();
});

test("a slow device gets a coarser picture, then a still one", () => {
  const sky = start();
  frames(200);
  assert.equal(sky.canvas.width, 400);
  // A pause of the page is not slowness.
  frames(200, 5000);
  assert.equal(sky.canvas.width, 400);
  frames(130, 50);
  assert.ok(sky.canvas.width < 400 && sky.canvas.width >= 200);
  assert.equal(frames(500, 50), 500);
  assert.equal(sky.canvas.width, 200);
  assert.ok(frames(500, 200) < 200);
  sky.destroy();
});

test("the picture is finer on a dense display, but it has a largest size", () => {
  globalThis.devicePixelRatio = 3;
  const sky = start();
  frames(100);
  assert.deepEqual([sky.canvas.width, sky.canvas.height], [600, 450]);
  Object.assign(sky.canvas, { clientWidth: 3840, clientHeight: 2160 });
  frames(1);
  assert.ok(sky.canvas.width * sky.canvas.height < 1.9e6);
  sky.destroy();
});

test("a sky that can't be drawn is reported once", () => {
  let lost = 0;
  browser.problems.shader = true;
  start("hail", false, () => (lost += 1));
  assert.ok(frames(100) < 10);
  assert.equal(lost, 1);
  assert.match(String(browser.warnings[0][1]), /it does not link/);
});

// In the card

const create = (condition = "rainy", config = {}) => {
  const card = new Panorama();
  card.setConfig({ entity: WEATHER, forecast_type: "current", ...config });
  card.hass = withState(createHass(), WEATHER, condition);
  connect(card);
  return card;
};
const isLiving = (card) => markup(card).includes("panorama current living");

test("the present sky lives if the browser can draw it; its drawings are left out", (context) => {
  context.mock.timers.enable({ apis: ["setInterval", "Date"], now: NOON });
  const card = create();
  assert.ok(isLiving(card));
  assert.ok(!/rainfall|clouds|class="(sun|fog|stars)/.test(markup(card)));
  frames(100);
  // The same canvas goes on with the next weather.
  const { context: first } = browser;
  card.hass = withState(card.hass, WEATHER, "fog");
  frames(100);
  assert.equal(browser.context, first);
  assert.ok(isLiving(card));
  card.hass = withState(card.hass, WEATHER, "unavailable");
  assert.ok(!isLiving(card));
  assert.equal(first.calls.released, 1);
  disconnect(card);
});

test("a card gives its sky back when it leaves the page or shows a forecast", (context) => {
  context.mock.timers.enable({ apis: ["setInterval", "Date"], now: NOON });
  const card = create();
  disconnect(card);
  assert.equal(browser.context.calls.released, 1);
  // The markup is the same as before, but the canvas is a new one.
  connect(card);
  assert.ok(isLiving(card));
  assert.equal(card._sky.canvas.parentNode, card.shadowRoot.querySelector("ha-card").sky);
  card.setConfig({ entity: WEATHER, forecast_type: "daily" });
  assert.equal(browser.context.calls.released, 1);
  assert.ok(!markup(card).includes("living"));
  disconnect(card);
});

test("without WebGL the drawings stay", (context) => {
  context.mock.timers.enable({ apis: ["setInterval", "Date"], now: NOON });
  browser.problems.webgl = true;
  const card = create();
  assert.ok(!isLiving(card));
  assert.ok(markup(card).includes("rainfall"));
  assert.deepEqual(browser.warnings, []);
  disconnect(card);
});

test("a lost sky comes back, but not forever", (context) => {
  context.mock.timers.enable({ apis: ["setInterval", "Date"], now: NOON });
  const card = create();
  for (let loss = 1; loss <= 3; loss += 1) {
    assert.ok(isLiving(card));
    card._sky.canvas.dispatchEvent(new Event("webglcontextlost"));
    // Releasing the lost one reports it again.
  }
  assert.ok(!isLiving(card));
  assert.ok(markup(card).includes("rainfall"));
  disconnect(card);
  connect(card);
  assert.ok(isLiving(card));
  disconnect(card);
});

test("hide_animation stops the motion in every mode", () => {
  for (const forecast of ["current", "hourly", "daily"]) {
    const card = create("rainy", { forecast_type: forecast, hide_animation: true });
    assert.ok(card.attributes.has("still"));
    card.setConfig({ entity: WEATHER, forecast_type: forecast });
    assert.ok(!card.attributes.has("still"));
    disconnect(card);
  }
});

test("the land, the fade and the texts are the same over a living sky", () => {
  const location = new Location(withState(createHass(), WEATHER, "fog"), WEATHER);
  const config = { forecast_type: "current", fade_start: 20, fade_end: 80 };
  const html = renderPanorama(location, {}, config, NOON, true);
  assert.match(
    html,
    /class="sky" style="[^"]*mask-image:linear-gradient\(#000 20%,transparent 80%/,
  );
  assert.ok(html.includes('class="land"') && html.includes('class="now"'));
  assert.ok(!html.includes('class="fog"') && !html.includes('class="fade"'));
});
