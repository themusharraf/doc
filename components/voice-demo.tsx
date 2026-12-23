"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { localize, type Text } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ANSWER, AXIS, buildTimeline, type Mode, QUESTION } from "@/lib/voice-timeline";

const HOLD = 1400;
const MODES: [Mode, Text][] = [
  ["streaming", { uz: "Oqimli", en: "Streaming" }],
  ["sequential", { uz: "Ketma-ket", en: "One by one" }],
];

const TEXTS = {
  uz: {
    title: "Ovozli AI javob berguncha nima boʻladi?",
    intro:
      "STT ovozni matnga aylantiradi, LLM javob yozadi, TTS uni oʻqib beradi. Bosqichlar bir-birini kutmasa, jimlik ikki barobar qisqaradi.",
    mode: "Ishlash tartibi",
    silence: "foydalanuvchi eshitadigan jimlik",
    voice: "Ovoz",
    stt: "Ovozni matnga aylantirish (STT)",
    llm: "Javob yozish (LLM)",
    tts: "Matnni ovozga aylantirish (TTS)",
    note: "Kechikishlar namunaviy: nutq tugaganini aniqlash 300 ms, LLM birinchi soʻzi 400 ms, TTS birinchi tovushi 150 ms. Haqiqiy qiymat model, server va tarmoqqa bogʻliq.",
    more: "Toʻliq tushuntirish",
  },
  en: {
    title: "What happens before a voice AI answers?",
    intro:
      "STT turns speech into text, the LLM writes an answer, TTS reads it aloud. When the stages do not wait for each other, the silence is half as long.",
    mode: "Order of work",
    silence: "of silence for the user",
    voice: "Voice",
    stt: "Speech to text (STT)",
    llm: "Writing the answer (LLM)",
    tts: "Text to speech (TTS)",
    note: "The delays are examples: 300 ms to detect the end of speech, 400 ms to the first LLM word, 150 ms to the first TTS sound. Real values depend on the model, the server and the network.",
    more: "Full explanation",
  },
};

