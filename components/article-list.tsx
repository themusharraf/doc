import Link from "next/link";
import type { ArticleSummary } from "@/lib/content";
import { UI } from "@/lib/i18n";
import { TOPICS } from "@/lib/site";
import { formatDate } from "@/lib/text";

export function ArticleList({
  articles,
  heading: Heading = "h2",
}: {
  articles: ArticleSummary[];
  heading?: "h2" | "h3";
}) {
  return (
    // Pointing at one article dims the others.
    <ul className="group/list divide-y">
      {articles.map((article) => (
        <li key={article.id}>
          <Link
            href={article.href}
            className="block py-8 transition-opacity duration-300 hover:!opacity-100 focus-visible:!opacity-100 group-hover/list:opacity-40"
          >
            <Heading className="max-w-[26ch] text-balance text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">
              {article.title}
            </Heading>
            <p className="mt-2 line-clamp-2 max-w-[65ch] text-muted-foreground">
              {article.description}
            </p>
            <ArticleMeta article={article} className="mt-3" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ArticleMeta({
  article,
  className = "",
}: {
  article: Pick<ArticleSummary, "lang" | "topic" | "minutes" | "date">;
  className?: string;
}) {
  return (
    <p className={`flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground ${className}`}>
      <span className="text-foreground">{TOPICS[article.topic][article.lang]}</span>
      <span>{article.minutes} {UI[article.lang].minutes}</span>
      <span>{formatDate(article.date, article.lang)}</span>
    </p>
  );
}
