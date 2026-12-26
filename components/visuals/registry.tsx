import { VisualCallout } from "./callout";
import { CodeStep, VisualCode } from "./code";
import { VisualFrame } from "./frame";
import { VisualHero } from "./hero";
import { LazyComparison, LazyGraph, LazyLab, LazyStage, LazyTimeline } from "./lazy";
import type { Lang } from "@/lib/i18n";
import { COMPARISONS } from "@/lib/visuals/comparisons";
import { GRAPHS } from "@/lib/visuals/graphs";
import { LABS } from "@/lib/visuals/labs";
import { HEROES, SCENES } from "@/lib/visuals/scenes";
import { TIMELINES } from "@/lib/visuals/timelines";
import { localizeVisual, pickPreset } from "@/lib/visuals/types";

type HeroProps =
  | { preset: string; title: string }
  | { title: string; category: string; image: string; alt: string };

/** Visual tags for MDX, in the language of the article. Presets are resolved on the server. */
export function visualComponents(lang: Lang) {
  function graph(component: string, type: string, autoPlay: boolean) {
    const data = localizeVisual(pickPreset(GRAPHS, type, component), lang);
    return (
      <VisualFrame title={data.title} summary={data.summary}>
        <LazyGraph graph={data} autoPlay={autoPlay} />
      </VisualFrame>
    );
  }

  return {
    VisualHero(props: HeroProps) {
      if (!("preset" in props)) return <VisualHero {...props} />;
      const hero = localizeVisual(pickPreset(HEROES, props.preset, "VisualHero"), lang);
      return <VisualHero {...hero} title={props.title} />;
    },
    /** The reader moves through the steps. */
    VisualDiagram: ({ type }: { type: string }) => graph("VisualDiagram", type, false),
    /** The same diagrams, playing by themselves while they are on the screen. */
    VisualFlow: ({ type }: { type: string }) => graph("VisualFlow", type, true),
    Visual3D({ scene }: { scene: keyof typeof SCENES }) {
      const text = localizeVisual(pickPreset(SCENES, scene, "Visual3D"), lang);
      return (
        <VisualFrame {...text}>
          <LazyStage scene={scene} />
        </VisualFrame>
      );
    },
    VisualTimeline({ type }: { type: string }) {
      const { title, summary, steps } = localizeVisual(pickPreset(TIMELINES, type, "VisualTimeline"), lang);
      return (
        <VisualFrame title={title} summary={summary}>
          <LazyTimeline steps={steps} />
        </VisualFrame>
      );
    },
    VisualComparison({ left, right }: { left: string; right: string }) {
      const pairs = Object.fromEntries(COMPARISONS.map((it) => [`${it.left} / ${it.right}`, it]));
      const data = localizeVisual(pickPreset(pairs, `${left} / ${right}`, "VisualComparison"), lang);
      return (
        <VisualFrame title={data.title} summary={data.summary}>
          <LazyComparison data={data} />
        </VisualFrame>
      );
    },
    /** A small model the reader can change: sliders in, bars out. */
    VisualLab({ type }: { type: string }) {
      const { title, summary, note } = pickPreset(LABS, type, "VisualLab");
      return (
        <VisualFrame title={title[lang]} summary={summary[lang]} note={note?.[lang]}>
          <LazyLab type={type} />
        </VisualFrame>
      );
    },
    VisualCode,
    CodeStep,
    VisualCallout,
  };
}
