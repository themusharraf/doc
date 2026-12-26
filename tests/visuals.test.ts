import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { COMPARISONS } from "../lib/visuals/comparisons.ts";
import { GRAPHS } from "../lib/visuals/graphs.ts";
import { parseLines } from "../lib/visuals/lines.ts";
import { type Box, linkPath } from "../lib/visuals/link-path.ts";
import { buildPlan, graphSchema, planSchema, stateOf } from "../lib/visuals/plan.ts";
import { planByRules } from "../lib/visuals/planner.ts";
import { HEROES } from "../lib/visuals/scenes.ts";
import { arc, circle } from "../lib/visuals/sphere.ts";
import { forward } from "../lib/visuals/tiny-network.ts";
import { localizeVisual, pickPreset } from "../lib/visuals/types.ts";
import { cosine, QUESTIONS, rank } from "../lib/visuals/vector-search.ts";

for (const [name, graph] of Object.entries(GRAPHS)) {
  test(`diagram ${name}: data is complete and steps follow links`, () => {
    graphSchema.parse(graph);
    const used = new Set(graph.steps.flatMap((it) => it.paths.flat()));
    assert.deepEqual(Object.keys(graph.nodes).filter((it) => !used.has(it)), [], "nodes that no step visits");
  });

  test(`diagram ${name}: links do not run through other nodes`, () => {
    for (const tall of [false, true]) {
      // Sizes close to the page: five columns in the text width, or three on a phone.
      const [width, height, gapX, gapY] = tall ? [92, 84, 32, 36] : [98, 84, 36, 48];
      const box = ([column, row]: [number, number]): Box => {
        const [x, y] = tall ? [row, column] : [column, row];
        return { x: x * (width + gapX), y: y * (height + gapY), width, height };
      };
      for (const [from, to] of graph.links) {
        const line = curve(linkPath(box(graph.nodes[from].at), box(graph.nodes[to].at)));
        for (const [id, node] of Object.entries(graph.nodes)) {
          if (id === from || id === to) continue;
          const b = box(node.at);
          const hit = line.some(([x, y]) => x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height);
          assert.ok(!hit, `${from} -> ${to} crosses ${id} (${tall ? "phone" : "wide"})`);
        }
      }
    }
  });
}

/** Points along the single cubic curve that linkPath returns. */
function curve(path: string) {
  const [x1, y1, x2, y2, x3, y3, x4, y4] = path.match(/-?[\d.]+/g)!.map(Number);
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const mix = (a: number, b: number, c: number, d: number) =>
      (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
    return [mix(x1, x2, x3, x4), mix(y1, y2, y3, y4)];
  });
}

test("the schema rejects a diagram with a missing link", () => {
  const broken = structuredClone(GRAPHS.embedding);
  broken.steps[0].paths = [["text", "vector"]];
  assert.throws(() => graphSchema.parse(broken), /missing link text -> vector/);
});

test("comparisons are unique and every side has a use", () => {
  const names = COMPARISONS.map((it) => `${it.left} / ${it.right}`);
  assert.equal(new Set(names).size, names.length);
  for (const it of COMPARISONS) {
    const picks = it.cases.map((one) => one.pick);
    assert.ok(picks.includes("left") && picks.includes("right"), names.join());
  }
});

test("covers exist on disk", () => {
  for (const { image } of Object.values(HEROES)) assert.ok(existsSync(`public${image}`), image);
});

test("a preset is localized, an unknown one names the valid ones", () => {
  assert.equal(localizeVisual(GRAPHS["rag-pipeline"], "en").nodes.docs.name, "Documents");
  assert.equal(localizeVisual(GRAPHS["rag-pipeline"], "uz").nodes.llm.name, "LLM");
  assert.throws(() => pickPreset(GRAPHS, "rag", "VisualDiagram"), /unknown preset "rag".*rag-pipeline/);
  assert.throws(() => pickPreset(GRAPHS, "toString", "VisualDiagram"), /unknown preset/);
});

test("vector search returns chunks about the question, closest first", () => {
  const topics = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13]];
  QUESTIONS.forEach((question, i) => {
    const results = rank(question.vector);
    for (const { index } of results.slice(0, 3)) assert.ok(topics[i].includes(index), question.title.en);
    for (let j = 1; j < results.length; j++) assert.ok(results[j - 1].score >= results[j].score);
  });
});

test("arcs join their ends, a circle keeps its angle", () => {
  const [a, b] = [QUESTIONS[0].vector, QUESTIONS[1].vector];
  const line = arc(a, b);
  const near = (p: number[], q: number[]) => p.every((it, i) => Math.abs(it - q[i]) < 0.02);
  assert.ok(near(line[0], a) && near(line.at(-1)!, b));
  for (const point of circle(a, 0.5)) {
    assert.ok(Math.abs(cosine(point, a) / Math.hypot(...point) - Math.cos(0.5)) < 1e-9);
  }
});

test("the network in the 3D scene answers correctly", () => {
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    const answer = forward([a, b]).at(-1)![0];
    assert.ok(Math.abs(answer - Number(a !== b)) < 0.01, `${a} ${b}: ${answer}`);
  }
});

test("line numbers of code steps", () => {
  assert.deepEqual(parseLines("2, 5-7"), [2, 5, 6, 7]);
  for (const bad of ["", "0", "3-1", "a"]) assert.throws(() => parseLines(bad), /Cannot read line numbers/);
});

test("a plan never claims a visual that does not exist", () => {
  const visual = { section: "", reason: "why", storyboard: [], imagePrompt: null };
  assert.equal(stateOf({ ...visual, component: "Visual3D", preset: "vector-search" }), "ready");
  assert.equal(stateOf({ ...visual, component: "Visual3D", preset: null }), "needs-scene");
  assert.equal(stateOf({ ...visual, component: "VisualHero", preset: null }), "needs-image");
  assert.throws(() => stateOf({ ...visual, component: "Visual3D", preset: "docker" }), /no preset "docker"/);
});

test("rules find the subject of an article and ignore a passing mention", () => {
  const plan = buildPlan("blog/test", "rules", planByRules("Microservices", "microservices and microservices, once GraphQL"));
  assert.deepEqual(plan.concepts, ["Microservices"]);
  assert.deepEqual(plan.visuals.map((it) => it.state), ["needs-image", "ready", "ready"]);
  assert.equal(plan.review.status, "draft");
});

test("saved plans are valid and match the code", () => {
  if (!existsSync("visual-plans")) return;
  for (const file of readdirSync("visual-plans")) {
    const plan = planSchema.parse(JSON.parse(readFileSync(`visual-plans/${file}`, "utf8")));
    for (const it of plan.visuals) assert.equal(it.state, stateOf(it), `${file}: ${it.component}`);
  }
});
