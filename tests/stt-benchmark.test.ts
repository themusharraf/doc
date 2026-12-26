import assert from "node:assert/strict";
import { test } from "node:test";
import { decoderPasses, ERRORS, UPDATES } from "../lib/stt-benchmark.ts";

test("decoding from scratch writes every word of every update", () => {
  assert.equal(decoderPasses(UPDATES.uz, "scratch").length, 1 + 2 + 3 + 4 + 5 + 6 + 6);
});

test("verification checks the old text once and writes only what changed", () => {
  const passes = decoderPasses(UPDATES.uz, "verify");
  assert.equal(passes.length, 13);
  // "besh" became "beshda": two words are kept, two are written.
  assert.deepEqual(
    passes.filter((it) => it.update === 3),
    [
      { update: 3, kind: "check", words: [0, 1] },
      { update: 3, kind: "write", words: [2] },
      { update: 3, kind: "write", words: [3] },
    ],
  );
  // The final text is the same as the last partial one: a single check.
  assert.deepEqual(passes.at(-1), { update: 6, kind: "check", words: [0, 1, 2, 3, 4, 5] });
});

test("both languages show the same amount of work", () => {
  for (const mode of ["scratch", "verify"] as const) {
    assert.equal(decoderPasses(UPDATES.en, mode).length, decoderPasses(UPDATES.uz, mode).length);
  }
});

test("error types add up to all errors", () => {
  assert.equal(ERRORS.reduce((sum, it) => sum + it.value, 0), 187 + 10 + 60);
});
