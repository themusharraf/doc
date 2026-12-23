import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/contexts/lang";
import { ThemeProvider } from "@/components/contexts/theme-provider";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { LANGS, toLang, UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import "@/styles/globals.css";

const sans = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  axes: ["opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

type Props = { params: Promise<{ lang: string }> };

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
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${sans.variable} ${mono.variable} font-regular antialiased`}
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {UI[lang].skip}
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LangProvider lang={lang}>
            <Navbar lang={lang} />
            <main id="main" className="min-h-[70vh]">
              {children}
            </main>
            <Footer lang={lang} />
          </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
