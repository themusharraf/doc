import { type RefObject, useEffect, useRef } from "react";
import { createBloom } from "@/components/gl/bloom";
import { closeCanvas, createProgram, fitCanvas, openCanvas, startScale, whenLinked } from "@/components/gl/program";
import { useNear } from "@/components/gl/use-near";
import { createPace } from "@/lib/frame-pace";
import { watchScene } from "@/lib/spotlight";
import { createCamera, fitDistance, NODE_HALF, PATH_POINTS, placeNodes, route } from "@/lib/system-layout";
import { type LinkSignal, readSignals } from "@/lib/system-signals";
import { KINDS, type System } from "@/lib/systems";
import { type Light, mixLight, toneLight, type Zone } from "@/lib/zones";
import {
  BOARD_FRAGMENT, BOARD_VERTEX, LINK_FRAGMENT, LINK_VERTEX, MAX_NODES,
  NODE_FRAGMENT, NODE_VERTEX, SPARK_FRAGMENT, SPARK_VERTEX,
} from "./shader";

const STEP_SECONDS = 5.2;
const INTRO_SECONDS = 1.3;
const TILT = 0.98;
/** Narrower views turn the diagram, so that it runs from top to bottom. */
const TALL_BELOW = 768;
const SPARKS = 420;

type Options = {
  system: System;
  /** Zone of every node, in the order of the nodes. It gives the node its colour. */
  zones: Zone[];
  step: number;
  paused: boolean;
  onStep: (step: number) => void;
  root: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  /** Outline of the diagram for browsers without WebGL. */
  outline: RefObject<SVGPathElement | null>;
  labels: RefObject<Record<string, HTMLElement | null>>;
};

