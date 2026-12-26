import type { Text } from "./i18n";

export const SITE = {
  name: "Allnc",
  url: "https://www.allnc.uz",
  telegram: "https://t.me/Musharrafme",
  instagram: "https://www.instagram.com/musharraff.io/",
  author: "https://t.me/Musharraaf",
  sponsor: "https://tirikchilik.uz/musharraf",
};

export const TOPICS = {
  web: { uz: "Veb", en: "Web" },
  computer: { uz: "Kompyuter", en: "Computer" },
  ai: { uz: "Sunʼiy intellekt", en: "AI" },
  databases: { uz: "Maʼlumotlar bazasi", en: "Databases" },
  systems: { uz: "Tizim dizayni", en: "System design" },
  python: { uz: "Python", en: "Python" },
  blockchain: { uz: "Blockchain", en: "Blockchain" },
} satisfies Record<string, Text>;

export type Topic = keyof typeof TOPICS;

/** URL segment -> content folder. The URLs predate the redesign and must not change. */
export const SECTIONS = {
  tizim: {
    folder: "tizim",
    title: { uz: "Tizim", en: "System" },
    description: {
      uz: "Brauzerdagi bitta bosishdan GPU ichidagi hisobgacha: har qism qanday ishlaydi, nimadan tuzilgan va qayerda sekinlashadi.",
      en: "From one click in the browser to the maths inside a GPU: how each part works, what it is made of and where it slows down.",
    },
  },
  blog: {
    folder: "blogs",
    title: { uz: "Maqolalar", en: "Articles" },
    description: {
      uz: "Barcha maqola va qoʻllanmalar mavzular boʻyicha.",
      en: "Every article and guide, by topic.",
    },
  },
  doc: {
    folder: "docs",
    title: { uz: "Qoʻllanmalar", en: "Guides" },
    description: {
      uz: "Maʼlumotlar bazasi, konteynerlar va katta tizimlar boʻyicha batafsil qoʻllanmalar.",
      en: "Detailed guides to databases, containers and large systems.",
    },
  },
  blockchain: {
    folder: "blockchains",
    title: { uz: "Blockchain", en: "Blockchain" },
    description: {
      uz: "Bloklar, konsensus va Ethereum gas mexanizmi haqida.",
      en: "About blocks, consensus and the Ethereum gas mechanism.",
    },
  },
} satisfies Record<string, { folder: string; title: Text; description: Text }>;

export type Section = keyof typeof SECTIONS;

/** Order of the System section: from the web, through the computer, to AI. */
export const SYSTEM_PARTS: { title: Text; articles: string[] }[] = [
  {
    title: { uz: "Veb qanday ishlaydi", en: "How the web works" },
    articles: ["frontend", "api", "http", "https", "server", "backend"],
  },
  {
    title: { uz: "Kompyuter ichida", en: "Inside the computer" },
    articles: ["os", "cpu", "ram", "ssd", "gpu"],
  },
  {
    title: { uz: "Sunʼiy intellekt", en: "Artificial intelligence" },
    articles: ["llm", "stt", "tts"],
  },
];

/** Reading paths on the home page. Order matters: each step builds on the previous one. */
export const PATHS: { title: Text; description: Text; articles: string[] }[] = [
  {
    title: { uz: "Katta tizimlarni tushunish", en: "Understanding large systems" },
    description: {
      uz: "Bitta serverdan millionlab foydalanuvchigacha.",
      en: "From a single server to millions of users.",
    },
    articles: [
      "tizim/server",
      "blog/microservices-nima-va-ular-nima-uchun-kerak",
      "doc/docker-vs-kubernetes",
      "doc/replaiaction-sharding-database",
      "doc/instagram-system-design-high-level",
    ],
  },
  {
    title: { uz: "Python intervyusiga tayyorlanish", en: "Preparing for a Python interview" },
    description: {
      uz: "33 ta savol va kod yozish uslubi haqida suhbat.",
      en: "33 questions and a talk about code style.",
    },
    articles: [
      "blog/python-interview-1",
      "blog/python-interview-2",
      "blog/one-problem-two-solutions",
    ],
  },
  {
    title: { uz: "Maʼlumotlar bazasi bilan ishlash", en: "Working with databases" },
    description: {
      uz: "Jadvallar aloqasidan ulanishlar puligacha.",
      en: "From table relationships to connection pools.",
    },
    articles: [
      "doc/sql-relationships",
      "doc/pgbouncer",
      "doc/replaiaction-sharding-database",
    ],
  },
];
