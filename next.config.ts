import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  // Emit /stage/index.html and /control/index.html so the routes work on any static host.
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
