import type { NextConfig } from "next";

// GITHUB_PAGES=1 builds a static copy for GitHub Pages, served under the repo name.
const pages = process.env.GITHUB_PAGES === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // A static export cannot use these, so the GitHub Pages build leaves them off.
  cacheComponents: !pages,
  partialPrefetching: !pages,
  ...(pages && {
    output: "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
    ...(pages && { resolveAlias: { "@/app/actions": "./src/app/actions.static.ts" } }),
  },
};

export default nextConfig;
