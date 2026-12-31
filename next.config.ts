import type { NextConfig } from 'next'

// Report-only for now: violations show in the browser console without breaking anything.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://res.cloudinary.com",
  "font-src 'self' https://fonts.gstatic.com",
  "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.cloudinary.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  cacheLife: {
    // Admin saves refresh the page at once (updateTag); the 15-minute refresh is a safety net.
    // A long expire means a quiet site never makes a visitor wait for a fresh page.
    site: { stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 30 },
  },
  experimental: { globalNotFound: true },
  images: { loader: 'custom', loaderFile: './src/lib/image-loader.ts' },
  // render.ts reads these when it builds the page.
  outputFileTracingIncludes: { '/': ['./src/site/*'], '/en': ['./src/site/*'], '/admin': ['./src/site/*'] },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy-Report-Only', value: csp },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/(img|fonts|brand)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ]
  },
}

export default nextConfig
