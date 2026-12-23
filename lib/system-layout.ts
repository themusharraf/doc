// Geometry of the live system diagrams. Nodes stand on a board: x goes right,
// z goes towards the reader, y goes up. One grid step is GRID units.

export const GRID = 2.1;
export const NODE_HALF = 0.56;
/** Points per link; the shader draws the link as a ribbon through them. */
export const PATH_POINTS = 48;

export type Point = { x: number; z: number };
type Placed = { at: readonly [column: number, row: number] };

/** Positions around the centre of the board. Tall screens swap rows and columns. */
export function placeNodes(nodes: readonly Placed[], tall: boolean): Point[] {
  const points = nodes.map(({ at: [column, row] }) =>
    tall ? { x: row * GRID, z: column * GRID } : { x: column * GRID, z: row * GRID },
  );
  const middle = (key: keyof Point) => {
    const all = points.map((it) => it[key]);
    return (Math.min(...all) + Math.max(...all)) / 2;
  };
  const [x, z] = [middle("x"), middle("z")];
  return points.map((it) => ({ x: it.x - x, z: it.z - z }));
}

/**
 * A board trace between two nodes with 45-degree corners, evenly spaced points.
 * "corner" runs along the row of the first node, then turns once.
 */
export function route(from: Point, to: Point, tall: boolean, corner = false): Point[] {
  // Work as if the main direction is always "along", whatever the screen shape.
  const split = (p: Point) => (tall ? [p.z, p.x] : [p.x, p.z]);
  const [a0, c0] = split(from);
  const [a1, c1] = split(to);
  const bends: number[][] = [[a0, c0]];
  if (corner) {
    bends.push([a1, c0]);
  } else if (a0 !== a1 && c0 !== c1) {
    // Turn half a step before the target, where the space between columns is free.
    const turn = a1 - (Math.sign(a1 - a0) * GRID) / 2;
    bends.push([turn, c0], [turn, c1]);
  }
  bends.push([a1, c1]);

  const CUT = 0.3;
  const line: number[][] = [bends[0]];
  for (let i = 1; i < bends.length - 1; i++) {
    for (const other of [bends[i - 1], bends[i + 1]]) {
      const length = Math.hypot(other[0] - bends[i][0], other[1] - bends[i][1]);
      line.push(bends[i].map((v, k) => v + ((other[k] - v) * CUT) / length));
    }
  }
  line.push(bends[bends.length - 1]);

  return resample(line).map(([along, across]) =>
    tall ? { x: across, z: along } : { x: along, z: across },
  );
}

function resample(line: number[][]): number[][] {
  const lengths = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const total = lengths.reduce((sum, it) => sum + it, 0);
  let segment = 0;
  let passed = 0;
  return Array.from({ length: PATH_POINTS }, (_, i) => {
    const at = (i / (PATH_POINTS - 1)) * total;
    while (segment < lengths.length - 1 && passed + lengths[segment] < at) {
      passed += lengths[segment++];
    }
    const t = Math.min((at - passed) / lengths[segment], 1);
    return line[segment].map((v, k) => v + (line[segment + 1][k] - v) * t);
  });
}

export type Camera = {
  /** Column-major 4x4 matrix for WebGL. */
  matrix: Float32Array;
  eye: [number, number, number];
  /** Board position -> 0..1 of the canvas, from the top left. */
  project: (x: number, y: number, z: number) => { x: number; y: number };
};

const LENS = 3.2;

/** Looks at the board from the front and above; `turn` and `tilt` are radians. */
export function createCamera(
  distance: number,
  aspect: number,
  turn: number,
  tilt: number,
): Camera {
  const [st, ct, si, ci] = [Math.sin(turn), Math.cos(turn), Math.sin(tilt), Math.cos(tilt)];
  // Rows of the view: right, up and towards the eye.
  const right = [ct, 0, -st];
  const back = [st * ci, si, ct * ci];
  const up = [-st * si, ci, -ct * si];
  const near = 0.1;
  const far = 200;
  const k = (far + near) / (near - far);
  const matrix = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    matrix[i * 4] = (right[i] * LENS) / aspect;
    matrix[i * 4 + 1] = up[i] * LENS;
    matrix[i * 4 + 2] = back[i] * k;
    matrix[i * 4 + 3] = -back[i];
  }
  matrix[14] = -distance * k + (2 * far * near) / (near - far);
  matrix[15] = distance;
  const clip = (row: number, x: number, y: number, z: number) =>
    matrix[row] * x + matrix[row + 4] * y + matrix[row + 8] * z + matrix[row + 12];
  return {
    matrix,
    eye: [back[0] * distance, back[1] * distance, back[2] * distance],
    project(x, y, z) {
      const w = clip(3, x, y, z);
      return {
        x: 0.5 + (0.5 * clip(0, x, y, z)) / w,
        y: 0.5 - (0.5 * clip(1, x, y, z)) / w,
      };
    },
  };
}

/** Space that a node and its label take around the centre of the node. */
const FOOTPRINT = { side: 0.95, back: 0.7, front: 1.35, height: 0.75 };

/** The closest camera that still shows every node with its label. */
export function fitDistance(points: readonly Point[], aspect: number, tilt: number) {
  const corners = points.flatMap(({ x, z }) =>
    [-FOOTPRINT.side, FOOTPRINT.side].flatMap((dx) => [
      [x + dx, FOOTPRINT.height, z - FOOTPRINT.back],
      [x + dx, 0, z + FOOTPRINT.front],
    ]),
  );
  let [low, high] = [4, 120];
  for (let i = 0; i < 24; i++) {
    const distance = (low + high) / 2;
    const camera = createCamera(distance, aspect, 0, tilt);
    const fits = corners.every(([x, y, z]) => {
      const p = camera.project(x, y, z);
      return p.x > 0.01 && p.x < 0.99 && p.y > 0.01 && p.y < 0.99;
    });
    if (fits) high = distance;
    else low = distance;
  }
  return high;
}
