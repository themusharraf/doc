import assert from "node:assert/strict";
import { test } from "node:test";
import { createPace } from "../lib/frame-pace.ts";
import { biggest } from "../lib/spotlight.ts";

/** Runs a screen with a fixed refresh time and returns the drawn frames per second. */
function run(refresh: number, seconds: number, pace: ReturnType<typeof createPace>) {
  let drawn = 0;
  pace.start(0);
  for (let now = refresh; now <= seconds * 1000; now += refresh) if (pace.step(now) > 0) drawn++;
  return drawn / seconds;
}

test("a 60 Hz screen draws every frame and a 120 Hz screen every second one", () => {
  const calm = () => assert.fail("a smooth scene must keep its quality");
  assert.ok(Math.abs(run(1000 / 60, 5, createPace(calm)) - 60) < 1);
  assert.ok(Math.abs(run(1000 / 120, 5, createPace(calm)) - 60) < 1);
});

test("a slow scene gets lighter first and drops to 30 frames only when nothing is left", () => {
  let steps = 3;
  const pace = createPace(() => steps > 0 && steps-- > 0);
  run(1000 / 40, 5, pace);
  assert.equal(steps, 0);
  assert.ok(run(1000 / 60, 5, pace) <= 31);
});

test("one long pause is not a slow scene", () => {
  const pace = createPace(() => assert.fail("a pause must not lower the quality"));
  pace.start(0);
  assert.equal(pace.step(5000), 5000);
  run(1000 / 60, 1, pace);
});

test("only the scene that takes the most space may run", () => {
  assert.equal(biggest([0, 0]), -1);
  assert.equal(biggest([200, 700, 0]), 1);
  assert.equal(biggest([400, 400]), 0);
});
