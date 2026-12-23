import { LayersIcon, MenuIcon } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/lang-switch";
import NavLink from "@/components/nav-link";
import Search from "@/components/search";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getSearchIndex } from "@/lib/content";
import { type Lang, localize, UI } from "@/lib/i18n";
import { SECTIONS, SITE } from "@/lib/site";

export async function Navbar({ lang }: { lang: Lang }) {
  const entries = await getSearchIndex(lang);
  const ui = UI[lang];
  const links = [
    ...Object.entries(SECTIONS).map(([path, { title }]) => ({
      title: title[lang],
      href: localize(`/${path}`, lang),
    })),
    { title: "Telegram", href: SITE.telegram },
  ];
  return (
    <header className="sticky top-0 z-50 bg-background/90 dark:bg-background/70 backdrop-blur-xl">
      <div className="container flex h-14 items-center justify-between gap-3">
        <div className="flex items-center gap-8">
          <Link href={localize("/", lang)} className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <LayersIcon className="h-5 w-5" strokeWidth={1.75} />
            {SITE.name}
          </Link>
          <nav aria-label={ui.mainNav} className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink key={link.href} {...link} />
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1">
          <Search entries={entries} />
          <LangSwitch />
          <ThemeToggle />
          <Sheet>
            <SheetTrigger
              aria-label={ui.menu}
              className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" aria-describedby={undefined}>
              <SheetTitle>{ui.menu}</SheetTitle>
              <nav aria-label={ui.mobileNav} className="mt-4 flex flex-col gap-1">
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <NavLink {...link} />
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
