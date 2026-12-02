# JK Handlooms

Premium Indian handloom saree storefront, organized as an npm-workspaces monorepo.

## Stack

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS 4, shadcn/ui, Lucide (`apps/web`)
- **Backend:** Express 5 and TypeScript (`apps/api`) — customer accounts, sessions and orders
- **Database:** MongoDB via Mongoose

## Requirements

- Node.js 20.9 or later
- npm
- MongoDB (required for sign-in, accounts and checkout; the catalog, cart and wishlist work without it)

## Getting started

```bash
npm install
cp apps/api/.env.example apps/api/.env   # set MONGODB_URI
npm run dev
```

- Storefront: <http://localhost:3000>
- API health endpoint: <http://localhost:4000/api/health>

The web app proxies `/api/*` to the API (see `apps/web/next.config.ts`), so the session cookie is first-party.
Set `API_BASE_URL` (backend base URL including `/api`) / `NEXT_PUBLIC_SITE_URL` for the web app if the defaults in `apps/web/.env.example` don't fit.

## How it fits together

- **Catalog** — product, weave and editorial image data live in `apps/web/src/lib/catalog.ts`; every page consumes these arrays.
- **Cart & wishlist** — client-side, persisted to `localStorage` (`apps/web/src/lib/store.tsx`).
- **Accounts** — email/password with scrypt hashing and httpOnly session cookies (`apps/api/src/routes/auth.ts`).
  `/account`, `/checkout`, `/orders` and `/order/[id]` require a signed-in customer.
- **Password reset** — no email provider is configured yet: reset links are written to the API log
  (`apps/api/src/lib/mailer.ts`). Connect a transactional email service there before launch.
- **Orders** — `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id` (`apps/api/src/routes/orders.ts`).

## Useful commands

```bash
npm run build
npm run lint
npm run typecheck
```
