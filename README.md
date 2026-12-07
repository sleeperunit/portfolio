# Precious Iheanyi (`sleeperunit`)

Editorial portfolio and developer documentation for **Precious Iheanyi** ([sleeperunit.cv](https://sleeperunit.cv), formerly `iamprecieee`).

## Stack

- React 18, TypeScript, Vite
- React Router (`/` overview, `/projects/:id` project detail pages, `/docs/:projectId/:pageId` documentation)
- Framer Motion (`useReducedMotion` + physics-driven notebook sheets)
- React Markdown + Remark GFM + React Syntax Highlighter
- Native View Transitions API, CSS Scroll-Driven Animations, and native `<dialog>` command palette (`Cmd+K` / `Ctrl+K`)
- Technical SEO (`robots.txt`, `sitemap.xml`, `site.webmanifest`, Open Graph/Twitter assets, per-route canonicals, and Schema.org JSON-LD)

## Development

```bash
npm install
npm run dev
```

## Build & Verification

```bash
npm run lint
npm run build
```

SPA routing rewrites are configured for Pxxl (`pxxl.toml`), Vercel (`vercel.json`), and Netlify/Cloudflare Pages (`public/_redirects`).
