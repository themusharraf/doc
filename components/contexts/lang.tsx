"use client";

import { createContext, type ReactNode, useContext } from "react";
import { type Lang, UI } from "@/lib/i18n";

const LangContext = createContext<Lang>("uz");

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang() {
  const lang = useContext(LangContext);
  return { lang, ui: UI[lang] };
}
