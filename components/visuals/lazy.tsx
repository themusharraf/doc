"use client";

import dynamic from "next/dynamic";

/**
 * All articles share one component registry, so each interactive visual is its own chunk.
 * The HTML is still rendered on the server; only articles that use a visual load its script.
 */
export const LazyGraph = dynamic(() => import("./graph").then((it) => it.GraphView));
export const LazyTimeline = dynamic(() => import("./timeline").then((it) => it.TimelineView));
export const LazyComparison = dynamic(() => import("./comparison").then((it) => it.ComparisonView));
export const CodeWalkthrough = dynamic(() => import("./code-walkthrough").then((it) => it.CodeWalkthroughView));
export const LazyLab = dynamic(() => import("./lab").then((it) => it.LabView));
export const LazyStage = dynamic(() => import("./stage").then((it) => it.Stage));
