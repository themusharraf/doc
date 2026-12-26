"use client";

import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import {
  BoxIcon, BrainCircuitIcon, DatabaseIcon, FileTextIcon, ListOrderedIcon, type LucideIcon,
  PauseIcon, PlayIcon, ShieldCheckIcon, SparklesIcon, UserIcon,
} from "lucide-react";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";
import { type Box, linkPath } from "@/lib/visuals/link-path";
import type { Graph, Localized, NodeKind } from "@/lib/visuals/types";

gsap.registerPlugin(MotionPathPlugin);

const ICONS: Record<NodeKind, LucideIcon> = {
  person: UserIcon,
  service: BoxIcon,
  model: BrainCircuitIcon,
  store: DatabaseIcon,
  document: FileTextIcon,
  queue: ListOrderedIcon,
  check: ShieldCheckIcon,
  result: SparklesIcon,
};

/** Seconds a packet needs for one link, and the pause for reading before the next step. */
const HOP = 0.7;
const READING = 3.4;

const TEXTS = {
  uz: { steps: "Bosqichlar", play: "Oʻynatish", pause: "Toʻxtatish", hint: "Qismni bosing: u nima qilishini koʻrasiz." },
  en: { steps: "Steps", play: "Play", pause: "Pause", hint: "Select a part to see what it does." },
};

type Props = { graph: Localized<Graph>; autoPlay: boolean };

