import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* exRNA legacy routes */
  async redirects() {
    return [
      {"source": "/index.html", "destination": "/", "permanent": true},
      {"source": "/science.html", "destination": "/science", "permanent": true},
      {"source": "/capabilities.html", "destination": "/capabilities", "permanent": true},
      {"source": "/company.html", "destination": "/company", "permanent": true},
      {"source": "/careers.html", "destination": "/careers", "permanent": true},
      {"source": "/contact.html", "destination": "/contact", "permanent": true},
      {"source": "/privacy.html", "destination": "/privacy", "permanent": true},
      {"source": "/terms.html", "destination": "/terms", "permanent": true},
      {"source": "/disclaimer.html", "destination": "/disclaimer", "permanent": true},
    ];
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();
