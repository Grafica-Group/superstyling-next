import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

// Every path ends in a slash, as superstyling.dev's always have (its assets were served with html_handling auto-trailing-slash).
const config: NextConfig = {
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default config;

initOpenNextCloudflareForDev();
