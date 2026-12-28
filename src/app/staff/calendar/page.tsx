import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { avatarUrl } from "../avatar"
import Shell from "../Shell"
import ModelList from "./ModelList"
import ShootCalendar, { type Shoot } from "./ShootCalendar"

export const metadata: Metadata = { title: "Shoot calendar | Model Grid", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

type Row = Record<string, any>

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ model?: string; book?: string }> }) {
  if (!(await isStaff())) redirect("/staff")
  const params = await searchParams
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" })

  let models: Row[] = []
  let shoots: Shoot[] = []
  let failed = false
  let selected: Row | undefined
  try {
    const sql = db()
    models = await sql`
      SELECT pe.id, pe.full_name, concat_ws(' & ', CASE WHEN m.person_id IS NOT NULL THEN 'Model' END, CASE WHEN i.person_id IS NOT NULL THEN 'Influencer' END) AS role,
             (SELECT s3_key FROM photos p WHERE p.person_id = pe.id ORDER BY position LIMIT 1) AS key
      FROM people pe
      JOIN applications a ON a.person_id = pe.id AND a.status = 'approved'
      LEFT JOIN models m ON m.person_id = pe.id
      LEFT JOIN influencers i ON i.person_id = pe.id
      ORDER BY pe.full_name`
    models = await Promise.all(models.map(async (m, i) => ({ ...m, photo: await avatarUrl(m.key, i) })))
    selected = models.find((m) => m.id === params.model)
    // Everyone's shoots, even for one model: the booking form needs to show who is busy.
    // shortcut: loads a year back and everything ahead, fetch by visible range if that gets slow.
    shoots = (await sql`
      SELECT s.id, pe.id AS "modelId", pe.full_name AS model, NOT EXISTS (SELECT 1 FROM models m WHERE m.person_id = pe.id) AS influencer,
             to_char(s.day, 'YYYY-MM-DD') AS day, to_char(s.starts_at, 'HH24:MI') AS start, to_char(s.ends_at, 'HH24:MI') AS "end", s.client, s.notes
      FROM shoots s
      JOIN shoot_people sp ON sp.shoot_id = s.id
      JOIN people pe ON pe.id = sp.person_id
      JOIN applications a ON a.person_id = pe.id AND a.status = 'approved'
      WHERE s.day > ${today}::date - 365
      ORDER BY s.day, s.starts_at NULLS FIRST`) as Shoot[]
  } catch (error) {
    console.error("Calendar query failed", error)
    failed = true
  }

  return (
    <Shell active="calendar" title="Shoot calendar">
        {failed && <p className="mt-6 text-mag">Couldn’t load the calendar. Check DATABASE_URL and run “npm run db:setup”.</p>}
        {!failed && models.length === 0 && <p className="mt-6 text-char/70">No approved models yet. Approve or add a model first.</p>}

        {!failed && models.length > 0 && (
          <div className="grid items-start gap-3 xl:grid-cols-[13rem_minmax(0,1fr)]">
            <ModelList models={models as React.ComponentProps<typeof ModelList>["models"]} selected={selected?.id ?? ""} />

            <ShootCalendar
              key={`${selected?.id ?? "all"}-${params.book ?? ""}`}
              startBooking={params.book === "1"}
              shoots={shoots}
              models={models.map((m) => ({ id: m.id, name: m.full_name, photo: m.photo }))}
              selected={selected?.id ?? ""}
              today={today}
            />
          </div>
        )}
    </Shell>
  )
}
