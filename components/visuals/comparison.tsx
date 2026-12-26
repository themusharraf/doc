"use client";

import { useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";
import type { Comparison, Localized } from "@/lib/visuals/types";

const TEXTS = {
  uz: { pick: "Vaziyatni tanlang", both: "Ikkalasi birga" },
  en: { pick: "Choose a situation", both: "Both together" },
};

/** The reader picks a situation, the table marks the side that fits it. */
export function ComparisonView({ data }: { data: Localized<Comparison> }) {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const [index, setIndex] = useState(0);
  const { pick } = data.cases[index];
  const chosen = (side: "left" | "right") => pick === side || pick === "both";
  const cell = (side: "left" | "right") =>
    cn("p-3 align-top transition-colors duration-300", chosen(side) ? "bg-primary/10 text-foreground" : "text-muted-foreground");

  return (
    <>
      <p className="font-medium">{text.pick}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {data.cases.map((it, i) => (
          <button
            key={it.name}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "min-h-11 rounded-full border px-4 py-2 text-left text-[0.9375rem] leading-snug hover:border-primary",
              i === index ? "border-primary bg-primary font-medium text-primary-foreground" : "text-foreground",
            )}
          >
            {it.name}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 grid">
        {data.cases.map((it, i) => (
          <p key={it.name} className={cn("col-start-1 row-start-1 text-pretty leading-relaxed", i !== index && "invisible")}>
            <strong className="font-semibold text-primary">
              {it.pick === "both" ? text.both : data[it.pick]}.
            </strong>{" "}
            {it.why}
          </p>
        ))}
      </div>
      <table className="mt-5 w-full table-fixed border-collapse text-left text-[0.9375rem] leading-snug">
        <thead>
          <tr>
            {(["left", "right"] as const).map((side) => (
              <th key={side} scope="col" className={cn(cell(side), "rounded-t-lg text-lg font-semibold")}>
                {data[side]}
              </th>
            ))}
          </tr>
        </thead>
        {data.rows.map((row) => (
          <tbody key={row.name} className="border-t">
            <tr>
              <th scope="rowgroup" colSpan={2} className="px-3 pb-1 pt-3 text-sm font-medium text-muted-foreground">
                {row.name}
              </th>
            </tr>
            <tr>
              <td className={cell("left")}>{row.left}</td>
              <td className={cell("right")}>{row.right}</td>
            </tr>
          </tbody>
        ))}
      </table>
    </>
  );
}
