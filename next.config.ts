import type { NextConfig } from "next";

/**
 * Site 100% estático (`npm run build` gera a pasta `out/`), publicado no Cloudflare Pages.
 * As imagens já ficam otimizadas em WebP dentro de /public, por isso `unoptimized`.
 * Cache Components e Partial Prefetching não funcionam com export estático.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
