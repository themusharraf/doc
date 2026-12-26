import assert from "node:assert/strict";
import { test } from "node:test";
import { formatNumber, LABS } from "../lib/visuals/labs.ts";

const run = (name: string, values: Record<string, number>) => LABS[name].run(values);
const shown = (name: string, values: Record<string, number>) => run(name, values).rows.map((it) => it.value.en);

for (const [name, lab] of Object.entries(LABS)) {
  test(`lab ${name}: every position of the sliders gives a readable result`, () => {
    // The ends, the start and the middle of every slider, in all combinations.
    let all: Record<string, number>[] = [{}];
    for (const it of lab.inputs) {
      assert.ok(it.start >= it.min && it.start <= it.max, it.id);
      const middle = it.min + Math.round((it.max - it.min) / it.step / 2) * it.step;
      all = all.flatMap((values) => [it.min, it.start, middle, it.max].map((value) => ({ ...values, [it.id]: value })));
    }
    for (const values of all) {
      const { rows, verdict } = lab.run(values);
      for (const row of rows) {
        const place = `${JSON.stringify(values)} ${row.name.en}`;
        assert.ok(row.share >= 0 && row.share <= 1.0001, `${place}: ${row.share}`);
        for (const text of Object.values(row.value)) assert.doesNotMatch(text, /NaN|Infinity/, place);
      }
      for (const text of Object.values(verdict)) assert.doesNotMatch(text, /NaN|Infinity|undefined/, JSON.stringify(values));
    }
  });
}

test("labs agree with the numbers in the articles", () => {
  assert.deepEqual(shown("key-exchange", { browser: 6, server: 15 }), ["8", "19", "2", "2"]);
  assert.equal(shown("little-law", { rate: 200, time: 150, capacity: 40 })[0], "30.0");
  assert.deepEqual(shown("memory-speed", { speed: 5600, channels: 2, cl: 36 }), ["89.6 GB/s", "12.9 ns"]);
  assert.equal(shown("token-speed", { params: 8, bits: 16 })[1], "209 tokens/s");
  assert.deepEqual(shown("temperature", { heat: 2 }), ["55%", "33%", "12%"]);
  assert.equal(shown("write-amplification", { valid: 80 })[1], "5.0 GB");
  assert.equal(shown("wer", { words: 20, replaced: 1, missing: 0, extra: 0 })[1], "5.0%");
  assert.equal(shown("real-time-factor", { sound: 10, work: 2 })[2], "0.20");
  assert.equal(shown("round-trips", { rtt: 100 })[1], "300 ms, 3 RTT");
  assert.equal(shown("amdahl", { cores: 128, serial: 10 })[2], "10.0×");
});

test("the key exchange admits when the key equals a public value by chance", () => {
  const verdict = (browser: number, server: number) => run("key-exchange", { browser, server }).verdict.en;
  assert.match(verdict(11, 15), /by chance/);
  assert.match(verdict(6, 15), /never crossed/);
});

test("numbers follow the language", () => {
  assert.equal(formatNumber(16896.25, 1, "en"), "16,896.3");
  assert.equal(formatNumber(5600, 0, "uz"), "5600");
  assert.equal(formatNumber(16896.25, 1, "uz"), "16\u00a0896,3");
});
