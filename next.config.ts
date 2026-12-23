import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Articles are read from disk when an address was not prerendered.
  outputFileTracingIncludes: { "/**": ["./contents/**/*"] },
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
