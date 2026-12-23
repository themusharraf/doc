import { KINDS } from "@/lib/systems";
import { NODE_HALF, PATH_POINTS } from "@/lib/system-layout";

export const MAX_NODES = 16;

const COMMON = `#version 300 es
precision highp float;
precision highp int;
`;

const TINT = `
vec3 tint(float tone) {
  if (tone < 0.5) return vec3(1.0);
  if (tone < 1.5) return vec3(0.10, 0.50, 1.6);
  return vec3(1.7, 0.42, 0.03);
}`;

/** The board: a flat square under everything. */
export const BOARD_VERTEX = `${COMMON}
uniform mat4 uCamera;
out vec2 vAt;
void main() {
  vAt = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 26.0;
  gl_Position = uCamera * vec4(vAt.x, 0.0, vAt.y, 1.0);
}`;

export const BOARD_FRAGMENT = `${COMMON}
in vec2 vAt;
uniform vec4 uGlow[${MAX_NODES}]; // x, z, energy, tone
uniform int uCount;
uniform vec2 uExtent;
uniform float uTime;
uniform float uIntro;
out vec4 color;
${TINT}
void main() {
  vec2 cell = vAt * 4.0;
  vec2 px = fwidth(cell);
  vec2 near = abs(fract(cell) - 0.5);
  // Drilled holes of a circuit board; they blur into an even tone far away.
  float hole = 1.0 - smoothstep(0.07, 0.07 + max(px.x, px.y), length(fract(cell) - 0.5));
  hole *= 1.0 - smoothstep(0.25, 0.7, max(px.x, px.y));
  vec2 wide = abs(fract(vAt / 2.1) - 0.5) * 2.1;
  vec2 pw = fwidth(vAt);
  float seam = max(1.0 - smoothstep(0.0, pw.x * 1.4, abs(wide.x - 1.05)),
                   1.0 - smoothstep(0.0, pw.y * 1.4, abs(wide.y - 1.05)));

  vec3 light = vec3(0.0);
  for (int i = 0; i < uCount; i++) {
    vec4 it = uGlow[i];
    vec2 d = max(abs(vAt - it.xy) - ${NODE_HALF.toFixed(2)}, 0.0);
    light += tint(it.w) * it.z * (exp(-length(d) * 3.4) * 0.34 + exp(-length(d) * 1.0) * 0.05);
  }
  // A ring of light runs over the board when the scene opens.
  float ring = exp(-pow((length(vAt) - uIntro * 16.0) * 1.1, 2.0)) * (1.0 - uIntro);
  float shine = 0.012 + ring * 0.9;
  vec3 col = light * (0.35 + hole * 2.4 + seam * 0.5) + vec3(0.55, 0.75, 1.0) * shine * (hole * 1.6 + seam * 0.7);
  vec2 edge = abs(vAt) / (uExtent + 2.6);
  col *= exp(-pow(max(edge.x, edge.y), 4.0) * 1.6);
  color = vec4(col, 1.0);
}`;

const PATH = `
uniform mat4 uCamera;
uniform vec2 uPath[${PATH_POINTS}];
`;

/** A trace on the board, drawn as a ribbon through the points of the path. */
export const LINK_VERTEX = `${COMMON}
${PATH}
out float vAlong;
out float vSide;
void main() {
  int i = gl_VertexID >> 1;
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  vec2 before = uPath[max(i - 1, 0)];
  vec2 after = uPath[min(i + 1, ${PATH_POINTS - 1})];
  vec2 along = normalize(after - before);
  vec2 at = uPath[i] + vec2(-along.y, along.x) * side * 0.16;
  vAlong = float(i) / ${PATH_POINTS - 1}.0;
  vSide = side * 0.16;
  gl_Position = uCamera * vec4(at.x, 0.02, at.y, 1.0);
}`;

