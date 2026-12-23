import { getArticles } from "@/lib/content";
import { LANGS, localize, toLang, UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { parseDate } from "@/lib/text";

export const dynamic = "force-static";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  const items = (await getArticles(lang)).map(
    (it) => `
    <item>
      <title>${escape(it.title)}</title>
      <link>${SITE.url}${it.href}</link>
      <guid>${SITE.url}${it.href}</guid>
      <pubDate>${parseDate(it.date).toUTCString()}</pubDate>
      <description>${escape(it.description)}</description>
    </item>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE.name}</title>
    <link>${SITE.url}${localize("/", lang)}</link>
    <description>${escape(UI[lang].siteDescription)}</description>
    <language>${lang}</language>${items.join("")}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
