import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "cdn.shopify.com",
      pathname: "/s/files/**",
    },
  ],
},
allowedDevOrigins: ['catfish-partition-matador.ngrok-free.dev']
};

export default nextConfig;