export const LINK_FRAGMENT = `${COMMON}
in float vAlong;
in float vSide;
uniform float uLength;
uniform float uTime;
uniform float uHead;
uniform float uTone;
uniform float uOn;
uniform float uReverse;
uniform float uIntro;
out vec4 color;
${TINT}
void main() {
  float s = uReverse > 0.5 ? 1.0 - vAlong : vAlong;
  float px = fwidth(vSide);
  float line = 1.0 - smoothstep(0.014, 0.014 + px * 1.3, abs(vSide));
  float glow = exp(-abs(vSide) * 34.0);
  float grown = smoothstep(0.0, 0.12, uIntro * 1.2 - vAlong);
  float behind = (uHead - s) * uLength;
  float comet = behind > 0.0 ? exp(-behind * 2.3) : exp(behind * 24.0);
  float dash = smoothstep(0.55, 0.9, sin((s * uLength * 2.6 - uTime * 3.2) * 6.2832) * 0.5 + 0.5);
  vec3 lit = tint(uTone);
  vec3 col = vec3(0.075) * line;
  col += lit * uOn * (line * (0.30 + dash * 0.8) + glow * 0.05);
  col += lit * uOn * comet * (line * 5.0 + glow * 1.5);
  color = vec4(col * grown, 1.0);
}`;

/** Sparks that fly along an active trace. */
export const SPARK_VERTEX = `${COMMON}
${PATH}
uniform float uTime;
uniform float uTone;
uniform float uOn;
uniform float uReverse;
uniform float uPixel;
uniform float uSeed;
out vec3 vColor;
${TINT}
float hash(float n) { return fract(sin(n * 12.9898 + uSeed * 4.137) * 43758.5453); }
void main() {
  float id = float(gl_VertexID);
  float speed = 0.55 + hash(id) * 0.9;
  float t = fract(hash(id + 0.31) + uTime * speed);
  float s = uReverse > 0.5 ? 1.0 - t : t;
  float at = s * ${PATH_POINTS - 1}.0;
  int i = min(int(at), ${PATH_POINTS - 2});
  vec2 from = uPath[i];
  vec2 to = uPath[i + 1];
  vec2 along = normalize(to - from);
  float arc = sin(t * 3.14159);
  float side = (hash(id + 0.77) - 0.5) * (0.06 + arc * 0.34);
  vec2 p = mix(from, to, fract(at)) + vec2(-along.y, along.x) * side;
  float lift = 0.05 + arc * hash(id + 0.13) * hash(id + 0.57) * 0.75;
  gl_Position = uCamera * vec4(p.x, lift, p.y, 1.0);
  gl_PointSize = uPixel * (1.1 + 2.4 * pow(hash(id + 0.9), 4.0));
  vColor = tint(uTone) * uOn * arc * (0.25 + 1.6 * pow(hash(id + 0.41), 3.0));
}`;

export const SPARK_FRAGMENT = `${COMMON}
in vec3 vColor;
out vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  color = vec4(vColor * (1.0 - smoothstep(0.55, 1.0, d)), 1.0);
}`;

