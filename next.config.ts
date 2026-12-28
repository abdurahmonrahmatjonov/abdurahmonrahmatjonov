import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Fully static: deploy the `out/` folder anywhere (Netlify, Vercel, GitHub Pages).
  output: 'export',
  images: { unoptimized: true },
  transpilePackages: ['three'],
  // one 404 page for all root layouts (Russian at /, plus /en, /uz and the resume)
  experimental: { globalNotFound: true },
}

export default nextConfig
