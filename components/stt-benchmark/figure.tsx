import type { ReactNode } from "react";

export function Figure({
  title,
  subtitle,
  note,
  children,
}: {
  title: string;
  subtitle: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <figure className="not-prose my-10 rounded-2xl bg-card p-5 text-foreground sm:p-7">
      <figcaption>
        <p className="text-xl font-semibold tracking-[-0.02em]">{title}</p>
        <p className="mt-1 text-base text-muted-foreground">{subtitle}</p>
      </figcaption>
      <div className="mt-6">{children}</div>
      {note && <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{note}</p>}
    </figure>
  );
}

/** One horizontal bar with its value at the end. `range` draws an uncertainty interval, in the same unit. */
export function Bar({
  value,
  max,
  text,
  strong,
  range,
}: {
  value: number;
  max: number;
  text: string;
  strong?: boolean;
  range?: [number, number];
}) {
  const percent = (it: number) => `${(it / max) * 100}%`;
  return (
    // The right margin keeps room for the value of the longest bar.
    <div className="relative mr-20 h-5">
      <div
        className={`bar-grow h-full rounded-r ${strong ? "bg-foreground" : "bg-[#4f688f]"}`}
        style={{ width: percent(value) }}
      />
      {range && (
        <div
          aria-hidden
          className="absolute top-1/2 h-2.5 -translate-y-1/2 border-x-2 border-[#3b82f6]"
          style={{ left: percent(range[0]), width: percent(range[1] - range[0]) }}
        >
          <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-[#3b82f6]" />
        </div>
      )}
      <span
        className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2.5 text-sm tabular-nums ${strong ? "font-semibold" : "text-muted-foreground"}`}
        style={{ left: percent(Math.max(value, range?.[1] ?? 0)) }}
      >
        {text}
      </span>
    </div>
  );
}

export function Legend({ before, after }: { before: string; after: string }) {
  return (
    <div className="mb-5 flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <span className="flex items-center gap-2">
        <i aria-hidden className="h-3 w-3 rounded-sm bg-[#4f688f]" />
        {before}
      </span>
      <span className="flex items-center gap-2">
        <i aria-hidden className="h-3 w-3 rounded-sm bg-foreground" />
        {after}
      </span>
    </div>
  );
}
