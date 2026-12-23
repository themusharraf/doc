import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Articles are read from disk when an address was not prerendered.
  outputFileTracingIncludes: { "/**": ["./contents/**/*"] },
  // Uzbek pages have no language in the address; inside they are /uz/...
  async rewrites() {
    return [
      { source: "/", destination: "/uz" },
      { source: "/rss.xml", destination: "/uz/rss.xml" },
      {
        source: "/:path((?!(?:uz|en)(?:/|$)|_next/|.*\\.).*)",
        destination: "/uz/:path",
      },
    ];
  },
  async redirects() {
    return [
      {
        // The same article used to be published in both sections.
        source: "/doc/python-argparse",
        destination: "/blog/python-argparse",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
