import Image from "next/image";
import Link from "next/link";
import { getArticles } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { SYSTEM_PARTS } from "@/lib/site";
import { HEROES } from "@/lib/visuals/scenes";

/** Articles of the System section in reading order, each with its cover. */
export async function SystemParts({ lang }: { lang: Lang }) {
  const articles = await getArticles(lang);
  return (
    <div className="mx-auto max-w-[75rem] space-y-20">
      {SYSTEM_PARTS.map((part) => (
        <section key={part.title.en}>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{part.title[lang]}</h2>
          <ul className="mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {part.articles.map((slug) => {
              const article = articles.find((it) => it.id === `tizim/${slug}`);
              if (!article) throw new Error(`The System section has no article "${slug}"`);
              return (
                <li key={slug}>
                  <Link href={article.href} className="group block">
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl border transition-colors group-hover:border-primary">
                      {/* The subject is on the right side of every cover. */}
                      <Image
                        src={HEROES[slug].image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 34rem, (min-width: 640px) 67vw, 134vw"
                        className="object-cover object-[92%_50%]"
                      />
                    </span>
                    <span className="mt-4 block text-balance text-xl font-semibold tracking-[-0.01em] group-hover:text-primary">{article.title}</span>
                    <span className="mt-1.5 block text-pretty leading-snug text-muted-foreground">{article.description}</span>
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
