import { Hono } from "hono";
import { requireAuth } from "../auth.js";
import { getDay, saveDay } from "../storage.js";
import type { Item, ItemType } from "../types.js";

const router = new Hono();

router.use("*", requireAuth);

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

router.get("/:date", async (c) => {
  const { date } = c.req.param();
  const day = await getDay(date);
  return c.json(day);
});

router.post("/", async (c) => {
  const body = await c.req.json<{
    date?: string;
    type: ItemType;
    url?: string;
    title: string;
    notes?: string;
    recommender?: string;
  }>();

  const date = body.date ?? today();
  const day = await getDay(date);

  const item: Item = {
    id: crypto.randomUUID(),
    type: body.type,
    url: body.url,
    title: body.title,
    notes: body.notes,
    recommender: body.recommender,
    reviewed: false,
    addedAt: new Date().toISOString(),
  };

  day.items.push(item);
  await saveDay(day);

  return c.json(item, 201);
});

router.patch("/:date/:id", async (c) => {
  const { date, id } = c.req.param();
  const updates = await c.req.json<Partial<Omit<Item, "id" | "addedAt">>>();

  const day = await getDay(date);
  const idx = day.items.findIndex((i) => i.id === id);
  if (idx === -1) return c.json({ error: "Not found" }, 404);

  day.items[idx] = { ...day.items[idx], ...updates };
  await saveDay(day);

  return c.json(day.items[idx]);
});

router.delete("/:date/:id", async (c) => {
  const { date, id } = c.req.param();

  const day = await getDay(date);
  const before = day.items.length;
  day.items = day.items.filter((i) => i.id !== id);

  if (day.items.length === before) return c.json({ error: "Not found" }, 404);

  await saveDay(day);
  return c.body(null, 204);
});

export default router;
