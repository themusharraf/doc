import type { Metadata } from "next";
import Link from "next/link";
import { ArticleList } from "@/components/article-list";
import { ServerScene } from "@/components/server-scene";
import { SystemStage } from "@/components/system-stage";
import { TrafficDemo } from "@/components/traffic-demo";
import { VoiceDemo } from "@/components/voice-demo";
import { VoiceJourney } from "@/components/voice-journey";
import { getArticles, summarize } from "@/lib/content";
import { alternates, localize, toLang } from "@/lib/i18n";
import { PATHS, SITE } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLang((await params).lang);
  const { canonical, languages } = alternates("/", lang);
  const types = { "application/rss+xml": localize("/rss.xml", lang) };
  return { alternates: { canonical, languages, types } };
}

const TEXTS = {
  uz: {
    system: "Tizim ichida nima bor?",
    systemText: "Bitta bosish shu yoʻlni bosib oʻtadi. Har bir qismni bosing va qanday ishlashini koʻring.",
    promise: "Kod, sxema va real misollar. Oʻzbek va ingliz tilida, muhandislar uchun muhandislar yozadi.",
    recent: "Soʻnggi maqolalar",
    all: (count: number) => `Barcha ${count} ta maqola`,
    start: "Qayerdan boshlash kerak?",
    write: "Kuzatib boring.",
    writeText: "Yangi maqolalar va qisqa izohlar Telegram kanalida va Instagramda chiqadi.",
    group: "Telegram kanali",
  },
  en: {
    system: "What is inside the system?",
    systemText: "This is the way of a single click. Choose any part to see how it works.",
    promise: "Code, diagrams and real examples. In Uzbek and English, by engineers for engineers.",
    recent: "Latest articles",
    all: (count: number) => `All ${count} articles`,
    start: "Where to start?",
    write: "Follow along.",
    writeText: "New articles and short notes appear on the Telegram channel and on Instagram.",
    group: "Telegram channel",
  },
};

const RECENT_COUNT = 5;

export default async function Home({ params }: Props) {
  const lang = toLang((await params).lang);
  const text = TEXTS[lang];
  const articles = await getArticles(lang);
  const paths = PATHS.map((path) => ({
    ...path,
    articles: path.articles.map((id) => {
      const article = articles.find((it) => it.id === id);
      if (!article) throw new Error(`Reading path points to a missing article: ${id}`);
      return article;
    }),
  }));

  const recent = articles
    .filter((it) => it.section !== "tizim")
    .slice(0, RECENT_COUNT)
    .map(summarize);

  return (
    <>
      <ServerScene />
      <section className="bg-background text-white">
        <div className="container pt-24 sm:pt-36">
          <div className="mx-auto max-w-[63rem]">
            <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
              {text.system}
            </h2>
            <p className="mt-4 max-w-[38rem] text-lg text-muted-foreground sm:text-xl">{text.systemText}</p>
          </div>
        </div>
        <SystemStage name="map" />
      </section>
      <VoiceJourney />
      <VoiceDemo />
      <TrafficDemo />

      <section className="container py-28 sm:py-48">
        <p className="max-w-[20ch] text-4xl font-semibold leading-[1.15] tracking-[-0.03em] sm:text-6xl sm:leading-[1.12] xl:text-7xl xl:leading-[1.1]">
          <span className="scroll-fill">
            {text.promise}
          </span>
        </p>
      </section>

      <section className="container pb-24 sm:pb-36">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-6xl">
            {text.recent}
          </h2>
          <Link href={localize("/blog", lang)} className="py-1 text-lg text-primary hover:underline hover:underline-offset-4">
            {text.all(articles.length)}
          </Link>
        </div>
        <div className="mt-8">
          <ArticleList articles={recent} heading="h3" />
        </div>
      </section>

      <section className="bg-secondary">
        <div className="container py-24 sm:py-36">
          <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-6xl">
            {text.start}
          </h2>
          <div className="mt-14 grid gap-14 lg:grid-cols-3 lg:gap-12">
            {paths.map((path) => (
              <div key={path.title.en}>
                <h3 className="text-2xl font-semibold tracking-[-0.02em]">{path.title[lang]}</h3>
                <p className="mt-1.5 text-muted-foreground">{path.description[lang]}</p>
                <ol className="mt-6 divide-y border-t">
                  {path.articles.map((article, index) => (
                    <li key={article.id}>
                      <Link
                        href={article.href}
                        className="flex gap-4 py-4 leading-snug hover:text-primary"
                      >
                        <span className="w-4 shrink-0 tabular-nums text-muted-foreground">
                          {index + 1}
                        </span>
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-28 text-center sm:py-48">
        <h2 className="text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">{text.write}</h2>
        <p className="mx-auto mt-5 max-w-[34rem] text-balance text-lg text-muted-foreground sm:text-xl">
          {text.writeText}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={SITE.telegram}
            className="inline-flex h-12 items-center rounded-full bg-foreground px-7 font-medium text-background transition-opacity hover:opacity-80"
          >
            {text.group}
          </a>
          <a
            href={SITE.instagram}
            className="inline-flex h-12 items-center rounded-full border border-foreground/30 px-7 font-medium transition-colors hover:border-primary hover:text-primary"
          >
            Instagram
          </a>
        </div>
      </section>
    </>
  );
}
