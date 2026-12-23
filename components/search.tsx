"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/components/contexts/lang";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { searchArticles, type SearchEntry } from "@/lib/text";
import { cn } from "@/lib/utils";

export default function Search({ entries }: { entries: SearchEntry[] }) {
  const { ui } = useLang();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const results = useMemo(() => searchArticles(entries, query), [entries, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, []);

  function change(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      setSelected(0);
    }
  }

  function visit(href: string) {
    change(false);
    router.push(href);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (results.length === 0) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      const next = (selected + step + results.length) % results.length;
      setSelected(next);
      document.getElementById(`result-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      visit(results[selected].href);
    }
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex h-11 items-center gap-2.5 rounded-full px-3 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <SearchIcon className="h-[1.1rem] w-[1.1rem]" />
          <span className="sr-only sm:not-sr-only">{ui.search}</span>
          <kbd className="hidden font-regular text-sm opacity-70 md:inline">⌘K</kbd>
        </button>
      </DialogTrigger>
      <DialogContent className="top-[8vh] max-w-xl translate-y-0 gap-0 p-0 max-sm:w-[94vw]">
        <DialogTitle className="sr-only">{ui.searchTitle}</DialogTitle>
        <DialogDescription className="sr-only">
          {ui.searchHint}
        </DialogDescription>
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={ui.searchExample}
          role="combobox"
          aria-label={ui.search}
          aria-expanded
          aria-controls="results"
          aria-activedescendant={results.length ? `result-${selected}` : undefined}
          className="h-16 w-full border-b bg-transparent px-5 pr-12 text-lg outline-none"
        />
        <ul id="results" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {results.map((entry, index) => (
            <li
              key={entry.href}
              id={`result-${index}`}
              role="option"
              aria-selected={index === selected}
              onClick={() => visit(entry.href)}
              onPointerMove={() => setSelected(index)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-3",
                index === selected && "bg-secondary",
              )}
            >
              <span className="block font-medium leading-snug">{entry.title}</span>
              <span className="text-sm text-muted-foreground">{entry.topic}</span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p className="px-5 pb-6 pt-2 text-muted-foreground">
            {ui.searchEmpty}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
