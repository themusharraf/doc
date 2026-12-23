"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useLang } from "@/components/contexts/lang";

export function ThemeToggle() {
  const { ui } = useLang();
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label={ui.theme}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"
    >
      <SunIcon className="h-5 w-5 dark:hidden" />
      <MoonIcon className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
