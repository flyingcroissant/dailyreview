import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "hono/bun";
import { requireAuth } from "./auth.js";
import authRouter from "./routes/auth.js";
import itemsRouter from "./routes/items.js";
import daysRouter from "./routes/days.js";
import { getDay, saveDay } from "./storage.js";
import type { Item, ItemType } from "./types.js";

const app = new Hono();

app.use("*", cors());

app.use('/api/*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
});

app.use('/share', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
});

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: err.message || "Internal server error" }, 500);
});

// Health check (unauthenticated)
app.get("/api/health", (c) => c.json({ ok: true }));

// Disallow all crawlers
app.get("/robots.txt", (c) =>
  c.text("User-agent: *\nDisallow: /")
);

// API routes
app.route("/api/auth", authRouter);
app.route("/api/items", itemsRouter);
app.route("/api/days", daysRouter);

// PWA Web Share Target — receives shared content from mobile
app.post("/share", requireAuth, async (c) => {
  const form = await c.req.formData();
  const url = form.get("url")?.toString();
  const title = form.get("title")?.toString() ?? url ?? "Untitled";
  const text = form.get("text")?.toString();

  const date = new Date().toISOString().slice(0, 10);
  const day = await getDay(date);

  const item: Item = {
    id: crypto.randomUUID(),
    type: (url ? "link" : "note") as ItemType,
    url: url || undefined,
    title,
    notes: text || undefined,
    reviewed: false,
    addedAt: new Date().toISOString(),
  };

  day.items.push(item);
  await saveDay(day);

  // Redirect back to the app after sharing
  return c.redirect("/");
});

// Serve built frontend (populated by `bun run build` in frontend/)
app.use("/*", serveStatic({ root: "./public" }));

// SPA fallback — send index.html for any unmatched route
app.get("/*", serveStatic({ path: "./public/index.html" }));

const port = Number(process.env.PORT ?? 3000);
console.log(`Listening on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};
