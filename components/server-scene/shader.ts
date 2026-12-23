// Ray-marched GPU server made of four trays: GPU die with HBM, eight
// GPU modules, four switches, two CPUs with RAM. The counts follow HGX/DGX
// H100. Everything is procedural, there are no textures to download. The output
// is linear HDR colour; tone mapping happens after the bloom.
export const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uShift;    // where the object sits on screen
uniform float uZoom;
uniform float uTime;
uniform float uIntro;   // 0..1, lights turning on
uniform float uOpen;
uniform vec4 uY;
uniform vec4 uFocus;
uniform float uYaw;
uniform float uPitch;
uniform float uDistance;
uniform float uTarget;
uniform float uWave;    // radius of the light wave over the trays
uniform int uSamples;   // rays per pixel

out vec4 color;

const float HALF = 1.25;
const float THICK = 0.05;
const float RELIEF = 0.11;
const vec3 COOL = vec3(0.62, 0.80, 1.0);
const vec3 GOLD = vec3(1.0, 0.74, 0.42);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

// Nearest cell of a grid limited to -n..n.
float cell(float x, float size, float n) {
  return clamp(round(x / size), -n, n);
}

vec2 moduleId(vec2 p) {
  return vec2(clamp(floor(p.x / 0.56), -2.0, 1.0), clamp(floor(p.y / 1.06), -1.0, 0.0));
}
vec2 moduleCenter(vec2 id) { return (id + 0.5) * vec2(0.56, 1.06); }

// Centre of the closest of four switches.
float switchX(float x) { return (clamp(floor(x / 0.56), -2.0, 1.0) + 0.5) * 0.56; }

