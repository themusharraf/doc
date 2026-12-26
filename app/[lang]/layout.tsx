import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/contexts/lang";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { LANGS, toLang, UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import "@/styles/globals.css";

// `subsets` are preloaded. The latin one has the Uzbek letters; the browser fetches others when a page needs them.
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  axes: ["opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  preload: false, // only pages with code use it
  variable: "--font-mono",
  display: "swap",
});

type Props = { params: Promise<{ lang: string }> };

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#050816" };

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ui = UI[toLang((await params).lang)];
  return {
    title: { default: `${SITE.name}: ${ui.siteTitle}`, template: `%s | ${SITE.name}` },
    metadataBase: new URL(SITE.url),
    description: ui.siteDescription,
  };
}

export default async function RootLayout({
  children,
  params,
}: Props & { children: React.ReactNode }) {
  const { lang: value } = await params;
  if (!LANGS.some((it) => it === value)) notFound();
  const lang = toLang(value);
  return (
    <html lang={lang}>
      <body className={`${sans.variable} ${mono.variable} font-regular antialiased`}>
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {UI[lang].skip}
        </a>
        <LangProvider lang={lang}>
          <Navbar lang={lang} />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <Footer lang={lang} />
        </LangProvider>
      </body>
    </html>
  );
}
