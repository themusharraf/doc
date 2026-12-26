"use client";

import { MicIcon, MicOffIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { useNear } from "@/components/gl/use-near";
import { cn } from "@/lib/utils";
import { type Microphone, openMicrophone } from "./microphone";

const JourneyCanvas = dynamic(() => import("./canvas").then((it) => it.JourneyCanvas), { ssr: false });

const STAGES = [
  {
    name: { uz: "Ovoz", en: "Voice" },
    title: { uz: "Siz gapirasiz.", en: "You speak." },
    text: {
      uz: "Mikrofon ovozni raqamlarga aylantiradi. Nutq modellari odatda sekundiga 16 000 ta oʻlchov bilan ishlaydi.",
      en: "The microphone turns sound into numbers. Speech models usually work with 16,000 samples a second.",
    },
  },
  {
    name: { uz: "Matn", en: "Text" },
    title: { uz: "Ovoz matnga aylanadi.", en: "Sound becomes text." },
    text: {
      uz: "Nutqni tanish modeli (STT) toʻlqindan soʻzlarni ajratib oladi, siz hali gapirib turganingizda ham.",
      en: "A speech recognition model (STT) picks words out of the wave, even while you are still talking.",
    },
  },
  {
    name: { uz: "Fikr", en: "Thought" },
    title: { uz: "AI javobni hisoblaydi.", en: "AI computes an answer." },
    text: {
      uz: "Til modeli (LLM) savolni oʻqiydi va javobni soʻzma-soʻz, har safar keyingisini tanlab yozadi.",
      en: "A language model (LLM) reads the question and writes the answer word by word, choosing the next one each time.",
    },
  },
  {
    name: { uz: "Javob", en: "Answer" },
    title: { uz: "Javob tayyor.", en: "The answer is ready." },
    text: {
      uz: "Birinchi gap tugashi bilan u ovozga yuboriladi. Qolganini kutish shart emas.",
      en: "The first sentence goes to speech as soon as it is complete. There is no need to wait for the rest.",
    },
  },
  {
    name: { uz: "Nutq", en: "Speech" },
    title: { uz: "AI gapiradi.", en: "AI speaks." },
    text: {
      uz: "Nutq yaratish modeli (TTS) matnga ohang va pauza qoʻshib, oʻzbekcha ovozga aylantiradi.",
      en: "A speech synthesis model (TTS) adds melody and pauses to the text and turns it into a voice.",
    },
  },
];

const TEXTS = {
  uz: {
    title: "Ovozli AI qanday ishlaydi",
    turnOn: "Oʻz ovozingizni koʻring",
    turnOff: "Mikrofonni oʻchirish",
    denied: "Mikrofon ochilmadi. Brauzer sozlamalarida ruxsat bering va qayta bosing.",
    on: "Gapiring, toʻlqin ovozingizga javob beradi.",
    off: "Ovozingiz yozib olinmaydi va hech qayerga yuborilmaydi.",
  },
  en: {
    title: "How voice AI works",
    turnOn: "See your own voice",
    turnOff: "Turn off the microphone",
    denied: "The microphone did not open. Allow it in the browser settings and press again.",
    on: "Speak, the wave answers to your voice.",
    off: "Your voice is not recorded and is not sent anywhere.",
  },
};

export function VoiceJourney() {
  const { lang } = useLang();
  const texts = TEXTS[lang];
  const track = useRef<HTMLElement>(null);
  const near = useNear(track);
  const [stage, setStage] = useState(0);
  const microphone = useRef<Microphone>(null);
  const [voice, setVoice] = useState<"off" | "asking" | "on" | "denied">("off");

  function mute() {
    microphone.current?.stop();
    microphone.current = null;
    setVoice("off");
  }

  async function toggleVoice() {
    if (microphone.current) return mute();
    setVoice("asking");
    try {
      microphone.current = await openMicrophone();
      setVoice("on");
    } catch (error) {
      console.warn("Microphone is not available", error);
      setVoice("denied");
    }
  }

  // Never listen when the scene is out of sight.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && microphone.current) mute();
    });
    observer.observe(track.current!);
    return () => {
      observer.disconnect();
      microphone.current?.stop();
      microphone.current = null;
    };
  }, []);

  const speaks = stage === 0 || stage === STAGES.length - 1;

  return (
    <section ref={track} className="relative h-[480svh] bg-background text-white">
      <h2 className="sr-only">{texts.title}</h2>
      <div className="sticky top-0 h-svh overflow-hidden bg-background">
        {near && <JourneyCanvas lang={lang} track={track} microphone={microphone} onStage={setStage} />}
        <div className="absolute inset-x-0 bottom-0 h-[45svh] pointer-events-none bg-gradient-to-t from-background via-background/75 to-transparent" />
        <ol className="absolute inset-x-0 bottom-[22svh] sm:bottom-[17svh] mx-auto grid max-w-2xl px-6 text-center">
          {STAGES.map((it, i) => (
            <li
              key={it.name.en}
              className={cn(
                "col-start-1 row-start-1 transition duration-500 motion-reduce:transition-none",
                i === stage ? "opacity-100" : "opacity-0 blur-md",
                i < stage && "-translate-y-6",
                i > stage && "translate-y-6",
              )}
            >
              <h3 className="text-balance text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                {it.title[lang]}
              </h3>
              <p className="mx-auto mt-3 max-w-[34rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                {it.text[lang]}
              </p>
            </li>
          ))}
        </ol>
        <div
          className={cn(
            "absolute inset-x-0 bottom-[4svh] px-6 text-center transition duration-300 motion-reduce:hidden",
            !speaks && voice !== "on" && "invisible opacity-0",
          )}
        >
          <button
            type="button"
            onClick={toggleVoice}
            disabled={voice === "asking"}
            className={cn(
              "inline-flex h-12 items-center gap-2.5 rounded-full px-6 font-medium transition-colors",
              voice === "on"
                ? "bg-card text-white hover:bg-accent"
                : "bg-white text-black hover:bg-[#d2d2d7]",
            )}
          >
            {voice === "on" ? <MicOffIcon className="h-5 w-5" /> : <MicIcon className="h-5 w-5" />}
            {voice === "on" ? texts.turnOff : texts.turnOn}
          </button>
          <p role="status" className="mt-2.5 text-sm text-muted-foreground">
            {voice === "denied"
              ? texts.denied
              : voice === "on"
                ? texts.on
                : texts.off}
          </p>
        </div>
        <div aria-hidden className="absolute inset-x-0 top-20 flex justify-center gap-5 text-sm sm:gap-8">
          {STAGES.map((it, i) => (
            <span
              key={it.name.en}
              className={cn(
                "transition-colors duration-300",
                i === stage ? "font-medium text-white" : "text-muted-foreground",
              )}
            >
              {it.name[lang]}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
