import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

export const CYAN = "#00d9ff";
export const BLUE = "#3f7dff";
export const PURPLE = "#7657ff";
export const GOLD = "#ffb454";
export const ICE = "#eaf6ff";

let seed = 11;
/** The same picture on every run. */
export function random() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
export const range = (count) => Array.from({ length: count }, (_, i) => i);
export const v = (x, y, z) => new THREE.Vector3(x, y, z);

/** Lit from inside; strength above 1 blooms. */
export const glow = (color, strength = 1.5) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength) });
export const metal = (color = "#1a2747", roughness = 0.32) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.85 });
export const glass = (color, opacity = 0.16) =>
  new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: 0.12, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });

/** Everything the scenes draw goes into this group. */
export const subject = new THREE.Group();

export function add(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0], parent = subject) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}
export const box = (size, material, position, parent, round = 0.02) =>
  add(new RoundedBoxGeometry(...size, 3, Math.min(round, Math.min(...size) / 2.01)), material, position, [0, 0, 0], parent);
export const ball = (size, material, position, parent) => add(new THREE.SphereGeometry(size, 32, 24), material, position, [0, 0, 0], parent);
export const tube = (points, size, material, parent) =>
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), Math.max(24, points.length * 6), size, 8), material, [0, 0, 0], [0, 0, 0], parent);
/** Glowing outline of a box. */
export function outline(size, color, strength, position, parent = subject) {
  const lines = new THREE.EdgesGeometry(new THREE.BoxGeometry(...size)).attributes.position;
  for (let i = 0; i < lines.count; i += 2) {
    const [a, b] = [v().fromBufferAttribute(lines, i), v().fromBufferAttribute(lines, i + 1)].map((p) => p.add(v(...position)));
    add(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.005, 6), glow(color, strength), [0, 0, 0], [0, 0, 0], parent);
  }
}

/** Many boxes in one draw call: { at, size, color, strength }. */
export function boxes(items, parent = subject) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), items.length);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  items.forEach((it, i) => {
    matrix.makeScale(...it.size).setPosition(...it.at);
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, color.set(it.color).multiplyScalar(it.strength ?? 1));
  });
  parent.add(mesh);
}

export function render({ accent, turn = [0.42, -0.55, 0], bloom = 0.5, scale = 1, shift = [0, 0] }) {
  const [width, height] = [3840, 2160];
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#000000");
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
  camera.position.set(0, 0, 6.4);
  camera.setViewOffset(width, height, -width * 0.19, height * 0.01, width, height);

  for (const [color, power, at] of [["#dcefff", 40, [3, 4, 4]], [accent, 60, [-3.5, 1.5, 1]], [PURPLE, 50, [2.5, -3, -2]]]) {
    const light = new THREE.PointLight(color, power);
    light.position.set(...at);
    scene.add(light);
  }
  subject.rotation.set(...turn);
  subject.scale.setScalar(scale);
  subject.position.set(...shift, 0);
  scene.add(subject);

  // Dust gives depth to the empty side of the picture.
  for (let i = 0; i < 320; i++) {
    const at = v((random() - 0.5) * 8, (random() - 0.5) * 4.4, -3.5 + random() * 5);
    if (at.length() < 1.7) continue;
    add(new THREE.SphereGeometry(0.0025 + random() ** 4 * 0.009, 8, 6), glow(random() > 0.7 ? PURPLE : accent, 0.2 + random() * 0.5), at.toArray(), [0, 0, 0], scene);
  }

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), bloom, 0.6, 0.4));
  composer.addPass(new OutputPass());
  composer.render();
}
