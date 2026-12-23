"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/contexts/lang";
import { LANGS, localize, withoutLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAMES = { uz: "Oʻzbekcha", en: "English" };

/** Opens the same page in the other language. */
export function LangSwitch() {
  const { lang, ui } = useLang();
  const path = withoutLang(usePathname());
  return (
    <nav aria-label={ui.language} className="flex rounded-full bg-secondary p-0.5 text-sm font-medium">
      {LANGS.map((it) => (
        <Link
          key={it}
          href={localize(path, it)}
          hrefLang={it}
          lang={it}
          aria-label={NAMES[it]}
          aria-current={it === lang ? "true" : undefined}
          className={cn(
            "grid h-9 min-w-10 place-items-center rounded-full px-2.5 uppercase",
            it === lang
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {it}
        </Link>
      ))}
    </nav>
  );
}
