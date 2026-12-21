import { randomUUID } from "node:crypto"
import { after } from "next/server"
import sharp from "sharp"
import { PHOTO_COUNT, PHOTO_MAX_BYTES, applicationError, readApplication } from "@/lib/application"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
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
    // Re-encoding also rejects non-images and strips location data.
    const webp = await sharp(await file.arrayBuffer(), { limitInputPixels: 30_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()
      .catch(() => null)
    if (!webp) return fail("Photos must be images.")
    photos.push(webp)
  }

  const id = randomUUID()
  const keys = photos.map((_, i) => `applications/${id}/${i + 1}.webp`)
  try {
    const sql = db()
    await Promise.all(photos.map((bytes, i) => putPhoto(keys[i], bytes)))
    await sql.transaction([
      sql`INSERT INTO applications (id, full_name, phone, instagram, tiktok, age, guardian_phone, height_cm, dress_size, shoot_preference, status)
          VALUES (${id}, ${data.fullName}, ${data.phone}, ${data.instagram}, ${data.tiktok}, ${Number(data.age)},
                  ${data.guardianPhone}, ${Number(data.height)}, ${data.dressSize}, ${data.shootPreference}, ${staff ? "approved" : "new"})`,
      ...photos.map(
        (bytes, i) => sql`INSERT INTO application_photos (application_id, position, s3_key, size_bytes)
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
