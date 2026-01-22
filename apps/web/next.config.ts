import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Fixes Next.js picking the wrong workspace root on Windows
  // when another pnpm-lock.yaml exists higher up (e.g. C:\Users\User\pnpm-lock.yaml).
  outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
