# KAKOE Health Dashboard

A JSON-driven clinical intelligence dashboard (Next.js 15 + React + Tailwind + Recharts).
The entire patient experience renders from a single `ENGINE_OUTPUT` object in `app/page.jsx`
— swap that for a `fetch()` to your KAKOE Health Engine and everything repopulates.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Project layout

```
app/
  layout.jsx     root layout + <html>/<body>
  page.jsx       the dashboard (client component — note "use client" on line 1)
  globals.css    Tailwind directives
tailwind.config.js / postcss.config.js / next.config.mjs
```

## Editing the data
- In-app: click **Edit data**, paste a new engine response, **Apply** to re-render.
- In code: edit the `ENGINE_OUTPUT` object at the top of `app/page.jsx`, or replace it with a fetch.

## Deploy to Vercel via Git

```bash
git init
git add .
git commit -m "KAKOE Health dashboard"
git branch -M main
git remote add origin https://github.com/<your-username>/kakoe-health.git
git push -u origin main
```

Then on vercel.com → **Add New → Project** → import the repo → Vercel auto-detects Next.js → **Deploy**.
Every later `git push` to `main` auto-deploys; other branches get preview URLs.

CLI alternative: `npm i -g vercel`, then `vercel` (preview) or `vercel --prod` (production).

## Notes
- PDF export loads `html2pdf` from a CDN at runtime and rasterises the report.
  For crisp, selectable-text PDFs in production, switch to a server route using
  Puppeteer or `@react-pdf/renderer`.
- When wiring the real engine, store its URL in a Vercel Environment Variable
  (e.g. `NEXT_PUBLIC_ENGINE_URL`) rather than hardcoding it.

> Clinical decision-support output. Not a substitute for professional medical advice.
> All recommendations must be validated by the treating physician.
