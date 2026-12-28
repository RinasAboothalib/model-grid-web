import { randomUUID } from "node:crypto"
import { PHOTO_COUNT, PHOTO_MAX_BYTES } from "@/lib/application"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { toWebp } from "@/lib/server/photo"
import { deletePhoto, putPhoto } from "@/lib/server/s3"

const fail = (error: string, status = 400) => Response.json({ error }, { status })

/** Staff replacing one of a person's photos. */
export async function POST(request: Request) {
  if (!(await isStaff().catch(() => false))) return fail("Please log in again.", 401)
  const form = await request.formData().catch(() => null)
  const id = String(form?.get("id") ?? "")
  const position = Number(form?.get("position"))
  const file = form?.get("photo")
  if (!/^[0-9a-f-]{36}$/.test(id) || !Number.isInteger(position) || position < 1 || position > PHOTO_COUNT || !(file instanceof File)) return fail("Invalid request.")
  if (file.size > PHOTO_MAX_BYTES) return fail("That photo is too large.")
  const webp = await toWebp(file)
  if (!webp) return fail("That file isn’t a photo.")

  // A new name each time, so no browser keeps showing the old picture.
  const key = `applications/${id}/${position}-${randomUUID()}.webp`
  try {
    const sql = db()
    const [old] = await sql`SELECT s3_key FROM application_photos WHERE application_id = ${id} AND position = ${position}`
    await putPhoto(key, webp)
    await sql`
      INSERT INTO application_photos (application_id, position, s3_key, size_bytes) VALUES (${id}, ${position}, ${key}, ${webp.length})
      ON CONFLICT (application_id, position) DO UPDATE SET s3_key = EXCLUDED.s3_key, size_bytes = EXCLUDED.size_bytes`
    // The old file goes last, once nothing points at it.
    if (old) await deletePhoto(old.s3_key).catch((error) => console.error("Old photo not deleted", error))
  } catch (error) {
    console.error("Photo not replaced", error)
    await deletePhoto(key).catch(() => {})
    return fail("Couldn’t save the photo. Please try again.", 500)
  }
  return Response.json({ ok: true })
}
