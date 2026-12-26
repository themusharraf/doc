import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { SYSTEM_PARTS } from "../lib/site.ts";
import { createCamera, fitDistance, NODE_HALF, placeNodes, route } from "../lib/system-layout.ts";
import { SYSTEMS } from "../lib/systems.ts";
import { TOPIC_REVIEWS } from "../lib/topics.ts";
import { HEROES } from "../lib/visuals/scenes.ts";
import { toneLight, ZONES, type Zone } from "../lib/zones.ts";

const files = (folder: string) =>
  readdirSync(new URL(`../contents/${folder}`, import.meta.url)).filter((it) => it.endsWith(".mdx")).sort();

test("every article exists in Uzbek and English", () => {
  for (const folder of ["tizim", "blogs", "docs", "blockchains"]) {
    assert.deepEqual(files(folder), files(`en/${folder}`), folder);
  }
});

test("translations keep the date, topic and authors", () => {
  const meta = (path: string) =>
    readFileSync(new URL(`../contents/${path}`, import.meta.url), "utf8")
      .split("---")[1]
      .split("\n")
      .filter((line) => !/^(title|description):/.test(line));
  for (const folder of ["tizim", "blogs", "docs", "blockchains"]) {
    for (const file of files(folder)) {
      assert.deepEqual(meta(`${folder}/${file}`), meta(`en/${folder}/${file}`), file);
    }
  }
});

test("every article of the System section has a diagram and a place in the order", () => {
  const slugs = files("tizim").map((it) => it.replace(".mdx", ""));
  assert.deepEqual(SYSTEM_PARTS.flatMap((it) => it.articles).sort(), slugs);
  assert.deepEqual(Object.keys(SYSTEMS).filter((it) => it !== "map").sort(), slugs);
  const linked = Object.values(SYSTEMS.map.nodes).map((it) => it.article);
  assert.deepEqual(linked.sort(), slugs);
});

test("every topic has a review and a cover, and its article uses that cover", () => {
  const slugs = files("tizim").map((it) => it.replace(".mdx", ""));
  assert.deepEqual(Object.keys(TOPIC_REVIEWS).sort(), slugs);
  for (const slug of slugs) {
    assert.ok(slug in HEROES, slug);
    assert.match(readFileSync(new URL(`../contents/tizim/${slug}.mdx`, import.meta.url), "utf8"), new RegExp(`^hero: ${slug}$`, "m"));
  }
});

test("the map visits every zone, and tones differ inside a zone", () => {
  assert.deepEqual(SYSTEMS.map.steps.map((it) => it.zone), Object.keys(ZONES));
  for (const zone of Object.keys(ZONES) as Zone[]) {
    const tones = (["ask", "reply", "fail"] as const).map((it) => toneLight(it, zone).join());
    assert.equal(new Set(tones).size, 3, zone);
  }
});

for (const [name, system] of Object.entries(SYSTEMS)) {
  test(`${name}: signals follow existing links`, () => {
    const links = new Set(system.links.flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`]));
    for (const step of system.steps) {
      assert.ok(step.flows.length + (step.busy?.length ?? 0) > 0, step.title.en);
      for (const id of step.busy ?? []) assert.ok(id in system.nodes, id);
      for (const { path } of step.flows) {
        for (let i = 1; i < path.length; i++) {
          assert.ok(links.has(`${path[i - 1]} ${path[i]}`), `${path[i - 1]} -> ${path[i]}`);
        }
      }
    }
  });

  test(`${name}: links do not run under other nodes, everything fits`, () => {
    const ids = Object.keys(system.nodes);
    for (const tall of [false, true]) {
      const points = placeNodes(Object.values(system.nodes), tall);
      for (const [from, to, shape] of system.links) {
        const line = route(points[ids.indexOf(from)], points[ids.indexOf(to)], tall, shape === "corner");
        points.forEach((node, i) => {
          if (ids[i] === from || ids[i] === to) return;
          for (const p of line) {
            const inside = Math.abs(p.x - node.x) < NODE_HALF && Math.abs(p.z - node.z) < NODE_HALF;
            assert.ok(!inside, `${from} -> ${to} crosses ${ids[i]}`);
          }
        });
      }
      const aspect = tall ? 0.6 : 1.9;
      const camera = createCamera(fitDistance(points, aspect, 0.9), aspect, 0, 0.9);
      for (const { x, z } of points) {
        const p = camera.project(x, 0, z);
        assert.ok(p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1);
      }
    }
  });
}
