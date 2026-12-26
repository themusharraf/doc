"use client";

import { Line } from "@react-three/drei/core/Line";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { type Group, Quaternion, Vector3 } from "three";
import { useLang } from "@/components/contexts/lang";
import { cn } from "@/lib/utils";
import { arc, circle, grid } from "@/lib/visuals/sphere";
import { CHUNKS, QUESTIONS, rank, type Vector } from "@/lib/visuals/vector-search";
import { Label } from "./label";
import { reducedMotion, SceneCanvas } from "./scene-canvas";

const MAX_RESULTS = 5;
/** Where the question points after the sphere has turned to the reader. */
const FACING = new Vector3(0.12, 0.2, 1).normalize();
const GRID = grid();

const TEXTS = {
  uz: {
    question: "Savol",
    count: "Nechta boʻlak olinsin (top-k)",
    results: "Eng yaqin boʻlaklar",
    similarity: "oʻxshashlik",
    scene: "Sfera ustidagi 18 ta boʻlak. Savol nuri tushgan joyga eng yaqinlari yoritilgan va raqamlangan.",
  },
  en: {
    question: "Question",
    count: "Chunks to return (top-k)",
    results: "Closest chunks",
    similarity: "similarity",
    scene: "18 chunks on a sphere. The ones closest to the beam of the question are lit and numbered.",
  },
};

export default function VectorSearch() {
  const { lang } = useLang();
  const text = TEXTS[lang];
  const id = useId();
  const [asked, setAsked] = useState(0);
  const [count, setCount] = useState(3);
  const question = QUESTIONS[asked].vector;
  const results = useMemo(() => rank(question).slice(0, count), [question, count]);
  const score = (value: number) =>
    value.toFixed(2).replace(".", lang === "uz" ? "," : "."); // browsers often lack Uzbek number data

  return (
    <>
      <div role="group" aria-label={text.question} className="flex flex-wrap gap-2">
        {QUESTIONS.map((it, i) => (
          <button
            key={it.title.en}
            type="button"
            aria-pressed={i === asked}
            onClick={() => setAsked(i)}
            className={cn(
              "min-h-11 rounded-full border px-4 py-2 text-left text-[0.9375rem] leading-snug hover:border-primary",
              i === asked ? "border-primary bg-primary font-medium text-primary-foreground" : "text-foreground",
            )}
          >
            {it.title[lang]}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <SceneCanvas label={text.scene} camera={[0, 0, 4.3]}>
          <Globe question={question} results={results} />
        </SceneCanvas>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8">
        <div>
          <label htmlFor={id} className="block font-medium">
            {text.count}: <span className="tabular-nums text-primary">{count}</span>
          </label>
          <input
            id={id}
            type="range"
            min={1}
            max={MAX_RESULTS}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
            className="load-slider mt-2"
          />
        </div>
        <div>
          <p className="flex justify-between gap-4 font-medium">
            {text.results} <span className="text-sm font-normal text-muted-foreground">{text.similarity}</span>
          </p>
          <ol aria-live="polite" className="mt-2 min-h-[10rem] space-y-1">
            {results.map(({ index, score: value }, i) => (
              <li key={index} className="flex items-baseline gap-3">
                <span className="w-4 shrink-0 font-semibold tabular-nums text-primary">{i + 1}</span>
                <span className="min-w-0 flex-1 leading-snug">{CHUNKS[index].title[lang]}</span>
                <span className="tabular-nums text-muted-foreground">{score(value)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

type Results = { index: number; score: number }[];

function Globe({ question, results }: { question: Vector; results: Results }) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const target = useMemo(() => new Quaternion().setFromUnitVectors(new Vector3(...question), FACING), [question]);

  useEffect(() => {
    if (reducedMotion()) group.current!.quaternion.copy(target);
    invalidate();
  }, [target, invalidate]);

  useFrame((_, delta) => {
    const { quaternion } = group.current!;
    if (quaternion.angleTo(target) < 0.002) return;
    quaternion.slerp(target, 1 - Math.exp(-5 * Math.min(delta, 0.05)));
    invalidate();
  });

  const beam = useMemo(() => [1.02, 1.75].map((r) => question.map((it) => it * r) as Vector), [question]);
  const border = useMemo(() => circle(question, Math.acos(results[results.length - 1].score) + 0.05), [question, results]);
  const ranks = new Map(results.map((it, i) => [it.index, i + 1]));

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.985, 64, 48]} />
        <meshStandardMaterial color="#0d1a3d" roughness={0.55} metalness={0.35} />
      </mesh>
      <Line points={GRID} segments color="#3b6be0" lineWidth={0.8} transparent opacity={0.4} />
      {CHUNKS.map((chunk, i) => {
        const place = ranks.get(i);
        return (
          <group key={chunk.title.en} position={chunk.vector}>
            <mesh>
              <sphereGeometry args={[place ? 0.042 : 0.028, 20, 16]} />
              <meshStandardMaterial
                color={place ? "#00d9ff" : "#8fa9d6"}
                emissive={place ? "#00d9ff" : "#3a5488"}
                emissiveIntensity={place ? 1.1 : 0.5}
              />
            </mesh>
            {place && (
              <Label
                text={String(place)}
                position={chunk.vector.map((it) => it * 0.13) as Vector}
                className="grid h-5 w-5 place-items-center rounded-full bg-background/85 text-xs font-semibold tabular-nums text-primary"
              />
            )}
          </group>
        );
      })}
      {results.map(({ index }) => (
        <Line key={index} points={arc(question, CHUNKS[index].vector)} color="#00d9ff" lineWidth={2} />
      ))}
      <Line points={border} color="#a996ff" lineWidth={1.4} dashed dashSize={0.05} gapSize={0.035} />
      <Line points={beam} color="#ffffff" lineWidth={3} transparent opacity={0.85} />
      <mesh position={beam[0]}>
        <sphereGeometry args={[0.05, 24, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
