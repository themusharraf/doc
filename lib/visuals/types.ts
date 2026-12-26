import type { Lang, Text } from "../i18n.ts";

/** The same data with every { uz, en } pair replaced by one string. */
export type Localized<T> = T extends Text
  ? string
  : T extends readonly (infer Item)[]
    ? Localized<Item>[]
    : T extends object
      ? { [Key in keyof T]: Localized<T[Key]> }
      : T;

export function localizeVisual<T>(value: T, lang: Lang): Localized<T> {
  const walk = (it: unknown): unknown => {
    if (Array.isArray(it)) return it.map(walk);
    if (typeof it !== "object" || it === null) return it;
    if ("uz" in it && "en" in it) return it[lang];
    return Object.fromEntries(Object.entries(it).map(([key, child]) => [key, walk(child)]));
  };
  return walk(value) as Localized<T>;
}

/** Finds a preset by name; a typo in an article stops the build with the list of valid names. */
export function pickPreset<T>(presets: Record<string, T>, name: string, component: string): T {
  if (!Object.hasOwn(presets, name)) {
    throw new Error(`<${component}>: unknown preset "${name}". Use one of: ${Object.keys(presets).join(", ")}`);
  }
  return presets[name];
}

export const NODE_KINDS = ["person", "service", "model", "store", "document", "queue", "check", "result"] as const;
export type NodeKind = (typeof NODE_KINDS)[number];

export type GraphNode = {
  name: string | Text;
  kind: NodeKind;
  /** Column and row on a wide screen. Phones swap them, so the diagram runs from top to bottom. */
  at: [column: number, row: number];
  /** Shown when the reader opens this node. */
  note: Text;
};

export type GraphStep = {
  title: Text;
  text: Text;
  /** Chains of node ids the data travels along. Every pair must be a link. */
  paths: string[][];
};

export type Graph = {
  title: Text;
  summary: Text;
  nodes: Record<string, GraphNode>;
  links: [from: string, to: string][];
  steps: GraphStep[];
};

export type Timeline = {
  title: Text;
  summary: Text;
  steps: { title: Text; text: Text; sample?: string | Text }[];
};

export type Comparison = {
  left: string;
  right: string;
  title: Text;
  summary: Text;
  rows: { name: Text; left: Text; right: Text }[];
  cases: { name: Text; pick: "left" | "right" | "both"; why: Text }[];
};

export type Hero = {
  /** Path under public/, made from a 3840x2160 source. */
  image: string;
  alt: Text;
  category: Text;
};

export type SceneText = { title: Text; summary: Text; note: Text };
