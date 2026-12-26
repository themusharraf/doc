import type { ComponentProps } from "react";
import Copy from "./copy";
import PlainLabel from "./plain-label";

const LANGUAGES: Record<string, string> = {
  bash: "Terminal",
  ini: "INI",
  javascript: "JavaScript",
  json: "JSON",
  py: "Python",
  python: "Python",
  sql: "SQL",
  yaml: "YAML",
};

type Props = ComponentProps<"pre"> & { raw?: string; language?: string };

export default function Pre({ children, raw = "", language, ...rest }: Props) {
  const label = language && LANGUAGES[language];
  return (
    <div
      className="code-block my-7 overflow-hidden rounded-2xl bg-card text-foreground"
      data-diagram={label ? undefined : ""}
    >
      <div className="flex h-11 items-center justify-between pl-5 pr-1 text-sm text-muted-foreground">
        <span>{label ?? <PlainLabel />}</span>
        <Copy content={raw} />
      </div>
      <pre {...rest} tabIndex={0}>
        {children}
      </pre>
    </div>
  );
}
