# Portfolio site: developer notes

Next.js 16 (static export), React 19, TypeScript and React Three Fiber.
Russian (default) at `/`, English at `/en`, Uzbek at `/uz`. The resume at `/resume` is in English.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

## Where things live

| What | Where |
|---|---|
| Resume, experience, projects (English) | `src/content/portfolio.ts` |
| Their Russian and Uzbek text | `src/content/l10n/ru.ts`, `uz.ts` |
| Case studies | `src/content/cases/en.ts`, `ru.ts`, `uz.ts`; order in `src/content/index.ts` |
| Interface text | `src/i18n/dict/en.ts`, `ru.ts`, `uz.ts` |
| Lab demos | `src/modules/lab/<demo>/` |
| Link-preview images | drawn at build time by `src/app/og/[name]/route.tsx` |

Demo links: `/#lab/kometa` opens the Lab on that demo (ids in `src/modules/lab/ids.ts`).

## Deploy

The site is plain static files in `out/`, so any static host works. Set
`NEXT_PUBLIC_SITE_URL` to the real address first (see `.env.example`): link previews,
the sitemap and canonical links need it.

- **Vercel:** import the repo, add `NEXT_PUBLIC_SITE_URL` under Environment Variables, deploy. No other settings.
- **Netlify:** import the repo; `netlify.toml` already sets the build and `NEXT_PUBLIC_SITE_URL`. Live at https://abdurahmonrahmatjonov.netlify.app; change the address there if the domain changes.
- **Cloudflare Pages:** build command `npm run build`, output directory `out`, plus the variable.

After the first deploy, check a link preview with the Telegram bot @WebpageBot or
https://www.opengraph.xyz, and submit `/sitemap.xml` in Google Search Console.