/** A block with four visible sides: front, left, right and top. */
export const NODE_VERTEX = `${COMMON}
uniform mat4 uCamera;
uniform vec3 uEye;
uniform vec4 uNode; // x, z, half size, height
out vec2 vFace;
out vec3 vWorld;
flat out int vSide;
void main() {
  int side = gl_VertexID / 6;
  int corner = int[6](0, 1, 2, 2, 1, 3)[gl_VertexID % 6];
  vec2 f = vec2(corner & 1, corner >> 1) * 2.0 - 1.0;
  float up = (f.y + 1.0) * 0.5;
  vec3 p = side == 0 ? vec3(f.x, up, 1.0)
         : side == 1 ? vec3(-1.0, up, f.x)
         : side == 2 ? vec3(1.0, up, -f.x)
         : vec3(f.x, 1.0, -f.y);
  vec3 normal = side == 0 ? vec3(0, 0, 1) : side == 1 ? vec3(-1, 0, 0) : side == 2 ? vec3(1, 0, 0) : vec3(0, 1, 0);
  vWorld = vec3(uNode.x, 0.0, uNode.y) + p * vec3(uNode.z, uNode.w, uNode.z);
  vFace = f;
  vSide = side;
  gl_Position = uCamera * vec4(vWorld, 1.0);
  // Sides that look away are not drawn.
  if (dot(normal, uEye - vWorld) <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

const kind = (name: (typeof KINDS)[number]) => KINDS.indexOf(name);

export const NODE_FRAGMENT = `${COMMON}
in vec2 vFace;
in vec3 vWorld;
flat in int vSide;
uniform vec3 uEye;
uniform int uKind;
uniform float uPhase;  // own clock of the node, faster while it works
uniform float uEnergy;
uniform float uTone;
uniform float uShow;
out vec4 color;
${TINT}
float px;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float fill(float d) { return 1.0 - smoothstep(-px, px, d); }
float box(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return fill(length(max(d, 0.0)) + min(max(d.x, d.y), 0.0));
}
float ring(vec2 p, float r, float w) { return fill(abs(length(p) - r) - w); }
float segment(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  return fill(length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - w);
}
/** Cell of an n by m grid: index and position inside the cell, -1..1. */
vec2 grid(vec2 p, vec2 n, out vec2 id) {
  vec2 g = (p * 0.5 + 0.5) * n;
  id = clamp(floor(g), vec2(0.0), n - 1.0);
  return (g - id) * 2.0 - 1.0;
}
/** A filled cell whose edges stay sharp although the cell is not square. */
float tile(vec2 f, vec2 n, float size) {
  vec2 d = (abs(f) - size) / n;
  return fill(max(d.x, d.y));
}

