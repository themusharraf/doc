"use client";

import { Line } from "@react-three/drei/core/Line";
import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";
import { forward, WEIGHTS } from "@/lib/visuals/tiny-network";
import { Label } from "./label";
import { reducedMotion, SceneCanvas } from "./scene-canvas";

const LAST = WEIGHTS.length;
const LAYER_DELAY = 380;

const TEXTS = {
  uz: {
    inputs: "Kalitlar", on: "yoqilgan", off: "oʻchiq", answer: "Tarmoq javobi", yes: "Ha, bittasi yoqilgan", no: "Yoʻq",
    sure: "“ha” ehtimoli", positive: "musbat signal", negative: "manfiy signal", wait: "Hisoblanmoqda",
    scene: "Toʻrt qatlamli neyron tarmoq: 2 ta kirish, 5 tadan ikkita yashirin qatlam va bitta chiqish. Chiziqlar signal kuchini koʻrsatadi.",
  },
  en: {
    inputs: "Switches", on: "on", off: "off", answer: "The network says", yes: "Yes, exactly one is on", no: "No",
    sure: "probability of “yes”", positive: "positive signal", negative: "negative signal", wait: "Computing",
    scene: "A neural network with four layers: 2 inputs, two hidden layers of 5 and one output. Lines show the strength of the signals.",
  },
};

type Point = [number, number, number];

/** Neurons of a layer stand on a ring, so that every connection stays visible. */
const PLACES: Point[][] = [2, 5, 5, 1].map((size, depth) =>
  Array.from({ length: size }, (_, i) => {
    const turn = (i / size) * Math.PI * 2 + Math.PI / 2;
    const radius = size === 1 ? 0 : size === 2 ? 0.6 : 1;
    return [(depth - 1.5) * 1.55, Math.sin(turn) * radius, Math.cos(turn) * radius];
  }),
);

export default function NeuralNetwork() {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const [inputs, setInputs] = useState([1, 0]);
  const [reached, setReached] = useState(LAST);
  const layers = useMemo(() => forward(inputs), [inputs]);
  const answer = layers[LAST][0];

  // The signal moves one layer at a time.
  useEffect(() => {
    if (reached >= LAST) return;
    const timer = setTimeout(() => setReached(reached + 1), LAYER_DELAY);
    return () => clearTimeout(timer);
  }, [reached]);

  function toggle(index: number) {
    setInputs(inputs.map((it, i) => (i === index ? 1 - it : it)));
    setReached(reducedMotion() ? LAST : 0);
  }

  const done = reached >= LAST;
  return (
    <>
      <div role="group" aria-label={text.inputs} className="flex flex-wrap gap-2">
        {inputs.map((value, i) => (
          <button
            key={i}
            type="button"
            role="switch"
            aria-checked={value === 1}
            onClick={() => toggle(i)}
            className={cn(
              "h-11 rounded-full border px-5 hover:border-primary",
              value ? "border-primary bg-primary font-medium text-primary-foreground" : "text-foreground",
            )}
          >
            {"AB"[i]}: {value ? text.on : text.off}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <SceneCanvas label={text.scene} camera={[1.6, 1.5, 7.6]}>
          <Network layers={layers} reached={reached} />
        </SceneCanvas>
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div aria-live="polite">
          <p className="text-muted-foreground">{text.answer}</p>
          <p className="text-2xl font-semibold tracking-[-0.02em]">{done ? (answer > 0.5 ? text.yes : text.no) : `${text.wait}…`}</p>
          <p className={cn("text-sm text-muted-foreground", !done && "invisible")}>
            {text.sure}: {Math.round(answer * 100)}%
          </p>
        </div>
        <div className="flex gap-5 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><i aria-hidden className="h-0.5 w-5 bg-primary" />{text.positive}</span>
          <span className="flex items-center gap-2"><i aria-hidden className="h-0.5 w-5 bg-neon-purple" />{text.negative}</span>
        </div>
      </div>
    </>
  );
}

function Network({ layers, reached }: { layers: number[][]; reached: number }) {
  return (
    <>
      {WEIGHTS.map((neurons, depth) =>
        neurons.flatMap((weights, to) =>
          PLACES[depth].map((start, from) => {
            const signal = weights[from] * layers[depth][from];
            const strength = reached > depth ? Math.min(1, Math.abs(signal) / 2) : 0;
            return (
              <Line
                key={`${depth} ${from} ${to}`}
                points={[start, PLACES[depth + 1][to]]}
                color={strength < 0.03 ? "#4f688f" : signal > 0 ? "#00d9ff" : "#7657ff"}
                lineWidth={0.8 + strength * 3}
                transparent
                opacity={0.22 + strength * 0.7}
              />
            );
          }),
        ),
      )}
      {PLACES.map((places, depth) =>
        places.map((place, i) => {
          const value = reached >= depth ? layers[depth][i] : 0;
          return (
            <group key={`${depth} ${i}`} position={place}>
              <mesh scale={0.13 + Math.abs(value) * 0.07}>
                <sphereGeometry args={[1, 32, 24]} />
                <meshStandardMaterial
                  color={Math.abs(value) < 0.05 ? "#6d86b3" : value > 0 ? "#00d9ff" : "#7657ff"}
                  emissive={value > 0 ? "#00d9ff" : "#7657ff"}
                  emissiveIntensity={Math.abs(value) * 0.7}
                  roughness={0.35}
                />
              </mesh>
              {depth === 0 && (
                <Label text={"AB"[i]} position={[-0.42, 0, 0]} className="font-semibold text-foreground" />
              )}
            </group>
          );
        }),
      )}
    </>
  );
}
