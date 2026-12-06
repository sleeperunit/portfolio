# Precious I. (`sleeperunit`)

Editorial portfolio and developer documentation for **Precious I.** ([sleeperunit.cv](https://sleeperunit.cv), formerly `iamprecieee`).

## Stack

- React 18, TypeScript, Vite
- React Router (`/` overview, `/projects/:id` project sheets, `/docs/:projectId/:pageId` documentation)
- Framer Motion (`useReducedMotion` + layout filter indicator)
- React Markdown + Remark GFM + React Syntax Highlighter
- Native View Transitions API, CSS Scroll-Driven Animations, and native `<dialog>` command palette (`Cmd+K` / `Ctrl+K`)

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

SPA routing rewrites are configured in `vercel.json` and `public/_redirects`.
