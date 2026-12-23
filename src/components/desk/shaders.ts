/**
 * How the desk is shaded. Nothing here works out light and shadow: Blender did that ahead of time,
 * once per light, in grey (see scripts/desk). Each surface reads those four values in one go and adds
 * them up in the colour and strength each light has right now. That is why the lamp can turn pink or
 * fade out and the shadows, and the light bouncing off the desk, still come out true.
 */

/** Shared by every surface: the four lights, reflections, and the way out to the screen. */
const common = /* glsl */ `
uniform vec3 uNight;   // soft light in the dark room
uniform vec3 uDay;     // daylight, for the light theme
uniform vec3 uLamp;    // the lamp, in its colour now
uniform vec3 uGlow;    // the monitor, in the colour of the project on it
uniform vec3 uBulb;    // where the bulb is
uniform float uTheme;  // 0 dark, 1 light
uniform vec3 uBg;      // the page behind

vec4 lights(sampler2D map, vec2 uv, vec4 scale) {
  vec4 b = texture2D(map, uv);
  return b * b * scale;
}
vec3 lit(vec4 b) {
  return b.x * uNight + b.y * uDay + b.z * uLamp + b.w * uGlow;
}

// A soft rectangle of light far away, seen in direction r. Rough surfaces see it blurred.
float softbox(vec3 r, vec3 d, vec3 t, vec2 size, float rough) {
  float f = dot(r, d);
  vec3 b = cross(d, t);
  vec2 p = abs(vec2(dot(r, t), dot(r, b)) / max(f, 0.05)) - size;
  float e = 0.05 + rough * 0.9;
  return smoothstep(e, -e, p.x) * smoothstep(e, -e, p.y) * step(0.0, f);
}
vec3 studio(vec3 r, float rough) {
  float top = softbox(r, normalize(vec3(-0.25, 0.92, 0.25)), vec3(0.965, 0.262, 0.0), vec2(0.9, 0.3), rough);
  float side = softbox(r, normalize(vec3(0.85, 0.35, 0.4)), normalize(vec3(-0.4, 0.0, 0.85)), vec2(0.22, 0.7), rough);
  float win = softbox(r, normalize(vec3(-0.78, 0.5, 0.42)), normalize(vec3(0.42, 0.0, 0.78)), vec2(0.42, 0.5), rough);
  float sky = 0.52 + 0.34 * r.y;
  return uNight * (top * 1.5 + side * 0.9 + 0.12) + uDay * (win * 1.1 + sky);
}
// The bulb's own glint
float glint(vec3 p, vec3 r, float rough) {
  float d = max(dot(r, normalize(uBulb - p)), 0.0);
  float k = 2.0 / max(rough * rough * rough, 0.002);
  return pow(d, k) * min(k * 0.02, 3.0);
}

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
// Rolls off the brights without shifting their colour (Khronos PBR Neutral)
vec3 tone(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  float o = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c -= o;
  float p = max(c.r, max(c.g, c.b));
  if (p < 0.76) return c;
  float n = 1.0 - 0.0576 / (p + 0.24 - 0.76);
  c *= n / p;
  return mix(c, vec3(n), 1.0 - 1.0 / (0.15 * (p - n) + 1.0));
}
vec3 encode(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(0.41666)) - 0.055, step(0.0031308, c));
}
// A grain far too fine to see stops the dark gradients from showing bands
vec4 finish(vec3 c) {
  return vec4(encode(tone(c)) + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}
`;

export const surfaceVert = /* glsl */ `
#ifdef KEYS
attribute vec3 aKey; // which key, and where on its cap
uniform float uPress[KEYS];
varying vec3 vKey;
varying float vPress;
#endif
#ifdef PAGE
attribute vec2 aPage;
uniform float uFlip;
uniform vec3 uHinge;
uniform float uLean;
varying vec2 vPage;
#endif
varying vec2 vL;
varying vec3 vN;
varying vec3 vP;
varying vec3 vO;
void main() {
  vec3 p = position;
  vec3 n = normal;
  #ifdef KEYS
    vKey = aKey;
    vPress = uPress[int(aKey.x + 0.5)];
    p.y -= vPress * 0.0048;
  #endif
  #ifdef PAGE
    // The page turns up and over the rings, and its free edge trails behind
    vPage = aPage;
    float e = uFlip * uFlip * (3.0 - 2.0 * uFlip);
    float s = length(p.yz - uHinge.yz);
    float a0 = -1.5708 + uLean + e * (6.2832 - 2.0 * uLean);
    float k = max(sin(uFlip * 3.14159) * 9.0, 0.001);
    float a1 = a0 - k * s;
    if (uFlip > 0.0) {
      p.z = uHinge.z + (sin(a0) - sin(a1)) / k;
      p.y = uHinge.y + (cos(a1) - cos(a0)) / k;
      n = vec3(0.0, cos(a1), -sin(a1));
    }
  #endif
  vL = uv;
  vO = position;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vP = w.xyz;
  vN = mat3(modelMatrix) * n;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const surfaceFrag = /* glsl */ `
