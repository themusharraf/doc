"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";

type Step = { lines: number[]; title: string; output?: string; body: ReactNode };

const TEXTS = { uz: { steps: "Kod bosqichlari", output: "Natija" }, en: { steps: "Code steps", output: "Result" } };

export function CodeWalkthroughView({ code, steps }: { code: ReactNode; steps: Step[] }) {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // The code is highlighted on the server; only the marks on its lines change here.
  useEffect(() => {
    const active = new Set(steps[index].lines);
    box.current!.querySelectorAll(".code-line").forEach((line, i) => {
      line.toggleAttribute("data-active", active.has(i + 1));
    });
  }, [index, steps]);

  return (
    <>
      <div role="group" aria-label={text.steps} className="flex flex-wrap gap-2">
        {steps.map((step, i) => (
          <button
            key={step.title}
            type="button"
            aria-current={i === index ? "step" : undefined}
            onClick={() => setIndex(i)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-[0.9375rem] hover:border-primary",
              i === index ? "border-primary bg-primary font-medium text-primary-foreground" : "text-foreground",
            )}
          >
            {i + 1}. {step.title}
          </button>
        ))}
      </div>
      <div className="mt-5 grid">
        {steps.map((step, i) => (
          <div
            key={step.title}
            className={cn("col-start-1 row-start-1 leading-relaxed text-muted-foreground", i !== index && "invisible")}
          >
            {step.body}
            {step.output && (
              <p className="mt-2 text-foreground">
                <span className="text-muted-foreground">{text.output}: </span>
                <span className="font-code text-sm">{step.output}</span>
              </p>
            )}
          </div>
        ))}
      </div>
      <div ref={box} className="code-steps [&_.code-block]:mb-0 [&_.code-block]:mt-5">
        {code}
      </div>
    </>
  );
}
