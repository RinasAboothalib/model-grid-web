import { createHash } from "node:crypto"
import { db } from "@/lib/server/db"

/**
 * Fixed-window counter kept in Postgres, so every server instance shares it.
 * Returns false once an address has used up `limit` tries in the window.
 */
export async function allow(action: string, headers: Headers, limit: number, windowSeconds: number) {
  // The host (e.g. Vercel) sets these headers. The address is stored only as a hash.
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"
  const key = `${action}:${createHash("sha256").update(ip).digest("hex")}`
  const [row] = await db()`
    INSERT INTO rate_limits AS r (key, hits, resets_at)
    VALUES (${key}, 1, now() + make_interval(secs => ${windowSeconds}))
    ON CONFLICT (key) DO UPDATE SET
      hits = CASE WHEN r.resets_at < now() THEN 1 ELSE r.hits + 1 END,
      resets_at = CASE WHEN r.resets_at < now() THEN excluded.resets_at ELSE r.resets_at END
    RETURNING hits`
  return row.hits <= limit
}
