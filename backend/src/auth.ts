import { SignJWT, jwtVerify } from "jose";
import type { Context, Next } from "hono";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "dev-secret-change-me"
);

export async function signToken(userId: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<{ userId: string }> {
  const { payload } = await jwtVerify(token, secret);
  return { userId: payload.userId as string };
}

/** Hono middleware that enforces a valid Bearer JWT. */
export async function requireAuth(c: Context, next: Next) {
  const header = c.req.header("Authorization");
  if (!header?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  try {
    const payload = await verifyToken(header.slice(7));
    c.set("userId", payload.userId);
    await next();
  } catch {
    return c.json({ error: "Unauthorized" }, 401);
  }
}
