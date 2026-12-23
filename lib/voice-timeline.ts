import type { Lang } from "./i18n";

// One question and answer of a voice assistant, in milliseconds. The delays are
// example values inside the ranges published by voice AI vendors in 2025-2026.

export const DELAYS = {
  /** Silence needed to decide that the user has finished. */
  endpointing: 300,
  /** Last correction of a transcript that was streamed during speech. */
  sttFinal: 100,
  /** Transcribing the whole recording at once. */
  sttBatch: 500,
  llmFirstWord: 400,
  llmNextWord: 60,
  ttsFirstAudio: 150,
  /** Synthesising the whole answer before playing it. */
  ttsBatch: 700,
} as const;

/** Both languages have the same number of words, so the timing is the same too. */
export const QUESTION: Record<Lang, string[]> = {
  uz: ["Ertaga", "uchrashuvim", "bormi?"],
  en: ["Any", "meetings", "tomorrow?"],
};
export const ANSWER: Record<Lang, string[]> = {
  uz: ["Ha,", "soat", "beshda.", "Eslatib", "qoʻyaymi?"],
  en: ["Yes,", "at", "five.", "Remind", "you?"],
};
const SPEECH = 1600;
const REPLY = 2000;

export type Mode = "streaming" | "sequential";
type Span = { start: number; end: number };

export type Timeline = {
  speech: Span;
  /** Recognised words; in sequential mode they all appear at the end. */
  stt: { work: Span[]; words: number[] };
  llm: { wait: Span; words: number[] };
  tts: Span;
  reply: Span;
  /** Silence the user hears between the question and the answer. */
  gap: number;
};

export function buildTimeline(mode: Mode): Timeline {
  const streaming = mode === "streaming";
  const turnEnd = SPEECH + DELAYS.endpointing;
  const wordLength = SPEECH / QUESTION.uz.length;

  const sttEnd = turnEnd + (streaming ? DELAYS.sttFinal : DELAYS.sttBatch);
  const stt = streaming
    ? {
        work: [{ start: wordLength * 0.5, end: sttEnd }],
        words: QUESTION.uz.map((_, i) => wordLength * (i + 1) + 80),
      }
    : {
        work: [{ start: turnEnd, end: sttEnd }],
        words: QUESTION.uz.map(() => sttEnd),
      };

  const firstWord = sttEnd + DELAYS.llmFirstWord;
  const llmWords = ANSWER.uz.map((_, i) => firstWord + i * DELAYS.llmNextWord);

  // Streaming speech starts as soon as the first sentence is complete.
  const firstSentence = ANSWER.uz.findIndex((it) => /[.!?]$/.test(it));
  const ttsStart = llmWords[streaming ? firstSentence : ANSWER.uz.length - 1];
  const replyStart = ttsStart + (streaming ? DELAYS.ttsFirstAudio : DELAYS.ttsBatch);

  return {
    speech: { start: 0, end: SPEECH },
    stt,
    llm: { wait: { start: sttEnd, end: firstWord }, words: llmWords },
    tts: { start: ttsStart, end: replyStart },
    reply: { start: replyStart, end: replyStart + REPLY },
    gap: replyStart - SPEECH,
  };
}

/** Shared time axis, so that both modes can be compared by eye. */
export const AXIS = buildTimeline("sequential").reply.end + 60;
