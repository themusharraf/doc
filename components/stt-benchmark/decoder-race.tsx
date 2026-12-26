"use client";

import { RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";
import { decoderPasses, type Pass, UPDATES } from "@/lib/stt-benchmark";
import { Figure } from "./figure";

const STEP = 260;

const TEXTS = {
  uz: {
    title: "Bitta gap, ikki usul",
    subtitle: "Har qator — jonli matnning bitta yangilanishi. Oxirgisi pauzadan keyingi yakuniy matn.",
    scratch: "v1: har safar noldan",
    verify: "v3: tekshirib, davom etadi",
    passes: "dekoder qadami",
    written: "yozilgan soʻz (har biri bitta qadam)",
    checked: "bitta qadamda tekshirilgan soʻzlar",
    replay: "Qayta koʻrsatish",
    note: "Sxema, oʻlchov emas: bitta soʻz bitta token deb olingan. Uchinchi qatorda model “beshda”ni hali yarim eshitgan, shuning uchun v3 keyingi safar shu joydan qayta yozadi.",
  },
  en: {
    title: "One sentence, two methods",
    subtitle: "Each row is one update of the live text. The last one is the final text after the pause.",
    scratch: "v1: from scratch every time",
    verify: "v3: check, then continue",
    passes: "decoder passes",
    written: "written word (one pass each)",
    checked: "words checked in a single pass",
    replay: "Replay",
    note: "A diagram, not a measurement: one word counts as one token. In the third row the model has heard only half of “tomorrow”, so v3 writes again from that point in the next update.",
  },
};

/** v1 and v3 do the same work side by side, one decoder pass at a time. */
export function DecoderRace() {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const updates = UPDATES[lang];
  const scratch = decoderPasses(updates, "scratch");
  const verify = decoderPasses(updates, "verify");
  const total = scratch.length;
  const box = useRef<HTMLDivElement>(null);
  // The finished state is what the server renders and what reduced motion shows.
  const [pass, setPass] = useState(total);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (run === 0) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          setRun(1);
        },
        { threshold: 0.5 },
      );
      observer.observe(box.current!);
      return () => observer.disconnect();
    }
    let current = 0;
    setPass(0);
    const timer = setInterval(() => {
      current += 1;
      setPass(current);
      if (current >= total) clearInterval(timer);
    }, STEP);
    return () => clearInterval(timer);
  }, [run, total]);

  return (
    <Figure title={text.title} subtitle={text.subtitle} note={text.note}>
      <div ref={box} className="grid gap-8 sm:grid-cols-2 sm:gap-6">
        <Lane title={text.scratch} unit={text.passes} updates={updates} passes={scratch} done={pass} />
        <Lane title={text.verify} unit={text.passes} updates={updates} passes={verify} done={pass} />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <i aria-hidden className="h-3 w-3 rounded-sm bg-foreground" />
          {text.written}
        </span>
        <span className="flex items-center gap-2">
          <i aria-hidden className="h-3 w-3 rounded-sm border border-muted-foreground" />
          {text.checked}
        </span>
        <button
          type="button"
          onClick={() => setRun((it) => it + 1)}
          className="flex h-11 items-center gap-2 rounded-full border border-white/25 px-4 font-medium text-white hover:bg-white/10 sm:ml-auto"
        >
          <RotateCcwIcon aria-hidden className="h-4 w-4" />
          {text.replay}
        </button>
      </div>
    </Figure>
  );
}

function Lane({
  title,
  unit,
  updates,
  passes,
  done,
}: {
  title: string;
  unit: string;
  updates: string[][];
  passes: Pass[];
  done: number;
}) {
  const shown = passes.slice(0, done);
  const kindOf = (update: number, word: number) =>
    shown.find((it) => it.update === update && it.words.includes(word))?.kind;
  return (
    <div className="min-w-0">
      <p className="font-medium">{title}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-5xl font-semibold tabular-nums tracking-[-0.03em]">{shown.length}</span>
        <span className="text-sm text-muted-foreground">{unit}</span>
      </p>
      <ol className="mt-4 space-y-1">
        {updates.map((words, update) => (
          <li
            key={update}
            className={cn("flex gap-0.5", update === updates.length - 1 && "!mt-3 border-t border-white/15 pt-3")}
          >
            {words.map((word, i) => {
              const kind = kindOf(update, i);
              return (
                <span
                  key={i}
                  className={cn(
                    "rounded-[4px] border px-[3px] py-0.5 text-[11px] leading-4 transition-colors duration-150",
                    kind === "write" && "border-foreground bg-foreground text-black",
                    kind === "check" && "border-muted-foreground text-foreground",
                    !kind && "border-transparent text-transparent",
                  )}
                >
                  {word}
                </span>
              );
            })}
          </li>
        ))}
      </ol>
    </div>
  );
}
