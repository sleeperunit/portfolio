# Precious Iheanyi (`sleeperunit`)

Editorial portfolio and developer documentation for **Precious Iheanyi** ([sleeperunit.cv](https://sleeperunit.cv), formerly `iamprecieee`).

## Stack

- React 18, TypeScript, Vite
- React Router (`/` overview, `/projects/:id` project detail pages, `/docs/:projectId/:pageId` documentation)
- Framer Motion (`useReducedMotion` + physics-driven notebook sheets)
- React Markdown + Remark GFM + React Syntax Highlighter
- Procedural Canvas 2D lighting and sheet transitions, native View Transitions API, and a `<dialog>` command palette (`Cmd+K` / `Ctrl+K`)
- Technical SEO (`robots.txt`, `sitemap.xml`, `site.webmanifest`, Open Graph/Twitter assets, per-route canonicals, and Schema.org JSON-LD)

## Development

Use Node.js 22.18+ or a current LTS release with native TypeScript stripping for the simulation tests.

```bash
npm ci
npm run dev
```

## Build & Verification

```bash
npm run lint
npm test
npm run build
```

SPA routing is configured in `vercel.json` and `nginx.conf.template`.
