import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleList, ArticleMeta } from "@/components/article-list";
import { SystemStage } from "@/components/system-stage";
import { TopicReview } from "@/components/topic-review";
import { TableOfContents } from "@/components/table-of-contents";
import { Typography } from "@/components/typography";
import { VisualHero } from "@/components/visuals/hero";
import {
  getArticle,
  getArticles,
  getRelated,
  renderArticle,
  summarize,
} from "@/lib/content";
import { alternates, LANGS, localize, toLang, UI } from "@/lib/i18n";
import { SITE, type Section } from "@/lib/site";
import { parseDate } from "@/lib/text";
import { HEROES } from "@/lib/visuals/scenes";
import { localizeVisual } from "@/lib/visuals/types";

type Props = { params: Promise<{ lang: string; slug: string }> };

/** Builds the route exports shared by the articles of every section. */
export function articleRoute(section: Section) {
  async function generateStaticParams() {
    const lists = await Promise.all(LANGS.map((lang) => getArticles(lang)));
    return lists
      .flat()
      .filter((it) => it.section === section)
      .map(({ lang, slug }) => ({ lang, slug }));
  }

  async function find({ params }: Props) {
    const { lang, slug } = await params;
    return getArticle(toLang(lang), section, slug);
  }

  async function generateMetadata(props: Props): Promise<Metadata> {
    const article = await find(props);
    if (!article) return {};
    return {
      title: article.title,
      description: article.description,
      alternates: alternates(`/${article.id}`, article.lang),
      openGraph: {
        type: "article",
        title: article.title,
        description: article.description,
        url: article.href,
        locale: article.lang === "uz" ? "uz_UZ" : "en_US",
        siteName: SITE.name,
        publishedTime: parseDate(article.date).toISOString(),
        authors: article.authors.map((it) => it.username),
      },
      twitter: { card: "summary_large_image" },
    };
  }

  async function Page(props: Props) {
    const article = await find(props);
    if (!article) notFound();
    const ui = UI[article.lang];
    const [{ content, headings }, related] = await Promise.all([
      renderArticle(article),
      getRelated(article),
    ]);
    const hero = article.hero && localizeVisual(HEROES[article.hero], article.lang);
    const byline = (
      <>
        <ArticleMeta article={article} className="mt-5" />
        <p className="mt-2 text-sm">
          {ui.author}:{" "}
          {article.authors.map((author) => (
            <a
              key={author.handle}
              href={author.handleUrl}
              className="font-medium text-primary underline underline-offset-4"
            >
              {author.username}
            </a>
          ))}
        </p>
      </>
    );
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: article.title,
      description: article.description,
      inLanguage: article.lang,
      datePublished: parseDate(article.date).toISOString(),
      url: SITE.url + article.href,
      image: [
        `${SITE.url}/${article.lang}/${article.id}/opengraph-image`,
        ...(hero ? [SITE.url + hero.image] : []),
      ],
      author: article.authors.map((it) => ({
        "@type": "Person",
        name: it.username,
        url: it.handleUrl,
      })),
    };

    return (
      <article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <div className="reading-progress" />
        {hero ? (
          <VisualHero {...hero} heading="h1" title={article.title} description={article.description}>
            {byline}
          </VisualHero>
        ) : (
          <div className="container pt-16 sm:pt-24">
            <header className="mx-auto max-w-[63rem]">
              <h1 className="max-w-[22ch] text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.03em] sm:text-6xl">
                {article.title}
              </h1>
              <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">
                {article.description}
              </p>
              {byline}
            </header>
          </div>
        )}
        {section === "tizim" && (
          <div className="mt-10">
            <SystemStage name={article.slug} />
            <TopicReview slug={article.slug} lang={article.lang} />
          </div>
        )}
        <div className="container grid gap-x-16 lg:grid-cols-[minmax(0,44rem)_15rem] lg:justify-center">
          <aside className="mt-8 lg:order-last lg:mt-10">
            <TableOfContents headings={headings} />
          </aside>
          <div className="mt-8 min-w-0 lg:mt-10">
            <Typography>{content}</Typography>
            <p className="mt-12 rounded-2xl bg-secondary p-6">
              {ui.feedback}{" "}
              <a
                href={SITE.telegram}
                className="font-medium text-primary underline underline-offset-4"
              >
                {ui.feedbackLink}
              </a>
              .
            </p>
          </div>
        </div>
        <section className="container mt-16 max-w-4xl pb-16">
          <h2 className="text-3xl font-semibold tracking-[-0.02em]">{ui.next}</h2>
          <ArticleList articles={related.map(summarize)} heading="h3" />
          <Link href={localize("/blog", article.lang)} className="font-medium text-primary underline underline-offset-4">
            {ui.allArticles}
          </Link>
        </section>
      </article>
    );
  }

  return { generateStaticParams, generateMetadata, Page };
}
