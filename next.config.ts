import type { NextConfig } from "next";
import { privateRouteHeaders, staticSecurityHeaders } from "./src/lib/security/policy";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.jsicabinetry.com" },
      { protocol: "https", hostname: "gytdqouoovtwbquhgcqm.supabase.co" },
      { protocol: "https", hostname: "platform.higgsfield.ai" },
      { protocol: "https", hostname: "api.higgsfield.ai" },
      { protocol: "https", hostname: "cloud.higgsfield.ai" },
    ],
  },
  // The Content-Security-Policy is set per request in src/proxy.ts (it carries a nonce).
  async headers() {
    return [
      { source: "/:path*", headers: staticSecurityHeaders },
      { source: "/rep/:path*", headers: privateRouteHeaders },
      { source: "/admin/:path*", headers: privateRouteHeaders },
      { source: "/api/:path*", headers: privateRouteHeaders },
    ];
  },
};

export default nextConfig;
