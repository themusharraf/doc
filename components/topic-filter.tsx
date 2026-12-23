"use client";

import { useState } from "react";
import { ArticleList } from "@/components/article-list";
import { useLang } from "@/components/contexts/lang";
import type { ArticleSummary } from "@/lib/content";
import { TOPICS, type Topic } from "@/lib/site";
import { cn } from "@/lib/utils";

export function TopicFilter({ articles }: { articles: ArticleSummary[] }) {
  const { lang, ui } = useLang();
  const [topic, setTopic] = useState<Topic | null>(null);
  const shown = topic ? articles.filter((it) => it.topic === topic) : articles;
  const options: [Topic | null, string][] = [
    [null, ui.all],
    ...(Object.keys(TOPICS) as Topic[]).map((it): [Topic, string] => [it, TOPICS[it][lang]]),
  ];

  return (
    <>
      <div role="group" aria-label={ui.filter} className="flex flex-wrap gap-2">
        {options.map(([value, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={topic === value}
            onClick={() => setTopic(value)}
            className={cn(
              "h-11 rounded-full px-5 font-medium",
              topic === value
                ? "bg-foreground text-background"
                : "bg-secondary hover:bg-border",
            )}
          >
            {label}{" "}
            <span className="tabular-nums opacity-70">
              {value ? articles.filter((it) => it.topic === value).length : articles.length}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <ArticleList articles={shown} />
      </div>
    </>
  );
}
