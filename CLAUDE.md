# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Use `bun` (not npm) for all package management and scripts.

```bash
# Install all workspace deps
bun install

# Development (run both concurrently in separate terminals)
cd backend && bun run dev     # API server with watch mode on :3000
cd frontend && bun run dev    # Vite dev server on :5173 (proxies /api → :3000)

# Typecheck
cd backend && bun run typecheck
cd frontend && bun run typecheck

# Build frontend (output → backend/public/)
cd frontend && bun run build

# Run backend (serves API + built frontend)
cd backend && bun run start
```

## Architecture

Bun monorepo with two workspaces: `frontend/` and `backend/`. In production, Vite builds the React SPA into `backend/public/`, and the single Hono process serves both the API and the static frontend.

### Backend (`backend/src/`)

- **`index.ts`** — Hono entry point. Mounts API routers, the `/share` PWA share target endpoint, and static file serving from `./public/`.
- **`storage.ts`** — All S3 reads/writes via `@aws-sdk/client-s3`. Each day is a single JSON file named `YYYY-MM-DD.json` in the Railway Storage Bucket. `getDay()` returns an empty day struct if the file doesn't exist yet.
- **`auth.ts`** — `signToken` / `verifyToken` (jose JWTs) + `requireAuth` Hono middleware.
- **`routes/auth.ts`** — `POST /api/auth/login` — compares against `APP_USERNAME`/`APP_PASSWORD` env vars, returns JWT.
- **`routes/items.ts`** — CRUD for items within a day file. All routes are protected by `requireAuth`.
- **`routes/days.ts`** — List all stored days (`GET /api/days`) and toggle closed status (`PATCH /api/days/:date`).
- **`types.ts`** — Shared `Item`, `DayFile`, `ItemType` interfaces (duplicated in `frontend/src/types.ts`).

### Frontend (`frontend/src/`)

- **`main.tsx`** — React Router setup. `RequireAuth` wrapper checks `localStorage` for a JWT token.
- **`api/client.ts`** — All `fetch` calls to the backend. Attaches `Bearer` token from `localStorage`. On 401, clears token and redirects to `/login`.
- **`pages/`** — `LoginPage`, `TodayPage` (today's items), `DayPage` (past day via `/day/:date`), `HistoryPage` (filterable list of all days).
- **`components/`** — `NavBar`, `AddItemForm` (link/note toggle, url/title/recommender/notes fields), `ItemCard` (checkbox to mark reviewed, delete).
- **`styles.css`** — Single CSS file with CSS custom properties (`--bg`, `--surface`, `--accent`, etc.). No CSS framework.

### Data model

```ts
interface DayFile {
  date: string;    // "YYYY-MM-DD"
  closed: boolean;
  items: Item[];
}

interface Item {
  id: string;       // crypto.randomUUID()
  type: "link" | "note";
  url?: string;
  title: string;
  notes?: string;
  recommender?: string;
  reviewed: boolean;
  addedAt: string;  // ISO 8601
}
```

## Environment Variables

See `.env.example`. Required at runtime:

| Variable | Purpose |
|---|---|
| `APP_USERNAME` | Login username |
| `APP_PASSWORD` | Login password |
| `JWT_SECRET` | Signs JWTs (min 32 chars) |
| `BUCKET_ENDPOINT` | Railway Storage Bucket S3 endpoint |
| `BUCKET_ACCESS_KEY_ID` | Bucket credentials |
| `BUCKET_SECRET_ACCESS_KEY` | Bucket credentials |
| `BUCKET_NAME` | Bucket name |

## Deployment

Docker multi-stage build: Stage 1 builds the frontend with Vite, Stage 2 runs the backend and copies in the built assets. Railway uses `railway.toml` (dockerfile builder).

## Auth extensibility

Currently single-user via env vars. The JWT payload already includes a `userId` field. To extend to multi-user: replace the env var comparison in `routes/auth.ts` with a user store lookup — nothing else needs to change.
