import { RING_FLAG } from "@/lib/particle-shapes";

/** How many recent loudness values the voice shape shows. */
export const LEVELS = 64;

// Order of the shapes: 0 voice, 1 question, 2 network, 3 answer, 4 orb.
export const VERTEX = `#version 300 es
precision highp float;
in vec3 from;
in vec3 to;
uniform int uFrom;
uniform int uTo;
uniform float uMix;      // 0..1 between the two shapes
uniform float uTime;
uniform float uAspect;
uniform float uLift;
uniform float uCount;
uniform float uPixel;    // buffer pixels per CSS pixel
uniform vec2 uTextSize;  // point size of the question and the answer
uniform vec2 uPointer;
uniform vec2 uMouse;     // in view units
uniform vec3 uBurst;     // place and age of the last click
uniform float uLive;     // 0 = example speech, 1 = microphone
uniform float uLevels[${LEVELS}];
out vec3 vColor;

const vec3 WHITE = vec3(1.0);
const vec3 BLUE = vec3(0.16, 0.48, 1.0);
const vec3 GOLD = vec3(1.0, 0.58, 0.20);

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

// Loudness of the speech: syllables with pauses between words.
float loud(float x) {
  return (0.25 + 0.75 * pow(abs(sin(x)), 1.5)) * (0.55 + 0.45 * sin(x * 0.37 + 1.0));
}

// Real speech starts in the middle and runs to both sides.
float heard(float x) {
  float age = clamp(abs(x), 0.0, 1.0) * ${LEVELS - 2}.0;
  int i = int(age);
  return mix(uLevels[i], uLevels[i + 1], fract(age));
}

struct Dot { vec3 at; vec3 color; float size; };

Dot place(vec3 p, int kind, float id) {
  float t = uTime;
  if (kind == 0) {
    float line = p.y - 0.5;
    float x = p.x;
    float edge = smoothstep(1.05, 0.2, abs(x) / uAspect);
    float level = mix(loud(x * 3.0 - t * 5.0), 0.95 * heard(x / uAspect), uLive) * edge;
    float y = level * (0.62 * sin(x * 7.0 - t * 9.0 + line * 2.6)
                     + 0.22 * sin(x * 17.0 - t * 15.0 + line * 5.0)) * (1.0 - 1.1 * abs(line));
    float heat = clamp(abs(y) * 2.0, 0.0, 1.0);
    vec3 color = mix(BLUE, WHITE, heat) * (0.25 + 1.0 * heat + 0.35 * edge);
    return Dot(vec3(x, y + line * 0.12, line * 0.9), color, 1.3);
  }
  if (kind == 1 || kind == 3) {
    bool dust = p.z != 0.0;
    vec3 tint = kind == 1 ? WHITE : vec3(0.30, 0.64, 1.0);
    if (dust) {
      p.x += 0.05 * sin(t * 0.7 + id);
      p.y += 0.05 * cos(t * 0.9 + id * 1.7);
      return Dot(p, mix(BLUE, tint, 0.4) * 0.5 * (0.5 + 0.5 * sin(t * 2.0 + id)), 1.5);
    }
    // A light sweep keeps the letters alive without blurring them.
    float sweep = exp(-pow((p.x + p.y * 0.4 - (fract(t * 0.35) * 3.4 - 1.7) * uAspect) * 5.0, 2.0));
    return Dot(p, tint * (0.9 + 1.6 * sweep), kind == 1 ? uTextSize.x : uTextSize.y);
  }
  if (kind == 2) {
    // A signal runs through the layers again and again.
    float signal = pow(fract(p.x * 0.45 - t * 1.1 + hash(floor(p.y * 9.0)) * 0.15), 7.0);
    float turn = 0.55 + 0.35 * sin(t * 0.6);
    p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
    vec3 color = mix(BLUE, WHITE, signal) * (0.22 + 2.6 * signal);
    return Dot(p, color, 1.1 + signal);
  }
  float level = mix(loud(t * 5.0), 1.4 * uLevels[0], uLive);
  if (p.z > ${RING_FLAG - 1}.0) {
    float phase = fract(p.z - ${RING_FLAG}.0 + t * 0.55);
    float r = 0.5 + phase * 1.5;
    float ripple = 0.03 * sin(atan(p.y, p.x) * 14.0 + t * 8.0) * (1.0 - phase);
    return Dot(vec3(p.xy * (r + ripple), 0.0), BLUE * 3.0 * pow(1.0 - phase, 2.0), 1.4);
  }
  vec3 n = p;
  float turn = t * 0.7;
  p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
  float bump = sin(n.x * 5.0 + t * 6.0) * sin(n.y * 6.0 - t * 5.0) * sin(n.z * 5.0 + t * 4.0);
  float r = 0.40 + 0.05 * level + 0.22 * level * bump;
  float rim = pow(1.0 - abs(p.z), 2.0);
  vec3 color = mix(BLUE, WHITE, clamp(bump * 1.6, 0.0, 1.0)) * (0.22 + 0.9 * rim + 1.8 * max(bump, 0.0));
  color *= p.z < 0.0 ? 0.35 : 1.0;
  return Dot(p * r, color, 1.2);
}

void main() {
  float id = float(gl_VertexID);
  float seed = hash(id * 0.013);
  // The change sweeps from left to right with a ragged front.
  float delay = 0.42 * id / uCount + 0.16 * seed;
  float k = clamp((uMix - delay) / 0.42, 0.0, 1.0);
  k = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
  float flight = 4.0 * k * (1.0 - k);

  Dot a = place(from, uFrom, seed * 40.0);
  Dot b = place(to, uTo, seed * 40.0);
  vec3 p = mix(a.at, b.at, k);
  vec3 q = p * 2.6 + vec3(0.0, uTime * 1.2, seed * 2.0);
  vec3 storm = vec3(sin(q.y * 1.7 + q.z) + 0.6 * sin(q.z * 3.1),
                    sin(q.x * 1.9 + uTime) + 0.6 * cos(q.x * 3.7 + q.z),
                    sin(q.x * 1.3 + q.y * 1.1));
  p += storm * flight * (0.12 + 0.34 * seed * seed);

  // The camera dives through the cloud halfway between two shapes.
  float dive = 4.0 * uMix * (1.0 - uMix);
  p.z += dive * 0.7;
  float swing = dive * 0.45;
  p.xz = mat2(cos(swing), -sin(swing), sin(swing), cos(swing)) * p.xz;

  vec2 tilt = uPointer * vec2(0.12, 0.08);
  p.xz = mat2(cos(tilt.x), -sin(tilt.x), sin(tilt.x), cos(tilt.x)) * p.xz;
  p.yz = mat2(cos(tilt.y), -sin(tilt.y), sin(tilt.y), cos(tilt.y)) * p.yz;
  float near = 3.4 / max(3.4 - p.z, 0.3);
  vec2 screen = p.xy * near + vec2(0.0, uLift);

  vec2 away = screen - uMouse;
  float push = exp(-dot(away, away) * 26.0);
  screen += normalize(away + 1e-4) * push * (0.05 + 0.16 * seed);

  vec2 outward = screen - uBurst.xy;
  float ring = exp(-pow((length(outward) - uBurst.z * 2.6) * 4.0, 2.0)) * exp(-uBurst.z * 1.6);
  screen += normalize(outward + 1e-4) * ring * (0.10 + 0.40 * seed);
  gl_Position = vec4(screen.x / uAspect, screen.y, 0.0, 1.0);

  vec3 color = mix(a.color, b.color, k);
  // Fine, dim points in flight: the crowd must not flash the screen white.
  color *= 1.0 - 0.8 * flight;
  color += mix(BLUE, GOLD, step(0.8, seed)) * flight * 0.8;
  color += mix(BLUE, GOLD, step(0.6, seed)) * (ring * 2.5 + push * 0.5);
  vColor = color * near;
  gl_PointSize = max(mix(mix(a.size, b.size, k), 1.0, flight) * near * uPixel, 1.0);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vColor;
out vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  color = vec4(vColor * smoothstep(0.5, 0.28, d), 1.0);
}`;
