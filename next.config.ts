import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

// Every path ends in a slash, as superstyling.dev's always have (its assets were served with html_handling auto-trailing-slash).
const config: NextConfig = {
  trailingSlash: true,
  // cf-worker.mjs answers a missing slash with a 307, as the static site did; Next's own redirect would be a 308, and would move /api/contact.
  skipTrailingSlashRedirect: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default config;

initOpenNextCloudflareForDev();
