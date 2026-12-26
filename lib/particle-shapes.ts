// Point clouds for the voice AI scene. The view is 2 units high and
// 2 * aspect wide. Every cloud is sorted from left to right, so that particles
// travel in order when one shape turns into the next.

export type Cloud = Float32Array;
type Point = [number, number, number];

/** Repeatable pseudo-random numbers, 0..1. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pack(points: Point[]): Cloud {
  // Typed arrays of numbers sort much faster than an array of points.
  const across = Float64Array.from(points, (it) => it[0]);
  const order = Uint32Array.from(points, (_, i) => i).sort((a, b) => across[a] - across[b]);
  const cloud = new Float32Array(points.length * 3);
  order.forEach((from, i) => cloud.set(points[from], i * 3));
  return cloud;
}

const VOICE_LINES = 36;

/** Parallel strings; y holds the line number 0..1, the shader makes them sound. */
export function voice(count: number, aspect: number): Cloud {
  const perLine = Math.ceil(count / VOICE_LINES);
  return pack(
    Array.from({ length: count }, (_, i) => {
      const line = i % VOICE_LINES;
      const step = (Math.floor(i / VOICE_LINES) + line / VOICE_LINES) / perLine;
      return [(step * 2 - 1) * aspect * 1.15, line / (VOICE_LINES - 1), 0];
    }),
  );
}

const NETWORK_LAYERS = 7;
const NETWORK_SIDE = 5;

/** Layers of neurons with links between neighbours. */
export function network(count: number, aspect: number): Cloud {
  const random = createRandom(7);
  const halfWidth = Math.min(1.2, aspect * 0.78);
  const height = 0.44;
  const neuron = (layer: number, id: number): Point => [
    ((layer / (NETWORK_LAYERS - 1)) * 2 - 1) * halfWidth,
    ((id % NETWORK_SIDE) / (NETWORK_SIDE - 1) - 0.5) * 2 * height,
    (Math.floor(id / NETWORK_SIDE) / (NETWORK_SIDE - 1) - 0.5) * 2 * height,
  ];
  const perLayer = NETWORK_SIDE ** 2;
  const links = Array.from({ length: (NETWORK_LAYERS - 1) * perLayer * 3 }, (_, i) => {
    const layer = i % (NETWORK_LAYERS - 1);
    const from = Math.floor(i / (NETWORK_LAYERS - 1)) % perLayer;
    return [neuron(layer, from), neuron(layer + 1, Math.floor(random() * perLayer))];
  });

  const inNeurons = Math.floor(count * 0.35);
  return pack(
    Array.from({ length: count }, (_, i) => {
      if (i < inNeurons) {
        const [x, y, z] = neuron(i % NETWORK_LAYERS, Math.floor(i / NETWORK_LAYERS) % perLayer);
        const turn = random() * Math.PI * 2;
        const up = random() * 2 - 1;
        const flat = Math.sqrt(1 - up * up) * 0.026;
        return [x + Math.cos(turn) * flat, y + up * 0.026, z + Math.sin(turn) * flat];
      }
      const [a, b] = links[i % links.length];
      const t = random();
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }),
  );
}

/** z of particles that belong to the sound rings: RING_FLAG + phase 0..1. */
export const RING_FLAG = 10;
const RINGS = 5;

/** A speaking sphere of radius 1 with sound rings around it. */
export function orb(count: number): Cloud {
  const onSphere = Math.floor(count * 0.72);
  const golden = Math.PI * (3 - Math.sqrt(5));
  return pack(
    Array.from({ length: count }, (_, i) => {
      if (i < onSphere) {
        const y = 1 - (2 * (i + 0.5)) / onSphere;
        const flat = Math.sqrt(1 - y * y);
        return [Math.cos(i * golden) * flat, y, Math.sin(i * golden) * flat];
      }
      const id = i - onSphere;
      const turn = (id / (count - onSphere)) * Math.PI * 2;
      return [Math.cos(turn), Math.sin(turn), RING_FLAG + (id % RINGS) / RINGS];
    }),
  );
}

/** Points on every filled pixel of a drawn text; the rest become dust around it. */
export function fromPixels(
  filled: [number, number][],
  count: number,
  aspect: number,
  seed: number,
): Cloud {
  const random = createRandom(seed);
  return pack(
    Array.from({ length: count }, (_, i): Point => {
      if (i < filled.length) return [filled[i][0], filled[i][1], 0];
      return [
        (random() * 2 - 1) * aspect * 1.2,
        (random() * 2 - 1) * 1.2,
        (random() * 2 - 1) * 1.2 - 0.2,
      ];
    }),
  );
}
