export type Box = { x: number; y: number; width: number; height: number };

/** Space between a node and the end of its link. */
const GAP = 5;

/** A smooth SVG path between the facing sides of two boxes. */
export function linkPath(from: Box, to: Box): string {
  const center = (it: Box) => ({ x: it.x + it.width / 2, y: it.y + it.height / 2 });
  const a = center(from);
  const b = center(to);
  // Free space between the boxes along each axis; the link leaves through the wider one.
  const gapX = Math.abs(b.x - a.x) - (from.width + to.width) / 2;
  const gapY = Math.abs(b.y - a.y) - (from.height + to.height) / 2;
  const round = (value: number) => Math.round(value * 10) / 10;
  if (gapX >= gapY) {
    const side = Math.sign(b.x - a.x) || 1;
    const x1 = round(a.x + side * (from.width / 2 + GAP));
    const x2 = round(b.x - side * (to.width / 2 + GAP));
    const middle = round((x1 + x2) / 2);
    return `M${x1} ${round(a.y)}C${middle} ${round(a.y)} ${middle} ${round(b.y)} ${x2} ${round(b.y)}`;
  }
  const side = Math.sign(b.y - a.y) || 1;
  const y1 = round(a.y + side * (from.height / 2 + GAP));
  const y2 = round(b.y - side * (to.height / 2 + GAP));
  const middle = round((y1 + y2) / 2);
  return `M${round(a.x)} ${y1}C${round(a.x)} ${middle} ${round(b.x)} ${middle} ${round(b.x)} ${y2}`;
}
