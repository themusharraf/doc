import type { Metadata } from "next";
import { ArticleList } from "@/components/article-list";
import { TopicFilter } from "@/components/topic-filter";
import { getArticles, summarize } from "@/lib/content";
import { alternates, toLang, UI } from "@/lib/i18n";
import { SECTIONS, type Section } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export function sectionMetadata(section: Section) {
  return async ({ params }: Props): Promise<Metadata> => {
    const lang = toLang((await params).lang);
    const { title, description } = SECTIONS[section];
    return {
      title: title[lang],
      description: description[lang],
      alternates: alternates(`/${section}`, lang),
    };
  };
}

/** Builds the list page of a section; /blog lists every article by topic. */
export function sectionRoute(section: Section) {
  async function Page({ params }: Props) {
    const lang = toLang((await params).lang);
    const articles = (await getArticles(lang)).map(summarize);
    const { title, description } = SECTIONS[section];
    return (
      <div className="container max-w-4xl py-20 sm:py-28">
        <h1 className="text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">{title[lang]}</h1>
        <p className="mb-8 mt-4 max-w-[60ch] text-lg text-muted-foreground">
          {section === "blog" ? UI[lang].blogText : description[lang]}
        </p>
        {section === "blog" ? (
          <TopicFilter articles={articles} />
        ) : (
          <ArticleList articles={articles.filter((it) => it.section === section)} />
        )}
      </div>
    );
  }
  return { generateMetadata: sectionMetadata(section), Page };
}
