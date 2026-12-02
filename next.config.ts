import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from 'next/constants';
import { validateDeploymentEnv } from './src/lib/config/schema';
import { securityHeaders } from './src/lib/security/headers';

export default function nextConfig(phase: string): NextConfig {
  const env = validateDeploymentEnv(
    process.env,
    [PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER].includes(phase),
  );
  return {
    poweredByHeader: false,
    reactStrictMode: true,
    // The PDF route reads the embedded faces at runtime; tracing cannot infer that from a
    // path built at call time, so the files are named explicitly.
    outputFileTracingIncludes: { '/api/documents/[id]': ['./src/lib/pdf/fonts/*.ttf'] },
    // A branding image may be 1 MB (MAX_BRANDING_BYTES); the form around it needs headroom.
    experimental: { serverActions: { bodySizeLimit: '2mb' } },
    // IndexNow engines verify the key at the site root as /<key>.txt; that path serves the
    // same guarded key file, so it is a 404 wherever /indexnow-key.txt is.
    async rewrites() {
      const key = env.INDEXNOW_KEY;
      return key && /^[A-Za-z0-9-]{8,128}$/.test(key)
        ? [{ source: `/${key}.txt`, destination: '/indexnow-key.txt' }]
        : [];
    },
    async headers() {
      return [
        {
          source: '/:path*',
          headers: securityHeaders(env.APP_ENV !== 'local' && env.APP_ENV !== 'test'),
        },
      ];
    },
  };
}
