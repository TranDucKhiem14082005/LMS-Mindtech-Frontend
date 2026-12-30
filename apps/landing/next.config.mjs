import { fileURLToPath } from 'node:url';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

export default function nextConfig(phase) {
  const config = {
    output: 'standalone',
    poweredByHeader: false,
    reactStrictMode: true,
    images: { unoptimized: true },
    experimental: { outputFileTracingRoot: fileURLToPath(new URL('../../', import.meta.url)) },
  };
  if (phase !== PHASE_DEVELOPMENT_SERVER) return config;

  const api = process.env.API_INTERNAL_URL || 'http://localhost:4000';
  return { ...config, distDir: '.next-dev', rewrites: async () => [{ source: '/api/:path*', destination: `${api}/api/:path*` }] };
}
