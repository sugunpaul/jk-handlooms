# JK Handlooms

Full-stack starter for JK Handlooms, organized as an npm-workspaces monorepo.

## Stack

- **Frontend:** Next.js App Router, React, and TypeScript (`apps/web`)
- **Backend:** Express 5 and TypeScript (`apps/api`)
- **Database:** MongoDB via Mongoose

## Requirements

- Node.js 20.9 or later
- npm
- MongoDB (optional while developing the API; set `MONGODB_URI` to connect)

## Getting started

Install dependencies from the repository root:

```bash
npm install
```

Copy `apps/api/.env.example` to `apps/api/.env` and set `MONGODB_URI` if MongoDB is available. The API can also start without MongoDB; its health response will report the database as disconnected.

Run the frontend and API together:

```bash
npm run dev
```

- Frontend: <http://localhost:3000>
- API health endpoint: <http://localhost:4000/api/health>

## Useful commands

```bash
npm run build
npm run lint
npm run typecheck
```
