import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
};

export default nextConfig;
