import { db } from "./db"
import { photoUrl } from "./s3"

export type PublicModel = { id: string; name: string; heightCm: number; dressSize: string; shoots: string; work: string[]; photos: string[] }

const SHOOTS: Record<string, string> = { fashion: "Fashion", commercial: "Commercial", both: "Fashion & commercial" }

/** Approved adults for the public lookbook. First name only; contact details, age and socials never leave the server. */
export async function getApprovedModels(): Promise<PublicModel[]> {
  try {
    // shortcut: newest 12 only, add paging when the roster outgrows it
    const rows = await db()`
      SELECT a.*, ARRAY(SELECT s3_key FROM application_photos p WHERE p.application_id = a.id ORDER BY position) AS keys
      FROM applications a WHERE status = 'approved' AND age >= 18
      ORDER BY created_at DESC LIMIT 12`
    return await Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        name: row.full_name.trim().split(/\s+/)[0],
        heightCm: row.height_cm,
        dressSize: row.dress_size,
        shoots: SHOOTS[row.shoot_preference],
        work: String(row.work ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
        // Long enough for a tab left open; the bucket stays private.
        photos: await Promise.all((row.keys as string[]).map((key) => photoUrl(key, 6 * 3600))),
      })),
    )
  } catch (error) {
    console.error("Lookbook: could not load models", error)
    return [] // the page falls back to the built-in folders
  }
}
