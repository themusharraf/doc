export const LANGS = ["uz", "en"] as const;
export type Lang = (typeof LANGS)[number];
export type Text = Record<Lang, string>;

/** Route parameters are plain strings; the layout rejects unknown languages. */
export const toLang = (value: string): Lang => (value === "en" ? "en" : "uz");

/** Uzbek pages keep their old addresses, English ones live under /en. */
export function localize(path: string, lang: Lang) {
  if (lang === "uz") return path;
  return path === "/" ? "/en" : `/en${path}`;
}

/** The address without its language part: "/en/blog" -> "/blog". */
export function withoutLang(path: string) {
  return path.replace(/^\/(uz|en)(?=\/|$)/, "") || "/";
}

/** Route that serves an address without a language, null when it has one. */
export function internalPath(path: string) {
  if (/^\/(uz|en)(\/|$)/.test(path)) return null;
  return path === "/" ? "/uz" : `/uz${path}`;
}

/** Same page in both languages, for search engines. */
export function alternates(path: string, lang: Lang) {
  return {
    canonical: localize(path, lang),
    languages: { uz: path, en: localize(path, "en"), "x-default": path },
  };
}

const uz = {
  siteTitle: "oʻzbekcha muhandislik blogi",
  siteDescription:
    "AI, backend, maʼlumotlar bazasi va tizim dizayni haqida oʻzbekcha muhandislik maqolalari.",
  skip: "Asosiy matnga oʻtish",
  menu: "Menyu",
  mainNav: "Asosiy",
  mobileNav: "Mobil",
  language: "Til",
  author: "Muallif",
  support: "Qoʻllab-quvvatlash",
  license: "Uzbek Developers. Kod va matnlar GPL-3.0 litsenziyasida.",
  search: "Qidirish",
  searchTitle: "Maqolalardan qidirish",
  searchHint: "Natijalar yozishingiz bilan yangilanadi.",
  searchExample: "Masalan: GPU, sharding yoki python",
  searchEmpty: "Bunday maqola yoʻq. Qisqaroq soʻz bilan urinib koʻring.",
  all: "Hammasi",
  filter: "Mavzu boʻyicha saralash",
  minutes: "daqiqa",
  contents: "Mundarija",
  copy: "Nusxalash",
  copied: "Nusxalandi",
  plainText: "Matn",
  feedback: "Xato koʻrdingizmi yoki savolingiz bormi?",
  feedbackLink: "Telegram kanalida yozing",
  next: "Keyingi maqolalar",
  allArticles: "Barcha maqolalar",
  articleCover: "Maqola muqovasi",
  notFoundTitle: "Bunday sahifa yoʻq",
  notFoundText: "Havola eskirgan yoki notoʻgʻri yozilgan. Kerakli mavzuni maqolalar roʻyxatidan toping.",
  read: "Maqolalarni oʻqish",
  errorTitle: "Sahifa ochilmadi",
  errorText: "Sahifani koʻrsatishda xatolik yuz berdi. Qayta yuklab koʻring.",
  reload: "Qayta yuklash",
  blogText: "Blogdagi hamma maqola va qoʻllanmalar, eng yangisi birinchi.",
  play: "Animatsiyani davom ettirish",
  pause: "Animatsiyani toʻxtatish",
  steps: "Ishlash bosqichlari",
  review: "Qisqacha",
  reviewRole: "Vazifasi",
  reviewFact: "Eslab qoling",
  reviewLimit: "Eng zaif joyi",
};

const en: typeof uz = {
  siteTitle: "engineering, explained simply",
  siteDescription: "Engineering articles about AI, backend, databases and system design.",
  skip: "Skip to content",
  menu: "Menu",
  mainNav: "Main",
  mobileNav: "Mobile",
  language: "Language",
  author: "Author",
  support: "Support",
  license: "Uzbek Developers. Code and texts are licensed under GPL-3.0.",
  search: "Search",
  searchTitle: "Search articles",
  searchHint: "Results update as you type.",
  searchExample: "For example: GPU, sharding or python",
  searchEmpty: "No such article. Try a shorter word.",
  all: "All",
  filter: "Filter by topic",
  minutes: "min read",
  contents: "Contents",
  copy: "Copy",
  copied: "Copied",
  plainText: "Text",
  feedback: "Found a mistake or have a question?",
  feedbackLink: "Write on the Telegram channel",
  next: "Read next",
  allArticles: "All articles",
  articleCover: "Article cover",
  notFoundTitle: "Page not found",
  notFoundText: "The link is outdated or mistyped. Look for the topic in the list of articles.",
  read: "Read the articles",
  errorTitle: "The page did not open",
  errorText: "Something went wrong while showing this page. Try loading it again.",
  reload: "Reload",
  blogText: "Every article and guide on the blog, newest first.",
  play: "Resume the animation",
  pause: "Pause the animation",
  steps: "How it works, step by step",
  review: "In short",
  reviewRole: "What it does",
  reviewFact: "Worth remembering",
  reviewLimit: "Where it breaks",
};

export const UI: Record<Lang, typeof uz> = { uz, en };
