"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import type { Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  const { ui } = useLang();
  const [active, setActive] = useState<string>();

  useEffect(() => {
    // The current section is the last heading that passed the upper part of the screen.
    const update = () => {
      const passed = headings.filter(({ id }) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top < 140;
      });
      setActive(passed.at(-1)?.id);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [headings]);

  if (headings.length < 2) return null;

  const list = (
    <ul className="space-y-0.5 text-sm">
      {headings.map(({ id, text, level }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            className={cn(
              "block rounded-md py-1.5 pr-2 leading-snug",
              level === 3 ? "pl-7" : "pl-3",
              active === id
                ? "bg-secondary font-semibold text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label={ui.contents} className="lg:h-full">
      <details className="rounded-lg border bg-card p-4 lg:hidden">
        <summary className="cursor-pointer font-semibold">{ui.contents}</summary>
        <div className="mt-3">{list}</div>
      </details>
      <div className="sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-y-auto lg:block">
        <p className="mb-2 pl-3 font-semibold">{ui.contents}</p>
        {list}
      </div>
    </nav>
  );
}
