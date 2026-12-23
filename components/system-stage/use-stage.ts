import { type RefObject, useEffect, useRef } from "react";
import { createBloom } from "@/components/gl/bloom";
import { createProgram, fitCanvas } from "@/components/gl/program";
import { createCamera, fitDistance, NODE_HALF, PATH_POINTS, placeNodes, route } from "@/lib/system-layout";
import { type LinkSignal, readSignals } from "@/lib/system-signals";
import { KINDS, type System, TONES } from "@/lib/systems";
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
const FRAME_BUDGET = 1000 / 45;

type Options = {
  system: System;
  step: number;
  paused: boolean;
  onStep: (step: number) => void;
  root: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  labels: RefObject<Record<string, HTMLElement | null>>;
};

/** Draws the diagram, places the labels and moves on to the next step. */
export function useStage({ system, step, paused, onStep, root, canvas: canvasRef, labels }: Options) {
  // The drawing loop outlives renders, so it reads the latest values from here.
  const live = useRef({ step, paused, onStep, wake: () => {} });
  useEffect(() => {
    live.current = { ...live.current, step, paused, onStep };
    live.current.wake();
  }, [step, paused, onStep]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const element = root.current!;
    const ids = Object.keys(system.nodes);
    const list = Object.values(system.nodes);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = createScene(canvas);

    const energy = new Float32Array(ids.length);
    const phase = Float32Array.from(ids, (_, i) => i * 1.7);
    const tones = new Float32Array(ids.length);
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
    let scale = devicePixelRatio;
    let slow = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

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
        const x = Math.round(at.x * clientWidth - label.offsetWidth / 2);
        const y = Math.round(at.y * clientHeight);
        label.style.transform = `translate(${x}px, ${y}px)`;
        label.style.opacity = String(Math.max(0, intro * 2 - 1));
      });
      scene?.draw({
        camera, scale, time, intro: ease, extent, points, paths,
        kinds: list.map((it) => KINDS.indexOf(it.kind)),
        energy, phase, tones, linkEnergy, linkState,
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
      if (stepTime >= STEP_SECONDS && !still) {
        live.current.onStep((shown + 1) % system.steps.length);
        stepTime = STEP_SECONDS;
      }
      const signals = readSignals(system, shown, stepTime);
      ids.forEach((id, i) => {
        const signal = signals.nodes[id];
        const goal = signal?.energy ?? 0;
        if (signal) tones[i] = TONES.indexOf(signal.tone);
        energy[i] += (goal - energy[i]) * (still ? 1 : 1 - Math.exp(-seconds * (goal > energy[i] ? 22 : 7)));
        phase[i] += seconds * (0.12 + energy[i] * 1.15);
      });
      signals.links.forEach((signal, i) => {
        if (signal) linkState[i] = signal;
        linkEnergy[i] += ((signal ? 1 : 0) - linkEnergy[i]) * (still ? 1 : 1 - Math.exp(-seconds * 9));
      });
      element.style.setProperty("--progress", String(still ? 1 : Math.min(stepTime / STEP_SECONDS, 1)));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      last = now;
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.07;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.07;
      advance(Math.min(elapsed / 1000, 0.05));
      slow = elapsed > FRAME_BUDGET && elapsed < 250 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 15 && scale > 1) {
        scale = Math.max(1, scale * 0.8);
        slow = 0;
      }
      draw();
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (still || live.current.paused) {
        // One finished picture of the chosen step.
        if (live.current.step !== shown || still) {
          advance(0);
          stepTime = 0.4;
          advance(still ? 0 : 0.5);
        }
        draw();
      } else {
        last = performance.now();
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

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const resize = new ResizeObserver(() => visible && draw());
    intersection.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", update);
    if (!still) addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      live.current.wake = () => {};
      intersection.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
      removeEventListener("pointermove", onPointer);
      scene?.remove();
    };
  }, [system, root, canvasRef, labels]);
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
  tones: Float32Array;
  linkEnergy: Float32Array;
  linkState: LinkSignal[];
};

/** WebGL part. Without WebGL the labels and the steps still explain the system. */
function createScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const board = createProgram(gl, BOARD_VERTEX, BOARD_FRAGMENT);
  const link = createProgram(gl, LINK_VERTEX, LINK_FRAGMENT);
  const spark = createProgram(gl, SPARK_VERTEX, SPARK_FRAGMENT);
  const node = createProgram(gl, NODE_VERTEX, NODE_FRAGMENT);
  const bloom = createBloom(gl);
  if (!board || !link || !spark || !node || !bloom) return null;
  const glow = new Float32Array(MAX_NODES * 4);

  return {
    draw(it: Picture) {
      const { width, height } = fitCanvas(canvas, it.scale);
      const pixel = height / canvas.clientHeight;
      bloom.begin(width, height);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      it.points.forEach(({ x, z }, i) => glow.set([x, z, it.energy[i] * it.intro, it.tones[i]], i * 4));
      board.use();
      gl.uniformMatrix4fv(board.at("uCamera"), false, it.camera.matrix);
      gl.uniform4fv(board.at("uGlow"), glow);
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
        const { head, reverse, tone } = it.linkState[i];
        gl.uniform2fv(link.at("uPath"), path);
        gl.uniform1f(link.at("uLength"), lengthOf(path));
        gl.uniform1f(link.at("uHead"), head);
        gl.uniform1f(link.at("uReverse"), reverse ? 1 : 0);
        gl.uniform1f(link.at("uTone"), TONES.indexOf(tone));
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
        gl.uniform1f(node.at("uTone"), it.tones[i]);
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
        const { reverse, tone } = it.linkState[i];
        gl.uniform2fv(spark.at("uPath"), path);
        gl.uniform1f(spark.at("uReverse"), reverse ? 1 : 0);
        gl.uniform1f(spark.at("uTone"), TONES.indexOf(tone));
        gl.uniform1f(spark.at("uOn"), it.linkEnergy[i]);
        gl.uniform1f(spark.at("uSeed"), i);
        gl.drawArrays(gl.POINTS, 0, SPARKS);
      });
      bloom.end(0.42);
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
