import assert from "node:assert/strict";
import { test } from "node:test";
import { AFTER, BEFORE, bits, frame, hex, press, STUCK } from "../lib/relay.ts";

test("the frame is the one the Arduino understands", () => {
  assert.deepEqual(frame(6, true), [0xaa, 0x01, 6, 0x55]);
  assert.deepEqual(frame(1, false), [0xaa, 0x02, 1, 0x55]);
});

test("with the lines down a command is sent and nothing changes", () => {
  const after = press({ heard: false, lit: STUCK }, 1);
  assert.deepEqual(after.lit, STUCK);
  assert.deepEqual(after.last, { bytes: [0xaa, 2, 1, 0x55], table: 1, on: false, obeyed: false });
});

test("with the lines up a lamp goes off and on again", () => {
  const off = press({ heard: true, lit: STUCK }, 1);
  assert.deepEqual(off.lit, [2, 3, 4, 5]);
  assert.deepEqual(press(off, 1).lit, STUCK);
  assert.deepEqual(press(off, 6).lit, [2, 3, 4, 5, 6]);
});

test("the flags are those of the article", () => {
  assert.equal(hex(BEFORE, 4), "0001");
  assert.equal(hex(AFTER, 4), "1011");
  assert.equal(AFTER, 4113);
  assert.deepEqual(bits(AFTER).flatMap((bit, i) => (bit ? [15 - i] : [])), [12, 4, 0]);
});