/** x: quiet part of the picture, y: bright moving part. */
vec2 picture(vec2 p, float t) {
  vec2 id;
  if (uKind == ${kind("cells")}) {
    vec2 n = vec2(12.0);
    vec2 f = grid(p, n, id);
    float on = step(0.62, hash(id + floor(t * 2.0 + hash(id) * 4.0)));
    float row = step(abs(id.y - floor(mod(t * 3.0, n.y))), 0.1);
    return tile(f, n, 0.62) * vec2(0.35, max(on * 0.55, row));
  }
  if (uKind == ${kind("cores")}) {
    vec2 n = vec2(8.0);
    vec2 f = grid(p, n, id);
    float wave = exp(-fract(t * 0.9 - (id.x + id.y) / 16.0) * 4.5);
    float inner = tile(f, n, 0.3);
    return vec2(tile(f, n, 0.76) * 0.3, tile(f, n, 0.76) * wave + inner * 0.35);
  }
  if (uKind == ${kind("wave")}) {
    vec2 n = vec2(21.0, 1.0);
    vec2 f = grid(p, n, id);
    float h = abs(sin(id.x * 0.9 + t * 2.6) * sin(id.x * 0.37 - t * 1.7)) * 0.8 + 0.08;
    h *= 1.0 - pow(abs(id.x - 10.0) / 11.0, 3.0);
    return vec2(fill(abs(p.y) - 0.012) * 0.3, box(vec2(f.x / n.x, p.y), vec2(0.026, h)));
  }
  if (uKind == ${kind("spectrum")}) {
    vec2 n = vec2(18.0, 12.0);
    vec2 f = grid(p, n, id);
    float x = id.x + floor(t * 9.0);
    float voice = 0.5 + 0.5 * sin(x * 0.52);
    float pitch = 1.5 + sin(x * 0.21);
    float bands = pow(0.5 + 0.5 * cos((id.y - pitch) * 2.0), 2.0) * exp(-id.y * 0.17);
    float level = voice * bands + hash(vec2(x, id.y)) * 0.12;
    return tile(f, n, 0.84) * vec2(0.12, level * 1.2);
  }
  if (uKind == ${kind("bars")}) {
    vec2 n = vec2(1.0, 6.0);
    vec2 f = grid(p, n, id);
    float turn = floor(t * 1.1);
    float to = hash(vec2(id.y, turn)) * 0.75 + 0.1;
    float from = hash(vec2(id.y, turn - 1.0)) * 0.75 + 0.1;
    float best = floor(hash(vec2(turn, 3.7)) * 6.0);
    if (id.y == best) to = 0.95;
    float size = mix(from, to, smoothstep(0.0, 0.35, fract(t * 1.1)));
    float line = fill(abs(f.y) / n.y - 0.085);
    float inside = fill(p.x * 0.5 + 0.5 - size);
    return vec2(line * 0.22, line * inside * (id.y == best ? 1.0 : 0.35));
  }
  if (uKind == ${kind("rows")}) {
    vec2 n = vec2(1.0, 7.0);
    vec2 f = grid(p, n, id);
    float line = 6.0 - id.y;
    float size = 0.5 + 0.5 * hash(vec2(line, 2.0));
    float typed = mod(t * 2.4, 9.0) - line;
    float at = p.x * 0.5 + 0.5;
    float bar = fill(abs(f.y) / n.y - 0.055) * fill(at - size);
    float word = step(0.16, fract(at * 5.0 + hash(vec2(line, 9.0))));
    return vec2(bar * word * 0.25, bar * word * fill(at - typed));
  }
  if (uKind == ${kind("rack")}) {
    vec2 n = vec2(1.0, 5.0);
    vec2 f = grid(p, n, id);
    float unit = tile(f, n, 0.8);
    float hollow = unit - tile(f, n * vec2(1.0, 1.0), 0.8 - 0.09 * n.y * 0.5);
    float vents = step(p.x, 0.25) * step(-0.86, p.x) * box(vec2(fract(p.x * 9.0) - 0.5, f.y) * vec2(0.11, 0.2), vec2(0.02, 0.09));
    float light = 0.0;
    for (int i = 0; i < 4; i++) {
      float on = step(0.35, hash(vec2(float(i) + id.y * 7.0, floor(t * 7.0 + id.y))));
      light += on * fill(length(vec2(p.x - 0.42 - float(i) * 0.14, f.y / n.y)) - 0.034);
    }
    return vec2(max(hollow, 0.0) * 0.3 + vents * 0.22, light * 1.5);
  }
  if (uKind == ${kind("cipher")}) {
    vec2 n = vec2(7.0, 5.0);
    vec2 f = grid(p, n, id);
    vec2 q = f / n;
    float bit = step(0.5, hash(id + floor(t * 5.0 + hash(id.yx) * 9.0)));
    float zero = ring(q * vec2(1.25, 0.85), 0.082, 0.016);
    float one = box(q, vec2(0.016, 0.1));
    float glyph = mix(zero, one, bit);
    return glyph * vec2(0.2, 0.25 + 0.9 * step(0.72, hash(id + floor(t * 3.0))));
  }
  if (uKind == ${kind("pages")}) {
    vec2 n = vec2(4.0, 4.0);
    vec2 f = grid(p, n, id);
    float block = tile(f, n, 0.8);
    float page = floor((f.y * 0.5 + 0.5) * 5.0);
    float line = step(0.3, fract((f.y * 0.5 + 0.5) * 5.0));
    float order = id.x + (3.0 - id.y) * 4.0 + (4.0 - page) / 5.0;
    float written = step(order, mod(t * 5.0, 19.0));
    float fresh = exp(-max(mod(t * 5.0, 19.0) - order, 0.0) * 0.9);
    return block * line * vec2(0.22, written * (0.3 + fresh));
  }
  if (uKind == ${kind("screen")}) {
    float frame = box(p, vec2(0.98, 0.86)) - box(p, vec2(0.94, 0.82));
    float bar = fill(abs(p.y - 0.6) - 0.012) * box(p, vec2(0.94, 0.82));
    float dots = 0.0;
    for (int i = 0; i < 3; i++) dots += fill(length(p - vec2(-0.82 + float(i) * 0.13, 0.71)) - 0.035);
    float load = mod(t * 1.5, 4.0);
    float hero = box(p - vec2(-0.0, 0.26), vec2(0.8, 0.2)) * smoothstep(0.0, 0.3, load);
    float cards = 0.0;
    for (int i = 0; i < 3; i++) {
      cards += box(p - vec2(-0.56 + float(i) * 0.56, -0.4), vec2(0.24, 0.26)) * smoothstep(0.0, 0.3, load - 0.5 - float(i) * 0.35);
    }
    return vec2((frame + bar + dots) * 0.45, hero * 0.75 + cards * 0.5 + frame * 0.2);
  }
  if (uKind == ${kind("net")}) {
    float lines = 0.0, dots = 0.0;
    float beat = mod(t * 2.2, 4.0);
    for (int a = 0; a < 4; a++) {
      vec2 from = vec2(-0.82, -0.75 + float(a) * 0.5);
      dots += fill(length(p - from) - 0.085) * (0.3 + exp(-abs(beat - 0.2) * 3.0));
      for (int b = 0; b < 3; b++) {
        vec2 to = vec2(0.0, -0.6 + float(b) * 0.6);
        float on = step(0.45, hash(vec2(float(a * 5 + b), floor(t * 2.2))));
        lines += segment(p, from, to, 0.008) * (0.16 + on * exp(-abs(beat - 0.9) * 3.0));
      }
    }
    for (int b = 0; b < 3; b++) {
      vec2 from = vec2(0.0, -0.6 + float(b) * 0.6);
      dots += fill(length(p - from) - 0.095) * (0.3 + exp(-abs(beat - 1.6) * 3.0));
      for (int c = 0; c < 4; c++) {
        vec2 to = vec2(0.82, -0.75 + float(c) * 0.5);
        float on = step(0.45, hash(vec2(float(b * 7 + c), floor(t * 2.2) + 5.0)));
        lines += segment(p, from, to, 0.008) * (0.16 + on * exp(-abs(beat - 2.3) * 3.0));
      }
    }
    for (int c = 0; c < 4; c++) {
      dots += fill(length(p - vec2(0.82, -0.75 + float(c) * 0.5)) - 0.085) * (0.3 + exp(-abs(beat - 3.0) * 3.0));
    }
    return vec2(min(lines, 1.0) * 0.5, lines * 0.6 + dots);
  }
  if (uKind == ${kind("pipeline")}) {
    // The classic diagram: every instruction is one stage behind the previous one.
    vec2 n = vec2(6.0, 5.0);
    vec2 f = grid(p, n, id);
    float stage = mod(floor(t * 4.0) - (4.0 - id.y) - id.x, 8.0);
    float now = exp(-fract(t * 4.0) * 1.4);
    return tile(f, n, 0.78) * vec2(0.22, stage < 0.5 ? 0.45 + now : stage < 1.5 ? 0.35 : 0.0);
  }
  if (uKind == ${kind("globe")}) {
    float r = 0.86;
    float all = ring(p, r, 0.016);
    float inside = fill(length(p) - r);
    for (int i = 0; i < 4; i++) {
      float turn = sin(t * 0.7 + float(i) * 0.785);
      float x = p.x / max(sqrt(max(r * r - p.y * p.y, 1e-4)), 1e-2);
      all += inside * (1.0 - smoothstep(0.0, px * 2.2, abs(x - turn) * 0.6)) * 0.8;
    }
    for (int i = -1; i < 2; i++) all += inside * fill(abs(p.y - float(i) * 0.42) - 0.01);
    float dots = 0.0;
    for (int i = 0; i < 5; i++) {
      float k = float(i);
      vec2 at = vec2(sin(t * 0.7 + k * 1.9) * 0.6, sin(k * 2.4) * 0.5);
      dots += fill(length(p - at) - 0.05) * step(0.0, cos(t * 0.7 + k * 1.9));
    }
    return vec2(min(all, 1.0) * 0.35, min(all, 1.0) * 0.3 + dots * 1.6);
  }
  if (uKind == ${kind("table")}) {
    vec2 n = vec2(3.0, 7.0);
    vec2 f = grid(p, n, id);
    float cell = tile(f, n, 0.82);
    float hit = floor(hash(vec2(floor(t * 1.6), 1.0)) * 6.0);
    float row = step(abs(id.y - hit), 0.1) * smoothstep(0.0, 0.5, fract(t * 1.6) * 3.0 - id.x * 0.6);
    return vec2(cell * (id.y > 5.5 ? 0.55 : 0.2), cell * row);
  }
  if (uKind == ${kind("clock")}) {
    float r = length(p);
    float turn = atan(p.x, p.y) / 6.2832 + 0.5;
    float slices = 12.0;
    float at = fract(turn * slices);
    float gap = fill((0.12 - min(at, 1.0 - at)) * r * 0.5);
    float band = fill(abs(r - 0.7) - 0.17) * gap;
    float behind = mod(floor(t * 5.0) - floor(turn * slices), slices);
    vec2 hand = vec2(sin(t * 2.618), cos(t * 2.618)) * -0.4;
    return vec2(band * 0.25, band * exp(-behind * 0.8) + segment(p, vec2(0.0), hand, 0.025) * 0.7);
  }
  if (uKind == ${kind("lock")}) {
    float body = box(p - vec2(0.0, -0.24), vec2(0.52, 0.42));
    vec2 q = p - vec2(0.0, 0.2);
    float arc = q.y > 0.0 ? ring(q, 0.34, 0.07) : box(vec2(abs(q.x) - 0.34, q.y + 0.05), vec2(0.07, 0.1));
    float hole = max(fill(length(p - vec2(0.0, -0.17)) - 0.1), box(p - vec2(0.0, -0.33), vec2(0.04, 0.14)));
    float scan = exp(-abs(p.y - (1.0 - fract(t * 0.8) * 2.2)) * 9.0);
    float shape = max(body - hole, arc);
    return vec2(max(shape, 0.0) * 0.3, max(shape, 0.0) * (0.35 + scan) + ring(p, 0.94, 0.012) * 0.4);
  }
  // A plain chip: die, pins and circuits.
  float die = box(p, vec2(0.45)) - box(p, vec2(0.41));
  vec2 f = grid(p, vec2(9.0), id);
  float pins = tile(f, vec2(9.0), 0.4) * step(3.5, max(abs(id.x - 4.0), abs(id.y - 4.0)));
  return vec2(die * 0.5 + pins * 0.3, box(p, vec2(0.36)) * (0.4 + 0.4 * sin(t * 3.0)));
}

