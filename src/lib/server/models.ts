import { socialLinks } from "../social"
import { db } from "./db"
import { photoUrl } from "./s3"

export type PublicModel = { category: string; id: string; name: string; heightCm: number; dressSize: string; shoots: string; work: string[]; photos: string[]; links: { label: string; href: string }[] }

const SHOOTS: Record<string, string> = { fashion: "Fashion", commercial: "Commercial", both: "Fashion & commercial" }

/** Placeholders shown only while no real model is approved. */
const SAMPLES: PublicModel[] = Array.from({ length: 12 }, (_, i) => ({
  id: `sample-${i + 1}`,
  category: i % 2 ? "influencer" : "model",
  name: `Sample ${i + 1}`,
  heightCm: 164 + ((i * 5) % 17),
  dressSize: ["S", "M", "XS", "L"][i % 4],
  shoots: Object.values(SHOOTS)[i % 3],
  work: ["Sample catalogue shoot", "Sample campaign", "Sample brand reel"].slice(0, 1 + (i % 3)),
  photos: [1, 2, 3, 4].map((n) => `/assets/sample/${(i % 4) + 1}-${n}.svg`),
  // Samples point at the agency's own account, never a stranger's.
  links: socialLinks("modelgridlk", "", []),
}))

/** Approved adults for the public lookbook. First name only; social links are public, contact details and age never leave the server. */
export async function getApprovedModels(): Promise<PublicModel[]> {
  try {
    // shortcut: newest 200 across both folders, add paging when the roster outgrows it
    const rows = await db()`
      SELECT a.*, ARRAY(SELECT s3_key FROM application_photos p WHERE p.application_id = a.id ORDER BY position) AS keys,
             ARRAY(SELECT url FROM social_links l WHERE l.application_id = a.id ORDER BY url) AS links
      FROM applications a WHERE status = 'approved' AND age >= 18
      ORDER BY created_at DESC LIMIT 200`
    if (rows.length === 0) return SAMPLES
    return await Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        category: row.category ?? "model",
        name: row.full_name.trim().split(/\s+/)[0],
        heightCm: row.height_cm,
        dressSize: row.dress_size,
        links: socialLinks(row.instagram, row.tiktok, row.links),
        shoots: SHOOTS[row.shoot_preference],
        work: String(row.work ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
        // Long enough for a tab left open; the bucket stays private.
        photos: await Promise.all((row.keys as string[]).map((key) => photoUrl(key, 6 * 3600))),
      })),
    )
  } catch (error) {
    console.error("Lookbook: could not load models", error)
    return [] // the lookbook shows its empty message
  }
}
