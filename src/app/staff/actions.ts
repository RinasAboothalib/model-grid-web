"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { isDay, validTimes } from "@/lib/calendar"
import { MAX_LINKS, parseLinks } from "@/lib/social"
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
  await db()`UPDATE applications SET status = ${String(form.get("status"))}, updated_at = now() WHERE id = ${String(form.get("id"))}`
  revalidatePath("/staff")
}

/** What the public file shows: folder, past work (one job per line) and extra social links. */
export async function setModelWork(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const work = String(form.get("work") ?? "").replace(/\r/g, "").trim().slice(0, 2000)
  const category = form.get("category") === "influencer" ? "influencer" : "model"
  const id = String(form.get("id"))
  const { links } = parseLinks(String(form.get("links") ?? ""))
  const instagram = String(form.get("instagram") ?? "").trim().slice(0, 200)
  const tiktok = String(form.get("tiktok") ?? "").trim().slice(0, 200)
  const sql = db()
  await sql.transaction([
    sql`UPDATE applications SET instagram = ${instagram}, tiktok = ${tiktok}, work = ${work}, category = ${category}, updated_at = now() WHERE id = ${id}`,
    sql`DELETE FROM social_links WHERE application_id = ${id}`,
    ...links.slice(0, MAX_LINKS).map((url) => sql`INSERT INTO social_links (application_id, url) VALUES (${id}, ${url})`),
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
    WITH chosen AS (SELECT id FROM applications WHERE id = ANY(${people}::uuid[]) AND status = 'approved'),
    shoot AS (
      INSERT INTO shoots (day, starts_at, ends_at, client, notes)
      SELECT ${day}::date, ${time || null}::time, ${end || null}::time, ${client}, ${notes} WHERE EXISTS (SELECT 1 FROM chosen)
      RETURNING id
    )
    INSERT INTO shoot_people (shoot_id, application_id) SELECT shoot.id, chosen.id FROM shoot, chosen`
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
      sql`DELETE FROM shoot_people WHERE shoot_id = ${id} AND application_id = ${String(person)}`,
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
