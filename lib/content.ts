import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeCodeTitles from "rehype-code-titles";
import rehypePrism from "rehype-prism-plus";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";

import Image from "@/components/markdown/image";
import Link from "@/components/markdown/link";
import Note from "@/components/markdown/note";
import Pre from "@/components/markdown/pre";
import { Stepper, StepperItem } from "@/components/markdown/stepper";
import {
  AccuracyChart,
  CutsChart,
  DecoderRace,
  ErrorsChart,
  LatencyChart,
  UsersChart,
} from "@/components/stt-benchmark";
import { PortFlags, RelayLamps } from "@/components/relay-lamps";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { visualComponents } from "@/components/visuals/registry";
import { type Lang, localize } from "./i18n";
import { SECTIONS, SYSTEM_PARTS, TOPICS, type Section, type Topic } from "./site";
import { parseDate, type SearchEntry } from "./text";
import { HEROES } from "./visuals/scenes";

const WORDS_PER_MINUTE = 180;

const components = {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  pre: Pre,
  Note,
  Stepper,
  StepperItem,
  img: Image,
  a: Link,
  AccuracyChart,
  CutsChart,
  DecoderRace,
  ErrorsChart,
  LatencyChart,
  UsersChart,
  PortFlags,
  RelayLamps,
};

export type Author = { handle: string; username: string; handleUrl: string };

type Frontmatter = {
  title: string;
  description: string;
  date: string;
  topic: Topic;
  authors: Author[];
  /** Cover preset from lib/visuals/scenes.ts. */
  hero?: string;
};

export type Article = Frontmatter & {
  /** "<section>/<slug>", the same in every language. */
  id: string;
  lang: Lang;
  section: Section;
  slug: string;
  href: string;
  minutes: number;
  body: string;
};

/** What client components need, without the article text. */
export type ArticleSummary = Omit<Article, "body" | "authors" | "hero">;

export type Heading = { id: string; text: string; level: number };

/** All articles, newest first. */
export const getArticles = cache(async (lang: Lang): Promise<Article[]> => {
  const sections = Object.keys(SECTIONS) as Section[];
  const lists = await Promise.all(sections.map((it) => readSection(it, lang)));
  return lists
    .flat()
    .sort(
      (a, b) =>
        parseDate(b.date).getTime() - parseDate(a.date).getTime() ||
        systemOrder(a) - systemOrder(b),
    );
});

const SYSTEM_ORDER = SYSTEM_PARTS.flatMap((it) => it.articles);
const systemOrder = (it: Article) =>
  it.section === "tizim" ? SYSTEM_ORDER.indexOf(it.slug) : -1;

async function readSection(section: Section, lang: Lang): Promise<Article[]> {
  const folder = `contents/${lang === "uz" ? "" : `${lang}/`}${SECTIONS[section].folder}`;
  const files = await fs.readdir(path.join(process.cwd(), folder));
  return Promise.all(
    files
      .filter((name) => name.endsWith(".mdx"))
      .map(async (name) => {
        const file = `${folder}/${name}`;
        const raw = await fs.readFile(path.join(process.cwd(), file), "utf-8");
        const { data, content } = matter(raw);
        const frontmatter = data as Frontmatter;
        if (!(frontmatter.topic in TOPICS)) {
          throw new Error(`${file}: unknown topic "${frontmatter.topic}"`);
        }
        if (frontmatter.hero && !(frontmatter.hero in HEROES)) {
          throw new Error(`${file}: unknown hero "${frontmatter.hero}"`);
        }
        const slug = name.replace(/\.mdx$/, "");
        return {
          ...frontmatter,
          id: `${section}/${slug}`,
          section,
          slug,
          lang,
          href: localize(`/${section}/${slug}`, lang),
          minutes: Math.max(
            1,
            Math.round(content.split(/\s+/).length / WORDS_PER_MINUTE),
          ),
          body: content,
        };
      }),
  );
}

export function summarize(article: Article): ArticleSummary {
  const { id, lang, section, slug, href, minutes, title, description, date, topic } =
    article;
  return { id, lang, section, slug, href, minutes, title, description, date, topic };
}

export async function getArticle(lang: Lang, section: Section, slug: string) {
  return (await getArticles(lang)).find((it) => it.id === `${section}/${slug}`);
}

/** Next parts of the System section; elsewhere the same topic first, then the newest. */
export async function getRelated(article: Article, count = 3) {
  const others = (await getArticles(article.lang)).filter((it) => it.id !== article.id);
  if (article.section === "tizim") {
    const parts = others.filter((it) => it.section === "tizim");
    const next = parts.filter((it) => systemOrder(it) > systemOrder(article));
    return [...next, ...parts].slice(0, count);
  }
  const same = others.filter((it) => it.topic === article.topic);
  const rest = others.filter((it) => it.topic !== article.topic);
  return [...same, ...rest].slice(0, count);
}

export async function getSearchIndex(lang: Lang): Promise<SearchEntry[]> {
  return (await getArticles(lang)).map((it) => ({
    title: it.title,
    description: it.description,
    href: it.href,
    topic: TOPICS[it.topic][lang],
    headings: stripCode(it.body)
      .split("\n")
      .filter((line) => /^#{1,4}\s/.test(line))
      .map((line) => line.replace(/^#+\s+/, "").replace(/\*\*/g, "")),
  }));
}

function stripCode(markdown: string) {
  return markdown.replace(/^\s*```[\s\S]*?^\s*```/gm, "");
}

export async function renderArticle(article: Article) {
  const headings: Heading[] = [];
  const { content } = await compileMDX({
    source: article.body,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          demoteTitles,
          keepRawCode,
          rehypeCodeTitles,
          [rehypePrism, { ignoreMissing: true }],
          rehypeSlug,
          collectHeadings(headings),
          [rehypeAutolinkHeadings, { behavior: "wrap" }],
          exposeRawCode,
        ],
      },
    },
    components: { ...components, ...visualComponents(article.lang) },
  });
  return { content, headings };
}

/* eslint-disable @typescript-eslint/no-explicit-any -- hast nodes are untyped here */

/** The page already has an h1, so a "# Title" inside the text becomes an h2. */
const demoteTitles = () => (tree: any) => {
  visit(tree, "element", (node: any) => {
    if (node.tagName === "h1") node.tagName = "h2";
  });
};

const keepRawCode = () => (tree: any) => {
  visit(tree, "element", (node: any) => {
    if (node.tagName !== "pre") return;
    const [code] = node.children;
    if (code?.tagName !== "code") return;
    node.raw = code.children?.[0]?.value ?? "";
    const language = (code.properties?.className ?? []).find((it: string) =>
      it.startsWith("language-"),
    );
    node.language = language?.slice("language-".length).split(":")[0];
  });
};

const exposeRawCode = () => (tree: any) => {
  visit(tree, "element", (node: any) => {
    if (node.tagName !== "pre") return;
    node.properties.raw = node.raw;
    node.properties.language = node.language;
  });
};

const collectHeadings = (headings: Heading[]) => () => (tree: any) => {
  visit(tree, "element", (node: any) => {
    if (node.tagName !== "h2" && node.tagName !== "h3") return;
    let text = "";
    visit(node, "text", (child: any) => {
      text += child.value;
    });
    headings.push({
      id: node.properties.id,
      text: text.trim(),
      level: Number(node.tagName[1]),
    });
  });
};
