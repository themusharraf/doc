"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import type { Localized, Timeline } from "@/lib/visuals/types";

gsap.registerPlugin(ScrollTrigger);

/** A process as a list whose line fills with the scroll position. Without motion it is simply complete. */
export function TimelineView({ steps }: { steps: Localized<Timeline>["steps"] }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const element = list.current!;
      const range = { trigger: element, start: "top 72%", end: "bottom 62%", scrub: 0.4 };
      gsap.fromTo(element.querySelector("[data-line]"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: range });
      for (const item of element.querySelectorAll("li")) {
        gsap.fromTo(
          item.querySelector("[data-dot]"),
          { backgroundColor: "#0b1225", color: "#9fb1ca" },
          {
            backgroundColor: "#00d9ff",
            color: "#050816",
            duration: 0.25,
            scrollTrigger: { trigger: item, start: "top 70%", toggleActions: "play none none reverse" },
          },
        );
      }
    }, list);
    return () => media.revert();
  }, []);

  return (
    <ol ref={list} className="relative space-y-8">
      <div aria-hidden className="absolute bottom-0 left-[17px] top-2 w-0.5 bg-border">
        <div data-line className="h-full origin-top bg-primary" />
      </div>
      {steps.map((step, i) => (
        <li key={step.title} className="relative grid grid-cols-[36px_minmax(0,1fr)] gap-4">
          <span
            data-dot
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-full border border-primary/60 bg-primary font-semibold tabular-nums text-primary-foreground"
          >
            {i + 1}
          </span>
          <div className="pt-1">
            <p className="text-lg font-semibold">{step.title}</p>
            <p className="mt-1 text-pretty leading-relaxed text-muted-foreground">{step.text}</p>
            {step.sample && (
              <p className="mt-3 whitespace-pre-line rounded-lg border bg-background px-4 py-3 font-code text-sm leading-relaxed">
                {step.sample}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
