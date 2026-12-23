import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/content";
import { alternates, LANGS, localize } from "@/lib/i18n";
import { SECTIONS, SITE } from "@/lib/site";
import { parseDate } from "@/lib/text";

/** Every page once per language, each pointing at its translation. */
function entries(path: string, lastModified?: Date): MetadataRoute.Sitemap {
  const { languages } = alternates(path, "uz");
  return LANGS.map((lang) => ({
    url: SITE.url + localize(path, lang),
    lastModified,
    alternates: {
      languages: Object.fromEntries(
        Object.entries(languages).map(([key, value]) => [key, SITE.url + value]),
      ),
    },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["/", ...Object.keys(SECTIONS).map((it) => `/${it}`)];
  return [
    ...pages.flatMap((path) => entries(path)),
    ...(await getArticles("uz")).flatMap((it) => entries(it.href, parseDate(it.date))),
  ];
}
