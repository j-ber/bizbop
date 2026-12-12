import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Keep the dev-only badge off the page so it never covers content on the projector.
  devIndicators: false,

  // AGENTS.md is a shared, stable planning document (docs/PAIR.md).
  // Stop `next dev` from appending its managed blocks to it.
  // Version-matched Next.js docs still live in node_modules/next/dist/docs/.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