/** Draws the diagram, places the labels and moves on to the next step. */
export function useStage({ system, zones, step, paused, onStep, root, canvas: canvasRef, outline, labels }: Options) {
  const near = useNear(root);
  // The drawing loop outlives renders, so it reads the latest values from here.
  const live = useRef({ step, paused, onStep, wake: () => {} });
  useEffect(() => {
    live.current = { ...live.current, step, paused, onStep };
    live.current.wake();
  }, [step, paused, onStep]);

  useEffect(() => {
    if (!near) return;
    const canvas = canvasRef.current!;
    const element = root.current!;
    const ids = Object.keys(system.nodes);
    const list = Object.values(system.nodes);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = createScene(canvas);
    const stepSeconds = system.seconds ?? STEP_SECONDS;

    const energy = new Float32Array(ids.length);
    const phase = Float32Array.from(ids, (_, i) => i * 1.7);
    const tints: Light[] = zones.map((it) => toneLight("ask", it));
    const linkEnergy = new Float32Array(system.links.length);
    const linkState: LinkSignal[] = system.links.map(() => ({ tone: "ask", head: -9, reverse: false }));
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };

    let points = placeNodes(list, false);
    let paths: Float32Array[] = [];
    let extent = [1, 1];
    let builtFor = "";
    let distance = 0;
    let shown = live.current.step;
    let stepTime = 0;
    let time = 0;
    let intro = still ? 1 : 0;
    let scale = startScale();
    let frame = 0;
    let visible = false;
    const widths: number[] = [];
    const pace = createPace(() => {
      if (!scene || scale <= 0.75) return false;
      scale = Math.max(0.75, scale * 0.8);
      return true;
    });

    const build = () => {
      const { clientWidth, clientHeight } = canvas;
      const key = `${clientWidth} ${clientHeight}`;
      if (key === builtFor || !clientHeight) return;
      builtFor = key;
      const tall = clientWidth < TALL_BELOW;
      points = placeNodes(list, tall);
      paths = system.links.map(([from, to, shape]) => {
        const line = route(points[ids.indexOf(from)], points[ids.indexOf(to)], tall, shape === "corner");
        return Float32Array.from(line.flatMap(({ x, z }) => [x, z]));
      });
      extent = [Math.max(...points.map((it) => it.x)), Math.max(...points.map((it) => it.z))];
      distance = fitDistance(points, clientWidth / clientHeight, TILT);
      // Labels may be as wide as the space between two columns.
      const flat = createCamera(distance, clientWidth / clientHeight, 0, TILT);
      const width = (flat.project(1, 0, 0).x - flat.project(-1, 0, 0).x) * clientWidth;
      for (const id of ids) labels.current[id]!.style.maxWidth = `${Math.floor(width)}px`;
      // Read once: asking for a size in every frame would make the browser lay out the page again.
      ids.forEach((id, i) => (widths[i] = labels.current[id]!.offsetWidth));
    };

    const draw = () => {
      build();
      const { clientWidth, clientHeight } = canvas;
      if (!clientHeight) return;
      const ease = 1 - (1 - intro) ** 3;
      const camera = createCamera(
        distance * (1.3 - 0.3 * ease),
        clientWidth / clientHeight,
        pointer.smoothX * 0.13 + (1 - ease) * 0.35,
        TILT - pointer.smoothY * 0.07,
      );
      points.forEach((it, i) => {
        const label = labels.current[ids[i]];
        if (!label) return;
        const at = camera.project(it.x, 0, it.z + NODE_HALF + 0.1);
        const x = Math.round(at.x * clientWidth - widths[i] / 2);
        const y = Math.round(at.y * clientHeight);
        label.style.transform = `translate(${x}px, ${y}px)`;
        label.style.opacity = String(Math.max(0, intro * 2 - 1));
      });
      if (!scene) {
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        const line = (all: number[][], end = "") => `M${all.map(([x, z]) => {
          const at = camera.project(x, 0, z);
          return `${(at.x * clientWidth).toFixed(1)} ${(at.y * clientHeight).toFixed(1)}`;
        }).join("L")}${end}`;
        outline.current?.setAttribute("d", [
          ...paths.map((it) => line(Array.from({ length: it.length / 2 }, (_, i) => [it[i * 2], it[i * 2 + 1]]))),
          ...points.map((it) => line(corners.map(([x, z]) => [it.x + x * NODE_HALF, it.z + z * NODE_HALF]), "Z")),
        ].join(""));
      }
      scene?.draw({
        camera, scale, time, intro: ease, extent, points, paths,
        kinds: list.map((it) => KINDS.indexOf(it.kind)),
        energy, phase, tints, linkEnergy, linkState,
        // A trace has the colour of the node the signal goes to.
        linkTints: system.links.map(([from, to], i) =>
          toneLight(linkState[i].tone, zones[ids.indexOf(linkState[i].reverse ? from : to)])),
      });
    };

    /** Moves everything `seconds` ahead. */
    const advance = (seconds: number) => {
      if (live.current.step !== shown) {
        shown = live.current.step;
        stepTime = 0;
      }
      time += seconds;
      stepTime += seconds;
      intro = Math.min(1, intro + seconds / INTRO_SECONDS);
      if (stepTime >= stepSeconds && !still) {
        live.current.onStep((shown + 1) % system.steps.length);
        stepTime = stepSeconds;
      }
      const signals = readSignals(system, shown, stepTime);
      ids.forEach((id, i) => {
        const signal = signals.nodes[id];
        const goal = signal?.energy ?? 0;
        energy[i] += (goal - energy[i]) * (still ? 1 : 1 - Math.exp(-seconds * (goal > energy[i] ? 22 : 7)));
        phase[i] += seconds * (0.12 + energy[i] * 1.15);
        tints[i] = mixLight(toneLight("ask", zones[i]), toneLight(signal?.tone ?? "ask", zones[i]), Math.min(1, energy[i] * 2.2));
      });
      signals.links.forEach((signal, i) => {
        if (signal) linkState[i] = signal;
        linkEnergy[i] += ((signal ? 1 : 0) - linkEnergy[i]) * (still ? 1 : 1 - Math.exp(-seconds * 9));
      });
      element.style.setProperty("--progress", String(still ? 1 : Math.min(stepTime / stepSeconds, 1)));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = pace.step(now);
      if (!elapsed) return;
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.07;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.07;
      advance(Math.min(elapsed / 1000, 0.05));
      draw();
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      if (still || live.current.paused) {
        // One finished picture of the chosen step.
        if (live.current.step !== shown || still) {
          advance(0);
          stepTime = 0.4;
          advance(still ? 0 : 0.5);
        }
        draw();
      } else {
        pace.start(performance.now());
        frame = requestAnimationFrame(tick);
      }
    };
    live.current.wake = update;

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      pointer.x = clamp(((event.clientX - box.left) / box.width) * 2 - 1);
      pointer.y = clamp(((event.clientY - box.top) / box.height) * 2 - 1);
    };

    let removed = false;
    let unwatch = () => {};
    const resize = new ResizeObserver(() => visible && draw());
    (scene?.linked ?? Promise.resolve()).then(() => {
      if (removed) return;
      unwatch = watchScene(canvas, (active) => {
        visible = active;
        update();
      });
      resize.observe(canvas);
    });
    // The page font changes the width of the labels.
    document.fonts.ready.then(() => (builtFor = ""));
    if (!still) addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      removed = true;
      cancelAnimationFrame(frame);
      live.current.wake = () => {};
      unwatch();
      resize.disconnect();
      removeEventListener("pointermove", onPointer);
      scene?.remove();
      closeCanvas(canvas);
    };
  }, [near, system, zones, root, canvasRef, outline, labels]);
}

type Picture = {
  camera: ReturnType<typeof createCamera>;
  scale: number;
  time: number;
  intro: number;
  extent: number[];
  points: { x: number; z: number }[];
  paths: Float32Array[];
  kinds: number[];
  energy: Float32Array;
  phase: Float32Array;
  tints: Light[];
  linkTints: Light[];
  linkEnergy: Float32Array;
  linkState: LinkSignal[];
};

