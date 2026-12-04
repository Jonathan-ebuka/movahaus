import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Photos are the point of the site: encode every optimised image at
    // quality 90 (Next's default is 75), as AVIF where supported, else WebP.
    qualities: [90],
    formats: ["image/avif", "image/webp"],
  },
  partialPrefetching: true,
  // The booking flow used to live at /book/request and the class list at /menu.
  async redirects() {
    return [
      { source: "/book/request", destination: "/book", permanent: false },
      { source: "/menu", destination: "/book", permanent: false },
    ];
  },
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
