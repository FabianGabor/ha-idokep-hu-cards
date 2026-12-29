/**
 * The programs that draw the living sky on the graphics card (WebGL 2, GLSL).
 *
 * Integers need `highp`: the default is 16 bits on many phones, and the clouds would repeat.
 * Random numbers come from integers, because phones work out the sine of a large number badly.
 */

const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
`;

/** The pictures of the clouds are a little larger than the card, so that they can move. */
const WIDER = "#define WIDER 1.08\n";

/** Turned differently for every octave, so that their patterns never line up. */
const TURNS = `const mat3 R1 = mat3(.36, .48, -.80, -.80, .60, .0, .48, .64, .60);
const mat3 R2 = mat3(.0, .80, .60, -.80, .36, -.48, -.60, -.48, .64);
`;

export const VERTEX = `#version 300 es
in vec2 corner;
void main() {
  gl_Position = vec4(corner, 0., 1.);
}`;

const NOISE = `${HEAD}uniform float z;
out vec4 o;
uniform float size;
uvec3 h3(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}
vec3 hash(vec3 p, float n) {
  return vec3(h3(uvec3(mod(p, n)) + uvec3(n * 7.))) / 4294967295.;
}
float worley(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p);
  float m = 9.;
  for (int x = -1; x < 2; x++)
    for (int y = -1; y < 2; y++)
      for (int k = -1; k < 2; k++) {
        vec3 g = vec3(x, y, k);
        vec3 r = g + hash(i + g, n) - f;
        m = min(m, dot(r, r));
      }
  return 1. - clamp(sqrt(m), 0., 1.);
}
float grad(vec3 i, vec3 f, vec3 c, float n) {
  return dot(hash(i + c, n) * 2. - 1., f - c);
}
float perlin(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 e = vec2(0, 1);
  return mix(mix(mix(grad(i, f, e.xxx, n), grad(i, f, e.yxx, n), u.x),
                 mix(grad(i, f, e.xyx, n), grad(i, f, e.yyx, n), u.x), u.y),
             mix(mix(grad(i, f, e.xxy, n), grad(i, f, e.yxy, n), u.x),
                 mix(grad(i, f, e.xyy, n), grad(i, f, e.yyy, n), u.x), u.y),
             u.z);
}
`;

const LUMPS = `
void main() {
  vec3 p = vec3(gl_FragCoord.xy, z) / size;
  float pf = 0., a = .5;
  for (float f = 3.; f < 49.; f *= 2.) {
    pf += a * perlin(p, f);
    a *= .5;
  }
  pf = clamp(.5 + pf * 1.05, 0., 1.);
  float w2 = worley(p, 8.) * .625 + worley(p, 16.) * .25 + worley(p, 32.) * .125;
  o = vec4(balls(p, 5.), balls(p + .37, 9.), w2, pf);
}`;

/** One slice of a block of noise; its opposite sides fit together. */
export const FAIR_NOISE = `${NOISE}// Domes of very different sizes; where two meet there is a sharp seam.
float balls(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p);
  float s = 0.;
  for (int x = -1; x < 2; x++)
    for (int y = -1; y < 2; y++)
      for (int k = -1; k < 2; k++) {
        vec3 g = vec3(x, y, k);
        vec3 h = hash(i + g, n);
        vec3 h2 = hash(i + g + vec3(3., 1., 2.), n);
        float r = mix(.45, 1.05, h2.x);
        vec3 d = (g + .12 + h * .76 - f) / r;
        s = max(s, sqrt(max(0., 1. - dot(d, d))) * r);
      }
  return clamp(s * .95, 0., 1.);
}${LUMPS}`;
export const STORM_NOISE = `${NOISE}// Balls of very different sizes that grow into each other; some places have none.
float balls(vec3 p, float n) {
  p *= n;
  vec3 i = floor(p), f = fract(p);
  float s = 0.;
  for (int x = -1; x < 2; x++)
    for (int y = -1; y < 2; y++)
      for (int k = -1; k < 2; k++) {
        vec3 g = vec3(x, y, k);
        vec3 h = hash(i + g, n);
        vec3 h2 = hash(i + g + vec3(3., 1., 2.), n);
        float r = mix(.35, 1.0, h2.x * h2.x) * step(.22, h2.y);
        if (r > 0.) {
          float v = max(0., 1. - length(g + .15 + h * .7 - f) / r) * r;
          s += v * v * v * v * v * v;
        }
      }
  return clamp(pow(s, 1. / 6.) * 1.25, 0., 1.);
}${LUMPS}`;
export const DETAIL_NOISE = `${NOISE}float fbm(vec3 p, float f) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) {
    s += a * perlin(p, f);
    f *= 2.;
    a *= .53;
  }
  return clamp(.5 + s * 1.05, 0., 1.);
}
void main() {
  vec3 p = vec3(gl_FragCoord.xy, z) / size;
  float w = worley(p, 5.) * .55 + worley(p, 11.) * .29 + worley(p, 23.) * .16;
  o = vec4(fbm(p, 4.), fbm(p + .37, 4.), w, fbm(p + .71, 7.));
}`;

/** The clouds of every weather but storms: their light and what shows through, then how near they are. */
export const CLOUDS = `${HEAD}${WIDER}${TURNS}uniform sampler3D N, M;
uniform vec2 res;
uniform float time;
uniform float speed, gap, open, heavy;
uniform vec3 sunDir, sunCol, ambTop, ambLow, haze;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
vec3 W;
// Every octave is turned differently and has a scale that never lines up with the others.

