import type { NextConfig } from 'next'

const config: NextConfig = {
  // Turbopack is the default bundler in Next.js 16 — no flag needed.
  // Top-level `turbopack` key (moved from `experimental.turbopack` in Next.js 15).
  turbopack: {
    // No custom loaders needed — CSS, fonts, and static assets are handled natively.
    // Add resolveAlias or rules here only if a webpack loader migration is required.
  },

  // Frames are served from /public/frames/ — no remote patterns needed.
  // If frames move to a CDN (e.g. Cloudflare R2), add a remotePatterns entry here.
  images: {
    formats: ['image/webp', 'image/avif'],
  },

  // React Strict Mode double-invokes effects in dev to surface side-effect bugs.
  // Required: the WindowWipe useEffect cleanup functions must be idempotent.
  reactStrictMode: true,
}

export default config
