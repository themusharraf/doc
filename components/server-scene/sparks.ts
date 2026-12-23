/** Sparks circling the server; the camera is the same as in the server shader. */
export const SPARK_COUNT = 1400;

export const SPARK_VERTEX = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uShift;
uniform float uZoom;
uniform float uTime;
uniform float uIntro;
uniform float uYaw;
uniform float uPitch;
uniform float uDistance;
uniform float uTarget;
uniform float uPixel;
out vec3 vColor;

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

void main() {
  float id = float(gl_VertexID);
  float a = hash(id), b = hash(id + 0.31), c = hash(id + 0.77);
  float turn = a * 6.2832 + uTime * (0.25 + 0.5 * b);
  // Thrown outwards while the server locks together, then left orbiting.
  float radius = (1.9 + 2.0 * c) * mix(0.15, 1.0, uIntro);
  float rise = fract(b + uTime * (0.05 + 0.10 * c));
  vec3 p = vec3(cos(turn) * radius, (rise - 0.5) * 4.0, sin(turn) * radius);

  vec3 toEye = vec3(cos(uPitch) * sin(uYaw), sin(uPitch), cos(uPitch) * cos(uYaw));
  vec3 right = vec3(cos(uYaw), 0.0, -sin(uYaw));
  vec3 up = cross(toEye, right);
  vec3 q = p - vec3(0.0, uTarget, 0.0) - uDistance * toEye;
  float depth = -dot(q, toEye);
  vec2 uv = 1.75 * vec2(dot(q, right), dot(q, up)) / max(depth, 0.01) * uZoom + uShift;
  gl_Position = vec4(uv.x * 2.0 * uResolution.y / uResolution.x, uv.y * 2.0, 0.0, 1.0);

  float glow = sin(rise * 3.1416) * (0.4 + 0.6 * sin(uTime * 3.0 + a * 40.0));
  vec3 tint = c > 0.82 ? vec3(1.0, 0.58, 0.20) : vec3(0.35, 0.65, 1.0);
  // Only sparks in front of the server: there is no depth buffer to hide the rest.
  vColor = tint * 2.2 * max(glow, 0.0) * uIntro * smoothstep(0.6, 1.2, depth)
         * smoothstep(uDistance, uDistance - 0.8, depth);
  gl_PointSize = clamp((1.0 + 2.0 * b) * 5.0 / max(depth, 0.5), 1.0, 7.0) * uPixel;
}`;

export const SPARK_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vColor;
out vec4 color;
void main() {
  color = vec4(vColor * smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)), 1.0);
}`;
