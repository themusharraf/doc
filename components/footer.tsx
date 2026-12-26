import { type Lang, localize, UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export function Footer({ lang }: { lang: Lang }) {
  const ui = UI[lang];
  const links = [
    { title: "Telegram", href: SITE.telegram },
    { title: "Instagram", href: SITE.instagram },
    { title: ui.author, href: SITE.author },
    { title: "RSS", href: localize("/rss.xml", lang) },
    { title: ui.support, href: SITE.sponsor },
  ];

  return (
    <footer className="border-t">
      <div className="container flex flex-col gap-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          {SITE.name}, {ui.license}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map(({ title, href }) => (
            <li key={title}>
              <a href={href} className="inline-block py-1.5 font-medium hover:text-primary hover:underline hover:underline-offset-4">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
