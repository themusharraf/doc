import assert from "node:assert/strict";
import { test } from "node:test";
import { LAYER_COUNT, poseAt } from "../lib/server-pose.ts";

test("layers never touch or change order while scrolling", () => {
  for (let p = 0; p <= LAYER_COUNT; p += 0.05) {
    const { y } = poseAt(p);
    for (let i = 1; i < y.length; i++) {
      assert.ok(y[i - 1] - y[i] > 0.26, `layers ${i - 1} and ${i} at ${p}`);
    }
  }
});

test("each stop lights exactly one layer", () => {
  for (let stop = 1; stop <= LAYER_COUNT; stop++) {
    const { focus } = poseAt(stop);
    assert.deepEqual(focus.map(Math.round), focus.map((_, i) => Number(i === stop - 1)));
  }
});

test("scrolling past either end keeps the last pose", () => {
  assert.deepEqual(poseAt(-1), poseAt(0));
  assert.deepEqual(poseAt(9), poseAt(LAYER_COUNT));
});
