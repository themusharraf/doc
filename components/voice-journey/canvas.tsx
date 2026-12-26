"use client";

import { type RefObject, useEffect, useRef } from "react";
import { createBloom } from "@/components/gl/bloom";
import { closeCanvas, createProgram, fitCanvas, openCanvas, SCREEN, startScale, whenLinked } from "@/components/gl/program";
import { createPace } from "@/lib/frame-pace";
import type { Lang } from "@/lib/i18n";
import { type Cloud, fromPixels, network, orb, voice } from "@/lib/particle-shapes";
import { watchScene } from "@/lib/spotlight";
import type { Microphone } from "./microphone";
import { FRAGMENT, LEVELS, VERTEX } from "./shader";

const STAGES = 5;
const MORPH_SECONDS = 1.15;
const LIFT = 0.16;
const LEVEL_SECONDS = 1 / 60;
const NOTHING = `#version 300 es
precision lowp float;
out vec4 color;
void main() { color = vec4(0.0); }`;
const TEXTS: Record<Lang, { wide: string[]; tall: string[] }[]> = {
  uz: [
    { wide: ["Ertaga", "uchrashuvim bormi?"], tall: ["Ertaga", "uchrashuvim", "bormi?"] },
    { wide: ["Ha, soat beshda.", "Eslatib qoʻyaymi?"], tall: ["Ha, soat", "beshda.", "Eslatib", "qoʻyaymi?"] },
  ],
  en: [
    { wide: ["Any meetings", "tomorrow?"], tall: ["Any", "meetings", "tomorrow?"] },
    { wide: ["Yes, at five.", "Remind you?"], tall: ["Yes,", "at five.", "Remind", "you?"] },
  ],
};

