import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      canvas: { browser: '' },
    },
  },
  serverExternalPackages: ['pdfjs-dist'],
};

export default nextConfig;
