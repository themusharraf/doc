import NextLink from "next/link";
import type { ComponentProps } from "react";

export default function Link({ href, ...props }: ComponentProps<"a">) {
  if (!href) return null;
  if (href.startsWith("#")) return <a href={href} {...props} />;
  if (href.startsWith("/")) return <NextLink href={href} {...props} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
}