float dens(vec3 p, bool fine) {
  vec3 q = (p + W) * vec3(.72, 1.12, .8);
  vec3 w1 = texture(N, R1 * q * .031 + .17).rga - .5;
  q += vec3(w1.z, w1.x * .6, w1.z) * 2.1;
  float a = texture(N, R2 * q * .047).a, m = texture(N, R1 * q * .113 + .41).a;
  float bill = 1. - abs(2. * m - 1.);
  float f = a * 1.35 + m * .38 + bill * .30;
  if (fine) {
    vec3 q2 = q + vec3(m - .5, a - .5, .0) * .9;
    float n = texture(N, R2 * q2 * .29 + vec3(0., 0., time * .004)).a;
    f += (n - .5) * .62 + (1. - abs(2. * n - 1.) - .6) * .24;
    float e = texture(M, R1 * q2 * .40 + vec3(0., time * .004, 0.)).x;
    f += (e - .5) * .36 + (1. - abs(2. * e - 1.) - .6) * .10;
    float g = texture(M, R2 * q2 * .93).x;
    f += (g - .5) * .15;
  }
  float d = (f - 1.08 - gap * .35 + (p.z - 1.75) * .36) * 5.5;
  return clamp(d, 0., 1.) * (1. - open * smoothstep(1.9, 2.6, p.z));
}
// How full the cloud is at a place, not cut off inside it: its slope tells which way a surface faces.
float body(vec3 p) {
  vec3 q = (p + W) * vec3(.72, 1.12, .8);
  vec3 w1 = texture(N, R1 * q * .031 + .17).rga - .5;
  q += vec3(w1.z, w1.x * .6, w1.z) * 2.1;
  float a = texture(N, R2 * q * .047).a, m = texture(N, R1 * q * .113 + .41).a;
  vec3 q2 = q + vec3(m - .5, a - .5, .0) * .9;
  float n = texture(N, R2 * q2 * .29).a, e = texture(M, R1 * q2 * .40).x;
  return a * 1.35 + m * .38 + (1. - abs(2. * m - 1.)) * .30 + (n - .5) * .62 +
         (1. - abs(2. * n - 1.)) * .24 + (e - .5) * .36;
}
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}
void main() {
  W = vec3(time * .035, time * -.006, time * .02) * speed;
  vec2 uv = (gl_FragCoord.xy - .5 * res) * WIDER / min(res.y, res.x * 1.2);
  vec3 col = vec3(0.);
  float tr = 1.;
  const int S = 28;
  float t = .55, dt = 3.3 / float(S), nearness = 0.;
  t += dt * fract(ign(gl_FragCoord.xy));
  float up = smoothstep(-.6, .6, uv.y);
  // Whole parts of a storm are darker than others.
  float gloom =
      mix(mix(.62, 1.15,
              smoothstep(.36, .64, texture(N, R2 * (vec3(uv * vec2(1., 1.5), 0.) + W) * .075).a)),
          1., open);
  for (int i = 0; i < S; i++) {
    vec3 p = vec3(0.);
    p.xy = uv * 1.9 * (.75 + .25 * t);
    p.z = t;
    float d = dens(p, true);
    if (d > .01) {
      float sh = dens(p + sunDir * .07, true) * .9 + dens(p + sunDir * .2, true) * 1.3 +
                 dens(p + sunDir * .65, false) * 1.6 + dens(p + sunDir * 1.2, false) * 1.4;
      float ao = dens(p + vec3(0., .0, -.22), true);
      vec3 c = mix(ambLow, ambTop, up) * (1. - .75 * ao) +
               sunCol * 1.25 * gloom * (exp(-sh * 1.35) + .07 * exp(-sh * .35)) * (.55 + .45 * up);
      if (heavy > 0.) {
        vec3 u = vec3(-.08, .19, -.07);
        float k = body(p + u) - body(p - u), k2 = body(p + u * .3) - body(p - u * .3);
        c *= clamp(1. - k * 2.3 - k2 * 2.9, .26, 2.3);
      }
      c *= mix(1., (.62 + .38 * gloom) * (1. - .38 * smoothstep(.45, 1., up)), heavy);
      float far = smoothstep(1.2, 3.6, t);
      c = mix(c, haze, far * mix(.5, .28, heavy));
      float a = 1. - exp(-d * dt * 16.);
      nearness += tr * a / (.75 + .25 * t);
      col += tr * a * c;
      tr *= 1. - a;
      if (tr < .02)
        break;
    }
    t += dt;
  }
  o0 = vec4(sqrt(clamp(col, 0., 1.)), tr);
  o1 = vec4(0., 0., (nearness + tr * .8) * .75, 1.);
}`;

/** A storm: a ceiling above the viewer in perspective, lit from the side and by its own lightning. */
export const STORM = `${HEAD}${WIDER}${TURNS}uniform sampler3D N;
uniform vec2 res;
uniform float time, horizon, focal, puff, shade, flash;
uniform vec3 L1, L2, L3, sunDir, sunCol, ambTop, ambLow, haze;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;

