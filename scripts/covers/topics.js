import * as THREE from "three";
import { add, ball, BLUE, box, boxes, CYAN, glass, glow, GOLD, ICE, metal, outline, PURPLE, random, range, subject, tube, v } from "./stage.js";

const pick = (...colors) => colors[Math.floor(random() * colors.length)];
const group = (position, rotation = [0, 0, 0]) => {
  const it = new THREE.Group();
  it.position.set(...position);
  it.rotation.set(...rotation);
  subject.add(it);
  return it;
};
/** Board with traces that run out from the middle. */
function board(y, accent, size = 3) {
  box([size, 0.06, size], metal("#0a1330", 0.5), [0, y, 0]);
  for (const i of range(64)) {
    const side = i % 4;
    const across = ((i >> 2) - 7.5) * 0.095;
    const bend = across * 1.75;
    const end = size / 2 - 0.05 - random() * 0.35;
    const place = (along, sideways) => {
      const p = [v(along, 0, sideways), v(-along, 0, sideways), v(sideways, 0, along), v(sideways, 0, -along)][side];
      return p.setY(y + 0.035);
    };
    const line = [place(0.7, across), place(0.92, across), place(1.08, bend), place(end, bend)];
    for (let j = 1; j < line.length; j++) {
      add(new THREE.TubeGeometry(new THREE.LineCurve3(line[j - 1], line[j]), 1, 0.005, 6), glow(accent, 0.35 + random() * 0.8));
    }
    ball(0.014, glow(accent, 1.6), line[3].toArray());
  }
}

