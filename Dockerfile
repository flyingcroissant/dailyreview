# ── Stage 1: build frontend ───────────────────────────────────────────────────
FROM oven/bun:1 AS frontend-builder

WORKDIR /app

# Install frontend deps
COPY frontend/package.json ./frontend/
RUN cd frontend && bun install --frozen-lockfile

# Vite outputs to ../backend/public (relative to frontend/), so create it
RUN mkdir -p backend/public

# Copy source and build
COPY frontend/ ./frontend/
RUN cd frontend && bun run build

# ── Stage 2: run backend ──────────────────────────────────────────────────────
FROM oven/bun:1 AS runner

WORKDIR /app

# Install backend deps (production only)
COPY backend/package.json ./backend/
RUN cd backend && bun install --frozen-lockfile --production

# Copy backend source
COPY backend/src ./backend/src
COPY backend/tsconfig.json ./backend/

# Copy built frontend from previous stage
COPY --from=frontend-builder /app/backend/public ./backend/public

WORKDIR /app/backend

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["bun", "run", "src/index.ts"]
