import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optional: ALLOWED_DEV_ORIGINS=192.168.1.20,192.168.1.21 in .env.local to test from a phone on your LAN.
  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  images: {
    remotePatterns: [
      {
        // Only this project's bucket, so the image optimizer can't be used as an open proxy.
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/v0/b/wedding-memory-app-46ee4.firebasestorage.app/**",
      },
    ],
  },
  async redirects() {
    return [{ source: "/", destination: "/welcome", permanent: false }];
  },
};

export default nextConfig;