/** Nodes are real buttons on a CSS grid; the links between them are measured and drawn after layout. */
export function GraphView({ graph, autoPlay }: Props) {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const id = useId();
  const board = useRef<HTMLDivElement>(null);
  const packets = useRef<SVGGElement>(null);
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [playing, setPlaying] = useState(autoPlay);
  const [visible, setVisible] = useState(false);

  const nodes = Object.entries(graph.nodes);
  const columns = Math.max(...nodes.map(([, it]) => it.at[0])) + 1;
  const rows = Math.max(...nodes.map(([, it]) => it.at[1])) + 1;
  const current = graph.steps[step];
  const activeNodes = new Set(current.paths.flat());
  const activeLinks = new Set(current.paths.flatMap((path) => path.slice(1).flatMap((to, i) => [`${path[i]}>${to}`, `${to}>${path[i]}`])));

  useEffect(() => {
    const element = board.current!;
    const measure = () => {
      const next: Record<string, Box> = {};
      for (const node of element.querySelectorAll<HTMLElement>("[data-node]")) {
        next[node.dataset.node!] = { x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight };
      }
      setBoxes(next);
    };
    const size = new ResizeObserver(measure);
    size.observe(element);
    const view = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    view.observe(element);
    return () => {
      size.disconnect();
      view.disconnect();
    };
  }, []);

  useEffect(() => {
    const group = packets.current!;
    if (!visible || Object.keys(boxes).length === 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { paths } = graph.steps[step];
    const timeline = gsap.timeline({
      onComplete: () => {
        if (playing) setStep((it) => (it + 1) % graph.steps.length);
      },
    });
    paths.forEach((path, index) => {
      const packet = group.children[index];
      timeline.set(packet, { opacity: 1 }, 0);
      path.slice(1).forEach((to, hop) => {
        timeline.to(
          packet,
          { duration: HOP, ease: "power1.inOut", motionPath: { path: linkPath(boxes[path[hop]], boxes[to]) }, immediateRender: false },
          hop * HOP,
        );
      });
      timeline.to(packet, { opacity: 0, duration: 0.25 }, (path.length - 1) * HOP);
    });
    if (playing) timeline.to({}, { duration: READING });
    return () => {
      timeline.kill();
      gsap.set(group.children, { opacity: 0 });
    };
  }, [boxes, graph, playing, step, visible]);

  function choose(next: number) {
    setPlaying(false);
    setOpen(null);
    setStep(next);
  }

  const packetCount = Math.max(...graph.steps.map((it) => it.paths.length));

  return (
    <>
      <div
        ref={board}
        className="visual-graph relative"
        style={{ "--columns": columns, "--rows": rows } as CSSProperties}
      >
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <defs>
            {["idle", "active"].map((state) => (
              <marker key={state} id={`${id}${state}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M1 1l6 3-6 3" fill="none" strokeWidth="1.5" className={state === "active" ? "stroke-primary" : "stroke-[#4f688f]"} />
              </marker>
            ))}
          </defs>
          {graph.links.map(([from, to]) => {
            if (!boxes[from] || !boxes[to]) return null;
            const active = activeLinks.has(`${from}>${to}`);
            return (
              <path
                key={`${from}>${to}`}
                d={linkPath(boxes[from], boxes[to])}
                fill="none"
                markerEnd={`url(#${id}${active ? "active" : "idle"})`}
                className={cn("transition-[stroke] duration-300", active ? "stroke-primary" : "stroke-[#3a4f75]")}
                strokeWidth={active ? 2 : 1.5}
              />
            );
          })}
          <g ref={packets}>
            {Array.from({ length: packetCount }, (_, i) => (
              <g key={i} opacity="0">
                <circle r="9" className="fill-primary/25" />
                <circle r="4" className="fill-foreground" />
              </g>
            ))}
          </g>
        </svg>
        {nodes.map(([key, node]) => {
          const Icon = ICONS[node.kind];
          return (
            <button
              key={key}
              type="button"
              data-node={key}
              aria-pressed={open === key}
              aria-describedby={`${id}panel`}
              onClick={() => {
                setPlaying(false);
                setOpen(open === key ? null : key);
              }}
              style={{ "--column": node.at[0] + 1, "--row": node.at[1] + 1 } as CSSProperties}
              className={cn(
                "visual-node flex min-h-[5.25rem] flex-col items-center justify-center gap-1.5 rounded-xl border bg-background px-1.5 py-2.5 text-center text-[0.8125rem] font-medium leading-tight transition-colors duration-300 hover:border-primary",
                activeNodes.has(key) ? "border-primary/70 text-foreground" : "text-muted-foreground",
                open === key && "border-foreground bg-accent text-foreground",
              )}
            >
              <Icon
                aria-hidden
                strokeWidth={1.75}
                className={cn("h-5 w-5 shrink-0", node.kind === "model" ? "text-[#a996ff]" : activeNodes.has(key) && "text-primary")}
              />
              {node.name}
            </button>
          );
        })}
      </div>

      {/* Every text shares one grid cell, so the panel keeps its height and nothing below jumps. */}
      <div id={`${id}panel`} className="mt-7 grid border-t pt-5">
        {graph.steps.map((it, i) => (
          <div key={it.title} className={cn("col-start-1 row-start-1", (open || i !== step) && "invisible")}>
            <p className="text-lg font-semibold">{it.title}</p>
            <p className="mt-1 text-pretty leading-relaxed text-muted-foreground">{it.text}</p>
          </div>
        ))}
        {nodes.map(([key, node]) => (
          <div key={key} className={cn("col-start-1 row-start-1", open !== key && "invisible")}>
            <p className="text-lg font-semibold">{node.name}</p>
            <p className="mt-1 text-pretty leading-relaxed text-muted-foreground">{node.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="group" aria-label={text.steps} className="flex gap-2">
          {graph.steps.map((it, i) => (
            <button
              key={it.title}
              type="button"
              aria-label={`${i + 1}. ${it.title}`}
              aria-current={i === step ? "step" : undefined}
              onClick={() => choose(i)}
              className={cn(
                "grid h-11 w-11 place-items-center rounded-full border font-medium tabular-nums hover:border-primary",
                i === step ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {autoPlay && (
          <button
            type="button"
            onClick={() => {
              setOpen(null);
              setPlaying(!playing);
            }}
            className="flex h-11 items-center gap-2 rounded-full border px-4 font-medium hover:border-primary motion-reduce:hidden"
          >
            {playing ? <PauseIcon aria-hidden className="h-4 w-4" /> : <PlayIcon aria-hidden className="h-4 w-4" />}
            {playing ? text.pause : text.play}
          </button>
        )}
        <p className="text-sm text-muted-foreground">{text.hint}</p>
      </div>
    </>
  );
}
