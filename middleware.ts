import { type NextRequest, NextResponse } from "next/server";
import { internalPath } from "@/lib/i18n";

/**
 * Uzbek pages have no language in the address; inside they are /uz/...
 * This cannot be a rewrite in next.config.ts: on Vercel those also see the
 * internal ".rsc" address of an in-site navigation and miss it, giving a 404.
 */
export function middleware(request: NextRequest) {
  const path = internalPath(request.nextUrl.pathname);
  if (!path) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = path;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except files that are served as they are.
  matcher: ["/((?!_next/|_vercel/|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpg|svg|webp)$).*)"],
};
