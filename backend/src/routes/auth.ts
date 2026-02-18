import { Hono } from "hono";
import { signToken } from "../auth.js";

const router = new Hono();

router.post("/login", async (c) => {
  const { username, password } = await c.req.json<{
    username: string;
    password: string;
  }>();

  const validUsername = process.env.APP_USERNAME;
  const validPassword = process.env.APP_PASSWORD;

  if (!validUsername || !validPassword) {
    return c.json({ error: "Server not configured" }, 500);
  }

  if (username !== validUsername || password !== validPassword) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const token = await signToken(username);
  return c.json({ token });
});

export default router;
