"use client";

import Link from "next/link";
import { useLang } from "@/components/contexts/lang";
import { localize } from "@/lib/i18n";

export default function NotFound() {
  const { lang, ui } = useLang();
  return (
    <div className="container max-w-3xl py-24">
      <h1 className="text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">{ui.notFoundTitle}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{ui.notFoundText}</p>
      <Link
        href={localize("/blog", lang)}
        className="mt-6 inline-flex h-12 items-center rounded-full bg-foreground px-7 font-medium text-background"
      >
        {ui.read}
      </Link>
    </div>
  );
}
