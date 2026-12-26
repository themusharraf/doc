import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The shared surface of every visual. */
export function VisualFrame({
  title,
  summary,
  note,
  className,
  children,
}: {
  title: string;
  summary?: string;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("visual-frame not-prose my-10 rounded-2xl border p-5 sm:p-7", className)}>
      <figcaption>
        <p className="text-balance text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{title}</p>
        {summary && <p className="mt-1.5 text-pretty text-base leading-relaxed text-muted-foreground">{summary}</p>}
      </figcaption>
      <div className="mt-6">{children}</div>
      {note && <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{note}</p>}
    </figure>
  );
}
