import type { NextConfig } from "next";

const BACKEND = process.env.BACKEND_URL || "http://localhost:5000";

const nextConfig: NextConfig = {
  // The browser only talks to localhost:3000; Next passes these on to the backend.
  // Same address = login cookies work with no extra setup.
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${BACKEND}/api/v1/:path*` },
      { source: "/uploads/:path*", destination: `${BACKEND}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