/** WebGL part. Without WebGL the labels and the steps still explain the system. */
function createScene(canvas: HTMLCanvasElement) {
  const gl = openCanvas(canvas);
  if (!gl) return null;
  const board = createProgram(gl, BOARD_VERTEX, BOARD_FRAGMENT);
  const link = createProgram(gl, LINK_VERTEX, LINK_FRAGMENT);
  const spark = createProgram(gl, SPARK_VERTEX, SPARK_FRAGMENT);
  const node = createProgram(gl, NODE_VERTEX, NODE_FRAGMENT);
  const bloom = createBloom(gl);
  if (!board || !link || !spark || !node || !bloom) return null;
  const glow = new Float32Array(MAX_NODES * 3);
  const tints = new Float32Array(MAX_NODES * 3);

  return {
    linked: whenLinked([board, link, spark, node, ...bloom.programs]),
    draw(it: Picture) {
      const { width, height } = fitCanvas(canvas, it.scale);
      const pixel = height / canvas.clientHeight;
      bloom.begin(width, height);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      it.points.forEach(({ x, z }, i) => {
        glow.set([x, z, it.energy[i] * it.intro], i * 3);
        tints.set(it.tints[i].map((channel) => channel * it.intro), i * 3);
      });
      board.use();
      gl.uniformMatrix4fv(board.at("uCamera"), false, it.camera.matrix);
      gl.uniform3fv(board.at("uGlow"), glow);
      gl.uniform3fv(board.at("uTints"), tints);
      gl.uniform1i(board.at("uCount"), it.points.length);
      gl.uniform2f(board.at("uExtent"), it.extent[0], it.extent[1]);
      gl.uniform1f(board.at("uIntro"), it.intro);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      link.use();
      gl.uniformMatrix4fv(link.at("uCamera"), false, it.camera.matrix);
      gl.uniform1f(link.at("uTime"), it.time);
      gl.uniform1f(link.at("uIntro"), it.intro);
      it.paths.forEach((path, i) => {
        const { head, reverse } = it.linkState[i];
        gl.uniform2fv(link.at("uPath"), path);
        gl.uniform1f(link.at("uLength"), lengthOf(path));
        gl.uniform1f(link.at("uHead"), head);
        gl.uniform1f(link.at("uReverse"), reverse ? 1 : 0);
        gl.uniform3fv(link.at("uTint"), it.linkTints[i]);
        gl.uniform1f(link.at("uOn"), it.linkEnergy[i]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, PATH_POINTS * 2);
      });

      gl.disable(gl.BLEND);
      node.use();
      gl.uniformMatrix4fv(node.at("uCamera"), false, it.camera.matrix);
      gl.uniform3fv(node.at("uEye"), it.camera.eye);
      // There is no depth buffer: the farthest block goes first.
      const order = it.points.map((_, i) => i).sort((a, b) => it.points[a].z - it.points[b].z);
      for (const i of order) {
        const { x, z } = it.points[i];
        const rise = Math.max(0, Math.min(1, it.intro * 1.9 - (i / it.points.length) * 0.9));
        if (rise === 0) continue;
        gl.uniform4f(node.at("uNode"), x, z, NODE_HALF, 0.02 + rise * (0.2 + 0.16 * it.energy[i]));
        gl.uniform1i(node.at("uKind"), it.kinds[i]);
        gl.uniform1f(node.at("uPhase"), it.phase[i]);
        gl.uniform1f(node.at("uEnergy"), it.energy[i]);
        gl.uniform3fv(node.at("uTint"), it.tints[i]);
        gl.uniform1f(node.at("uShow"), rise);
        gl.drawArrays(gl.TRIANGLES, 0, 24);
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      spark.use();
      gl.uniformMatrix4fv(spark.at("uCamera"), false, it.camera.matrix);
      gl.uniform1f(spark.at("uTime"), it.time);
      gl.uniform1f(spark.at("uPixel"), pixel);
      it.paths.forEach((path, i) => {
        if (it.linkEnergy[i] < 0.02) return;
        const { reverse } = it.linkState[i];
        gl.uniform2fv(spark.at("uPath"), path);
        gl.uniform1f(spark.at("uReverse"), reverse ? 1 : 0);
        gl.uniform3fv(spark.at("uTint"), it.linkTints[i]);
        gl.uniform1f(spark.at("uOn"), it.linkEnergy[i]);
        gl.uniform1f(spark.at("uSeed"), i);
        gl.drawArrays(gl.POINTS, 0, SPARKS);
      });
      bloom.end(0.5);
    },
    remove() {
      for (const it of [board, link, spark, node, bloom]) it.remove();
    },
  };
}

function lengthOf(path: Float32Array) {
  let sum = 0;
  for (let i = 2; i < path.length; i += 2) {
    sum += Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1]);
  }
  return sum;
}
