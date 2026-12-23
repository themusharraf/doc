import Link from "next/link";
import { getArticles } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { SYSTEM_PARTS } from "@/lib/site";

/** Articles of the System section in reading order. */
export async function SystemParts({ lang }: { lang: Lang }) {
  const articles = await getArticles(lang);
  return (
    <div className="mx-auto grid max-w-[75rem] gap-14 lg:grid-cols-3 lg:gap-12">
      {SYSTEM_PARTS.map((part) => (
        <section key={part.title.en}>
          <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{part.title[lang]}</h2>
          <ul className="mt-5 divide-y border-t">
            {part.articles.map((slug) => {
              const article = articles.find((it) => it.id === `tizim/${slug}`);
              if (!article) throw new Error(`The System section has no article "${slug}"`);
              return (
                <li key={slug}>
                  <Link href={article.href} className="block py-5 hover:text-primary">
                    <span className="text-xl font-semibold tracking-[-0.01em]">{article.title}</span>
                    <span className="mt-1 block leading-snug text-muted-foreground">
                      {article.description}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
