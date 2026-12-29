import type { NextConfig } from "next";
import { API_BASE } from "./src/lib/config/constants";
import { BACKEND_ORIGIN } from "./src/lib/config/env";
import { urlLocales } from "./src/lib/routing";

const nextConfig: NextConfig = {
  experimental: {
    cssChunking: "graph",
    turbopackFileSystemCacheForDev: false,
    useTypeScriptCli: false,
    workerThreads: true,
  },
  images: {
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/jcsmje02/production/**",
      },
    ],
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/images/cards/deck/**", search: "?v=complete" },
    ],
  },
  async headers() {
    return [
      {
        source: `/:locale(${urlLocales.join("|")})/:path*`,
        headers: [
          {
            key: "X-Robots-Tag",
            value: "Bingbot: ai-grounding:disallow",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/contacts",
        destination: "/",
        permanent: true,
      },
      {
        source: `/:locale(${urlLocales.join("|")})/contacts`,
        destination: "/:locale",
        permanent: true,
      },
      {
        source: "/download-from-store",
        destination: "/",
        permanent: true,
      },
      {
        source: `/:locale(${urlLocales.join("|")})/download-from-store`,
        destination: "/:locale",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: `${API_BASE}/broadcasting/auth`,
        destination: `${BACKEND_ORIGIN}/broadcasting/auth`,
      },
      {
        source: `${API_BASE}/:path*`,
        destination: `${BACKEND_ORIGIN}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
