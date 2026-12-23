import assert from "node:assert/strict";
import { test } from "node:test";
import { ANSWER, AXIS, buildTimeline, DELAYS, QUESTION } from "../lib/voice-timeline.ts";

test("streaming gap is the sum of the stages the user has to wait for", () => {
  const { gap } = buildTimeline("streaming");
  assert.equal(
    gap,
    DELAYS.endpointing + DELAYS.sttFinal + DELAYS.llmFirstWord +
      2 * DELAYS.llmNextWord + DELAYS.ttsFirstAudio,
  );
});

test("sequential mode waits for every stage to finish", () => {
  const it = buildTimeline("sequential");
  assert.ok(it.stt.work[0].start >= it.speech.end + DELAYS.endpointing);
  assert.equal(it.llm.wait.start, it.stt.work[0].end);
  assert.equal(it.tts.start, it.llm.words.at(-1));
  assert.ok(it.gap > buildTimeline("streaming").gap * 1.5);
});

test("both timelines fit the shared axis", () => {
  for (const mode of ["streaming", "sequential"] as const) {
    assert.ok(buildTimeline(mode).reply.end < AXIS);
  }
});

test("both languages share one timeline, so their words must line up", () => {
  const firstSentence = (words: string[]) => words.findIndex((it) => it.endsWith("."));
  assert.equal(QUESTION.en.length, QUESTION.uz.length);
  assert.equal(ANSWER.en.length, ANSWER.uz.length);
  assert.equal(firstSentence(ANSWER.en), firstSentence(ANSWER.uz));
});