export function VoiceDemo() {
  const { lang, ui } = useLang();
  const text = TEXTS[lang];
  const stage = useRef<HTMLDivElement>(null);
  const time = useRef(0);
  const [mode, setMode] = useState<Mode>("streaming");
  const [paused, setPaused] = useState(false);
  // Coarse clock for text; the playhead itself moves through a CSS variable.
  const [now, setNow] = useState(0);
  const timeline = useMemo(() => buildTimeline(mode), [mode]);

  useEffect(() => {
    const element = stage.current!;
    let frame = 0;
    let last = 0;
    let visible = false;

    const show = () => {
      const at = Math.min(time.current, AXIS);
      element.style.setProperty("--t", `${(at / AXIS) * 100}%`);
      setNow(Math.round(at / 40) * 40);
    };
    const tick = (stamp: number) => {
      frame = requestAnimationFrame(tick);
      time.current += Math.min(stamp - last, 60);
      last = stamp;
      if (time.current > AXIS + HOLD) time.current = 0;
      show();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !paused && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      time.current = AXIS;
      show();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [paused, mode]);

  function choose(next: Mode) {
    time.current = 0;
    setMode(next);
    setPaused(false);
  }

  const { speech, stt, llm, tts, reply, gap } = timeline;
  const waited = Math.min(Math.max(now - speech.end, 0), gap);

  return (
    <section className="bg-black text-white">
      <div className="container py-24 sm:py-36">
        <h2 className="max-w-[18ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
          {text.title}
        </h2>
        <p className="mt-4 max-w-[38rem] text-lg text-[#a1a1a6] sm:text-xl">
          {text.intro}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <div role="group" aria-label={text.mode} className="flex rounded-full bg-[#1c1c1e] p-1">
            {MODES.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => choose(value)}
                className={cn(
                  "h-11 rounded-full px-5 font-medium transition-colors",
                  mode === value ? "bg-white text-black" : "text-[#a1a1a6] hover:text-white",
                )}
              >
                {label[lang]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? ui.play : ui.pause}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/25 hover:bg-white/10"
          >
            {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="space-y-3 text-2xl font-semibold leading-snug tracking-[-0.02em] sm:text-4xl">
            <Words words={QUESTION[lang]} at={stt.words} now={now} />
            <Words words={ANSWER[lang]} at={llm.words} now={now} className="text-[#6bb8ff]" />
          </div>
          <p className="lg:text-right">
            <span className="block text-5xl font-semibold tabular-nums tracking-[-0.03em] sm:text-7xl">
              {(waited / 1000).toLocaleString(lang === "uz" ? "de" : "en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s
            </span>
            <span className="text-[#a1a1a6]">{text.silence}</span>
          </p>
        </div>

        <div
          ref={stage}
          aria-hidden
          className="relative mt-12"
          style={{ "--t": "0%" } as CSSProperties}
        >
          <div
            className="absolute inset-y-0 border-x border-white/25 bg-white/[0.06]"
            style={span(speech.end, reply.start)}
          />
          <Track name={text.voice}>
            <Wave start={speech.start} end={speech.end} seed={3} color="#ffffff" />
          </Track>
          <Track name={text.stt}>
            {stt.work.map((it) => (
              <Bar key={it.start} {...it} color="#ffffff" />
            ))}
          </Track>
          <Track name={text.llm}>
            <Bar {...llm.wait} color="#6bb8ff" outline />
            {llm.words.map((at) => (
              <Bar key={at} start={at} end={at + 44} color="#6bb8ff" />
            ))}
          </Track>
          <Track name={text.tts}>
            <Bar {...tts} color="#6bb8ff" outline />
            <Wave start={reply.start} end={reply.end} seed={11} color="#6bb8ff" />
          </Track>
          <div className="voice-playhead" />
        </div>

        <p className="mt-8 max-w-[60ch] text-sm leading-relaxed text-[#a1a1a6]">
          {text.note}{" "}
          <Link
            href={localize("/blog/ovozli-ai-qanday-ishlaydi", lang)}
            className="text-[#4aa8ff] hover:underline hover:underline-offset-4"
          >
            {text.more}
          </Link>
        </p>
      </div>
    </section>
  );
}

function Words({
  words,
  at,
  now,
  className,
}: {
  words: string[];
  at: number[];
  now: number;
  className?: string;
}) {
  return (
    <p className={className}>
      {words.map((word, i) => (
        <span
          key={word}
          className={cn(
            "transition-[opacity,filter] duration-300",
            now >= at[i] ? "opacity-100" : "opacity-20 blur-[2px]",
          )}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}

/** Everything inside is drawn twice: dimmed, and lit up to the playhead. */
function Track({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="relative h-20 border-t border-white/10 last-of-type:border-b sm:h-24">
      <span className="absolute left-0 top-2 z-10 text-sm font-medium text-[#a1a1a6]">{name}</span>
      <div className="absolute inset-0 opacity-20">{children}</div>
      <div className="voice-lit absolute inset-0">{children}</div>
    </div>
  );
}

function span(start: number, end: number): CSSProperties {
  return { left: `${(start / AXIS) * 100}%`, width: `${((end - start) / AXIS) * 100}%` };
}

function Bar({
  start,
  end,
  color,
  outline,
}: {
  start: number;
  end: number;
  color: string;
  outline?: boolean;
}) {
  return (
    <div
      className="absolute bottom-4 h-7 rounded-[4px]"
      style={{
        ...span(start, end),
        ...(outline ? { boxShadow: `inset 0 0 0 1.5px ${color}` } : { background: color }),
      }}
    />
  );
}

function Wave({
  start,
  end,
  seed,
  color,
}: {
  start: number;
  end: number;
  seed: number;
  color: string;
}) {
  const count = Math.round((end - start) / 32);
  return (
    <svg
      className="absolute bottom-1.5 h-12"
      style={span(start, end)}
      viewBox={`0 0 ${count} 40`}
      preserveAspectRatio="none"
    >
      {Array.from({ length: count }, (_, i) => {
        // Syllable-like bumps with small irregularities on top.
        const syllable = Math.abs(Math.sin(i * 0.33 + seed));
        const detail = 0.6 + 0.4 * Math.abs(Math.sin(i * 2.7 * seed));
        const height = (3 + 35 * syllable * detail).toFixed(1);
        return (
          <rect key={i} x={i + 0.2} y={20 - Number(height) / 2} width={0.6} height={height} fill={color} />
        );
      })}
    </svg>
  );
}
