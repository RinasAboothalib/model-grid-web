import { randomUUID } from "node:crypto"
import { after } from "next/server"
import { PHOTO_COUNT, PHOTO_MAX_BYTES, applicationError, readApplication } from "@/lib/application"
import { parseLinks } from "@/lib/social"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { toWebp } from "@/lib/server/photo"
import { notify } from "@/lib/server/notify"
import { allow } from "@/lib/server/rate-limit"
import { deletePhoto, putPhoto } from "@/lib/server/s3"

const fail = (error: string, status = 400) => Response.json({ error }, { status })

export async function POST(request: Request) {
  // Logged-in staff adding a model: approved straight away and not rate limited.
  const staff = new URL(request.url).searchParams.has("staff")
  if (staff && !(await isStaff().catch(() => false))) return fail("Please log in again.", 401)

  // Checked before the upload is read. 5 applications an hour per address.
  const allowed = staff || (await allow("application", request.headers, 5, 3600).catch(() => null))
  if (allowed === null) return fail("We couldn't save your application. Please try again later.", 500)
  if (!allowed) return fail("Too many tries. Please wait a while and try again.", 429)

  const form = await request.formData().catch(() => null)
  if (!form) return fail("Invalid request.")

  const data = readApplication((key) => String(form.get(key) ?? ""))
  const invalid = applicationError(data)
  if (invalid) return fail(invalid)

  const files = form.getAll("photos").filter((f): f is File => f instanceof File)
  if (files.length !== PHOTO_COUNT) return fail(`Please add ${PHOTO_COUNT} photos.`)

  const photos: Uint8Array[] = []
  for (const file of files) {
    if (file.size > PHOTO_MAX_BYTES) return fail("One of the photos is too large.")
    const webp = await toWebp(file)
    if (!webp) return fail("Photos must be images.")
    photos.push(webp)
  }

  const id = randomUUID()
  const keys = photos.map((_, i) => `applications/${id}/${i + 1}.webp`)
  try {
    const sql = db()
    await Promise.all(photos.map((bytes, i) => putPhoto(keys[i], bytes)))
    await sql.transaction([
      sql`INSERT INTO people (id, full_name, phone, instagram, tiktok, age, gender, guardian_phone, height_cm, dress_size, shoot_preference)
          VALUES (${id}, ${data.fullName}, ${data.phone}, ${data.instagram}, ${data.tiktok}, ${Number(data.age)}, ${data.gender},
                  ${data.guardianPhone}, ${Number(data.height)}, ${data.dressSize}, ${data.shootPreference})`,
      sql`INSERT INTO applications (person_id, status) VALUES (${id}, ${staff ? "approved" : "new"})`,
      ...(staff ? [sql`INSERT INTO models (person_id) VALUES (${id})`] : []),
      ...parseLinks(data.links).links.map((url) => sql`INSERT INTO social_links (person_id, url) VALUES (${id}, ${url})`),
      ...photos.map(
        (bytes, i) => sql`INSERT INTO photos (person_id, position, s3_key, size_bytes)
                          VALUES (${id}, ${i + 1}, ${keys[i]}, ${bytes.length})`,
      ),
    ])
  } catch (error) {
    console.error("Application not saved", error)
    await Promise.allSettled(keys.map(deletePhoto))
    return fail("We couldn't save your application. Please try again, or message us on Instagram.", 500)
  }
  // Sent after the response, so the applicant doesn't wait for it.
  if (!staff) {
    const link = new URL("/staff", request.url).href
    after(() => notify(`New model signup: ${data.fullName}`, `${data.fullName} applied as a model.\n\nSee the details and photos: ${link}`))
  }
  return Response.json({ ok: true })
}
