"use client";

import { useId, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";
import { formatNumber, LABS } from "@/lib/visuals/labs";

const BARS = { good: "bg-primary", bad: "bg-[#ff7a59]", quiet: "bg-[#5d78b5]" };

/** The reader changes the inputs of a small model and sees the result at once. */
export function LabView({ type }: { type: string }) {
  const lab = LABS[type];
  const { lang } = useLang();
  const id = useId();
  const [values, setValues] = useState(() => Object.fromEntries(lab.inputs.map((it) => [it.id, it.start])));
  const { rows, verdict, tone } = lab.run(values);

  return (
    <>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {lab.inputs.map((it) => (
          <div key={it.id}>
            <label htmlFor={id + it.id} className="flex items-baseline justify-between gap-3">
              <span className="text-muted-foreground">{it.name[lang]}</span>
              <span className="shrink-0 text-lg font-semibold tabular-nums">
                {formatNumber(values[it.id], it.step % 1 ? 1 : 0, lang)}
                {it.unit?.[lang]}
              </span>
            </label>
            <input
              id={id + it.id}
              type="range"
              min={it.min}
              max={it.max}
              step={it.step}
              value={values[it.id]}
              aria-valuetext={formatNumber(values[it.id], it.step % 1 ? 1 : 0, lang) + (it.unit?.[lang] ?? "")}
              onChange={(event) => setValues({ ...values, [it.id]: Number(event.target.value) })}
              className="load-slider mt-1"
            />
          </div>
        ))}
      </div>
      <dl className="mt-7 space-y-4 border-t pt-6">
        {rows.map((row) => (
          <div key={row.name.en} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4">
            <dt className="text-[0.9375rem]">{row.name[lang]}</dt>
            <dd className="font-semibold tabular-nums">{row.value[lang]}</dd>
            <dd aria-hidden className="col-span-2 mt-2 h-2.5 overflow-hidden rounded-full bg-background">
              <div
                className={cn("h-full origin-left rounded-full transition-transform duration-200 motion-reduce:transition-none", BARS[row.tone ?? "quiet"])}
                style={{ transform: `scaleX(${Math.min(1, Math.max(0.004, row.share))})` }}
              />
            </dd>
          </div>
        ))}
      </dl>
      <div role="status" className="mt-6 min-h-[5em] sm:min-h-[3.5em]">
        <p className={cn("text-pretty border-l-2 pl-4 leading-relaxed", tone === "bad" ? "border-[#ff7a59]" : "border-primary")}>
          {verdict[lang]}
        </p>
      </div>
    </>
  );
}
