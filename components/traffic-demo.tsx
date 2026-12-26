"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import {
  SERVER_COUNT,
  SERVICE_TIME,
  TIME_SCALE,
  TRAVEL,
  TrafficSim,
  type Stats,
} from "@/lib/traffic-sim";
import { useLang } from "@/components/contexts/lang";
import { type Lang, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const DEFAULT_RATE = 50;
const STATS_INTERVAL = 250;

// Node positions as fractions of the stage, shared by the canvas and the buttons.
const BALANCER = { x: 0.24, y: 0.46 };
const SERVER_X = 0.76;
const SERVER_Y = [0.16, 0.46, 0.76];

const WHITE = "#ffffff";
const ORANGE = "#ff9f0a";
const BLUE = "#00d9ff";
const RED = "#ff6961";
const PANEL = "#1c1c1e";

const INITIAL_STATS: Stats = {
  throughput: 0,
  p95: null,
  errorRate: 0,
  queued: 0,
  up: SERVER_COUNT,
};

const TEXTS = {
  uz: {
    title: "Serverni oʻchirib koʻring.",
    intro: "Yuk qayerga ketadi, navbat qachon toʻladi va kechikish qachon oshadi?",
    balancer: "Balanslovchi",
    server: (id: number) => `${id}-server`,
    isUp: "ishlayapti, oʻchirish",
    isDown: "oʻchgan, yoqish",
    turnOff: "oʻchirish",
    turnOn: "yoqish",
    more: "Batafsil maqolada",
    load: "Yuk",
    rate: "soʻrov/s",
    resume: "Simulyatsiyani davom ettirish",
    pause: "Simulyatsiyani toʻxtatish",
    answered: "Javob berildi",
    latency: "Kechikish, p95",
    none: "yoʻq",
    rejected: "Rad etildi",
    note: `Bu brauzeringizda ishlayotgan simulyatsiya: har nuqta bitta soʻrov, vaqt ${TIME_SCALE} barobar sekinlashtirilgan.`,
    allDown: "Hamma server oʻchdi: endi har bir soʻrov xato bilan qaytadi.",
    full: "Navbat toʻldi va yangi soʻrovlar rad etilyapti. Server yoqing yoki yukni kamaytiring.",
    queue: "Soʻrovlar serverlar ulgurganidan tez kelyapti: navbat uzaysa, kechikish ham oshadi.",
    fewer: (up: number) => `Balanslovchi oʻchgan serverni chetlab oʻtib, yukni qolgan ${up} tasiga beryapti.`,
    fine: "Uchala server ishlayapti va yuk teng boʻlinyapti.",
  },
  en: {
    title: "Try turning off a server.",
    intro: "Where does the load go, when does the queue fill up and when does latency grow?",
    balancer: "Load balancer",
    server: (id: number) => `Server ${id}`,
    isUp: "is running, turn off",
    isDown: "is down, turn on",
    turnOff: "turn off",
    turnOn: "turn on",
    more: "More in the article",
    load: "Load",
    rate: "requests/s",
    resume: "Resume the simulation",
    pause: "Pause the simulation",
    answered: "Answered",
    latency: "Latency, p95",
    none: "none",
    rejected: "Rejected",
    note: `This simulation runs in your browser: every dot is one request, time is slowed down ${TIME_SCALE} times.`,
    allDown: "All servers are down: every request now returns an error.",
    full: "The queue is full and new requests are rejected. Turn on a server or lower the load.",
    queue: "Requests arrive faster than the servers can answer: a longer queue means more latency.",
    fewer: (up: number) =>
      up === 1
        ? "The balancer skips the stopped servers and sends everything to the last one."
        : `The balancer skips the stopped server and sends the load to the other ${up}.`,
    fine: "All three servers are running and share the load evenly.",
  },
};

export function TrafficDemo() {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<TrafficSim | null>(null);

  const [rate, setRate] = useState(DEFAULT_RATE);
  const [up, setUp] = useState<boolean[]>(() => Array(SERVER_COUNT).fill(true));
  const [stats, setStats] = useState(INITIAL_STATS);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;
    const sim = (simRef.current ??= new TrafficSim(DEFAULT_RATE));
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let lastStats = 0;
    let visible = false;

    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const ratio = Math.min(devicePixelRatio, 2);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawScene(context, sim, width, height, still.matches);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Long gaps (a busy tab) must not turn into one giant step.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      sim.step(dt);
      const statsDue = now - lastStats > STATS_INTERVAL;
      if (statsDue) {
        lastStats = now;
        setStats(sim.stats());
      }
      if (!still.matches || statsDue) draw();
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !paused) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const resize = new ResizeObserver(draw);
    intersection.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [paused]);

  function toggle(index: number) {
    const sim = simRef.current;
    if (!sim) return;
    sim.toggle(index);
    setUp(sim.servers.map((it) => it.up));
    setStats(sim.stats());
    setPaused(false);
  }

  return (
    <section className="bg-background text-white">
      <div className="container py-24 sm:py-36">
        <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
          {text.title}
        </h2>
        <p className="mt-4 max-w-[36rem] text-lg text-muted-foreground sm:text-xl">
          {text.intro}
        </p>
        <div className="relative mt-12 h-[340px] sm:h-[420px]">
          <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
          <p
            className="absolute -translate-x-1/2 text-center text-sm font-medium"
            style={place(BALANCER.x, BALANCER.y, 40)}
          >
            {text.balancer}
          </p>
          {up.map((isUp, index) => (
            <button
              key={index}
              type="button"
              onClick={() => toggle(index)}
              aria-label={`${text.server(index + 1)} ${isUp ? text.isUp : text.isDown}`}
              className="absolute flex w-28 -translate-x-1/2 cursor-pointer flex-col items-center justify-end rounded-lg text-sm font-medium hover:bg-white/10"
              style={{ ...place(SERVER_X, SERVER_Y[index], -36), height: 106 }}
            >
              {text.server(index + 1)}
              <span className={cn("leading-tight", isUp ? "text-primary" : "text-[#ff6961]")}>
                {isUp ? text.turnOff : text.turnOn}
              </span>
            </button>
          ))}
        </div>

        <p role="status" className="mt-4 min-h-[3.5rem] max-w-2xl text-lg font-medium leading-snug">
          {explain(stats, text)}{" "}
          <Link
            href={localize("/tizim/server", lang)}
            className="underline decoration-white/50 underline-offset-4 hover:decoration-white"
          >
            {text.more}
          </Link>
        </p>

        <div className="mt-4 grid gap-6 border-t border-white/15 pt-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="flex items-end gap-4">
            <label className="flex-1 text-sm">
              <span className="flex justify-between">
                <span>{text.load}</span>
                <span className="font-semibold tabular-nums">{rate} {text.rate}</span>
              </span>
              <input
                type="range"
                min={10}
                max={150}
                step={10}
                value={rate}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setRate(next);
                  simRef.current?.setRate(next);
                }}
                className="load-slider"
              />
            </label>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? text.resume : text.pause}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/25 hover:bg-white/10"
            >
              {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
            </button>
          </div>
          <dl className="grid grid-cols-3 gap-4">
            <Metric label={text.answered} value={`${Math.round(stats.throughput)}/s`} />
            <Metric
              label={text.latency}
              value={stats.p95 === null ? text.none : `${Math.round(stats.p95)} ms`}
              alert={(stats.p95 ?? 0) > 150}
            />
            <Metric
              label={text.rejected}
              value={`${Math.round(stats.errorRate * 100)}%`}
              alert={stats.errorRate > 0}
            />
          </dl>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {text.note}
        </p>
      </div>
    </section>
  );
}