void main() {
  vec3 lit = tint(uTone);
  vec3 col;
  if (vSide == 3) {
    float edge = 1.0 - max(abs(vFace.x), abs(vFace.y));
    float wide = fwidth(edge);
    float rim = 1.0 - smoothstep(0.025, 0.025 + wide * 1.2, edge);
    vec2 p = vFace / 0.8;
    px = max(fwidth(p.x), fwidth(p.y)) * 0.75;
    vec2 ink = max(abs(p.x), abs(p.y)) < 1.02 ? picture(p, uPhase) : vec2(0.0);
    vec3 view = normalize(uEye - vWorld);
    float shine = pow(max(dot(reflect(-view, vec3(0, 1, 0)), normalize(vec3(-0.45, 0.75, -0.6))), 0.0), 24.0);
    col = vec3(0.012, 0.013, 0.016) + vec3(0.10) * shine;
    col += vec3(0.8, 0.9, 1.0) * ink.x * 0.42;
    col += mix(vec3(0.17), lit * 1.5, uEnergy) * ink.y;
    col += mix(vec3(0.13), lit * 2.3, uEnergy) * rim;
  } else {
    float up = vFace.y * 0.5 + 0.5;
    float ribs = 0.75 + 0.25 * smoothstep(0.2, 0.5, abs(fract(vFace.x * 7.0) - 0.5) * 2.0);
    col = vec3(0.020, 0.021, 0.025) * (0.35 + 0.65 * up) * ribs * (vSide == 0 ? 1.0 : 0.55);
    // A strip of light close to the board shows that the block works.
    col += lit * uEnergy * exp(-pow((up - 0.18) * 9.0, 2.0)) * 1.5;
    col += lit * uEnergy * 0.05;
  }
  color = vec4(col * uShow, 1.0);
}`;
