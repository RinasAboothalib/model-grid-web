"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { fieldError, readApplication, type Field } from "@/lib/application"
import { isDay, validTimes } from "@/lib/calendar"
import { parseLinks } from "@/lib/social"
import { endSession, isStaff, credentialsMatch, startSession } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { allow } from "@/lib/server/rate-limit"

export async function login(form: FormData) {
  // 10 tries per 15 minutes. If the database is unreachable, nobody gets in.
  const allowed = await allow("login", await headers(), 10, 900).catch((error) => {
    console.error("Staff login: database unreachable", error)
    return null
  })
  if (allowed === null) redirect("/staff?error=3")
  if (!allowed) redirect("/staff?error=2")
  if (!credentialsMatch(String(form.get("email") ?? ""), String(form.get("password") ?? ""))) {
    await new Promise((resolve) => setTimeout(resolve, 1000)) // slows down guessing
    redirect("/staff?error=1")
  }
  await startSession()
  redirect("/staff")
}

export async function logout() {
  await endSession()
  redirect("/staff")
}

export async function setApplicationStatus(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const sql = db()
  const id = String(form.get("id"))
  const status = String(form.get("status"))
  await sql.transaction([
    sql`UPDATE applications SET status = ${status}, updated_at = now() WHERE person_id = ${id}`,
    // Newly approved people start as models; staff can change that in the details.
    sql`INSERT INTO models (person_id)
        SELECT person_id FROM applications WHERE person_id = ${id} AND status = 'approved'
          AND NOT EXISTS (SELECT 1 FROM influencers WHERE person_id = ${id})
        ON CONFLICT DO NOTHING`,
  ])
  revalidatePath("/staff")
}

/** Every detail of one person. Returns what to fix when something is refused. */
export async function saveDetails(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const work = (name: string) => String(form.get(name) ?? "").replace(/\r/g, "").trim().slice(0, 2000)
  const influencer = form.has("influencer")
  const model = form.has("model") || !influencer // everyone approved is at least one of the two
  const id = String(form.get("id"))
  const data = readApplication((key) => String(form.get(key) ?? ""))
  // Instagram and TikTok may be left empty here; sign-ups must answer them.
  for (const field of (Object.keys(data) as Field[]).filter((f) => f !== "instagram" && f !== "tiktok")) {
    const error = fieldError(field, data)
    if (error) return error
  }
  const sql = db()
  await sql.transaction([
    sql`UPDATE people SET full_name = ${data.fullName}, phone = ${data.phone}, age = ${Number(data.age)}, guardian_phone = ${data.guardianPhone},
          height_cm = ${Number(data.height)}, dress_size = ${data.dressSize}, shoot_preference = ${data.shootPreference},
          instagram = ${data.instagram}, tiktok = ${data.tiktok}, updated_at = now() WHERE id = ${id}`,
    model
      ? sql`INSERT INTO models VALUES (${id}, ${work("model_work")}) ON CONFLICT (person_id) DO UPDATE SET past_work = EXCLUDED.past_work`
      : sql`DELETE FROM models WHERE person_id = ${id}`,
    influencer
      ? sql`INSERT INTO influencers VALUES (${id}, ${work("influencer_work")}) ON CONFLICT (person_id) DO UPDATE SET past_work = EXCLUDED.past_work`
      : sql`DELETE FROM influencers WHERE person_id = ${id}`,
    sql`DELETE FROM social_links WHERE person_id = ${id}`,
    ...parseLinks(data.links).links.map((url) => sql`INSERT INTO social_links (person_id, url) VALUES (${id}, ${url})`),
  ])
  revalidatePath("/staff")
}

export async function setBookingStatus(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  await db()`UPDATE booking_requests SET status = ${String(form.get("status"))}, updated_at = now() WHERE id = ${String(form.get("id"))}`
  revalidatePath("/staff")
}

export async function addShoot(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const day = String(form.get("day") ?? "")
  const time = String(form.get("time") ?? "")
  const end = String(form.get("end") ?? "")
  const client = String(form.get("client") ?? "").trim().slice(0, 120)
  const notes = String(form.get("notes") ?? "").trim().slice(0, 1000)
  const people = form.getAll("model").map(String).filter((id) => /^[0-9a-f-]{36}$/.test(id))
  if (!people.length) return "Choose who to book."
  if (!client || !isDay(day)) return "Enter a client and a date."
  if (!validTimes(time, end)) return "The end time needs a start time before it."
  // shortcut: overlapping shoots aren't blocked (the day's list shows them), add a check if double bookings happen.
  // One statement, so a shoot is never saved without its people.
  await db()`
    WITH chosen AS (SELECT person_id FROM applications WHERE person_id = ANY(${people}::uuid[]) AND status = 'approved'),
    shoot AS (
      INSERT INTO shoots (day, starts_at, ends_at, client, notes)
      SELECT ${day}::date, ${time || null}::time, ${end || null}::time, ${client}, ${notes} WHERE EXISTS (SELECT 1 FROM chosen)
      RETURNING id
    )
    INSERT INTO shoot_people (shoot_id, person_id) SELECT shoot.id, chosen.person_id FROM shoot, chosen`
  revalidatePath("/staff/calendar")
}

/** Takes one person off a shoot, or cancels the whole shoot when no person is given. */
export async function removeShoot(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const sql = db()
  const id = String(form.get("id"))
  const person = form.get("person")
  if (person) {
    await sql.transaction([
      sql`DELETE FROM shoot_people WHERE shoot_id = ${id} AND person_id = ${String(person)}`,
      sql`DELETE FROM shoots WHERE id = ${id} AND NOT EXISTS (SELECT 1 FROM shoot_people WHERE shoot_id = ${id})`,
    ])
  } else {
    await sql`DELETE FROM shoots WHERE id = ${id}`
  }
  revalidatePath("/staff/calendar")
}

export async function moveShoot(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const day = String(form.get("day") ?? "")
  const time = String(form.get("time") ?? "")
  const end = String(form.get("end") ?? "")
  if (!isDay(day)) return "Choose a date."
  if (!validTimes(time, end)) return "The end time needs a start time before it."
  await db()`UPDATE shoots SET day = ${day}, starts_at = ${time || null}, ends_at = ${end || null} WHERE id = ${String(form.get("id"))}`
  revalidatePath("/staff/calendar")
}