${common}
uniform sampler2D tLight;
uniform vec4 uScale;
uniform vec3 uDark;
uniform vec3 uLite;
uniform float uRough;
uniform float uMetal;
uniform float uGloss;
#ifdef KEYS
uniform sampler2D tCaps;
uniform vec3 uAccent;
varying vec3 vKey;
varying float vPress;
#endif
#ifdef PAGE
uniform sampler2D tPage;
varying vec2 vPage;
#endif
#ifdef KNOB
uniform float uTurn;
uniform vec3 uAccent;
#endif
varying vec2 vL;
varying vec3 vN;
varying vec3 vP;
varying vec3 vO;

void main() {
  vec4 b = lights(tLight, vL, uScale);
  vec3 base = mix(uDark, uLite, uTheme);
  vec3 n = normalize(vN);
  vec3 v = normalize(cameraPosition - vP);
  if (!gl_FrontFacing) n = -n;
  float rough = uRough;
  vec3 glow = vec3(0.0);

  #ifdef KEYS
    // Return wears the project's colour; any key glows in it for a moment when it is pressed
    float id = floor(vKey.x + 0.5);
    float isReturn = step(abs(id - float(RETURN)), 0.5);
    base = mix(base, uAccent * mix(0.55, 0.9, uTheme), isReturn);
    vec2 cell = vec2(mod(id, 8.0), floor(id / 8.0));
    vec2 q = clamp(vec2(vKey.y / 2.0 + 0.5, vKey.z + 0.5), 0.02, 0.98);
    float ink = texture2D(tCaps, vec2((cell.x + q.x) / 8.0, 1.0 - (cell.y + q.y) / 8.0)).r * step(0.6, n.y);
    vec3 letter = mix(mix(vec3(0.62), vec3(0.03), uTheme), vec3(0.95), isReturn);
    base = mix(base, letter, min(ink * 1.15, 1.0));
    glow = uAccent * vPress * (ink * 1.1 + 0.1);
  #endif
  #ifdef PAGE
    base = gl_FrontFacing ? texture2D(tPage, vPage).rgb : vec3(0.72);
  #endif
  #ifdef KNOB
    // Fine ridges round the side and one mark on top turn with the dial; the light stays put
    float turn = -uTurn; // clockwise, seen from above
    float ang = atan(vO.z, vO.x) + turn;
    float side = 1.0 - smoothstep(0.3, 0.7, abs(normalize(vN).y));
    float ridge = sin(ang * 72.0);
    float fade = clamp(1.0 - fwidth(ang * 72.0) * 0.6, 0.0, 1.0);
    base *= 1.0 - side * fade * (0.28 + 0.28 * ridge);
    n = normalize(n + side * fade * 0.35 * cos(ang * 72.0) * vec3(-vO.z, 0.0, vO.x) / 0.047);
    float rad = length(vO.xz);
    vec2 pt = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * vO.xz;
    float mark = smoothstep(0.0036, 0.0028, length(vec2(pt.x, max(abs(pt.y + 0.0325) - 0.006, 0.0)))) * step(0.5, n.y);
    base = mix(base, vec3(0.02), mark * 0.6);
    glow = uAccent * mark * 0.9;
    // Turned metal: rings that catch the light as you move
    rough += 0.05 * sin(rad * 5200.0) * step(0.5, n.y) * clamp(1.0 - fwidth(rad * 5200.0) * 0.4, 0.0, 1.0);
  #endif

  vec3 e = lit(b);
  // Tiny round edges turn too fast for one pixel: blur what they mirror, or the shine breaks into dots
  rough = min(1.0, rough + 1.6 * length(fwidth(n)));
  vec3 r = reflect(-v, n);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0);
  // Corners the light can't get into don't shine either
  float open = clamp(sqrt(dot(b.xy, mix(vec2(1.6, 0.0), vec2(0.0, 0.8), uTheme))), 0.12, 1.0);
  vec3 env = studio(r, rough) * open + uLamp * glint(vP, r, rough) * min(b.z, 1.0) + uGlow * b.w * 0.12;
  vec3 c = base * e * (1.0 - uMetal) + base * uMetal * (env * 1.05 + e * (0.12 + 0.4 * rough));
  c += (1.0 - uMetal) * env * (0.035 + 0.4 * fres) * uGloss;
  gl_FragColor = finish(c + glow);
}`;

/** What is on the glass: a window onto one or two pictures, and the change from one screen to the next. */
const picture = /* glsl */ `
uniform sampler2D tA;
uniform sampler2D tA2;
uniform sampler2D tB;
uniform sampler2D tB2;
uniform vec2 wA;      // x: share of the picture's height in view, y: top of the view (1 is the top)
uniform vec2 wB;
uniform float sA;     // share of a tall page held by its first part; 1 for a single picture
uniform float sB;
uniform float uMix;   // 0 shows A, 1 shows B
uniform float uPower; // 0 off, 1 on
`;

export const topVert = /* glsl */ `
varying vec2 vL;
varying vec3 vP;
void main() {
  vL = uv;
  vP = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;

/** The desk top: wood, a felt mat, and the monitor mirrored softly in the finish. */
export const topFrag = /* glsl */ `
${common}
${picture}
uniform sampler2D tFull;   // light with everything in place
uniform sampler2D tBare;   // light before anything is put down
uniform vec4 uScale;
uniform vec4 uThings[THINGS]; // x, z, reach, how far it has landed
uniform float uSet;        // how far the whole desk is set
uniform vec4 uMat;         // felt mat: middle x and z, half width and depth
uniform vec4 uMouse;       // x, z, turn, how solid its shadow is
uniform vec4 uScreen;      // middle x and y, z, width
varying vec2 vL;
varying vec3 vP;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float smoothNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 mirror(sampler2D t, vec2 w, float split, vec2 uv, float lod) {
  float d = 1.0 - (w.y - (1.0 - uv.y) * w.x);
  return textureLod(t, vec2(uv.x, 1.0 - clamp(d / split, 0.0, 1.0)), lod).rgb;
}

void main() {
  float down = uSet;
  for (int i = 0; i < THINGS; i++) {
    vec4 t = uThings[i];
    down = mix(down, t.w, smoothstep(t.z, t.z * 0.55, distance(vP.xz, t.xy)));
  }
  vec4 b = mix(lights(tBare, vL, uScale), lights(tFull, vL, uScale), down);

  // The mouse moves, so its shadow is drawn here and moves with it
  vec2 m = vP.xz - uMouse.xy;
  float cs = cos(uMouse.z), sn = sin(uMouse.z);
  m = mat2(cs, sn, -sn, cs) * m;
  float near = roundBox(m, vec2(0.031, 0.055), 0.03);
  float thrown = roundBox(m - vec2(-0.012, 0.012), vec2(0.03, 0.054), 0.03);
  float ao = (1.0 - smoothstep(-0.012, 0.012, near)) * 0.75 + (1.0 - smoothstep(-0.02, 0.05, near)) * 0.2;
  b *= 1.0 - uMouse.w * ao;
  b.z *= 1.0 - uMouse.w * 0.55 * (1.0 - smoothstep(-0.02, 0.03, thrown));

  // Wood: long, quiet grain
  float g = smoothNoise(vec2(vP.x * 3.0, vP.z * 90.0 + smoothNoise(vP.xz * vec2(1.6, 5.0)) * 7.0));
  float fine = smoothNoise(vec2(vP.x * 14.0, vP.z * 420.0));
  // From far away the finest lines are thinner than a pixel, so they fade out instead of shimmering
  float px = length(fwidth(vP.xz));
  float grain = mix(0.5, g, clamp(1.6 - px * 90.0, 0.0, 1.0)) * 0.65 + mix(0.5, fine, clamp(1.3 - px * 420.0, 0.0, 1.0)) * 0.35;
  vec3 dark = vec3(0.030, 0.028, 0.027) * (0.75 + 0.5 * grain);
  vec3 lite = mix(vec3(0.58, 0.46, 0.33), vec3(0.72, 0.60, 0.46), grain);
  vec3 base = mix(dark, lite, uTheme);

  // Felt mat, a few millimetres thick: a lit front edge and a soft line where it meets the wood
  float d = roundBox(vP.xz - uMat.xy, uMat.zw, 0.022);
  float aa = fwidth(d) + 0.0002;
  float on = 1.0 - smoothstep(-aa, aa, d);
  float fuzz = hash(floor(vP.xz * 1400.0)) - 0.5;
  vec3 felt = mix(vec3(0.062, 0.063, 0.067), vec3(0.30, 0.305, 0.315), uTheme) * (1.0 + fuzz * 0.22 * clamp(1.0 - aa * 700.0, 0.0, 1.0));
  felt *= 1.0 + 0.2 * smoothstep(0.004, 0.0, abs(d + 0.0028)) ;
  b *= 1.0 - (1.0 - on) * 0.45 * smoothstep(0.012, 0.0, d);
  base = mix(base, felt, on);

  vec3 c = base * lit(b);

  // Finish: the monitor and the lamp mirrored, more blurred the further away they are
  vec3 v = normalize(cameraPosition - vP);
  float bump = (grain - 0.5) * 0.02;
  vec3 r = reflect(-v, normalize(vec3(bump * 0.4, 1.0, bump)));
  float fres = 0.04 + 0.96 * pow(1.0 - max(v.y, 0.0), 5.0);
  float t = (uScreen.z - vP.z) / min(r.z, -0.001);
  vec3 h = vP + r * t;
  float blur = 0.012 + t * 0.16;
  vec2 q = (h.xy - uScreen.xy) / vec2(uScreen.w, uScreen.w * 0.625) + 0.5;
  vec2 edge = smoothstep(vec2(-blur), vec2(blur), q) * smoothstep(vec2(-blur), vec2(blur), 1.0 - q);
  float lod = log2(max(blur * 1100.0, 1.0));
  vec3 pic = mix(mirror(tA, wA, sA, clamp(q, 0.02, 0.98), lod), mirror(tB, wB, sB, clamp(q, 0.02, 0.98), lod), smoothstep(0.2, 0.8, uMix));
  float keep = (1.0 - on) * step(0.0, t);
  c += pic * edge.x * edge.y * uPower * keep * fres * mix(1.7, 0.9, uTheme);
  c += (studio(r, 0.35) * 0.55 * fres + uLamp * glint(vP, r, 0.42) * 0.25 * min(b.z, 1.0)) * (1.0 - on);
  gl_FragColor = finish(c);
}`;

/** The wall melts into the page at its edges, so the section has no visible frame. */
export const wallFrag = /* glsl */ `
${common}
uniform sampler2D tLight;
uniform vec4 uScale;
varying vec2 vL;
varying vec3 vP;
void main() {
  vec4 b = lights(tLight, vL, uScale);
  vec3 c = mix(vec3(0.13), vec3(0.88), uTheme) * lit(b);
  vec4 o = finish(c);
  float away = length((vP.xy - vec2(0.0, 0.55)) / vec2(2.75, 1.62));
  gl_FragColor = vec4(mix(o.rgb, uBg, smoothstep(mix(0.35, 0.1, uTheme), 1.0, away)), 1.0);
}`;

export const screenVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const screenFrag = /* glsl */ `
${picture}
uniform sampler2D tType;  // the search bar, drawn when someone types
uniform float uType;      // how far it has come in
uniform vec3 uPointer;    // the desk mouse's pointer: x, y, how visible
uniform float uClose;     // 1 once the camera is right at the glass
varying vec2 vUv;

// A tall page comes in two parts; d is the distance from the top of the whole page.
// Both parts are sampled with clamped coordinates, so the seam has no blur line.
vec3 pick(sampler2D t1, sampler2D t2, vec2 w, float split, vec2 uv) {
  float d = 1.0 - (w.y - (1.0 - uv.y) * w.x);
  vec3 a = texture2D(t1, vec2(uv.x, 1.0 - clamp(d / split, 0.0, 1.0))).rgb;
  if (split >= 0.999) return a;
  vec3 b = texture2D(t2, vec2(uv.x, 1.0 - clamp((d - split) / (1.0 - split), 0.0, 1.0))).rgb;
  return mix(a, b, step(split, d));
}
void main() {
  vec2 uv = vUv;
  // The next screen slides up over the last, which sinks back and dims a little
  float e = uMix < 0.5 ? 8.0 * pow(uMix, 4.0) : 1.0 - pow(-2.0 * uMix + 2.0, 4.0) / 2.0;
  vec3 col = pick(tA, tA2, wA, sA, vec2(uv.x, uv.y - e * 0.22)) * (1.0 - 0.55 * e);
  float aa = fwidth(uv.y);
  float over = 1.0 - smoothstep(e - aa, e + aa, uv.y);
  if (uMix > 0.0) {
    col *= 1.0 - 0.45 * smoothstep(0.12, 0.0, uv.y - e) * step(e, uv.y);
    col = mix(col, pick(tB, tB2, wB, sB, vec2(uv.x, clamp(uv.y + 1.0 - e, 0.0, 1.0))), over);
  }

  // Search bar
  vec2 q = (uv - vec2(0.5, 0.80 - 0.03 * (1.0 - uType))) / vec2(0.56, 0.154) + 0.5;
  if (uType > 0.0 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
    vec4 t = texture2D(tType, q);
    col = mix(col, t.rgb, t.a * uType);
  }

  // Pointer
  vec2 p = (uv - uPointer.xy) * vec2(1.6, 1.0) * 34.0;
  p.y = -p.y;
  float arrow = max(-p.x, max((p.x - p.y) * 0.707, (p.y - 1.0 + p.x * 0.42) * 0.92));
  float pa = fwidth(p.y);
  float ring = 1.0 - smoothstep(-pa, pa, arrow - 0.09);
  float fill = 1.0 - smoothstep(-pa, pa, arrow);
  col = mix(col, vec3(1.0), ring * uPointer.z);
  col = mix(col, vec3(0.02), fill * uPointer.z);

  // Power on: the picture opens from a line across the middle
  float open = smoothstep(0.0, 1.0, uPower);
  float band = 1.0 - smoothstep(open * 0.52, open * 0.52 + 0.02, abs(uv.y - 0.5));
  col = col * band * smoothstep(0.0, 0.5, uPower) + vec3(0.8) * band * (1.0 - open) * step(0.001, uPower) * 0.5;

  col *= mix(0.94, 1.0, uClose);
  // Rounded corners, like the panel they sit in
  vec2 k = abs(vUv - 0.5) * vec2(1.0, 0.625) - vec2(0.5, 0.3125) + 0.008;
  float r = length(max(k, 0.0)) - 0.008;
  col *= mix(1.0 - smoothstep(-fwidth(r), 0.0, r), 1.0, uClose);
  gl_FragColor = vec4(mix(col * 12.92, 1.055 * pow(max(col, vec3(0.0)), vec3(0.41666)) - 0.055, step(0.0031308, col)), 1.0);
}`;

/** Steam: one card that always faces you, with slow smoke drawn on it. It leans away from the pointer. */
export const steamVert = /* glsl */ `
uniform float uLean;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
  w.xyz += right * (position.x + uLean * uv.y * uv.y * 0.09) + vec3(0.0, position.y, 0.0);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const steamFrag = /* glsl */ `
uniform float uTime;
uniform float uPuff;
uniform vec3 uColor;
uniform float uAlpha;
varying vec2 vUv;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float n2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 p = vUv;
  float t = uTime;
  p.x += (n2(vec2(p.y * 2.2 - t * 0.55, 3.0)) - 0.5) * 0.7 * p.y;
  float body = smoothstep(0.34 + uPuff * 0.12, 0.0, abs(p.x - 0.5) / (0.35 + p.y * 0.75));
  float wisps = n2(vec2(p.x * 5.0, p.y * 2.4 - t * 0.8)) * 0.6 + n2(vec2(p.x * 11.0 + 7.0, p.y * 4.5 - t * 1.25)) * 0.4;
  float a = body * smoothstep(0.36, 0.85, wisps + uPuff * 0.12) * smoothstep(0.0, 0.14, p.y) * pow(1.0 - p.y, 1.4);
  gl_FragColor = vec4(uColor, a * uAlpha * (1.0 + uPuff * 1.2));
}`;

/** Unpacks one picture of four grey tiles into the four channels of one texture. */
export const unpackFrag = /* glsl */ `
uniform sampler2D tTiles;
uniform ivec2 uSize;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  gl_FragColor = vec4(
    texelFetch(tTiles, p + ivec2(0, uSize.y), 0).r,
    texelFetch(tTiles, p + uSize, 0).r,
    texelFetch(tTiles, p, 0).r,
    texelFetch(tTiles, p + ivec2(uSize.x, 0), 0).r
  );
}`;
export const unpackVert = /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`;
