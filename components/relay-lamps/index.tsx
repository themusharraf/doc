"use client";

import { useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { VisualFrame } from "@/components/visuals/frame";
import { AFTER, BEFORE, bits, frame, hex, press, type Relay, STUCK, TABLES } from "@/lib/relay";
import { cn } from "@/lib/utils";

const LAMPS = {
  uz: {
    title: "Oltita stol, bitta port",
    summary: "Stolni bosing: dastur chirogʻiga teskari buyruq yuboradi. Avval xato holatda, keyin tuzatilganida sinab koʻring.",
    down: "DTR va RTS oʻchiq",
    up: "DTR va RTS yoqilgan",
    port: "Port qanday ochilgan",
    table: "stol",
    on: "yoniq",
    off: "oʻchiq",
    parts: ["boshi", "buyruq", "stol", "oxiri"],
    idle: "Hali buyruq yuborilmadi.",
    sent: (table: number, on: boolean) => `${table}-stolga “${on ? "yoq" : "oʻchir"}” ketdi, 4 bayt yozildi.`,
    obeyed: "Rele bajardi.",
    ignored: "Xato yoʻq, chiroq ham oʻzgarmadi.",
    note: "Boshlangʻich holat klubdagidek: 1–5-chiroqlar yonib qolgan, 6-chiroq oʻchiq. Tuzatilgan holatda men 1- va 6-stolni skript bilan sinadim, qolganlarini dasturning oʻzida.",
  },
  en: {
    title: "Six tables, one port",
    summary: "Press a table: the app sends the opposite command to its lamp. Try the broken state first, then the fixed one.",
    down: "DTR and RTS down",
    up: "DTR and RTS up",
    port: "How the port was opened",
    table: "Table",
    on: "on",
    off: "off",
    parts: ["start", "command", "table", "end"],
    idle: "No command sent yet.",
    sent: (table: number, on: boolean) => `“${on ? "On" : "Off"}” went to table ${table}, 4 bytes written.`,
    obeyed: "The relay obeyed.",
    ignored: "No error, and no change in the lamp.",
    note: "It starts as it was in the club: lamps 1–5 stuck on, lamp 6 dark. In the fixed state I tested tables 1 and 6 with a script and the rest in the app itself.",
  },
};

/** The club in small: the reader sends the real frames with the port opened wrong and right. */
export function RelayLamps() {
  const { lang } = useLang();
  const text = LAMPS[lang];
  const [relay, setRelay] = useState<Relay>({ heard: false, lit: STUCK });
  const { last } = relay;
  const bytes = last?.bytes ?? frame(1, false);
  return (
    <VisualFrame title={text.title} summary={text.summary} note={text.note}>
      <div role="group" aria-label={text.port} className="grid gap-1 rounded-2xl border bg-background/60 p-1 sm:grid-cols-2">
        {[false, true].map((heard) => (
          <button
            key={String(heard)}
            type="button"
            aria-pressed={relay.heard === heard}
            onClick={() => setRelay({ heard, lit: STUCK })}
            className={cn(
              "h-11 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              relay.heard === heard && (heard ? "bg-primary text-primary-foreground hover:text-primary-foreground" : "bg-[#ffb454] text-black hover:text-black"),
            )}
          >
            {heard ? text.up : text.down}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TABLES.map((table) => {
          const lit = relay.lit.includes(table);
          return (
            <button
              key={table}
              type="button"
              aria-pressed={lit}
              onClick={() => setRelay((it) => press(it, table))}
              className="group rounded-2xl border bg-[#050814] p-3 text-left transition-colors hover:border-primary/60"
            >
              <PoolTable lit={lit} />
              <span className="mt-2 flex items-baseline justify-between text-sm">
                <span className="font-medium">{lang === "uz" ? `${table}-${text.table}` : `${text.table} ${table}`}</span>
                <span className={lit ? "text-[#ffd27a]" : "text-muted-foreground"}>{lit ? text.on : text.off}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid items-center gap-4 sm:grid-cols-[auto_1fr] sm:gap-6">
        <dl className="grid grid-cols-4 gap-1.5 font-mono">
          {bytes.map((byte, i) => (
            <div key={i} className="flex flex-col-reverse items-center gap-1">
              <dt className="font-sans text-xs text-muted-foreground">{text.parts[i]}</dt>
              <dd
                className={cn(
                  "w-full min-w-14 rounded-lg border py-2 text-center text-lg",
                  !last && "text-muted-foreground",
                  last && (i === 1 || i === 2) && "border-primary/60 text-primary",
                )}
              >
                {hex(byte)}
              </dd>
            </div>
          ))}
        </dl>
        <p aria-live="polite" className="min-h-12 text-sm leading-relaxed">
          {last ? text.sent(last.table, last.on) : text.idle}
          {last && (
            <span className={cn("block font-medium", last.obeyed ? "text-primary" : "text-[#ffb454]")}>
              {last.obeyed ? text.obeyed : text.ignored}
            </span>
          )}
        </p>
      </div>
    </VisualFrame>
  );
}

const POCKETS = [[10, 40], [60, 38], [110, 40], [10, 84], [60, 86], [110, 84]];

/** A table from above, with its lamp over it. */
function PoolTable({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 120 94" aria-hidden className="w-full">
      <path d="M46 14h28l34 74H12z" fill="#ffd27a" className={cn("transition-opacity duration-300", lit ? "opacity-20" : "opacity-0")} />
      <rect x="4" y="34" width="112" height="56" rx="8" fill="#4a2f22" />
      <rect x="10" y="40" width="100" height="44" rx="3" className="transition-[fill] duration-300" fill={lit ? "#18a37c" : "#0c3a35"} />
      <ellipse cx="60" cy="62" rx="42" ry="17" fill="#fff1c9" className={cn("transition-opacity duration-300", lit ? "opacity-25" : "opacity-0")} />
      {POCKETS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill="#03050c" />)}
      <g className={cn("transition-opacity duration-300", lit ? "opacity-100" : "opacity-40")}>
        <circle cx="36" cy="62" r="3" fill="#ffffff" />
        <circle cx="76" cy="62" r="3" fill="#ff6961" />
        <circle cx="82" cy="58.5" r="3" fill="#ffd60a" />
        <circle cx="82" cy="65.5" r="3" fill="#a996ff" />
      </g>
      <path d="M60 0v6" stroke="#5b6a8c" strokeWidth="1.5" />
      <path d="M50 6h20l5 9H45z" className="transition-[fill] duration-300" fill={lit ? "#ffd27a" : "#2a3350"} />
    </svg>
  );
}

const PORT = {
  uz: {
    title: "Hal qilgan ikki bit",
    summary: "Windows port sozlamasini DCB tuzilmasida saqlaydi. Bayroqlarning quyi 16 biti xatodan oldin va keyin.",
    before: "Oldin",
    after: "Keyin",
    names: { 0: "fBinary: Windows talab qiladi", 4: "fDtrControl = 1: DTR yoqilgan", 12: "fRtsControl = 1: RTS yoqilgan" },
    note: "Bitta bit oʻz joyida qoldi, ikkitasi qoʻshildi. DTR va RTS maydonlarining har biri ikki bitdan iborat, bu yerda ularning quyi biti yonadi.",
  },
  en: {
    title: "The two bits that mattered",
    summary: "Windows keeps the settings of a port in the DCB structure. The low 16 bits of its flags before and after the fix.",
    before: "Before",
    after: "After",
    names: { 0: "fBinary: required by Windows", 4: "fDtrControl = 1: DTR up", 12: "fRtsControl = 1: RTS up" },
    note: "One bit stayed and two were added. The DTR and RTS fields are two bits wide each; here the low bit of each is set.",
  },
};

/** The flags of the port, bit by bit. */
export function PortFlags() {
  const { lang } = useLang();
  const text = PORT[lang];
  return (
    <VisualFrame title={text.title} summary={text.summary} note={text.note}>
      <div className="space-y-6">
        {[{ label: text.before, value: BEFORE }, { label: text.after, value: AFTER }].map(({ label, value }) => (
          <div key={label}>
            <p className="mb-2 flex items-baseline justify-between text-sm">
              <span className="font-medium">{label}</span>
              <code className="text-primary">0x{hex(value, 4)}</code>
            </p>
            <div className="grid grid-cols-8 gap-1 font-mono sm:grid-cols-[repeat(16,minmax(0,1fr))]">
              {bits(value).map((bit, i) => (
                <span
                  key={i}
                  className={cn(
                    "rounded-md border py-1.5 text-center text-sm text-muted-foreground",
                    bit === 1 && "border-primary bg-primary/15 font-semibold text-primary",
                  )}
                >
                  {bit}
                  <span aria-hidden className="block text-[10px] font-normal text-muted-foreground">{15 - i}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
        <dl className="space-y-1.5 text-sm">
          {Object.entries(text.names).map(([bit, name]) => (
            <div key={bit} className="flex gap-3">
              <dt className="w-8 shrink-0 text-right font-mono text-primary">{bit}</dt>
              <dd>{name}</dd>
            </div>
          ))}
        </dl>
      </div>
    </VisualFrame>
  );
}
