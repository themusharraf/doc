"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef } from "react";
import { useLang } from "@/components/contexts/lang";
import { useNear } from "@/components/gl/use-near";
import { localize, type Text } from "@/lib/i18n";

const ServerCanvas = dynamic(() => import("./canvas").then((it) => it.ServerCanvas), { ssr: false });

// Order matches the trays of the 3D model, top to bottom. Figures come from
// NVIDIA's public H100, HGX H100 and DGX H100 specifications.
const LAYERS: {
  title: Text;
  text: Text;
  value: Text;
  label: Text;
  link: { title: Text; href: string };
}[] = [
  {
    title: { uz: "GPU", en: "GPU" },
    text: {
      uz: "Kristall yonida HBM xotira bloklari turadi. LLM javob yozayotganda tezlikni koʻpincha hisoblash emas, shu xotira cheklaydi.",
      en: "HBM memory stacks sit right next to the die. While an LLM writes, this memory is usually the limit, not the computing power.",
    },
    value: { uz: "3,35 TB/s", en: "3.35 TB/s" },
    label: { uz: "HBM3 oʻtkazuvchanligi, H100", en: "of HBM3 bandwidth, H100" },
    link: { title: { uz: "GPU qanday ishlaydi", en: "How a GPU works" }, href: "/tizim/gpu" },
  },
  {
    title: { uz: "Sakkizta GPU", en: "Eight GPUs" },
    text: {
      uz: "Model bitta GPU xotirasiga sigʻmasa, u bir nechtasiga boʻlib joylanadi va birga ishlaydi.",
      en: "A model that does not fit into the memory of one GPU is split over several that work together.",
    },
    value: { uz: "640 GB", en: "640 GB" },
    label: { uz: "umumiy GPU xotirasi, HGX H100", en: "of GPU memory in total, HGX H100" },
    link: { title: { uz: "LLM qanday ishlaydi", en: "How an LLM works" }, href: "/tizim/llm" },
  },
  {
    title: { uz: "Kommutator", en: "Switch" },
    text: {
      uz: "Toʻrtta kommutator har bir GPUʼni qolgan yettitasi bilan bogʻlaydi. Boʻlingan model natijalarni shu yerda almashadi.",
      en: "Four switches connect every GPU with the other seven. The parts of a split model exchange their results here.",
    },
    value: { uz: "900 GB/s", en: "900 GB/s" },
    label: { uz: "har bir GPU uchun NVLink, H100", en: "of NVLink per GPU, H100" },
    link: { title: { uz: "Server qanday ishlaydi", en: "How a server works" }, href: "/tizim/server" },
  },
  {
    title: { uz: "CPU va RAM", en: "CPU and RAM" },
    text: {
      uz: "CPU soʻrovlarni navbatga qoʻyadi va GPUʼga ish beradi. Model diskdan GPUʼga RAM orqali yuklanadi.",
      en: "The CPU queues requests and gives work to the GPUs. A model travels from disk to GPU through RAM.",
    },
    value: { uz: "2 TB", en: "2 TB" },
    label: { uz: "operativ xotira, DGX H100", en: "of system memory, DGX H100" },
    link: { title: { uz: "Ovozli AI shu serverda qanday ishlaydi", en: "How voice AI runs on this server" }, href: "/blog/ovozli-ai-qanday-ishlaydi" },
  },
];

export function ServerScene() {
  const { lang, ui } = useLang();
  const story = useRef<HTMLDivElement>(null);
  const near = useNear(story);

  return (
    <div ref={story} className="relative -mt-14 bg-background text-white">
      <div className="sticky top-0 h-svh bg-background">
        {near && <ServerCanvas story={story} />}
      </div>
      <div className="relative -mt-[100svh]">
        <section data-stop className="container h-svh pt-[12svh] text-center">
          <div className="scene-title">
            <h1 className="text-balance text-5xl font-semibold leading-[1.04] tracking-[-0.035em] sm:text-7xl xl:text-[5.5rem]">
              {lang === "uz" ? "Murakkab tizimlar." : "Complex systems."}
              <br />
              {lang === "uz" ? "Sodda tilda." : "Simply explained."}
            </h1>
            <p className="mx-auto mt-5 max-w-[34rem] text-balance text-lg text-muted-foreground sm:text-xl">
              {lang === "uz"
                ? "AI, backend va tizim dizayni haqida oʻzbekcha muhandislik blogi."
                : "An engineering blog about AI, backend and system design."}
            </p>
            <Link
              href={localize("/blog", lang)}
              className="mt-7 inline-flex h-12 items-center rounded-full bg-white px-7 font-medium text-black transition-colors hover:bg-[#d2d2d7]"
            >
              {ui.read}
            </Link>
          </div>
        </section>
        {LAYERS.map((layer) => (
          <section
            key={layer.title.en}
            data-stop
            className="container flex h-[130svh] flex-col justify-center"
          >
            <div className="scene-layer max-w-md max-lg:mt-[44svh]">
              <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
                {layer.title[lang]}
              </h2>
              <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
                {layer.text[lang]}
              </p>
              <p className="mt-7">
                <span className="block text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  {layer.value[lang]}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{layer.label[lang]}</span>
              </p>
              <Link
                href={localize(layer.link.href, lang)}
                className="mt-6 inline-block py-1 text-lg text-primary hover:underline hover:underline-offset-4"
              >
                {layer.link.title[lang]}
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
