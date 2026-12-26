import { z } from "zod";
import { COMPARISONS } from "./comparisons.ts";
import { GRAPHS } from "./graphs.ts";
import { HEROES, SCENES } from "./scenes.ts";
import { TIMELINES } from "./timelines.ts";
import { NODE_KINDS } from "./types.ts";

/**
 * A visual plan is advice for the author. Nothing here is rendered on the site: a planned visual
 * appears only after a person adds its preset and its tag to the article.
 */

const text = z.strictObject({ uz: z.string().min(1), en: z.string().min(1) });

/** Checks both the presets in this repository and the diagrams drafted by a model. */
export const graphSchema = z
  .strictObject({
    title: text,
    summary: text,
    nodes: z.record(
      z.string(),
      z.strictObject({
        name: z.union([z.string().min(1), text]),
        kind: z.enum(NODE_KINDS),
        at: z.tuple([z.int().min(0).max(4), z.int().min(0).max(2)]),
        note: text,
      }),
    ),
    links: z.array(z.tuple([z.string(), z.string()])).min(1),
    steps: z.array(z.strictObject({ title: text, text, paths: z.array(z.array(z.string()).min(2)).min(1) })).min(1),
  })
  .superRefine((graph, context) => {
    const problem = (message: string) => context.addIssue({ code: "custom", message });
    const links = new Set(graph.links.flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]));
    const places = new Set<string>();
    for (const [id, node] of Object.entries(graph.nodes)) {
      if (places.has(String(node.at))) problem(`${id}: place ${node.at} is taken`);
      places.add(String(node.at));
    }
    for (const id of graph.links.flat()) if (!(id in graph.nodes)) problem(`link to an unknown node "${id}"`);
    for (const path of graph.steps.flatMap((it) => it.paths)) {
      path.slice(1).forEach((to, i) => {
        if (!links.has(`${path[i]}>${to}`)) problem(`step uses a missing link ${path[i]} -> ${to}`);
      });
    }
  });

export const COMPONENTS = ["VisualHero", "VisualDiagram", "VisualFlow", "Visual3D", "VisualTimeline", "VisualComparison", "VisualCode"] as const;

/**
 * ready: the preset exists in the code and can be used now.
 * needs-config: data must be written, a drafted diagram may be attached.
 * needs-image / needs-scene: only a prompt or an idea exists, there is no picture yet.
 */
export const STATES = ["ready", "needs-config", "needs-image", "needs-scene"] as const;

/** The part a model may propose. */
export const proposalSchema = z.strictObject({
  concepts: z.array(z.string().min(1)).min(1),
  objectives: z.array(z.string().min(1)).min(1),
  visuals: z
    .array(
      z.strictObject({
        component: z.enum(COMPONENTS),
        /** Name of an existing preset, or null when a new one is needed. For comparisons: "SQL / NoSQL". */
        preset: z.string().nullable(),
        section: z.string().describe("Heading of the article where the visual belongs"),
        reason: z.string().min(1).describe("What the reader understands thanks to it"),
        storyboard: z.array(z.string()),
        imagePrompt: z.string().nullable(),
      }),
    )
    .min(1),
});
export type Proposal = z.infer<typeof proposalSchema>;

export const planSchema = z.strictObject({
  article: z.string().regex(/^(tizim|blog|doc|blockchain)\/[a-z0-9-]+$/),
  source: z.enum(["rules", "model"]),
  review: z.discriminatedUnion("status", [
    z.strictObject({ status: z.literal("draft") }),
    z.strictObject({ status: z.literal("approved"), by: z.string().min(1), date: z.iso.date() }),
  ]),
  concepts: proposalSchema.shape.concepts,
  objectives: proposalSchema.shape.objectives,
  visuals: z.array(proposalSchema.shape.visuals.element.extend({ state: z.enum(STATES) })).min(1),
});
export type Plan = z.infer<typeof planSchema>;

export const PRESETS: Record<(typeof COMPONENTS)[number], string[]> = {
  VisualHero: Object.keys(HEROES),
  VisualDiagram: Object.keys(GRAPHS),
  VisualFlow: Object.keys(GRAPHS),
  Visual3D: Object.keys(SCENES),
  VisualTimeline: Object.keys(TIMELINES),
  VisualComparison: COMPARISONS.map((it) => `${it.left} / ${it.right}`),
  VisualCode: [],
};

/** The state comes from the code, never from the model, so a plan cannot claim a visual that does not exist. */
export function stateOf(visual: Proposal["visuals"][number]): Plan["visuals"][number]["state"] {
  if (visual.preset !== null) {
    if (!PRESETS[visual.component].includes(visual.preset)) {
      throw new Error(`${visual.component} has no preset "${visual.preset}"`);
    }
    return "ready";
  }
  if (visual.component === "VisualHero") return "needs-image";
  if (visual.component === "Visual3D") return "needs-scene";
  return "needs-config";
}

export function buildPlan(article: string, source: Plan["source"], proposal: Proposal): Plan {
  return planSchema.parse({
    article,
    source,
    review: { status: "draft" },
    ...proposal,
    visuals: proposal.visuals.map((it) => ({ ...it, state: stateOf(it) })),
  });
}
