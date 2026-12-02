import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* no floating "N" over the page; compile and runtime errors still show */
  devIndicators: false,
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