function Metric({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "text-2xl font-semibold tabular-nums tracking-tight sm:text-4xl",
          alert && "text-[#ff9f0a]",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function place(x: number, y: number, offset: number): CSSProperties {
  return { left: `${x * 100}%`, top: `calc(${y * 100}% + ${offset}px)` };
}

function explain({ up, errorRate, queued }: Stats, text: (typeof TEXTS)[Lang]) {
  if (up === 0) return text.allDown;
  if (errorRate > 0) return text.full;
  if (queued > 6) return text.queue;
  if (up < SERVER_COUNT) return text.fewer(up);
  return text.fine;
}

function drawScene(
  context: CanvasRenderingContext2D,
  sim: TrafficSim,
  width: number,
  height: number,
  still: boolean,
) {
  const compact = width < 560;
  const radius = compact ? 24 : 30;
  const dot = compact ? 3.5 : 4.5;
  const gap = compact ? 9 : 13;
  const balancer = { x: width * BALANCER.x, y: height * BALANCER.y };
  const servers = SERVER_Y.map((y) => ({ x: width * SERVER_X, y: height * y }));
  const exit = { x: width + 12 };

  context.clearRect(0, 0, width, height);
  context.lineWidth = 1.5;
  context.strokeStyle = "rgba(255,255,255,0.22)";
  line(context, -10, balancer.y, balancer.x, balancer.y);
  servers.forEach((server, index) => {
    context.setLineDash(sim.servers[index].up ? [] : [3, 7]);
    curve(context, balancer, server);
    if (sim.servers[index].up) line(context, server.x, server.y, exit.x, server.y);
  });
  context.setLineDash([]);

  if (!still) {
    for (const req of sim.moving) {
      const progress = Math.min(req.t / TRAVEL[req.phase as keyof typeof TRAVEL], 1);
      if (req.phase === "in") {
        const x = -10 + (balancer.x + 10) * progress;
        circle(context, x, balancer.y, dot, WHITE);
      } else if (req.phase === "route") {
        const point = along(balancer, servers[req.server], progress);
        circle(context, point.x, point.y, dot, WHITE);
      } else if (req.phase === "out") {
        const from = servers[req.server];
        circle(context, from.x + (exit.x - from.x) * progress, from.y, dot, BLUE);
      } else {
        // Rejected requests drop off the balancer.
        const drift = ((req.id % 7) - 3) * 9 * progress;
        context.globalAlpha = 1 - progress;
        circle(
          context,
          balancer.x + drift,
          balancer.y - radius - 70 * progress,
          dot,
          RED,
        );
        context.globalAlpha = 1;
      }
    }
  }

  block(context, balancer.x, balancer.y, radius, PANEL, WHITE);
  circle(context, balancer.x, balancer.y, dot * 1.4, WHITE);

  servers.forEach((position, index) => {
    const server = sim.servers[index];
    if (!server.up) {
      block(context, position.x, position.y, radius, "#000000", RED);
      return;
    }
    block(context, position.x, position.y, radius, PANEL, server.working ? BLUE : "#8e8e93");
    if (server.working) {
      // The bar fills up while the current request is processed.
      const done = Math.min(server.working.t / SERVICE_TIME, 1);
      context.fillStyle = BLUE;
      context.fillRect(position.x - radius * 0.55, position.y - 2, radius * 1.1 * done, 4);
    }
    server.queue.forEach((_, place) => {
      circle(
        context,
        position.x - radius - dot - 6 - place * gap,
        position.y,
        dot,
        ORANGE,
      );
    });
  });
}

type Point = { x: number; y: number };

function line(context: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
}

function curve(context: CanvasRenderingContext2D, from: Point, to: Point) {
  const middle = (from.x + to.x) / 2;
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.bezierCurveTo(middle, from.y, middle, to.y, to.x, to.y);
  context.stroke();
}

/** Point on the same Bezier curve that `curve` draws. */
function along(from: Point, to: Point, t: number): Point {
  const middle = (from.x + to.x) / 2;
  const rest = 1 - t;
  return {
    x:
      rest ** 3 * from.x +
      3 * rest * t * middle +
      t ** 3 * to.x,
    y: (rest ** 3 + 3 * rest ** 2 * t) * from.y + (3 * rest * t ** 2 + t ** 3) * to.y,
  };
}

function circle(context: CanvasRenderingContext2D, x: number, y: number, radius: number, fill: string) {
  context.fillStyle = fill;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function block(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
  stroke: string,
) {
  context.beginPath();
  context.roundRect(x - radius, y - radius, radius * 2, radius * 2, radius * 0.3);
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = stroke;
  context.stroke();
}
