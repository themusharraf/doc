import type { Vector } from "./vector-search.ts";

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Shortest way between two points of the unit sphere, raised a little in the middle. */
export function arc(from: Vector, to: Vector, segments = 24): Vector[] {
  const angle = Math.acos(Math.min(1, Math.max(-1, dot(from, to))));
  if (angle < 1e-4) return [from, to];
  return Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments;
    const lift = 1.012 + 0.16 * angle * Math.sin(Math.PI * t);
    const a = (Math.sin((1 - t) * angle) / Math.sin(angle)) * lift;
    const b = (Math.sin(t * angle) / Math.sin(angle)) * lift;
    return [from[0] * a + to[0] * b, from[1] * a + to[1] * b, from[2] * a + to[2] * b];
  });
}

/** All points of the sphere at the same angle from `center`. */
export function circle(center: Vector, angle: number, segments = 72): Vector[] {
  const helper: Vector = Math.abs(center[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const side = cross(helper, center);
  const length = Math.hypot(...side);
  const u = side.map((it) => it / length) as Vector;
  const v = cross(center, u);
  return Array.from({ length: segments + 1 }, (_, i) => {
    const turn = (i / segments) * Math.PI * 2;
    return center.map(
      (it, axis) => 1.012 * (it * Math.cos(angle) + (u[axis] * Math.cos(turn) + v[axis] * Math.sin(turn)) * Math.sin(angle)),
    ) as Vector;
  });
}

/** Parallels and meridians as pairs of points. */
export function grid(parallels = 7, meridians = 12, segments = 48): Vector[] {
  const at = (lat: number, lon: number): Vector => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
  const points: Vector[] = [];
  for (let i = 1; i <= parallels; i++) {
    const lat = -Math.PI / 2 + (i / (parallels + 1)) * Math.PI;
    for (let s = 0; s < segments; s++) {
      points.push(at(lat, (s / segments) * Math.PI * 2), at(lat, ((s + 1) / segments) * Math.PI * 2));
    }
  }
  for (let i = 0; i < meridians; i++) {
    const lon = (i / meridians) * Math.PI * 2;
    for (let s = 0; s < segments / 2; s++) {
      const lat = (step: number) => -Math.PI / 2 + (step / (segments / 2)) * Math.PI;
      points.push(at(lat(s), lon), at(lat(s + 1), lon));
    }
  }
  return points;
}
