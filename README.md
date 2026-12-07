# Winning Product Finder

A polished frontend-only product research demonstration for the US and Canadian e-commerce markets. Built in this folder with React, TypeScript, Vite, Tailwind CSS, Recharts, and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite. The root URL redirects to `/login`, where the “Login as” dropdown offers User Dashboard and Admin Dashboard. Selecting a dashboard prefills its demo credentials. Submit the login form to open that dashboard. New visitors are also redirected to login when opening a dashboard URL directly.

```bash
npm test
npm run build
npm run preview
```

## Demo accounts

- User: `demo@winningproductfinder.com` / `Demo@123`
- Admin: `admin@winningproductfinder.com` / `Admin@123`

The selected account must match the chosen dashboard. After login, the profile menu also allows switching between the two workspaces. Authentication is simulated in localStorage and is not a production access-control system.

## What is included

- All 16 user navigation destinations: dashboard, discovery, trends, explorer, AI assistant, market intelligence, competition, calculator, sourcing, comparison, country comparison, video research, watchlist, reports, notifications, and settings.
- All 14 admin destinations: overview, users, products, categories, integrations, jobs, AI configuration, scoring, markets, API usage, reports, logs, notification rules, and settings.
- 36 deterministic products, including high-demand saturated products that receive lower scores.
- 36 AI-generated primary product photographs, 14 lifestyle gallery photographs, a custom generated logo, and generated assistant and empty-state artwork. All are optimized and stored locally.
- Four original SVG architecture/workflow diagrams, local platform icons, local category illustrations, avatars, and video thumbnails.
- Working search, 12 discovery filters, sorting, pagination, grid/table modes, quick previews, watchlists, personal notes, and comparisons of up to four products.
- Nine product-analysis tabs, weighted score breakdowns, separate confidence indicators, and responsive interactive charts.
- An editable unit-economics calculator, USD/CAD display, break-even CPA, and three scenario comparisons.
- Intent-matched local AI research with chat history, copying, recommendations, and saved reports.
- Real locally generated CSV and PDF reports plus print previews.
- Shared product data, editable user/category records, eight simulated integration configurations, connection tests, synchronization logs, and finite job execution simulations.
- Editable scoring weights with a required total of 100%; changes update user-facing scores immediately.
- Profile and research preferences, light/dark themes, responsive/collapsible navigation, command-K search, keyboard-accessible dialogs, toasts, and complete demo reset.

## Data and calculations

All market figures, platform health, suppliers, competitor stores, reviews, engagement, AI responses, and usage are fictional demonstration data. No runtime external API calls, backend, database, API keys, or environment variables are required.

Core product scoring uses the eight weighted criteria in `src/data/products.ts` through `src/services/calculations.ts`. Saturation is explicitly represented by its own weighted criterion. Confidence is separate from opportunity and neither is a guarantee of success. YouTube engagement is excluded from scoring.

Gross product margin is `(retail - sourcing) / retail`. Default contribution estimates deduct sourcing, shipping, $1.20 packaging, $10 acquisition cost, and 6.9% combined payment/platform/refund allowances. The calculator lets researchers change every assumption. Fixed overhead, taxes, duties, and financing costs are excluded. The configurable starting demonstration rate is 1 USD = 1.36 CAD.

Admin changes and preferences persist under `wpf-*` localStorage keys. Settings → Demo data → Reset demo data restores the original state. Changes persist in the current browser; there is no cross-device synchronization. Scheduled jobs run only when their local simulation is triggered, not as real background jobs.

## Deployment on Vercel

Import this folder as a Vite project. Build command: `npm run build`. Output directory: `dist`. Environment variables: none. `vercel.json` supplies the SPA fallback for nested user and admin routes. The folder is prepared for deployment; no external deployment was requested or performed.

## Structure

- `src/components`: shell, reusable UI, product cards/tables, charts.
- `src/pages`: research, user tools, and administration screens.
- `src/context/Store.tsx`: shared persistent demo state.
- `src/data/products.ts`: deterministic catalog and related datasets.
- `src/services/calculations.ts`: scores, economics, currency, and CSV utilities.
- `src/test`: route and workflow tests.
- `public/assets`: all local visual assets and fonts.
- `scripts/prepare-assets.mjs`: idempotent product/illustration optimization and local vector asset preparation.
- `docs/asset-generation.md`: image generation method, prompt set, and asset destinations.

## Validation

The production TypeScript/Vite build and DOM-based interaction/route tests are available via the commands above. Asset tests validate every primary image, required gallery, local illustration, and logo. The development server returns HTTP 200, including nested routes. Visual browser QA could not be completed because the connected browser access host was unavailable in this session.
