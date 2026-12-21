import { after } from "next/server"
import { db } from "@/lib/server/db"
import { notify } from "@/lib/server/notify"
import { allow } from "@/lib/server/rate-limit"

export async function POST(request: Request) {
  const allowed = await allow("booking", request.headers, 5, 3600).catch(() => null)
  if (allowed === null) return Response.json({ error: "We couldn't send your brief. Please try again later." }, { status: 500 })
  if (!allowed) return Response.json({ error: "Too many tries. Please wait a while and try again." }, { status: 429 })

  const body = await request.json().catch(() => null)
  const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")
  const name = clean(body?.name, 120)
  const contact = clean(body?.contact, 160)
  const details = clean(body?.details, 2000)
  if (!name || contact.length < 4 || !details) return Response.json({ error: "Please fill in every field." }, { status: 400 })

  try {
    await db()`INSERT INTO booking_requests (name, contact, details) VALUES (${name}, ${contact}, ${details})`
  } catch (error) {
    console.error("Booking not saved", error)
    return Response.json(
      { error: "We couldn't send your brief. Please try again, or message us on Instagram." },
      { status: 500 },
    )
  }
  const link = new URL("/staff?tab=bookings", request.url).href
  after(() => notify(`New booking request: ${name}`, `${name}\n${contact}\n\n${details}\n\nOpen the dashboard: ${link}`))
  return Response.json({ ok: true })
}
