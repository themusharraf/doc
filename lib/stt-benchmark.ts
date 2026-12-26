import type { Lang, Text } from "./i18n";

/**
 * Measured on Google Colab (Tesla T4, float16, greedy) on 26-27 December 2026
 * with Kotib/uzbek_stt_v1 and Google FLEURS recordings.
 */

/** Seconds for one live update: the same GPU, model and three recordings. */
export const LATENCY: { label: Text; before: number; after: number }[] = [
  { label: { uz: "Odatdagi (P50)", en: "Typical (P50)" }, before: 0.75, after: 0.35 },
  { label: { uz: "Sekin holat (P95)", en: "Slow case (P95)" }, before: 1.24, after: 0.67 },
  { label: { uz: "Eng yomoni", en: "Worst" }, before: 1.58, after: 0.74 },
  { label: { uz: "Yakuniy matn (P50)", en: "Final text (P50)" }, before: 1.15, after: 0.13 },
];

/** Word error rate, percent; `range` is the 95% interval. */
export const ACCURACY: { label: Text; value: number; range?: [number, number] }[] = [
  { label: { uz: "8 ta yozuv", en: "8 recordings" }, value: 25.4 },
  { label: { uz: "100 ta yozuv", en: "100 recordings" }, value: 15.3, range: [11.6, 19.7] },
  { label: { uz: "Shundan raqamsiz 86 tasi", en: "The 86 of them without digits" }, value: 9.5 },
];

/** The 257 word errors of the 100 recordings. */
export const ERRORS: { label: Text; value: number }[] = [
  { label: { uz: "Yaqin yozuv: boʻlishi → boʻlish", en: "Close spelling: boʻlishi → boʻlish" }, value: 89 },
  { label: { uz: "Boshqa soʻz", en: "A different word" }, value: 68 },
  { label: { uz: "Ortiqcha soʻz", en: "An extra word" }, value: 60 },
  { label: { uz: "Raqam: 100 → yuz", en: "A number: 100 → yuz" }, value: 30 },
  { label: { uz: "Tushib qolgan soʻz", en: "A missing word" }, value: 10 },
];

/** Word error rate of ten minutes of speech cut every 12 seconds, by overlap. */
export const CUTS: { label: Text; value: number; lost?: number }[] = [
  { label: { uz: "Kesilmagan", en: "Not cut" }, value: 8.6 },
  { label: { uz: "Takror 0 s", en: "Overlap 0 s" }, value: 13.2, lost: 1 },
  { label: { uz: "Takror 1 s", en: "Overlap 1 s" }, value: 11.2, lost: 0 },
  { label: { uz: "Takror 2 s", en: "Overlap 2 s" }, value: 12.6, lost: 12 },
];

/** Median delay of live text in the first and second half of a minute, by users on one GPU. */
export const USERS: { users: number; first: number; second: number; busy: number }[] = [
  { users: 1, first: 0.75, second: 0.74, busy: 53 },
  { users: 2, first: 0.82, second: 0.79, busy: 89 },
  { users: 3, first: 1.17, second: 1.26, busy: 98 },
  { users: 4, first: 2.28, second: 2.67, busy: 99 },
];

/** Live text of one utterance, update by update. The last update is the final text. */
export const UPDATES: Record<Lang, string[][]> = {
  uz: grow(["ertaga", "soat", "beshda", "kelaman", "kutib", "turing"], "besh"),
  en: grow(["see", "you", "tomorrow", "at", "five", "please"], "to"),
};

/** The third word is first heard only in part, as happens at the edge of live audio. */
function grow(words: string[], heard: string) {
  const updates = words.map((_, i) => words.slice(0, i + 1));
  updates[2] = [...words.slice(0, 2), heard];
  return [...updates, words];
}

export type Pass = { update: number; kind: "write" | "check"; words: number[] };

/**
 * Decoder passes for all updates. "scratch" writes every word again, one pass each;
 * "verify" checks the words that did not change in a single pass and writes only the rest.
 */
export function decoderPasses(updates: string[][], mode: "scratch" | "verify"): Pass[] {
  return updates.flatMap((words, update) => {
    const previous = mode === "verify" && update > 0 ? updates[update - 1] : [];
    let kept = 0;
    while (kept < previous.length && previous[kept] === words[kept]) kept++;
    const passes: Pass[] = previous.length
      ? [{ update, kind: "check", words: words.slice(0, kept).map((_, i) => i) }]
      : [];
    for (let i = kept; i < words.length; i++) passes.push({ update, kind: "write", words: [i] });
    return passes;
  });
}
