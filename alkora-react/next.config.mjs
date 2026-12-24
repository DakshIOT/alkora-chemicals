/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const staticExport = process.env.NEXT_OUTPUT_MODE === 'export';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
];

const nextConfig = {
  // Hostinger's Next.js Web App preset builds and runs the standalone
  // server from .next. Set NEXT_OUTPUT_MODE=export only for the static
  // fallback/GitHub preview build, which writes out/.
  output: staticExport ? 'export' : 'standalone',
  trailingSlash: true,
  poweredByHeader: false,
  compress: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  ...(staticExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: '/:path*',
              headers: securityHeaders,
            },
            {
              source: '/admin/:path*',
              headers: [
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'Cache-Control', value: 'no-store' },
                { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
              ],
            },
            {
              source: '/api/admin/:path*',
              headers: [
                { key: 'Cache-Control', value: 'no-store' },
                { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
              ],
            },
            {
              source: '/assets/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
            {
              source: '/_next/static/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
          ];
        },
        async redirects() {
          return [
            {
              source: '/:path*',
              has: [{ type: 'host', value: 'www.alkorachemicals.com' }],
              destination: 'https://alkorachemicals.com/:path*',
              permanent: true,
            },
            { source: '/home', destination: '/', permanent: true },
            {
              source: '/terms',
              destination: '/terms-and-conditions/',
              permanent: true,
            },
            {
              source: '/privacy',
              destination: '/privacy-policy/',
              permanent: true,
            },
            {
              source: '/refund',
              destination: '/refund-policy/',
              permanent: true,
            },
          ];
        },
      }),
};

export default nextConfig;
