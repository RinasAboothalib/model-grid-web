import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

const COOKIE = "mg_staff"
const HOURS = 12

function sign(value: string) {
  const secret = process.env.SESSION_SECRET
  if (!secret || !process.env.STAFF_PASSWORD) throw new Error("STAFF_PASSWORD and SESSION_SECRET must be set")
  // The password is part of the key, so changing it signs everyone out.
  return createHmac("sha256", secret + process.env.STAFF_PASSWORD).update(value).digest("hex")
}

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest())

export function credentialsMatch(email: string, password: string) {
  const { STAFF_EMAIL, STAFF_PASSWORD } = process.env
  if (!STAFF_EMAIL || !STAFF_PASSWORD) return false
  // Check both every time, so the response doesn't reveal which one was wrong.
  const emailOk = same(email.trim().toLowerCase(), STAFF_EMAIL.trim().toLowerCase())
  const passwordOk = same(password, STAFF_PASSWORD)
  return emailOk && passwordOk
}

export async function startSession() {
  const expires = String(Date.now() + HOURS * 3600_000)
  ;(await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 3600,
  })
}

export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}

export async function isStaff() {
  const [expires, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".")
  if (!expires || !mac || Number(expires) < Date.now()) return false
  return same(mac, sign(expires))
}
