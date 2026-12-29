/**
 * Draws the living sky with WebGL 2.
 *
 * The clouds are the expensive part, so they are painted only once a second, in slices spread
 * over many frames. Every frame moves the last two pictures to where the clouds are by then,
 * blends them, and adds everything that is quick.
 */

import {
  channelOf,
  distantNear,
  distantPlace,
  drawStrike,
  NO_STRIKE,
  STRIKE_EVERY,
  strikeLight,
  strikeNear,
  unitOf,
} from "./sky-lightning.js";
import { MOON_SURFACE } from "./sky-moon.js";
import {
  CLOUDS,
  DETAIL_NOISE,
  FAIR_NOISE,
  FINAL,
  STAR,
  STAR_VERTEX,
  STORM,
  STORM_NOISE,
  VERTEX,
} from "./sky-shaders.js";
import { readStars, starView } from "./sky-stars.js";

/** @import { Scene } from "./sky-scenes.js" */
/** @typedef {{ program: WebGLProgram, places: Record<string, WebGLUniformLocation> }} Program */

/** Size of the pictures of the clouds, compared to the card. */
const CLOUD_SCALE = 0.6;
/** Length of the blocks of noise; the detail repeats sooner, so it is finer. */
const NOISE_SIZE = 96;
const DETAIL_SIZE = 128;
/** Slices of noise worked out in one frame. */
const SLICES = 8;
/** Cloud time of the first picture of slow clouds, and the one that clouds without motion show. */
const SLOW_START = 16;
const STILL_CLOUDS = 26;
/** Seconds between two pictures of clouds without motion: only their colors change. */
const STILL_EVERY = 60;
/** What falls quickly starts again after so many seconds, or its numbers would be too large. */
const QUICK_CYCLE = 600;
/** The stars move less than a pixel in so many milliseconds. */
const STAR_STEP = 2000;

/**
 * Which pictures of the clouds are blended at a moment. The clouds are the most work, so slow and
 * still ones get a new picture only every five seconds or every minute. Lightning needs one for
 * each strike, because its light is painted together with the clouds.
 *
 * @param {number} time in seconds
 * @param {string} motion normal, slow or still
 * @param {boolean} flash
 */
function cloudsAt(time, motion, flash) {
  if (motion === "normal") {
    const step = Math.floor(time);
    const part = time - step;
    return {
      step,
      part,
      moved: 1,
      mixedLight: part,
      timeOf: Number,
      strikeOf: strikeNear,
      distantOf: distantNear,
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
    distantOf: Number,
  };
}

export class SkyRenderer {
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
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) throw new Error("WebGL 2 is not available");
    this._gl = gl;
    this._parallel = gl.getExtension("KHR_parallel_shader_compile");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    /** The pictures of the clouds: at this second, at the next, and the one being painted. */
    this._pictures = [0, 1, 2].map(() => ({
      light: this._texture(),
      depth: this._texture(),
      target: gl.createFramebuffer(),
      step: null,
      rows: 0,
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
    // All of them start at once, because browsers can compile several at the same time.
    const started = sources.map(
      (source) => source && this._compile(source, source === STAR ? STAR_VERTEX : VERTEX),
    );
    yield;
    for (const program of started) while (program && !this._isCompiled(program)) yield;
    const programs = started.map((program) => program && this._link(program));
    const [noise, clouds, detail, final, stars] = programs;
    this._final ??= final;
    this._starProgram ??= stars;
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
    this._starStep = undefined;
    this._strike = undefined;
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
      STARS: this._stars.texture,
    };
    Object.entries(textures).forEach(([name, texture], unit) =>
      this._bind(this._final, name, unit, gl.TEXTURE_2D, texture),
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
      fl: [flash.sky, distant, flash.main, flash.branches],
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
      horizon: scene.storm ? (0.42 * height) / unit : 0,
      focal: Math.max(0.95, (0.85 * height) / unit),
    };
  }

  /** How far the clouds move in some seconds at the distance where most of them are. */
  _drift(scene, { width, height }, seconds) {
    const unit = unitOf(width, height);
    const moved = (seconds * Number(scene.speed)) / 2.05 / 1.08;
    return [(0.035 * moved * unit) / width, (-0.006 * moved * unit) / height];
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
    const stars = readStars();
    const points = gl.createVertexArray();
    gl.bindVertexArray(points);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);
    for (const [index, size, offset] of [
      [0, 3, 0],
      [1, 2, 12],
    ]) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, gl.FLOAT, false, 20, offset);
    }
    gl.bindVertexArray(null);
    const texture = this._texture();
    return { count: stars.length / 5, points, texture, target: gl.createFramebuffer() };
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
    const up = Math.max(0.12, ((y - 0.5) * height) / unit + horizon);
    return [(((x - 0.5) * width) / unit / up) * 1.12, 1.12, (focal / up) * 1.12];
  }

  _compile(source, vertex) {
    const gl = this._gl;
    const program = gl.createProgram();
    const shaders = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, source],
    ].map(([type, text]) => {
      const shader = gl.createShader(/** @type {number} */ (type));
      gl.shaderSource(shader, /** @type {string} */ (text));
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
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
    return texture;
  }

  /** The surface of the moon, which is mostly drawn smaller than its picture. */
  _surface(image) {
    const gl = this._gl;
    const texture = this._texture();
    // Without its picture the moon is an even disc.
    const picture = image.naturalWidth
      ? image
      : new ImageData(new Uint8ClampedArray(4).fill(225), 1);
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
}
