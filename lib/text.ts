import type { Lang } from "./i18n";

const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

/** Frontmatter dates are written as dd-mm-yyyy. */
export function parseDate(date: string): Date {
  const [day, month, year] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** "14-06-2025" -> "2025-yil 14-iyun" or "14 June 2025" */
export function formatDate(date: string, lang: Lang): string {
  const d = parseDate(date);
  if (lang === "en") {
    return d.toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
  }
  return `${d.getUTCFullYear()}-yil ${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}`;
}

/**
 * Uzbek text mixes many apostrophe characters (o', oʻ, o‘, o`), and readers often
 * skip them. Dropping them all lets "malumot" find "maʼlumot".
 */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/['`ʻʼ‘’]/g, "");
}

export type SearchEntry = {
  title: string;
  description: string;
  href: string;
  topic: string;
  headings: string[];
};

/** Every word must match; title hits rank above headings, then descriptions. */
export function searchArticles(entries: SearchEntry[], query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return entries;
  return entries
    .map((entry) => {
      const title = normalize(entry.title);
      const headings = normalize(entry.headings.join(" "));
      const rest = normalize(`${entry.description} ${entry.topic}`);
      let score = 0;
      for (const word of words) {
        if (title.includes(word)) score += 3;
        else if (headings.includes(word)) score += 2;
        else if (rest.includes(word)) score += 1;
        else return { entry, score: 0 };
      }
      return { entry, score };
    })
    .filter((it) => it.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((it) => it.entry);
}