/** Every scene explains its subject: the parts are the ones named in the article. */
export const SCENES = {
  // Structure, style and pixels: the layers of a page.
  frontend() {
    const layers = [[-0.75, PURPLE], [0, BLUE], [0.75, CYAN]];
    layers.forEach(([z, color], depth) => {
      box([2.3, 1.6, 0.03], glass(color, 0.1 + depth * 0.05), [0, 0, z]);
      outline([2.3, 1.6, 0.03], color, 1.1 + depth * 0.5, [0, 0, z]);
      const blocks = [[0, 0.64, 2.1, 0.14], [-0.55, 0.2, 1, 0.52], [0.55, 0.3, 0.95, 0.12], [0.55, 0.08, 0.95, 0.12], [-0.72, -0.45, 0.62, 0.5], [0, -0.45, 0.62, 0.5], [0.72, -0.45, 0.62, 0.5]];
      blocks.forEach(([x, y, w, h], i) => {
        if (depth === 0) outline([w, h, 0.01], color, 1, [x, y, z + 0.03]);
        else if (depth === 1) box([w, h, 0.03], metal(i % 3 ? "#1c3f9c" : "#4a2fb8", 0.25), [x, y, z + 0.03]);
        else box([w, h, 0.05], i === 1 || i === 5 ? glow(CYAN, 0.75) : metal("#22407e", 0.22), [x, y, z + 0.04]);
      });
    });
    for (const [x, y] of [[-1.15, 0.8], [1.15, 0.8], [-1.15, -0.8], [1.15, -0.8]]) {
      add(new THREE.TubeGeometry(new THREE.LineCurve3(v(x, y, -0.75), v(x, y, 0.75)), 1, 0.004, 6), glow(ICE, 0.7));
    }
    return { accent: CYAN, turn: [0.24, -0.72, 0.03] };
  },

  // A contract: only what fits the socket goes through the gate.
  api() {
    const wall = group([0, 0, 0]);
    for (const row of range(3)) for (const column of range(3)) {
      const at = [0, (row - 1) * 0.72, (column - 1) * 0.72];
      const open = (row + column) % 2 === 0;
      for (const [y, z, h, d] of [[0.31, 0, 0.1, 0.72], [-0.31, 0, 0.1, 0.72], [0, 0.31, 0.52, 0.1], [0, -0.31, 0.52, 0.1]]) {
        box([0.32, h, d], metal("#22366b"), [at[0], at[1] + y, at[2] + z], wall);
      }
      outline([0.34, 0.5, 0.5], open ? CYAN : BLUE, open ? 1.6 : 0.5, at, wall);
      if (!open) { box([0.1, 0.5, 0.5], metal("#101b3d"), at, wall); continue; }
      const color = pick(CYAN, BLUE, PURPLE);
      range(4).forEach((i) => box([0.26, 0.3, 0.3], i === 1 ? glow(color, 0.9) : metal("#2b4fa8", 0.2), [-1.35 + i * 0.75 + random() * 0.2, at[1], at[2]], wall));
      add(new THREE.TubeGeometry(new THREE.LineCurve3(v(-1.7, at[1], at[2]), v(1.7, at[1], at[2])), 1, 0.006, 6), glow(color, 1.4), [0, 0, 0], [0, 0, 0], wall);
    }
    return { accent: CYAN, turn: [0.3, -0.62, 0], scale: 0.88 };
  },

  // Requests one way, answers the other way, many on one connection.
  http() {
    for (const [x, color] of [[-1.35, CYAN], [1.35, PURPLE]]) {
      box([0.34, 1.7, 1.2], metal("#16244d"), [x, 0, 0], undefined, 0.05);
      outline([0.36, 1.72, 1.22], color, 1.2, [x, 0, 0]);
      for (const row of range(6)) for (const column of range(4)) {
        box([0.36, 0.1, 0.1], glow(color, random() > 0.5 ? 1.6 : 0.25), [x, (row - 2.5) * 0.24, (column - 1.5) * 0.24]);
      }
    }
    for (const i of range(26)) {
      const y = (random() - 0.5) * 1.35;
      const z = (random() - 0.5) * 0.95;
      const lift = y * 1.5 + (random() - 0.5) * 0.25;
      const curve = new THREE.CatmullRomCurve3([v(-1.18, y, z), v(-0.5, lift, z * 1.7), v(0.5, lift, z * 1.7), v(1.18, y, z)]);
      const color = i % 2 ? CYAN : PURPLE;
      add(new THREE.TubeGeometry(curve, 64, 0.005, 6), glow(color, 0.75));
      for (const _ of range(3)) {
        const t = random();
        const packet = box([0.12, 0.045, 0.045], glow(color, 1.9), curve.getPointAt(t).toArray());
        packet.quaternion.setFromUnitVectors(v(1, 0, 0), curve.getTangentAt(t));
      }
    }
    return { accent: CYAN, turn: [0.28, -0.42, 0.05] };
  },

  // A lock inside a shell of cipher bits.
  https() {
    box([1.25, 1, 0.42], metal("#24469c", 0.2), [0, -0.32, 0], undefined, 0.12);
    outline([1.12, 0.87, 0.43], CYAN, 0.9, [0, -0.32, 0]);
    add(new THREE.TorusGeometry(0.4, 0.09, 24, 64, Math.PI), metal("#9fc4ff", 0.14), [0, 0.42, 0]);
    for (const x of [-0.4, 0.4]) add(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 32), metal("#9fc4ff", 0.14), [x, 0.3, 0]);
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 48), glow(CYAN, 2), [0, -0.22, 0.21], [Math.PI / 2, 0, 0]);
    box([0.09, 0.3, 0.06], glow(CYAN, 2), [0, -0.42, 0.21]);
    for (const [radius, tilt, color] of [[1.28, 0.35, CYAN], [1.45, -0.5, PURPLE], [1.6, 1.15, BLUE]]) {
      const ring = group([0, 0, 0], [tilt, 0, tilt * 0.6]);
      const count = Math.round(radius * 46);
      for (const i of range(count)) {
        const turn = (i / count) * Math.PI * 2;
        const at = [Math.cos(turn) * radius, 0, Math.sin(turn) * radius];
        const material = glow(color, 0.4 + random() ** 2 * 2);
        const bit = random() > 0.5
          ? box([0.018, 0.12, 0.018], material, at, ring)
          : add(new THREE.TorusGeometry(0.042, 0.01, 8, 24), material, at, [0, 0, 0], ring);
        bit.rotation.y = -turn + Math.PI / 2;
      }
    }
    return { accent: CYAN, turn: [0.12, -0.42, 0.03] };
  },

  // A rack: many equal machines behind one address.
  server() {
    for (const [x, z, front] of [[-0.95, -0.5, false], [0, 0, true], [0.95, -0.5, false]]) {
      const rack = group([x, 0, z]);
      box([0.82, 2.3, 0.9], metal("#0c1534", 0.4), [0, 0, 0], rack);
      outline([0.84, 2.32, 0.92], front ? CYAN : BLUE, front ? 1.3 : 0.6, [0, 0, 0], rack);
      for (const i of range(11)) {
        const y = -1.02 + i * 0.204;
        box([0.74, 0.165, 0.06], metal("#24386f", 0.25), [0, y, 0.45], rack);
        boxes(range(12).map((k) => ({ at: [-0.32 + k * 0.03, y, 0.485], size: [0.012, 0.1, 0.01], color: BLUE, strength: 0.35 })), rack);
        for (const k of range(4)) {
          if (random() < 0.25) continue;
          ball(0.014, glow(pick(CYAN, CYAN, PURPLE), 2.6), [0.14 + k * 0.055, y, 0.485], rack);
        }
        if (front && (i === 3 || i === 7)) box([0.76, 0.012, 0.07], glow(CYAN, 2.4), [0, y + 0.095, 0.45], rack);
      }
    }
    return { accent: CYAN, turn: [0.2, -0.55, 0] };
  },

  // Rules in the middle, a database, a cache and a queue around them.
  backend() {
    box([2.7, 0.07, 2.1], metal("#0b1433", 0.45), [0, -0.85, 0]);
    outline([2.72, 0.09, 2.12], BLUE, 0.9, [0, -0.85, 0]);
    box([0.8, 0.8, 0.8], metal("#2146a8", 0.18), [-0.1, -0.3, -0.25], undefined, 0.08);
    outline([0.86, 0.86, 0.86], CYAN, 1.7, [-0.1, -0.3, -0.25]);
    for (const i of range(4)) box([0.5 - (i % 2) * 0.16, 0.05, 0.02], glow(CYAN, 1.6), [-0.18 - (i % 2) * 0.08, -0.05 - i * 0.15, 0.17]);
    for (const i of range(4)) {
      add(new THREE.CylinderGeometry(0.4, 0.4, 0.24, 64), metal("#3a2a8f", 0.2), [0.92, -0.66 + i * 0.3, -0.45]);
      add(new THREE.TorusGeometry(0.4, 0.012, 8, 96), glow(PURPLE, 1.8), [0.92, -0.53 + i * 0.3, -0.45], [Math.PI / 2, 0, 0]);
    }
    for (const i of range(7)) box([0.24, 0.24, 0.24], i < 3 ? glow(GOLD, 0.8) : metal("#a8711e", 0.25), [-1.15 + i * 0.36, -0.66, 0.72], undefined, 0.03);
    box([2.6, 0.02, 0.36], glow(GOLD, 0.25), [-0.02, -0.805, 0.72]);
    for (const row of range(3)) for (const k of range(3)) box([0.16, 0.16, 0.16], glow(CYAN, 0.3 + random()), [-1.12, -0.7 + row * 0.21, -0.75 + k * 0.21]);
    tube([v(0.3, -0.3, -0.25), v(0.42, -0.2, -0.3), v(0.52, -0.2, -0.4)], 0.016, glow(ICE, 2));
    tube([v(-0.5, -0.4, -0.3), v(-0.75, -0.25, -0.4), v(-1.02, -0.4, -0.5)], 0.016, glow(ICE, 2));
    tube([v(-0.1, -0.55, 0.15), v(-0.1, -0.4, 0.45), v(-0.1, -0.54, 0.68)], 0.016, glow(ICE, 2));
    return { accent: BLUE, turn: [0.5, -0.5, 0], shift: [0, 0.22] };
  },

  // The kernel in the centre, processes on separate orbits around it.
  os() {
    ball(0.44, metal("#1d48c4", 0.15));
    ball(0.36, glow(BLUE, 1.2), [0, 0, 0]);
    add(new THREE.IcosahedronGeometry(0.56, 2), new THREE.MeshBasicMaterial({ color: "#58b6ff", wireframe: true }));
    [[0.88, 5, CYAN], [1.2, 8, BLUE], [1.52, 12, PURPLE]].forEach(([radius, count, color], depth) => {
      const ring = group([0, 0, 0], [0.12 * depth, 0, 0.14 * (depth - 1)]);
      add(new THREE.TorusGeometry(radius, 0.008, 8, 160), glow(color, 1.3), [0, 0, 0], [Math.PI / 2, 0, 0], ring);
      add(new THREE.RingGeometry(radius - 0.13, radius + 0.13, 128), glass(color, 0.07), [0, 0, 0], [Math.PI / 2, 0, 0], ring);
      for (const i of range(count)) {
        const turn = (i / count) * Math.PI * 2 + depth;
        const active = i % 4 === 0;
        const at = [Math.cos(turn) * radius, 0.07, Math.sin(turn) * radius];
        const block = box([0.2, active ? 0.3 : 0.16, 0.2], active ? glow(color, 0.9) : metal("#2a4796", 0.22), at, ring, 0.03);
        block.rotation.y = -turn;
      }
    });
    return { accent: BLUE, turn: [0.62, -0.35, 0.1] };
  },

  // Cores, their caches and the traces to memory.
  cpu() {
    board(-0.35, GOLD);
    box([1.45, 0.12, 1.45], metal("#8f6a2c", 0.3), [0, -0.25, 0]);
    box([1.2, 0.16, 1.2], metal("#101a3c", 0.25), [0, -0.12, 0]);
    outline([1.2, 0.16, 1.2], GOLD, 1.5, [0, -0.12, 0]);
    for (const row of range(2)) for (const column of range(4)) {
      const [x, z] = [(column - 1.5) * 0.28, (row ? 1 : -1) * 0.36];
      const active = (row + column) % 3 === 0;
      box([0.24, 0.1, 0.34], active ? glow(GOLD, 0.85) : metal("#3a4f92", 0.2), [x, 0, z]);
      boxes(range(12).map((i) => ({ at: [x - 0.075 + (i % 4) * 0.05, 0.056, z - 0.09 + Math.floor(i / 4) * 0.09], size: [0.03, 0.012, 0.055], color: active ? ICE : CYAN, strength: active ? 1.4 : 0.3 + random() * 0.8 })));
    }
    boxes(range(80).map((i) => ({ at: [-0.52 + (i % 20) * 0.0547, -0.03, -0.09 + Math.floor(i / 20) * 0.06], size: [0.04, 0.03, 0.045], color: CYAN, strength: 0.15 + random() ** 3 * 2 })));
    return { accent: GOLD, turn: [0.72, -0.62, 0], scale: 0.9, shift: [0, 0.16] };
  },

  // Two modules: chips on both sides of the board, gold contacts below.
  ram() {
    for (const [z, y, bright] of [[-0.55, 0.12, 0], [0.25, -0.05, 1]]) {
      const module = group([0, y, z]);
      box([3, 0.86, 0.05], metal(bright ? "#143a5c" : "#0e2443", 0.4), [0, 0, 0], module);
      outline([3.02, 0.88, 0.06], bright ? CYAN : BLUE, bright ? 1 : 0.5, [0, 0, 0], module);
      for (const i of range(8)) {
        const x = -1.29 + i * 0.36 + (i > 3 ? 0.06 : 0);
        box([0.3, 0.46, 0.07], metal("#0b1024", 0.25), [x, 0.12, 0.05], module);
        const open = bright && (i === 2 || i === 5);
        boxes(range(48).map((k) => ({ at: [x - 0.11 + (k % 6) * 0.044, -0.05 + Math.floor(k / 6) * 0.049, 0.088], size: [0.03, 0.034, 0.008], color: open ? GOLD : CYAN, strength: open && Math.floor(k / 6) === 4 ? 2.6 : bright ? 0.12 + random() ** 4 * 1.3 : 0.1 })), module);
      }
      boxes(range(66).map((i) => ({ at: [-1.44 + i * 0.0443, -0.365, 0.03], size: [0.028, 0.12, 0.012], color: GOLD, strength: Math.abs(i - 34) < 1 ? 0 : 0.75 })), module);
    }
    for (const i of range(16)) {
      const x = -1.3 + i * 0.175;
      add(new THREE.TubeGeometry(new THREE.LineCurve3(v(x, -0.5, 0.29), v(x, -0.8 - random() * 0.4, 0.29)), 1, 0.005, 6), glow(GOLD, 1.5));
    }
    return { accent: GOLD, turn: [0.24, -0.6, 0.06] };
  },

  // 3D NAND: thin layers of cells pierced by vertical channels.
  ssd() {
    for (const i of range(22)) {
      const step = i * 0.022;
      box([1.9 - step, 0.045, 1.3], metal(i % 2 ? "#263c7e" : "#111c42", 0.25), [step / 2, -0.95 + i * 0.075, 0], undefined, 0.004);
      if (i % 7 === 3) outline([1.9 - step, 0.045, 1.3], GOLD, 1.5, [step / 2, -0.95 + i * 0.075, 0]);
    }
    for (const row of range(4)) for (const column of range(6)) {
      const [x, z] = [-0.5 + column * 0.26, -0.45 + row * 0.3];
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 24), row === 3 || column === 5 ? glow(column % 2 ? GOLD : CYAN, 0.6) : metal("#3f86c9", 0.2), [x, 0.8, z]);
      add(new THREE.TorusGeometry(0.066, 0.008, 8, 32), glow(CYAN, 0.8), [x, 0.67, z], [Math.PI / 2, 0, 0]);
    }
    boxes(range(22 * 14).filter(() => random() > 0.35).map((i) => ({ at: [-0.8 + (i % 14) * 0.125, -0.95 + Math.floor(i / 14) * 0.075, 0.655], size: [0.07, 0.026, 0.012], color: pick(CYAN, CYAN, GOLD), strength: 0.2 + random() ** 3 * 2 })));
    return { accent: GOLD, turn: [0.42, -0.6, 0], bloom: 0.4 };
  },

  // One large die full of small cores between stacks of HBM.
  gpu() {
    board(-0.35, GOLD, 3.2);
    box([2.1, 0.08, 1.6], metal("#7a5a24", 0.3), [0, -0.28, 0]);
    box([1.02, 0.12, 1.3], metal("#0d1738", 0.2), [0, -0.19, 0]);
    outline([1.02, 0.12, 1.3], CYAN, 1.4, [0, -0.19, 0]);
    boxes(range(18 * 24).map((i) => {
      const [column, row] = [i % 18, Math.floor(i / 18)];
      const wave = Math.exp(-(((column + row) % 14) / 4));
      return { at: [-0.4675 + column * 0.055, -0.115 + wave * 0.03, -0.5925 + row * 0.0515], size: [0.038, 0.05 + wave * 0.06, 0.036], color: wave > 0.8 ? ICE : CYAN, strength: 0.12 + wave * 0.75 };
    }));
    for (const side of [-1, 1]) for (const i of range(3)) {
      for (const layer of range(8)) box([0.36, 0.036, 0.4], metal(layer % 2 ? "#5a3fd0" : "#1b1747", 0.2), [side * 0.8, -0.215 + layer * 0.044, (i - 1) * 0.5], undefined, 0.004);
      box([0.36, 0.01, 0.4], glow(PURPLE, 0.8), [side * 0.8, 0.12, (i - 1) * 0.5], undefined, 0.004);
    }
    return { accent: GOLD, turn: [0.72, -0.55, 0], scale: 0.86, shift: [0, 0.16], bloom: 0.36 };
  },

  // Tokens rise through layers; attention joins them, one new token leaves.
  llm() {
    const place = (layer, i) => v((i - 3) * 0.36, -1 + layer * 0.5, 0);
    for (const layer of range(5)) {
      box([2.7, 0.02, 0.9], glass(layer === 4 ? CYAN : PURPLE, 0.12), [0, -1 + layer * 0.5, 0]);
      outline([2.7, 0.02, 0.9], layer === 4 ? CYAN : PURPLE, 0.8, [0, -1 + layer * 0.5, 0]);
      for (const i of range(7)) {
        for (const k of range(3)) ball(0.05, k === 1 ? glow(layer === 4 ? CYAN : PURPLE, 1) : metal("#6f8cff", 0.15), place(layer, i).setZ((k - 1) * 0.28).toArray());
        if (layer === 4) continue;
        for (const j of range(i + 1)) {
          const strength = random() ** 3;
          if (strength < 0.06) continue;
          const [from, to] = [place(layer, j), place(layer + 1, i)];
          tube([from, from.clone().lerp(to, 0.5).add(v(0, 0.02, 0.3 * strength)), to], 0.003 + strength * 0.007, glow(strength > 0.5 ? CYAN : PURPLE, 0.4 + strength * 1.8));
        }
      }
    }
    box([0.3, 0.3, 0.3], glow(ICE, 1.1), [1.08, 1.4, 0], undefined, 0.05);
    outline([0.38, 0.38, 0.38], CYAN, 2, [1.08, 1.4, 0]);
    return { accent: PURPLE, turn: [0.3, -0.55, 0.02], scale: 0.86, shift: [0, -0.12] };
  },

  // Sound becomes a spectrogram: time to the right, frequency into the depth.
  stt() {
    const [columns, rows] = [52, 26];
    boxes(range(columns * rows).map((i) => {
      const [x, z] = [i % columns, Math.floor(i / columns)];
      const voice = 0.25 + 0.75 * Math.max(0, Math.sin(x * 0.27) * Math.sin(x * 0.09 + 0.6));
      const band = (0.5 + 0.5 * Math.cos((z - 3 - Math.sin(x * 0.13) * 1.8) * 0.95)) ** 3 * Math.exp(-z * 0.065);
      const level = voice * band + random() * 0.04;
      return { at: [-1.5 + x * 0.059, -0.6 + level * 0.55, 0.75 - z * 0.066], size: [0.042, 0.02 + level * 1.1, 0.048], color: level > 0.55 ? ICE : level > 0.25 ? CYAN : level > 0.1 ? PURPLE : BLUE, strength: 0.16 + level * 0.65 };
    }));
    tube(range(260).map((i) => {
      const x = -1.5 + i * 0.0116;
      const loud = 0.06 + 0.3 * Math.abs(Math.sin(x * 4.6)) * Math.abs(Math.sin(x * 1.5 + 0.6));
      return v(x, -0.55 + Math.sin(i * 1.05) * loud, 1.05);
    }), 0.007, glow(CYAN, 1.1));
    return { accent: PURPLE, turn: [0.5, -0.5, 0], scale: 0.95, shift: [0, 0.32], bloom: 0.34 };
  },

  // A text line turns into a voice that spreads.
  tts() {
    for (const i of range(34)) {
      const z = (i - 17) * 0.055;
      const line = range(90).map((k) => {
        const t = k / 89;
        const grow = t ** 1.3 * Math.exp(-((z / 0.75) ** 2));
        return v(-1.5 + t * 3.1, Math.sin(t * 19 + i * 0.12) * Math.cos(t * 7.5 - i * 0.07) * 0.85 * grow, z * (0.35 + t * 1.3));
      });
      tube(line, i === 17 ? 0.013 : 0.0045, glow(i === 17 ? ICE : i % 3 ? PURPLE : CYAN, i === 17 ? 1.7 : 0.55 + random() * 0.6));
    }
    for (const row of range(3)) for (const [k, width] of [[0, 0.24], [1, 0.14], [2, 0.3]]) {
      box([width, 0.09, 0.05], k === row ? glow(CYAN, 1.3) : metal("#5b74d8", 0.2), [-1.62 + k * 0.27 - (k === 1 ? 0.03 : 0), 0.28 - row * 0.28, 0.32]);
    }
    return { accent: PURPLE, turn: [0.34, -0.5, 0.04], scale: 0.85, shift: [-0.08, 0.1] };
  },
};
