"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { localize } from "@/lib/i18n";
import { SYSTEMS } from "@/lib/systems";
import { TOPIC_REVIEWS } from "@/lib/topics";
import { ZONES } from "@/lib/zones";
import { cn } from "@/lib/utils";
import { useStage } from "./use-stage";
import { ZoneTopics } from "./zone-topics";

/** A live diagram of a system that plays its own work step by step. */
export function SystemStage({ name }: { name: string }) {
  const system = SYSTEMS[name];
  const { lang, ui } = useLang();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const labels = useRef<Record<string, HTMLElement | null>>({});
  const zones = useMemo(
    () => Object.values(system.nodes).map((it) => TOPIC_REVIEWS[it.article ?? name].zone),
    [system, name],
  );
  useStage({ system, zones, step, paused, onStep: setStep, root, canvas, outline, labels });

  const places = Object.values(system.nodes).map((it) => it.at);
  const columns = Math.max(...places.map(([column]) => column)) + 1;
  const rows = Math.max(...places.map(([, row]) => row)) + 1;

  return (
    <div ref={root} className="bg-background text-white">
      <div
        className="system-view relative overflow-hidden"
        style={{ "--columns": columns, "--rows": rows } as CSSProperties}
      >
        <canvas ref={canvas} aria-hidden className="light-canvas absolute inset-0 h-full w-full" />
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
          <path ref={outline} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.5} opacity={0.7} />
        </svg>
        {Object.entries(system.nodes).map(([id, node]) => {
          const text = typeof node.name === "string" ? node.name : node.name[lang];
          const props = {
            ref: (element: HTMLElement | null) => {
              labels.current[id] = element;
            },
            className:
              "system-label absolute left-0 top-0 w-max rounded-md bg-background/70 px-1.5 text-center text-[0.8125rem] font-medium leading-tight sm:text-[0.9375rem] min-[2400px]:text-[1.375rem]",
          };
          return node.article ? (
            <Link
              key={id}
              {...props}
              href={localize(`/tizim/${node.article}`, lang)}
              className={cn(props.className, "py-1 hover:text-primary hover:underline hover:underline-offset-4")}
            >
              {text}
            </Link>
          ) : (
            <span key={id} {...props}>
              {text}
            </span>
          );
        })}
      </div>

      <div className="container pb-12 pt-4 sm:pb-16">
        <div className="mx-auto max-w-[63rem]">
          <ol className="grid" aria-label={ui.steps}>
            {system.steps.map((it, i) => (
              <li
                key={it.title.en}
                inert={i !== step}
                className={cn(
                  "col-start-1 row-start-1 motion-reduce:transition-none",
                  i === step ? "transition duration-300" : "pointer-events-none translate-y-3 opacity-0",
                )}
              >
                <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  {it.title[lang]}
                </h2>
                <p className="mt-2 max-w-[52rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-xl sm:leading-relaxed">
                  {it.text[lang]}
                </p>
                {it.zone && <ZoneTopics zone={it.zone} />}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-center gap-2 sm:gap-3">
            {system.steps.map((it, i) => (
              <button
                key={it.title.en}
                type="button"
                aria-label={`${i + 1}. ${it.title[lang]}`}
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
                className="group flex h-11 flex-1 flex-col justify-center text-left"
              >
                <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/20 group-hover:bg-white/40">
                  <span
                    className="block h-full origin-left bg-primary"
                    style={{ backgroundColor: ZONES[it.zone ?? TOPIC_REVIEWS[name].zone], transform: `scaleX(${i < step ? 1 : i === step ? "var(--progress, 0)" : 0})` }}
                  />
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? ui.play : ui.pause}
              className="ml-1 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 hover:bg-white/10 motion-reduce:hidden"
            >
              {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
