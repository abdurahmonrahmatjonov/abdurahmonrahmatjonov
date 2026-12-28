// Set NEXT_PUBLIC_SITE_URL to the real domain when deploying: link previews and the sitemap need absolute URLs.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')
