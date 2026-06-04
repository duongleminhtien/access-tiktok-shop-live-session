import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // xlsx is CommonJS; keep it external to the server bundle
  serverExternalPackages: ["xlsx"],
};

export default nextConfig;
