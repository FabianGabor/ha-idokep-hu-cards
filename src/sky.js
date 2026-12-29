/**
 * The living sky as an element of a card: it runs only while it can be seen, and makes its
 * picture coarser when the device is slow.
 */

import { stillStrike, stormAt } from "./sky-lightning.js";
import { SkyRenderer } from "./sky-renderer.js";

/** @import { Scene } from "./sky-scenes.js" */

/** The clouds of the first seconds are the ones that were chosen for the storm. */
const START = 20;
/** Seconds after which the sky starts again; the numbers would lose their precision later. */
const CYCLE = 20000;
/** The moment that a still picture shows. */
const STILL_TIME = 26;
/** Pixels of the picture for a pixel of the page, and the most of them on a large display. */
const MAX_DENSITY = 1.5;
const MAX_PIXELS = 1.8e6;
/** Milliseconds between two frames at least: not more than 60 pictures a second. */
const MIN_FRAME = 12;
/** With slow clouds and nothing that falls or blows, 20 pictures a second look the same. */
const CALM_FRAME = 48;
const QUICK_THINGS = ["rain", "snow", "ice", "flash", "gust", "dust"];
/** The speed is measured over so many frames. */
const MEASURED_FRAMES = 60;
/** Slower than this (in milliseconds), the picture gets coarser, and then it stands still. */
const SLOW_FRAME = 40;
const TOO_SLOW_FRAME = 125;
const MIN_QUALITY = 0.5;

export class LivingSky {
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
    this._onLost = undefined;
    cancelAnimationFrame(this._frame);
    this._frame = undefined;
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
    this._frame = undefined;
    if (!this._visible || !this._scene || !this.canvas.clientWidth) return;
    try {
      if (this._preparation && !this._preparation.next().done) {
        this.redraw();
        return;
      }
      this._preparation = undefined;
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
      const time = START + ((now / 1000) % CYCLE);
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
      Math.max(2, Math.round(height * scale)),
    );
  }

  /** Watch the speed; the first frames and those after a pause don't count. */
  _measure(duration) {
    const measured = this._measured;
    if (duration > 1000) return;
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
}
