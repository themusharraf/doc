import assert from "node:assert/strict";
import { test } from "node:test";
import { fromPixels, network, orb, voice } from "../lib/particle-shapes.ts";

const COUNT = 5000;

test("every shape has the same number of finite points, sorted left to right", () => {
  for (const aspect of [0.46, 1.78]) {
    const clouds = [
      voice(COUNT, aspect),
      fromPixels([[0, 0], [0.5, 0.1]], COUNT, aspect, 1),
      network(COUNT, aspect),
      orb(COUNT),
    ];
    for (const cloud of clouds) {
      assert.equal(cloud.length, COUNT * 3);
      assert.ok(cloud.every(Number.isFinite));
      for (let i = 3; i < cloud.length; i += 3) assert.ok(cloud[i] >= cloud[i - 3]);
    }
  }
});

test("the network fits narrow screens", () => {
  const cloud = network(COUNT, 0.46);
  for (let i = 0; i < cloud.length; i += 3) assert.ok(Math.abs(cloud[i]) < 0.46);
});

test("text points keep their exact place", () => {
  const cloud = fromPixels([[0.25, 0.5]], 1, 1, 1);
  assert.deepEqual([...cloud], [0.25, 0.5, 0]);
});
