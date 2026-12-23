// Camera and layer positions of the 3D server for a given scroll position.
// progress 0 is the assembled server, 1..LAYER_COUNT put one layer in focus.

export const LAYER_COUNT = 4;

export type Pose = {
  /** Height of every layer, top to bottom. */
  y: number[];
  /** How strongly each layer is lit, 0..1. */
  focus: number[];
  /** 0 = assembled, 1 = fully taken apart. */
  open: number;
  yaw: number;
  pitch: number;
  distance: number;
  targetY: number;
};

const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export function poseAt(progress: number): Pose {
  const p = clamp(progress, 0, LAYER_COUNT);
  const open = smooth(p);
  const gap = mix(0.27, 0.6, open);
  // Layers that were already explained lift off to uncover the next one.
  const y = Array.from(
    { length: LAYER_COUNT },
    (_, i) =>
      ((LAYER_COUNT - 1) / 2 - i) * gap + 1.15 * smooth(p - 1 - i),
  );
  const current = clamp(p - 1, 0, LAYER_COUNT - 1);
  const above = Math.floor(current);
  const below = Math.min(above + 1, LAYER_COUNT - 1);
  return {
    y,
    focus: y.map((_, i) => mix(0.35, smooth(1 - Math.abs(p - 1 - i)), open)),
    open,
    yaw: 0.62 + 0.3 * p,
    pitch: mix(0.46, 0.62, open),
    distance: mix(5.6, 5.2, open),
    targetY: open * mix(y[above], y[below], current - above) * 0.9,
  };
}
