import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_QUEUE, TrafficSim } from "../lib/traffic-sim.ts";

// Deterministic generator so that runs are repeatable.
function seeded(seed = 7) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function run(sim: TrafficSim, seconds: number) {
  for (let i = 0; i < seconds * 60; i++) sim.step(1 / 60);
}

test("three servers handle the default load without errors", () => {
  const sim = new TrafficSim(50, seeded());
  run(sim, 60);
  const stats = sim.stats();
  assert.equal(stats.errorRate, 0);
  assert.ok(stats.throughput > 30 && stats.throughput < 75);
  assert.ok(stats.p95! >= 30);
});

test("no traffic reaches a stopped server", () => {
  const sim = new TrafficSim(50, seeded());
  run(sim, 5);
  sim.toggle(1);
  run(sim, 5);
  assert.equal(sim.servers[1].working, null);
  assert.equal(sim.servers[1].queue.length, 0);
  assert.equal(sim.stats().up, 2);
  assert.ok(sim.stats().throughput > 0);
});

test("one server under the default load overflows and rejects requests", () => {
  const sim = new TrafficSim(50, seeded());
  sim.toggle(0);
  sim.toggle(1);
  run(sim, 40);
  const stats = sim.stats();
  assert.ok(stats.errorRate > 0);
  assert.ok(stats.queued <= MAX_QUEUE + 1);
  assert.ok(stats.p95! > 100);
});

test("everything fails when all servers are down, and recovers afterwards", () => {
  const sim = new TrafficSim(50, seeded());
  [0, 1, 2].forEach((i) => sim.toggle(i));
  run(sim, 10);
  assert.equal(sim.stats().errorRate, 1);
  assert.equal(sim.stats().p95, null);
  [0, 1, 2].forEach((i) => sim.toggle(i));
  run(sim, 20);
  assert.equal(sim.stats().errorRate, 0);
});
