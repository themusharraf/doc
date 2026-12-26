import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getArticle } from "./content";
import { toLang } from "./i18n";
import { SITE, TOPICS, type Section } from "./site";

/** The bundled preview font has no Uzbek modifier letters. */
const plain = (text: string) => text.replace(/[ʻʼ‘’]/g, "'");

type Props = { params: Promise<{ lang: string; slug: string }> };

export const imageSize = { width: 1200, height: 630 };

/** Share image of an article. */
export async function articleImage(section: Section, { params }: Props) {
  const { lang, slug } = await params;
  const article = await getArticle(toLang(lang), section, slug);
  if (!article) notFound();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#050816",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 36 }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#00d9ff" strokeWidth="1.6">
            <path d="M12 3l9 4.5-9 4.5-9-4.5z M3 12l9 4.5 9-4.5 M3 16.5L12 21l9-4.5" />
          </svg>
          {SITE.name}
        </div>
        <div style={{ fontSize: 76, lineHeight: 1.1 }}>{plain(article.title)}</div>
        <div style={{ fontSize: 34, color: "#9fb1ca" }}>{plain(TOPICS[article.topic][article.lang])}</div>
      </div>
    ),
    imageSize,
  );
}
