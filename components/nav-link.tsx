"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ComponentProps, forwardRef } from "react";
import { withoutLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string; title: string };

// SheetClose passes its click handler and ref through `asChild`.
const NavLink = forwardRef<HTMLAnchorElement, Props>(function NavLink(
  { href, title, className, ...props },
  ref,
) {
  const active = withoutLang(usePathname()).startsWith(withoutLang(href));
  return (
    <Link
      ref={ref}
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-lg px-3 py-2.5 text-sm max-lg:text-2xl max-lg:font-semibold",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    >
      {title}
    </Link>
  );
});

export default NavLink;
