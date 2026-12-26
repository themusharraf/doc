"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import type { SceneName } from "@/lib/visuals/scenes";

/** three.js is large, so a scene is requested only when the reader comes near it. */
const SCENES = {
  "vector-search": dynamic(() => import("./scenes/vector-search"), { ssr: false }),
  "neural-network": dynamic(() => import("./scenes/neural-network"), { ssr: false }),
};

const TEXTS = {
  uz: "Brauzeringiz 3D grafikani koʻrsata olmadi. Maqoladagi matn va sxemalar toʻliq ishlaydi.",
  en: "Your browser could not show 3D graphics. The text and diagrams of the article still work.",
};

export function Stage({ scene }: { scene: SceneName }) {
  const root = useRef<HTMLDivElement>(null);
  const { lang } = useLang();
  const [state, setState] = useState<"waiting" | "ready" | "unsupported">("waiting");
  const Scene = SCENES[scene];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const probe = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
        setState(probe ? "ready" : "unsupported");
        // A page may hold only a few contexts, so the test one is given back.
        probe?.getExtension("WEBGL_lose_context")?.loseContext();
      },
      { rootMargin: "500px" },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  let content: ReactNode = null;
  if (state === "ready") content = <Scene />;
  if (state === "unsupported") content = <p className="text-muted-foreground">{TEXTS[lang]}</p>;
  return (
    <div ref={root} className={state === "unsupported" ? undefined : "visual-stage"}>
      {content}
    </div>
  );
}