/** Particles that turn speech into text, an answer and speech again. */
export function JourneyCanvas({
  lang,
  track,
  microphone,
  onStage,
}: {
  lang: Lang;
  track: RefObject<HTMLElement | null>;
  microphone: RefObject<Microphone | null>;
  onStage: (stage: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = openCanvas(canvas);
    // Without WebGL the captions still tell the story.
    if (!gl) return;
    const program = createProgram(gl, VERTEX, FRAGMENT);
    const fade = createProgram(gl, SCREEN, NOTHING);
    const bloom = createBloom(gl);
    if (!program || !fade || !bloom) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buffers = Array.from({ length: STAGES }, () => gl.createBuffer());
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, inside: false };
    const mouse = { x: 9, y: 9 };
    const burst = { x: 0, y: 0, start: -9 };
    const levels = new Float32Array(LEVELS);
    let live = 0;
    let sinceLevel = 0;
    let scale = startScale();
    let count = 0;
    const textSize = [2, 2];
    let builtFor = 0;
    let stage = -1;
    let position = 0;
    let time = 1;
    let frame = 0;
    let visible = false;
    let ready = false;
    let removed = false;
    const pace = createPace(() => {
      if (scale <= 0.75) return false;
      scale = Math.max(0.75, scale * 0.8);
      return true;
    });

    /** Makes one shape at a time and lets the page answer to the reader in between. */
    const build = async () => {
      ready = false;
      const { clientWidth, clientHeight } = canvas;
      const aspect = clientWidth / clientHeight;
      builtFor = aspect;
      count = clientWidth < 700 ? 40_000 : 200_000;
      const words = (i: number) => {
        const it = TEXTS[lang][i];
        const text = textPixels(aspect > 1 ? it.wide : it.tall, count * 0.98, aspect);
        // Neighbouring points overlap, so the letters look solid.
        textSize[i] = text.spacing * 0.5 * clientHeight * 2.4;
        return fromPixels(text.filled, count, aspect, 3 + i);
      };
      const shapes: (() => Cloud)[] = [
        () => voice(count, aspect),
        () => words(0),
        () => network(count, aspect),
        () => words(1),
        () => orb(count),
      ];
      for (const [i, shape] of shapes.entries()) {
        await new Promise((next) => setTimeout(next));
        // A newer size has started its own build.
        if (removed || builtFor !== aspect) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
        gl.bufferData(gl.ARRAY_BUFFER, shape(), gl.STATIC_DRAW);
      }
      ready = true;
      update();
    };

    const readStage = () => {
      const box = track.current!.getBoundingClientRect();
      const walked = -box.top / Math.max(box.height - innerHeight, 1);
      return Math.min(STAGES - 1, Math.max(0, Math.floor(walked * STAGES)));
    };

    const draw = () => {
      if (Math.abs(canvas.clientWidth / canvas.clientHeight - builtFor) > 0.02) {
        build();
        return;
      }
      const { width, height, aspect } = fitCanvas(canvas, scale);
      const from = Math.min(Math.floor(position), STAGES - 2);

      const mix = position - from;
      const flight = 4 * mix * (1 - mix);

      bloom.begin(width, height);
      gl.enable(gl.BLEND);
      // Keep part of the last frame while particles fly: they leave light trails.
      const trail = still ? 0 : 0.8 * Math.sqrt(flight);
      gl.blendColor(trail, trail, trail, 1);
      gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR);
      fade.use();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // The brightest point wins: overlaps stay even and edges stay sharp.
      gl.blendEquation(gl.MAX);
      program.use();
      for (const [name, buffer] of [
        ["from", buffers[from]],
        ["to", buffers[from + 1]],
      ] as const) {
        const location = program.attribute(name);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
      }
      gl.uniform1i(program.at("uFrom"), from);
      gl.uniform1i(program.at("uTo"), from + 1);
      gl.uniform1f(program.at("uMix"), mix);
      gl.uniform1f(program.at("uTime"), time);
      gl.uniform1f(program.at("uAspect"), aspect);
      gl.uniform1f(program.at("uLift"), LIFT);
      gl.uniform1f(program.at("uCount"), count);
      gl.uniform1f(program.at("uPixel"), height / canvas.clientHeight);
      gl.uniform2f(program.at("uTextSize"), textSize[0], textSize[1]);
      gl.uniform2f(program.at("uPointer"), pointer.smoothX, pointer.smoothY);
      gl.uniform2f(program.at("uMouse"), mouse.x * aspect, mouse.y);
      gl.uniform3f(program.at("uBurst"), burst.x * aspect, burst.y, time - burst.start);
      gl.uniform1f(program.at("uLive"), live);
      gl.uniform1fv(program.at("uLevels"), levels);
      gl.drawArrays(gl.POINTS, 0, count);
      for (const name of ["from", "to"]) gl.disableVertexAttribArray(program.attribute(name));
      gl.blendEquation(gl.FUNC_ADD);
      bloom.end(0.5 - 0.3 * flight);
    };

    const listen = (seconds: number) => {
      const source = microphone.current;
      live += ((source ? 1 : 0) - live) * 0.1;
      sinceLevel += seconds;
      if (!source || sinceLevel < LEVEL_SECONDS * 0.9) return;
      sinceLevel = 0;
      levels.copyWithin(1, 0);
      // Quick to rise, slower to fall, like a level meter.
      const level = source.level();
      levels[0] += (level - levels[0]) * (level > levels[0] ? 0.6 : 0.18);
    };

    const follow = () => {
      const next = readStage();
      if (next !== stage) {
        stage = next;
        onStage(next);
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = pace.step(now);
      if (!elapsed) return;
      time += Math.min(elapsed / 1000, 0.05);
      follow();
      listen(elapsed / 1000);
      // Hurry when the reader has scrolled several stages ahead.
      const distance = stage - position;
      const step = (Math.min(elapsed / 1000, 0.1) / MORPH_SECONDS) * Math.max(1, Math.abs(distance));
      position = Math.abs(distance) <= step ? stage : position + Math.sign(distance) * step;
      // Far away while there is no mouse, so that nothing is pushed.
      const goal = pointer.inside ? { x: pointer.x, y: -pointer.y } : { x: 9, y: 9 };
      const catchUp = pointer.inside && mouse.x < 2 ? 0.25 : 1;
      mouse.x += (goal.x - mouse.x) * catchUp;
      mouse.y += (goal.y - mouse.y) * catchUp;
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.08;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.08;

      draw();
    };

    const drawStill = () => {
      if (!ready) return;
      follow();
      position = stage;
      draw();
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (!ready || !visible) return;
      if (still) {
        drawStill();
      } else {
        pace.start(performance.now());
        frame = requestAnimationFrame(tick);
      }
    };

    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = (event.clientY / innerHeight) * 2 - 1;
      // A finger scrolls the page, only a mouse plays with the particles.
      pointer.inside = event.pointerType === "mouse";
    };

    const place = (event: MouseEvent) => {
      const box = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * 2 - 1,
        y: 1 - ((event.clientY - box.top) / box.height) * 2,
      };
    };
    const onPress = (event: MouseEvent) => {
      if ((event.target as Element).closest("button")) return;
      Object.assign(burst, place(event), { start: time });
    };
    const section = track.current!;

    const unwatch = watchScene(canvas, (active) => {
      visible = active;
      update();
    });
    // The letters are sampled from the page font, so it has to be there first.
    const fonts = document.fonts.load(font(100), "Oʻ").catch(() => console.warn("Page font did not load, using the fallback"));
    Promise.all([whenLinked([program, fade, ...bloom.programs]), fonts]).then(([linked]) => {
      if (!removed && linked) build();
    });
    if (still) {
      addEventListener("scroll", drawStill, { passive: true });
      addEventListener("resize", drawStill);
    } else {
      addEventListener("pointermove", onPointer, { passive: true });
      section.addEventListener("click", onPress);
    }
    return () => {
      removed = true;
      cancelAnimationFrame(frame);
      unwatch();
      removeEventListener("scroll", drawStill);
      removeEventListener("resize", drawStill);
      removeEventListener("pointermove", onPointer);
      section.removeEventListener("click", onPress);
      buffers.forEach((it) => gl.deleteBuffer(it));
      program.remove();
      fade.remove();
      bloom.remove();
      closeCanvas(canvas);
    };
  }, [lang, track, microphone, onStage]);

  return <canvas ref={ref} aria-hidden className="light-canvas absolute inset-0 h-full w-full" />;
}

