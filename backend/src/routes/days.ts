import { Hono } from "hono";
import { requireAuth } from "../auth.js";
import { listDays, getDay, saveDay } from "../storage.js";

const router = new Hono();

router.use("*", requireAuth);

router.get("/", async (c) => {
  const dates = await listDays();
  return c.json({ dates });
});

router.patch("/:date", async (c) => {
  const { date } = c.req.param();
  const { closed } = await c.req.json<{ closed: boolean }>();

  const day = await getDay(date);
  day.closed = closed;
  await saveDay(day);

  return c.json(day);
});

export default router;
