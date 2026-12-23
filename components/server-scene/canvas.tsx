"use client";

import { type RefObject, useEffect, useRef } from "react";
import { createBloom } from "@/components/gl/bloom";
import { createProgram, fitCanvas, SCREEN } from "@/components/gl/program";
import { poseAt } from "@/lib/server-pose";
import { FRAGMENT } from "./shader";
import { SPARK_COUNT, SPARK_FRAGMENT, SPARK_VERTEX } from "./sparks";

const INTRO_SECONDS = 2;
const WAVE_SPEED = 2.6;
const FRAME_BUDGET = 1000 / 45;

/** Draws the server; the `data-stop` section nearest the viewport centre picks the pose. */
export function ServerCanvas({ story }: { story: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    // Without WebGL the story still works as text on black.
    if (!gl) return;
    const program = createProgram(gl, SCREEN, FRAGMENT);
    const sparks = createProgram(gl, SPARK_VERTEX, SPARK_FRAGMENT);
    const bloom = createBloom(gl);
    if (!program || !sparks || !bloom) return;

    const stage = story.current!;
    const stops = [...stage.querySelectorAll<HTMLElement>("[data-stop]")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    let scale = devicePixelRatio;
    let progress = readProgress(stops);
    let time = 0;
    let lit = 0;
    let last = 0;
    let slow = 0;
    // Dense screens need fewer rays per pixel for the same smooth edges.
    let samples = scale < 1.5 ? 4 : 2;
    let stop = 0;
    let waveStart = INTRO_SECONDS * 0.6;
    let frame = 0;
    let visible = false;

    const draw = () => {
      const { width, height, aspect } = fitCanvas(canvas, scale);
      const pose = poseAt(progress);
      const wide = aspect > 1;
      const introTime = still ? 1 : Math.min(lit / INTRO_SECONDS, 1);
      const light = Math.min(1, introTime * 2.5);
      // Slow above the die, then a fast pull back that settles softly.
      const pull = Math.min(1, Math.max(0, (introTime - 0.12) / 0.88));
      const intro = 1 - (1 - pull) ** 4 * (1 + 4 * pull);
      // The trays fly in from above and below and lock together.
      const apart = 1 + 3 * (1 - intro);

      bloom.begin(width, height);
      program.use();

      // Wide screens: text left, server right. Phones: server above the text.
      const shiftX = wide ? pose.open * aspect * 0.21 : 0;
      const shiftY = wide ? -0.28 * (1 - pose.open) : -0.17 + 0.37 * pose.open;
      const zoom = wide
        ? Math.min(1, aspect * 0.66) * (0.94 - 0.14 * pose.open)
        : aspect * 0.92;
      const yaw =
        pose.yaw + (1 - intro) * -2.4 + Math.sin(time * 0.6) * 0.12 + pointer.smoothX * 0.22;
      const setCamera = (it: typeof program) => {
        gl.uniform2f(it.at("uResolution"), width, height);
        gl.uniform2f(it.at("uShift"), shiftX, shiftY);
        gl.uniform1f(it.at("uZoom"), zoom);
        gl.uniform1f(it.at("uTime"), time);
        gl.uniform1f(it.at("uIntro"), light);
        gl.uniform1f(it.at("uYaw"), yaw);
        gl.uniform1f(it.at("uPitch"), pose.pitch + pointer.smoothY * 0.1 + (1 - intro) * 0.5);
        // The first shot starts right above the GPU die and pulls back.
        gl.uniform1f(it.at("uDistance"), pose.distance * (0.22 + 0.78 * intro));
        gl.uniform1f(it.at("uTarget"), pose.targetY + (1 - intro) * (pose.y[0] * apart));
      };
      setCamera(program);
      gl.uniform1f(program.at("uOpen"), pose.open);
      gl.uniform4fv(program.at("uY"), pose.y.map((it) => it * apart));
      gl.uniform4fv(program.at("uFocus"), pose.focus);
      gl.uniform1i(program.at("uSamples"), samples);
      gl.uniform1f(program.at("uWave"), still ? 9 : (time - waveStart) * WAVE_SPEED);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      sparks.use();
      setCamera(sparks);
      gl.uniform1f(sparks.at("uPixel"), height / canvas.clientHeight);
      gl.drawArrays(gl.POINTS, 0, SPARK_COUNT);
      gl.disable(gl.BLEND);
      bloom.end(0.55);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      last = now;
      const dt = Math.min(elapsed / 1000, 0.05);
      time += dt;
      // Follows real time, so a throttled tab does not stay dark.
      lit += Math.min(elapsed / 1000, 1);
      const ease = 1 - Math.exp(-dt * 9);
      progress += (readProgress(stops) - progress) * ease;
      if (Math.round(progress) !== stop) {
        stop = Math.round(progress);
        waveStart = time;
      }
      pointer.smoothX += (pointer.x - pointer.smoothX) * ease * 0.5;
      pointer.smoothY += (pointer.y - pointer.smoothY) * ease * 0.5;

      // Trade sharpness for smoothness on slower graphics chips.
      slow = lit > 1 && elapsed > FRAME_BUDGET && elapsed < 250 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12) {
        if (samples > 1) samples /= 2;
        else scale = Math.max(0.75, scale * 0.8);
        slow = 0;
      }
      draw();
    };

    const drawStill = () => {
      progress = readProgress(stops);
      draw();
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (still) {
        if (visible) drawStill();
      } else if (visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onPress = () => {
      waveStart = time;
    };
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = (event.clientY / innerHeight) * 2 - 1;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", update);
    if (still) {
      addEventListener("scroll", drawStill, { passive: true });
      addEventListener("resize", drawStill);
    } else {
      addEventListener("pointermove", onPointer, { passive: true });
      stage.addEventListener("click", onPress);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      removeEventListener("scroll", drawStill);
      removeEventListener("resize", drawStill);
      removeEventListener("pointermove", onPointer);
      stage.removeEventListener("click", onPress);
      program.remove();
      sparks.remove();
      bloom.remove();
    };
  }, [story]);

  return <canvas ref={ref} aria-hidden className="h-full w-full" />;
}

/** Index of the stop at the viewport centre, with fractions in between. */
function readProgress(stops: HTMLElement[]) {
  const middle = innerHeight / 2;
  const centers = stops.map((it) => {
    const box = it.getBoundingClientRect();
    return box.top + box.height / 2 - middle;
  });
  if (centers[0] >= 0) return 0;
  for (let i = 1; i < centers.length; i++) {
    if (centers[i] >= 0) {
      return i - 1 + -centers[i - 1] / (centers[i] - centers[i - 1]);
    }
  }
  return centers.length - 1;
}