vec3 W;
// x: density, y: how far the cloud hangs down here
vec4 T(vec3 p) {
  p = p * 96. - .5;
  vec3 i = floor(p), f = p - i;
  return texture(N, (i + f * f * (3. - 2. * f) + .5) / 96.);
}
vec4 dens(vec3 p, bool fine) {
  float fold = 0.;
  vec3 s = (vec3(p.x, p.y * 1.1, p.z) + W) * (.75 + focal * .8);
  float a = texture(N, R2 * (vec3(p.x, p.y * .4, p.z) + W) * .085).a,
        m = texture(N, R1 * s * .14 + .4).a, n = texture(N, R2 * s * .33 + .7).a;
  vec3 b = s + vec3(m - .5, a - .5, n - .5) * .8 + vec3(n - .5, 0., m - .5) * .35;
  b.y -= time * .10;
  float v = T(b * mix(.185, .155, puff) + .3).r, v2 = T(R1 * b * .34).g;
  float hang = clamp((a - .42) * 1.75, -.12, .3) + v * mix(.72, 1.0, puff) +
               v2 * mix(.34, .42, puff) * (.4 + v) - puff * .22;
  if (fine) {
    vec3 c = b + vec3(n - .5, .5 - n, m - .5) * .3;
    float e = texture(N, R1 * c * .62 + vec3(0., time * .006, 0.)).a,
          f = texture(N, R2 * c * 1.35).a, g = texture(N, R1 * c * 2.9).a;
    float k = texture(N, R2 * c * 6.1).a;
    fold = (.55 - 2. * abs(e - .5) * 2.) * .09 + (.55 - 2. * abs(f - .5) * 2.) * .08 +
           (g - .5) * .16 + (k - .5) * .10;
    // Heads like a cauliflower: small balls sitting on the big ones, with dark seams between them.
    if (puff > 0.) {
      float u = texture(N, R2 * c * .78 + .2).r, u2 = texture(N, R1 * c * 1.25 + .6).g;
      fold = mix(fold, (u - .42) * .20 + (u2 - .42) * .12 + (g - .5) * .10 + (k - .5) * .07, puff);
    }
    hang += fold;
  }
  float inside = p.y - 1.32 + hang;
  return vec4(clamp(inside * 12., 0., 1.), hang, fold, inside);
}
float lamp(vec3 p, vec3 l) {
  vec3 v = l - p;
  float r = length(v);
  v /= r;
  float s = dens(p + v * .08, true).x + dens(p + v * min(.25, r), false).x * 1.4 +
            dens(p + v * min(.6, r), false).x * 1.8;
  return exp(-s * .95) / (.10 + r * r * 1.9);
}
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}
void main() {
  W = vec3(time * .05, 0., time * .035);
  vec2 uv = (gl_FragCoord.xy - .5 * res) * WIDER / min(res.y, res.x * 1.2);
  vec3 rd = normalize(vec3(uv.x, uv.y + horizon, focal));
  vec3 col = vec3(0.);
  float tr = 1.;
  vec2 li = vec2(0.);
  o1 = vec4(0.);
  float height = 0.;
  float t = .28 / max(rd.y, .012), end = min(1.6 / rd.y, t + 34.);
  const int S = 46;
  float dt;
  t += .02 * ign(gl_FragCoord.xy);
  if (rd.y > .006)
    for (int i = 0; i < S; i++) {
      vec3 p = rd * t;
      vec4 h = dens(p, true);
      // Long steps far from the cloud, short ones close to it, or its edge would look like a comb.
      dt = h.w < 0. ? clamp(-h.w * .42, .010 * t + .004, .5 + .12 * t)
                    : min(.03 + .012 * t, .09 + .02 * t) * (tr < .5 ? 1.6 : 1.);
      if (t > end)
        break;
      if (h.x > .01) {
        vec4 near = dens(p + sunDir * .17, true);
        float sh = dens(p + sunDir * .06, true).x * .8 + near.x * 1.2 +
                   dens(p + sunDir * .42, false).x * 1.5 + dens(p + sunDir * .95, false).x * 1.5;
        // Folds between the pouches are nearly black.
        float open = smoothstep(.0, .85, h.y);
        vec3 c = mix(ambLow, ambTop, mix(open * open, .35 + .65 * open, puff)) +
                 sunCol * (exp(-sh * shade) + .06 * exp(-sh * .3)) *
                     mix(.25 + .75 * open, .5 + .5 * open, puff);
        c *= clamp(.85 + h.z * (5. + puff * 2.5), .3 + puff * .25, 1.6);
        // Round bodies stay round in the shade too: brighter where they turn to the light.
        float turn = smoothstep(-.10, .17, h.w - near.w);
        c *= mix(1., .62 + .95 * turn, puff);
        c *= 1. + puff * (1. - open) *
                      clamp((texture(N, R1 * (p + W) * 1.1).a - .5) * 2.6 +
                                (texture(N, R2 * (p + W) * 2.7).a - .5) * 1.3,
                            -.45, .7);
        c += puff * ambTop * turn * turn * 1.1;
        c *= 1. - puff * .38 * smoothstep(.30, .66, rd.y);
        float fog = 1. - exp(-t * t * .020);
        c = mix(c, haze, fog);
        float a = 1. - exp(-h.x * min(dt, .25) * 20.);
        col += tr * a * c;
        if (flash > 0.)
          li += tr * a * (1. - fog * .7) * clamp(.85 + h.z * 3.5, .4, 1.4) *
                vec2(lamp(p, L1 + (L3 - L1) *
                                      clamp(dot(p - L1, L3 - L1) / dot(L3 - L1, L3 - L1), 0., 1.)),
                     lamp(p, L2));
        height += tr * a * p.y;
        tr *= 1. - a;
        if (tr < .02)
          break;
      }
      t += dt;
    }
  height += tr * 1.5;
  float low = smoothstep(.006, .030,
                         rd.y + (texture(N, vec3(uv * vec2(.5, .1) + W.xy * .1, .3)).a - .5) * .02);
  tr = mix(1., tr, low);
  col *= low;
  li *= low;
  o0 = vec4(sqrt(clamp(col, 0., 1.)), tr);
  o1 = vec4(sqrt(clamp(li * .25, 0., 1.)), height / 1.5, 1.);
}`;

/** A point for every star, larger if it is brighter. */
export const STAR_VERTEX = `${HEAD}layout(location = 0) in vec3 place;
layout(location = 1) in vec2 kind;
uniform vec3 right, up, away;
uniform vec2 res;
out vec4 light;
out float halo;
void main() {
  float unit = min(res.x, res.y);
  // A long card shows more of the sky, but not what is behind the viewer.
  float zoom = max(unit * 1.8, max(res.x, res.y) * .42);
  vec3 v = vec3(dot(place, right), dot(place, up), dot(place, away));
  vec2 p = v.xy / (1. + v.z) * zoom / res * 2.;
  float bright = pow(10., -.248 * (kind.x - 2.));
  float warm = clamp((kind.y + .2) / 1.8, 0., 1.);
  vec3 tint = vec3(.67 + .33 * min(1., warm * 2.2),
                   .78 + .16 * min(1., warm * 2.) - .36 * max(0., warm - .5),
                   1. - .78 * max(0., warm - .25));
  light = vec4(tint, min(1., .28 + .66 * bright));
  halo = .22 * smoothstep(1.7, .6, kind.x);
  float radius = max(1., unit / 420.) * (.62 + .62 * min(2.6, bright)) * 1.7;
  gl_PointSize = 2. * radius * (halo > 0. ? 3.2 : 1.) + 1.;
  halo = halo > 0. ? halo : -1.;
  gl_Position = vec4(v.z < -.5 ? vec2(9.) : p, 0., 1.);
}`;
export const STAR = `${HEAD}in vec4 light;
in float halo;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float core = d * (halo > 0. ? 3.2 : 1.);
  float a = light.a * exp(-core * core * 3.2);
  if (halo > 0.)
    a += halo * (1. - smoothstep(0., 1., d));
  o = vec4(light.rgb * a * step(d, 1.), 1.);
}`;

/** Everything put together: sky, sun, moon, stars, clouds, lightning and what falls or blows. */
export const FINAL = `${HEAD}${WIDER}uniform sampler2D C0, C1, D0, D1, BT;
uniform float mixed, mixedLight, horizon, focal, boltAt;
uniform vec2 moveC, moveD;
uniform vec2 past;
uniform vec2 res;
uniform float time, quick, night, rain, wind;
uniform vec4 fl;
uniform float reveal;
uniform vec3 skyTop, skyLow, haze, glow;
uniform vec2 sun;
out vec4 o;
uint scramble(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return v.x;
}
float h2(vec2 p) {
  return float(scramble(floatBitsToUint(p + vec2(.5, .25))) >> 8u) / 16777216.;
}
float h1(float n) {
  return h2(vec2(n, 7.));
}
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x),
             f.y);
}
float streaks(vec2 p, float s, float speed, float len, float seed) {
  p.x += p.y * wind;
  p *= s;
  float c = floor(p.x);
  float r = h1(c + seed);
  float y = p.y * len + quick * speed * (.8 + .4 * r) + r * 37.;
  float k = h2(vec2(c, floor(y) + seed));
  float f = fract(y);
  float x = abs(fract(p.x) - .5 - (k - .5) * .6);
  return smoothstep(.055, .0, x) * smoothstep(0., .75, f) * smoothstep(1., .93, f) * step(.45, k) *
         (.4 + .6 * k);
}
uniform float snow, ice, gust, mist, dust, stars;
uniform float moonlight;
uniform vec3 moon;
float fb(vec2 p) {
  return vn(p) * .5 + vn(p * 2.03 + 7.1) * .27 + vn(p * 4.1 + 3.7) * .15 + vn(p * 8.3 + 1.9) * .08;
}
uniform sampler2D STARS;
// The air makes the stars twinkle.
vec3 starry(vec2 q, vec2 p) {
  vec3 c = texture(STARS, q).rgb;
  return c * c * 2.2 * (.62 + .66 * vn(p * 34. + vec2(quick * 1.9, -quick * 1.3)));
}
uniform sampler2D MOON;
uniform float moonSize, sunSize;
// The moon with its real surface and phase, shining into the air around it. A veil of clouds
// spreads its light, so its edge and its seas get blurred too.
vec3 lunar(vec2 p, float veil) {
  float m = min(res.x, res.y), R = .1 * moonSize;
  vec2 d = (p - moon.xy) * res / m;
  float phase = moon.z * 6.2832, l = length(d);
  float full = .5 - .5 * cos(phase), whole = full * full;
  // The light comes from the part that the sun shines on.
  vec2 e = d - vec2(sin(phase) * R * .75 * (1. - whole), 0.);
  float v = length(e * vec2(mix(1.25, 1., full), mix(.8, 1., full))) - R * mix(.35, 1., whole);
  float w = .9 * R * (1. - whole), x = .5 * (v + sqrt(v * v + w * w)) / .062;
  vec3 c = vec3(.62, .72, .95) * (.25 + .75 * full) *
           (.30 * exp(-x * 2.6) + .10 * exp(-x * .75) + .022 / (.35 + x * x * .10));
  float soft = 1.2 / (R * m) + .45 * veil;
  if (l > R * (1. + soft))
    return c;
  e = d / R;
  float z = sqrt(max(0., 1. - dot(e, e)));
  // It leans to the left when it rises and to the right when it sets.
  float a = (moon.x - .5) * 1.5;
  vec2 k = mat2(cos(a), sin(a), -sin(a), cos(a)) * e;
  float s = pow(texture(MOON, k * vec2(.5, -.5) + .5, veil * 3.).r, 2.5) * 1.45;
  s = mix(s, .55, veil * .8) * mix(1., .3 + .7 * z, veil);
  a *= .6;
  k = mat2(cos(a), sin(a), -sin(a), cos(a)) * e;
  // Its dust sends the light back to where it came from, so the edge of the full moon is not dark.
  float lit = smoothstep(-.03, .42, dot(vec3(k, z), vec3(sin(phase), 0., -cos(phase))) + (s - .5) * .06);
  vec3 body = s * (lit * mix(1., .90 + .10 * z, full) * vec3(1.275, 1.231, 1.125) + vec3(.010, .013, .020)) +
              lit * vec3(.05, .055, .06);
  float air = mix(mix(.8, .10, min(lit * 2., 1.)), 1., veil);
  return mix(c, body + c * air, smoothstep(1. + soft, 1. - soft, l / R));
}
// Snowflakes near and far, swaying as they fall.
float flakes(vec2 p, float s, float v, float seed, float soft) {
  p.x += p.y * (wind * .8 + gust * .5) + sin(quick * .45 + seed + p.y * 3.) * .035;
  p *= s;
  p.y += quick * v;
  vec2 k = floor(p), f = fract(p) - .5;
  float a = h2(k + seed), b = h2(k + seed * 1.7 + 4.);
  vec2 o =
      (vec2(b, h2(k + seed + 21.)) - .5) * .56 + vec2(sin(quick * (.7 + a) + b * 40.), 0.) * .07;
  float r = .05 + .10 * a * b;
  vec2 d = f - o;
  return smoothstep(r, r * soft, length(d)) * step(.30, a) * (.5 + .5 * b);
}
// Small cubes of ice, tumbling: three faces of different brightness.
vec2 cubes(vec2 p, float s, float v, float seed) {
  p.x += p.y * wind * .8;
  p *= s;
  float col = floor(p.x);
  p.y += quick * v * (.85 + .3 * h1(col + seed));
  vec2 k = floor(p), f = fract(p) - .5;
  float a = h2(k + seed), b = h2(k + seed * 1.7 + 4.);
  if (a < .66)
    return vec2(0.);
  vec2 d = f - (vec2(b, h2(k + seed + 21.)) - .5) * .5;
  float t = quick * (3. + 5. * b) + a * 40., co = cos(t), si = sin(t);
  d = mat2(co, -si, si, co) * d;
  float r = .10 + .09 * b;
  d /= r;
  vec2 q = abs(d);
  float hex = max(q.x * .866 + q.y * .5, q.y);
  float inside = smoothstep(1., .86, hex);
  float an = atan(d.y, d.x) + 3.1416;
  float face = floor(mod(an / 2.0944 + .25, 3.));
  float edge = smoothstep(.12, .0, abs(fract(an / 2.0944 + .25) - .5) - .40);
  return vec2(inside, (face < .5    ? 1.
                       : face < 1.5 ? .62
                                    : .36) +
                          .25 * (1. - edge) + .35 * smoothstep(.72, .95, hex));
}
// Wind made visible: soft, long wisps that stream sideways, thicker and thinner, never a clean line.
float wisps(vec2 p, float s, float v, float seed) {
  p.y += .07 * sin(p.x * 1.3 + seed + quick * .22) + .03 * sin(p.x * 3.1 + seed * 2. - quick * .35);
  float x = p.x - quick * v;
  float a = vn(vec2(x * .85 + seed, p.y * s)), b = vn(vec2(x * 1.9 + seed * 3., p.y * s * 2.3)),
        c = vn(vec2(x * 4.3 + seed * 5., p.y * s * 4.1));
  float gate = smoothstep(.32, .80, vn(vec2(x * .55 + seed * 7., p.y * 2.1 + seed)));
  return smoothstep(.40, .92, a * .52 + b * .32 + c * .16) * gate;
}
vec3 tone(vec3 c) {
  return (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
}
// Where a point of the ceiling was some seconds ago.
vec2 drift(vec2 q, float s) {
  float m = min(res.y, res.x * 1.2);
  vec2 uv = (q - .5) * res / m;
  float y = max(uv.y + horizon, .03);
  vec3 p = vec3(uv.x, y, focal) / y;
  p.xz += vec2(.05, .035) * s;
  p /= max(p.z, .05) / focal;
  return q + (p.xy - vec2(uv.x, y)) * m / res;
}
void main() {
  vec2 q = gl_FragCoord.xy / res;
  float m = min(res.x, res.y);
  vec2 uv = (gl_FragCoord.xy - .5 * res) / m;
  // Two pictures of the clouds, both moved to where they are now, fade into each other.
  vec2 e = .95 * (1. - .2 * 4. * mixed * (1. - mixed)) / vec2(textureSize(C0, 0)),
       k0 = (q - .5) / WIDER + .5, kc, kd;
  if (horizon > 0.) {
    kc = (drift(q, past.x) - .5) / WIDER + .5;
    kd = (drift(q, past.y) - .5) / WIDER + .5;
  } else {
    // Near clouds move faster than far ones: how near each point is has been painted next to the light.
    kc = k0 + moveC * texture(C1, k0).b;
    kd = k0 + moveD * texture(D1, k0).b;
  }
  vec4 c0 = vec4(0.), d0 = vec4(0.);
  vec2 l = vec2(0.), l2 = vec2(0.);
  for (int i = 0; i < 4; i++) {
    vec2 k = e * vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.);
    c0 += texture(C0, kc + k) * .25;
    l += texture(C1, kc + k).rg * .25;
    d0 += texture(D0, kd + k) * .25;
    l2 += texture(D1, kd + k).rg * .25;
  }
  c0.rgb *= c0.rgb;
  d0.rgb *= d0.rgb;
  c0 = mix(c0, d0, mixed);
  l = mix(l * l, l2 * l2, mixedLight) * 4.;
  vec3 sky = mix(skyLow, skyTop, smoothstep(0., .8, q.y));
  float sd = length((q - sun) * res / m), sc = sd / sunSize;
  sky += glow * (.020 / (.035 + sd * sd * 3.2) + .0032 / (.0022 + sc * sc * 1.6) +
                 exp(-sc * sc * 620.) * 2.6 + exp(-sc * sc * 150.) * .9);
  if (stars > 0.) {
    float disc = length((q - moon.xy) * res / m);
    sky += starry(q, uv) * stars * smoothstep(.02, .35, q.y) *
           mix(1., smoothstep(.97, 1.03, disc / (.1 * moonSize)), step(.001, moonlight));
  }
  if (moonlight > 0.)
    sky += lunar(q, smoothstep(.15, .9, 1. - c0.a)) * moonlight;
  vec2 sv = (q - sun) * res / m;
  vec2 way = sv / max(length(sv), 1e-4);
  if (horizon > 0.) {
    float y = (q.y - .5) * res.y / min(res.y, res.x * 1.2) + horizon;
    sky = mix(skyLow, skyTop, smoothstep(0., .35, abs(y)));
  }
  vec3 c = sky * c0.a + c0.rgb + glow * (1. - c0.a) * c0.a * .35 / (.1 + sd * sd * 5.);
  if (moonlight > 0.) {
    // Thin clouds near the moon catch its light.
    float md = max(length((q - moon.xy) * res / m) - .1 * moonSize, 0.);
    c += moonlight * (.5 - .5 * cos(moon.z * 6.2832)) * vec3(.60, .70, .95) * (1. - c0.a) *
         (.1 + .9 * c0.a) * (.16 * exp(-md * 9.) + .07 * exp(-md * 3.));
  }
  if (glow.x > 0.) {
    float seen = 0.;
    for (int i = 0; i < 5; i++)
      seen += texture(C0, (sun - .5) / WIDER + .5 + vec2(i % 2, i / 2) * .03 - .03).a * .2;
    float ray = .55 + .45 * vn(way * 3.4 + 20. + quick * .03) +
                .35 * (vn(way * 9. + 40. - quick * .04) - .5);
    c += glow * (.12 + .88 * seen) *
         (.055 * ray / (.10 + sd * 1.5 + sd * sd * 3.) * (1. - smoothstep(.35, 1.1, sd)) +
          .35 * exp(-sc * sc * 90.));
  }
  vec3 b = texture(BT, vec2(q.x, 1. - q.y)).rgb;
  float show = smoothstep(reveal - .05, reveal, q.y);
  if (horizon > 0.) {
    float up = (q.y - .5) * res.y / min(res.y, res.x * 1.2) + horizon,
          hang = mix(texture(C1, kc).b, texture(D1, kd).b, mixed) * 1.5;
    float hid = smoothstep(.02, .30, boltAt - hang * focal / max(up, .03));
    float rise = up * boltAt / focal + (vn(q * vec2(9., 14.)) - .5) * .22;
    hid = max(hid, smoothstep(.50, .86, rise));
    b *= vec3(1. - hid, 1. - hid, 1. - .72 * hid);
  }
  vec3 blue = vec3(.50, .58, 1.), vio = vec3(.72, .66, 1.);
  if (horizon > 0.)
    l *= .5;
  l.x /= 1. + l.x * 1.6;
  c += mix(.6, 1., night) * l.x * fl.x * mix(vio, vec3(.86, .9, 1.), .45) +
       l.y / (1. + l.y * 1.9) * fl.y * vio * .8;
  c += (c0.rgb * .9 + .008) * fl.x * blue;
  // curtains of rain far away
  float cur = vn(vec2((uv.x + uv.y * wind) * 3. + time * .12, uv.y * .6 + time * .35)) *
              vn(vec2((uv.x + uv.y * wind) * 9. - time * .2, uv.y * 1.3 + time * .9));
  float low = smoothstep(.75, .0, q.y);
  c = mix(c, haze * (1. + fl.x * 5. + fl.y * 1.5),
          rain * low * (.25 + .6 * cur) * (horizon > 0. ? .5 : 1.));
  // mist: banks that drift slowly, thickest low down
  if (mist > 0.) {
    float a = fb(vec2(uv.x * 1.1 - time * .022, uv.y * 2.6 + time * .006)),
          b = fb(vec2(uv.x * 2.1 + time * .035, uv.y * 4.6) + 9.);
    float m2 = clamp(
        mist * (.80 + .34 * smoothstep(.85, .15, q.y) + (a - .5) * .75 + (b - .5) * .30), 0., .985);
    c = mix(c, haze * (1.02 + (a - .5) * .75 + (b - .5) * .38 + .20 * q.y), m2);
  }
  // dust: brown clouds of it race by near the ground
  if (dust > 0.) {
    float a = fb(vec2(uv.x * .9 - time * .16, uv.y * 2.2 + .3 * sin(uv.x * 1.3 + time * .1))),
          b = fb(vec2(uv.x * 2.3 - time * .36, uv.y * 4.4 + a * 1.4) + 5.);
    float m2 = clamp(
        dust * (.52 + .55 * smoothstep(.95, .1, q.y) + (a - .5) * 1.0 + (b - .5) * .55), 0., .97);
    c = mix(c, haze * (.72 + a * .55 + b * .35), m2);
    vec2 p = vec2(uv.x - quick * .55, uv.y + .02 * sin(uv.x * 7. + quick));
    vec2 k = floor(p * 46.), f = fract(p * 46.) - .5;
    float g = h2(k);
    c += dust * step(.93, g) *
         smoothstep(.20, .02,
                    length((f - (vec2(h2(k + 3.), h2(k + 8.)) - .5) * .5) * vec2(.45, 1.))) *
         haze * .9;
  }
  if (gust > 0.) {
    float w = wisps(uv, 11., .62, 3.) * .75 + wisps(uv + .31, 19., .95, 17.) * .55 +
              wisps(uv - .17, 6., .42, 29.) * .6;
    c += gust * .80 * w * mix(vec3(.30, .33, .36), vec3(.055, .065, .09), night) * (1. - .5 * dust);
  }
  // the flash itself
  float hal = b.b * b.b;
  c += show *
       (b.r * b.r * fl.z * vec3(1., .97, 1.) * 9. + b.g * b.g * fl.w * vec3(.80, .82, 1.) * 4.5 +
        hal * (fl.z * .8 + fl.w * .2) * vio * 2.4);
  // rain near the eye
  float r = streaks(uv + .3, 70., 6.4, .75, 3.) * .10 + streaks(uv, 46., 5.6, .62, 11.) * .15 +
            streaks(uv - .2, 27., 4.9, .5, 23.) * .2 + streaks(uv + .1, 13., 4.2, .36, 31.) * .13;
  r *= mix(1.4, 2.2, night);
  if (snow > 0.) {
    float f = flakes(uv + .17, 30., 1.5, 3., .3) * .55 + flakes(uv - .4, 21., 1.35, 11., .3) * .7 +
              flakes(uv + .6, 14., 1.15, 23., .35) * .85 + flakes(uv - .2, 8.5, .95, 31., .2) * .8 +
              flakes(uv + .35, 4.6, .72, 47., .0) * .34;
    c = mix(c, mix(vec3(.86, .90, .96), vec3(.25, .29, .39), night), clamp(snow * f, 0., .95));
  }
  if (ice > 0.) {
    vec3 lit = mix(vec3(.80, .90, 1.), vec3(.23, .28, .40), night);
    vec2 a = cubes(uv + .1, 24., 16., 3.);
    c = mix(c, lit * a.y, a.x * .6 * ice);
    a = cubes(uv - .33, 16., 12., 19.);
    c = mix(c, lit * a.y, a.x * .8 * ice);
    a = cubes(uv + .57, 10., 9., 37.);
    c = mix(c, lit * a.y, a.x * .92 * ice);
  }
  if (rain > 1.)
    r += (rain - 1.) *
         (streaks(uv + .45, 58., 7.4, .5, 41.) * .14 + streaks(uv - .37, 34., 6.6, .4, 53.) * .2 +
          streaks(uv + .73, 18., 5.8, .32, 61.) * .2);
  float amb = mix(.5, .12, night);
  c += rain * r * (amb * vec3(.8, .9, 1.) + (fl.x * 1.1 + fl.y * .3) * vec3(.75, .8, 1.));
  c *= 1. - .28 * pow(length(vec2(q.x - .5, (q.y - .6) * .8)) * 1.35, 2.2);
  c = tone(c * 1.15);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  c += (h2(gl_FragCoord.xy + fract(time) * 61.) - .5) / 160.;
  o = vec4(c, 1.);
}`;