vec2 nearest(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

// Distance to one tray and its material: 0 board, 1 chip, 2 gold.
vec2 tray(vec3 p, int layer) {
  vec2 d = vec2(box(p, vec3(HALF, THICK, HALF), 0.02), 0.0);
  p.y -= THICK;
  if (layer == 0) {
    d = nearest(d, vec2(box(p, vec3(0.82, 0.03, 0.74), 0.015), 2.0));
    d = nearest(d, vec2(box(p - vec3(0.0, 0.03, 0.0), vec3(0.40, 0.045, 0.60), 0.01), 1.0));
    vec3 q = vec3(abs(p.x) - 0.60, p.y - 0.03, p.z);
    q.z -= cell(q.z, 0.42, 1.0) * 0.42;
    d = nearest(d, vec2(box(q, vec3(0.13, 0.05, 0.17), 0.01), 1.0));
  } else if (layer == 1) {
    vec2 c = moduleCenter(moduleId(p.xz));
    vec3 q = vec3(p.x - c.x, p.y, p.z - c.y);
    d = nearest(d, vec2(box(q, vec3(0.24, 0.035, 0.46), 0.015), 2.0));
    d = nearest(d, vec2(box(q - vec3(0.0, 0.035, 0.0), vec3(0.16, 0.045, 0.24), 0.01), 1.0));
  } else if (layer == 2) {
    float x = p.x - switchX(p.x);
    d = nearest(d, vec2(box(vec3(x, p.y, p.z), vec3(0.19, 0.06, 0.19), 0.012), 1.0));
    d = nearest(d, vec2(box(vec3(x, p.y, abs(p.z) - 1.10), vec3(0.20, 0.05, 0.07), 0.008), 2.0));
  } else {
    vec3 cpu = vec3(abs(p.x) - 0.56, p.y, p.z);
    d = nearest(d, vec2(box(cpu, vec3(0.30, 0.035, 0.27), 0.012), 2.0));
    d = nearest(d, vec2(box(cpu - vec3(0.0, 0.035, 0.0), vec3(0.23, 0.04, 0.20), 0.010), 1.0));
    vec3 dimm = vec3(p.x, p.y, abs(p.z) - 0.76);
    dimm.x -= cell(dimm.x, 0.145, 7.0) * 0.145;
    d = nearest(d, vec2(box(dimm, vec3(0.028, 0.10, 0.38), 0.006), 1.0));
  }
  return d;
}

vec3 normalAt(vec3 p, int layer) {
  p.y -= uY[layer];
  vec2 e = vec2(0.0012, -0.0012);
  return normalize(
    e.xyy * tray(p + e.xyy, layer).x + e.yyx * tray(p + e.yyx, layer).x +
    e.yxy * tray(p + e.yxy, layer).x + e.xxx * tray(p + e.xxx, layer).x);
}

vec2 slab(vec3 ro, vec3 rd, vec3 center, vec3 b) {
  vec3 inv = 1.0 / rd;
  vec3 a = (center - ro) * inv;
  vec3 k = abs(inv) * b;
  vec3 n = a - k, f = a + k;
  return vec2(max(max(n.x, n.y), n.z), min(min(f.x, f.y), f.z));
}

// Photo studio: a wide softbox behind the object and two strip lights.
vec3 studio(vec3 d) {
  float turn = -uYaw * 0.65;
  d.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * d.xz;
  float sweep = mix(-1.6, 0.0, uIntro);
  vec2 heading = normalize(d.xz + 1e-4);
  float back = smoothstep(0.35, 1.0, dot(heading, normalize(vec2(sweep - 0.25, -1.0))));
  vec3 light = vec3(0.006);
  light += vec3(1.0, 0.97, 0.93) * 1.3 * back * smoothstep(0.24, 0.0, abs(d.y - 0.70));
  light += COOL * 0.9 * smoothstep(0.16, 0.0, abs(d.x + 0.8)) * smoothstep(-0.3, 0.3, d.y);
  light += GOLD * 0.55 * smoothstep(0.14, 0.0, abs(d.x - 0.82)) * smoothstep(-0.4, 0.2, d.y);
  light += vec3(0.12) * smoothstep(0.75, 1.0, d.y);
  return light * uIntro;
}

float line(float d, float w, float px) { return 1.0 - smoothstep(w, w + px, abs(d)); }

float flow(float x, float speed, float seed) {
  return pow(fract(x - uTime * speed + seed), 10.0);
}

// Light running through the tray. x: constant glow, y: moving data.
vec2 circuit(vec2 p, int layer, float material, float px) {
  vec2 a = abs(p);
  float fade = clamp(0.012 / px, 0.15, 1.0);
  if (layer == 0) {
    if (material == 1.0) {
      if (a.x > 0.42) return vec2(0.0);
      vec2 size = vec2(0.08, 0.10);
      vec2 id = floor(p / size);
      vec2 q = abs(p - (id + 0.5) * size);
      float core = line(max(q.x - 0.026, q.y - 0.036), 0.0015, px);
      float fill = step(q.x, 0.026) * step(q.y, 0.036);
      float busy = smoothstep(0.35, 1.0, sin(uTime * 4.0 + hash(id) * 40.0));
      return vec2(core * 0.3 * fade, fill * busy * 0.9);
    }
    float u = max(a.x, a.y), v = min(a.x, a.y);
    if (material > 0.5 || u < 0.86 || v > 0.72) return vec2(0.0);
    float id = floor(v / 0.06);
    float wire = line(fract(v / 0.06) * 0.06 - 0.03, 0.004, px);
    float seed = hash(vec2(id, sign(p.x) + 2.0 * sign(p.y)));
    return wire * fade * vec2(0.2, 1.8 * flow(-u * 0.9, -1.1, seed));
  }
  if (layer == 1) {
    vec2 id = moduleId(p);
    vec2 q = abs(p - moduleCenter(id));
    if (material == 1.0) {
      float busy = 0.5 + 0.5 * sin(uTime * 3.4 + hash(id) * 30.0);
      float frame = line(max(q.x - 0.13, q.y - 0.21), 0.003, px);
      return vec2(frame * 0.5, frame * busy + 0.08 * busy);
    }
    if (material > 1.5) return vec2(0.0);
    float wire = max(line(a.y, 0.005, px), line(q.x - 0.28, 0.004, px));
    return wire * fade * vec2(0.3, 2.0 * flow(p.x * 0.5 + p.y * 0.4, 1.2, 0.0));
  }
  if (layer == 2) {
    float x = p.x - switchX(p.x);
    if (material == 1.0) {
      return vec2(0.5, 0.6 + 0.4 * sin(uTime * 5.0 + p.x * 3.0)) * line(max(abs(x), a.y) - 0.13, 0.003, px);
    }
    if (material > 1.5 || a.y > 1.03 || abs(x) > 0.18) return vec2(0.0);
    // Lanes between switches and GPUs carry data both ways.
    float id = floor(p.x / 0.045);
    float wire = line(fract(p.x / 0.045) * 0.045 - 0.0225, 0.0035, px);
    float way = mod(id, 2.0) < 0.5 ? 1.0 : -1.0;
    return wire * fade * vec2(0.22, 2.0 * flow(p.y * 0.8 * way, 1.4, hash(vec2(id, 3.0))));
  }
  if (material == 1.0) {
    if (a.y < 0.3) {
      vec2 q = vec2(abs(a.x - 0.56), a.y);
      return vec2(0.5, 0.3) * line(max(q.x - 0.17, q.y - 0.14), 0.003, px);
    }
    float id = cell(p.x, 0.145, 7.0);
    float chip = floor(a.y / 0.095);
    float beat = floor(uTime * 5.0 + hash(vec2(id, chip * sign(p.y))) * 5.0);
    float lit = step(0.75, hash(vec2(id, chip * sign(p.y) + beat)));
    return vec2(0.10, 1.1 * lit) * line(fract(a.y / 0.095) - 0.5, 0.3, px * 9.0);
  }
  if (material > 1.5) return vec2(0.0);
  // Memory channels between the CPUs and the RAM sticks.
  float id = round(p.x / 0.145);
  float wire = line(p.x - id * 0.145, 0.004, px) * step(a.y, 0.40) * step(0.26, a.y);
  return wire * vec2(0.35, 1.6 * flow(a.y * 2.0, 1.6, hash(vec2(id, 7.0))));
}

vec3 shade(vec3 p, vec3 rd, float t, float material, int layer) {
  vec3 n = normalAt(p, layer);
  float facing = max(dot(n, -rd), 0.0);
  vec3 r = reflect(rd, n);

  vec3 metal = material < 0.5 ? vec3(0.055, 0.058, 0.066)
             : material < 1.5 ? vec3(0.17, 0.18, 0.20)
             : GOLD * 0.55;
  vec3 f = metal + (1.0 - metal) * pow(1.0 - facing, 5.0);

  // Trays above block the studio light and the reflections.
  float open = 1.0;
  for (int i = 0; i < layer; i++) {
    vec2 s = slab(p, r, vec3(0.0, uY[i], 0.0), vec3(HALF, THICK, HALF));
    if (s.y <= max(s.x, 0.0)) continue;
    // Soft edge, as if the light had a size.
    vec2 q = abs((p + r * s.x).xz);
    open = min(open, mix(1.0, 0.05, smoothstep(0.0, 0.35, HALF - max(q.x, q.y))));
  }
  float ceiling = layer == 0 ? 9.0 : uY[layer - 1] - uY[layer];
  float ao = mix(1.0, smoothstep(0.0, 1.4, ceiling), 0.8 * max(n.y, 0.0));
  float focus = uFocus[layer];

  vec3 col = studio(r) * f * open;
  col += metal * 0.09 * ao * uIntro * (0.3 + 0.7 * max(n.y, 0.0));
  col *= mix(0.45, 1.25, focus);

  if (n.y > 0.7) {
    float px = t / (uResolution.y * uZoom * 1.75) / max(facing, 0.2) * 1.2;
    vec2 glow = circuit(p.xz, layer, material, px);
    float wave = exp(-pow((length(p.xz) - uWave) * 6.0, 2.0));
    glow.y += (glow.x * 9.0 + 0.05) * wave;
    col += (COOL * vec3(0.55, 0.8, 1.0) * glow.x + mix(vec3(0.25, 0.55, 1.0), vec3(1.0), 0.35) * 3.2 * glow.y)
         * mix(0.10, 0.85, focus) * uIntro;
  }
  // Status strip along the tray edge.
  if (abs(n.y) < 0.3 && material < 0.5) {
    col += COOL * line(p.y - uY[layer], 0.005, 0.006) * mix(0.12, 2.6, focus) * uIntro;
  }
  return col;
}

vec3 render(vec2 fragment) {
  vec2 uv = (fragment - 0.5 * uResolution) / uResolution.y;
  uv = (uv - uShift) / uZoom;

  vec3 toEye = vec3(cos(uPitch) * sin(uYaw), sin(uPitch), cos(uPitch) * cos(uYaw));
  vec3 ro = vec3(0.0, uTarget, 0.0) + uDistance * toEye;
  vec3 right = vec3(cos(uYaw), 0.0, -sin(uYaw));
  vec3 up = cross(toEye, right);
  vec3 rd = normalize(uv.x * right + uv.y * up - 1.75 * toEye);

  vec3 col = vec3(0.010, 0.013, 0.020) * exp(-dot(uv, uv) * 5.0) * uIntro;
  float hitAt = 1e3;

  // The camera looks down, so trays are met strictly from top to bottom and
  // each ray only has to be marched inside the thin trays it crosses.
  for (int layer = 0; layer < 4 && hitAt > 1e2; layer++) {
    vec2 range = slab(ro, rd, vec3(0.0, uY[layer] + 0.5 * RELIEF, 0.0),
                      vec3(HALF, THICK + 0.5 * RELIEF, HALF));
    if (range.y <= max(range.x, 0.0)) continue;
    float t = range.x;
    for (int i = 0; i < 40; i++) {
      vec3 p = ro + rd * t;
      vec2 hit = tray(p - vec3(0.0, uY[layer], 0.0), layer);
      if (hit.x < 0.0005 * t) {
        hitAt = t;
        col = shade(p, rd, t, hit.y, layer);
        break;
      }
      t += hit.x * 0.95;
      if (t > range.y) break;
    }
  }

  // The request: a pulse falling through the middle of the opened server.
  float along = -dot(ro.xz, rd.xz) / dot(rd.xz, rd.xz);
  if (along < hitAt) {
    float topY = uY.x + THICK + RELIEF, bottomY = uY.w - THICK;
    vec3 c = ro + rd * along;
    float d = length(c.xz);
    float head = mix(topY + 0.9, bottomY, fract(uTime * 0.75));
    float pulse = exp(-pow((c.y - head) * (c.y > head ? 2.2 : 14.0), 2.0));
    float inside = smoothstep(bottomY - 0.05, bottomY + 0.1, c.y) * smoothstep(topY + 1.1, topY + 0.2, c.y);
    col += COOL * (0.0002 + 0.0022 * pulse) / (d * d + 0.0006) * inside * uOpen * uIntro;
  }
  return col;
}

void main() {
  vec3 col = vec3(0.0);
  for (int i = 0; i < uSamples; i++) {
    // Rotated grid: even edges with few rays.
    vec2 offset = uSamples == 4
      ? vec2(float(i) - 1.5, mod(float(i) * 2.0 + 1.0, 5.0) - 1.5) * 0.25
      : uSamples == 2 ? vec2(0.25, -0.25) * (float(i) * 2.0 - 1.0) : vec2(0.0);
    col += min(render(gl_FragCoord.xy + offset), 6.0);
  }
  color = vec4(col / float(uSamples), 1.0);
}`;
