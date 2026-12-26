import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { parseLines } from "@/lib/visuals/lines";
import { VisualFrame } from "./frame";
import { CodeWalkthrough } from "./lazy";

type StepProps = {
  /** Lines this step explains, for example "3-5" or "2,7-9". */
  lines: string;
  title: string;
  /** What the program holds or prints at this point. */
  output?: string;
  children: ReactNode;
};

/** Read by VisualCode, which lays its steps out itself. */
export function CodeStep(props: StepProps): ReactNode {
  throw new Error(`<CodeStep title="${props.title}"> must be placed directly inside <VisualCode>`);
}

/** A highlighted code block from the article, explained step by step. */
export function VisualCode({ title, summary, children }: { title: string; summary?: string; children: ReactNode }) {
  const parts = Children.toArray(children).filter(isValidElement);
  const steps = parts.filter((it): it is ReactElement<StepProps> => it.type === CodeStep);
  const code = parts.filter((it) => it.type !== CodeStep);
  if (code.length !== 1 || steps.length === 0) {
    throw new Error(`<VisualCode title="${title}"> needs one fenced code block and at least one <CodeStep>`);
  }
  return (
    <VisualFrame title={title} summary={summary}>
      <CodeWalkthrough
        code={code[0]}
        steps={steps.map(({ props }) => ({
          lines: parseLines(props.lines),
          title: props.title,
          output: props.output,
          body: props.children,
        }))}
      />
    </VisualFrame>
  );
}