function font(size: number) {
  return `600 ${size}px ${getComputedStyle(document.body).fontFamily}`;
}

/** Draws the lines at a resolution that gives about `wanted` filled pixels. */
function textPixels(lines: string[], wanted: number, aspect: number) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const LEADING = 1.12;
  context.font = font(100);
  const widest = Math.max(...lines.map((it) => context.measureText(it).width)) / 100;
  // Font size in view units: fits the width and leaves room for the caption.
  const size = Math.min((aspect * 1.72) / widest, 1.15 / (lines.length * LEADING));

  const sample = (pixels: number) => {
    const { canvas } = context;
    canvas.width = Math.ceil(widest * pixels) + 4;
    canvas.height = Math.ceil(lines.length * LEADING * pixels) + 4;
    context.font = font(pixels);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "white";
    lines.forEach((line, i) =>
      context.fillText(line, canvas.width / 2, (i + 0.5) * LEADING * pixels + 2),
    );
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const spacing = size / pixels;
    const filled: [number, number][] = [];
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 128) continue;
      const index = (i - 3) / 4;
      filled.push([
        ((index % canvas.width) - canvas.width / 2) * spacing,
        (canvas.height / 2 - Math.floor(index / canvas.width)) * spacing,
      ]);
    }
    return { filled, spacing };
  };

  const draft = sample(100);
  return sample(Math.floor(100 * Math.sqrt(wanted / draft.filled.length)));
}
