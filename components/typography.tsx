import type { PropsWithChildren } from "react";

export function Typography({ children }: PropsWithChildren) {
  return (
    <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-h2:mb-4 prose-h2:mt-12 prose-h3:mt-8 prose-a:font-medium prose-a:text-primary prose-a:underline-offset-4 prose-blockquote:border-l-foreground prose-blockquote:font-normal prose-blockquote:not-italic prose-code:rounded prose-code:bg-secondary prose-code:px-1.5 prose-code:py-0.5 prose-code:font-code prose-code:text-[0.875em] prose-code:font-normal prose-code:before:content-none prose-code:after:content-none prose-li:my-1 prose-img:rounded-lg prose-hr:my-10 [&_.code-block_code]:bg-transparent [&_.code-block_code]:p-0 [&_.code-block_code]:text-inherit [&>:first-child]:mt-0">
      {children}
    </div>
  );
}
