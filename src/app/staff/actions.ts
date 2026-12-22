"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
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

/** Past work shown in the model's public file, one job per line. */
export async function setModelWork(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  const work = String(form.get("work") ?? "").replace(/\r/g, "").trim().slice(0, 2000)
  await db()`UPDATE applications SET work = ${work}, updated_at = now() WHERE id = ${String(form.get("id"))}`
  revalidatePath("/staff")
}

export async function setBookingStatus(form: FormData) {
  if (!(await isStaff())) redirect("/staff")
  await db()`UPDATE booking_requests SET status = ${String(form.get("status"))}, updated_at = now() WHERE id = ${String(form.get("id"))}`
  revalidatePath("/staff")
}
