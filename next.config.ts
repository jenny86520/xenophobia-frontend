import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A self-contained server in .next/standalone for the Docker image (see Dockerfile).
  output: "standalone",
  // Set per build by deploy/scripts/update.sh: after an update, pages opened on the old build reload
  // instead of failing to find old chunks or Server Actions. Unset (local builds) means no skew protection.
  deploymentId: process.env.NEXT_DEPLOYMENT_ID || undefined,
  // Racing profiles moved under the Assetto Corsa game page (spec race-profiles「前台的設定檔頁」).
  async redirects() {
    return [
      { source: "/racing/profiles", destination: "/games/assetto-corsa/profiles", permanent: true },
      { source: "/racing/profiles/:path*", destination: "/games/assetto-corsa/profiles/:path*", permanent: true },
      // The other spelling of the /admin joke letter (spec site-easter-eggs); temporary so it is easy to drop.
      { source: "/administrator", destination: "/admin", permanent: false },
    ];
  },
};

export default nextConfig;
