import type { System, Tone } from "./systems";

/** Seconds a signal needs for one link: fast, but the eye can follow it. */
const LINK_SECONDS = 0.5;
const REST_SECONDS = 0.7;
const TAIL_SECONDS = 0.45;

export type LinkSignal = {
  tone: Tone;
  /** The signal travels from the second node of the link to the first. */
  reverse: boolean;
  /** Position of the signal, 0..1 along the link; outside while it is elsewhere. */
  head: number;
};
export type NodeSignal = { tone: Tone; energy: number };

type Run = { path: string[]; tone: Tone; start: number };

/** Flows of one tone run together, the next tone waits until they have arrived. */
function schedule(step: System["steps"][number]) {
  const runs: Run[] = [];
  let start = 0;
  let end = 0;
  step.flows.forEach(({ path, tone = "ask" }, i) => {
    if (i > 0 && tone !== runs[i - 1].tone) start = end;
    runs.push({ path, tone, start });
    end = Math.max(end, start + (path.length - 1) * LINK_SECONDS);
  });
  return { runs, cycle: end + REST_SECONDS };
}

/** What every link and node of a step does `time` seconds after its start. */
export function readSignals(system: System, stepIndex: number, time: number) {
  const step = system.steps[stepIndex];
  const { runs, cycle } = schedule(step);
  const now = time % cycle;
  const links: (LinkSignal | null)[] = system.links.map(() => null);
  const nodes: Record<string, NodeSignal> = {};

  for (const { path, tone, start } of runs) {
    path.forEach((id, i) => {
      const since = now - start - i * LINK_SECONDS;
      const flash = since >= 0 ? Math.exp(-since * 3) : 0;
      const energy = 0.45 + 0.55 * flash;
      if (!nodes[id] || energy > nodes[id].energy) nodes[id] = { tone, energy };
      if (i === 0) return;
      const index = system.links.findIndex(
        ([a, b]) => (a === path[i - 1] && b === id) || (b === path[i - 1] && a === id),
      );
      const head = (now - start) / LINK_SECONDS - (i - 1);
      const known = links[index];
      // A link used by two flows shows the one that is travelling now.
      const travels = head >= 0 && head <= 1 + TAIL_SECONDS / LINK_SECONDS;
      if (!known || travels) {
        links[index] = { tone, head, reverse: system.links[index][0] !== path[i - 1] };
      }
    });
  }
  for (const id of step.busy ?? []) {
    nodes[id] = { tone: nodes[id]?.tone ?? "reply", energy: 0.85 + 0.15 * Math.sin(time * 7) };
  }
  return { links, nodes, cycle };
}
