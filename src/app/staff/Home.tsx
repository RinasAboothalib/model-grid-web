import Link from "next/link"
import { db } from "@/lib/server/db"
import { avatarUrl } from "./avatar"

type Row = Record<string, any>

const card = "min-h-0 min-w-0 overflow-auto rounded-3xl bg-paper p-4 shadow-sm"
const date = (value: string | Date, options: Intl.DateTimeFormatOptions) =>
  new Date(value).toLocaleDateString("en-GB", { ...options, timeZone: "Asia/Colombo" })

function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sand font-semibold text-mag">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

function Section({ title, href, empty, rows, children }: { title: string; href: string; empty: string; rows: Row[]; children: (row: Row) => React.ReactNode }) {
  return (
    <section className={card}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link href={href} className="flex min-h-[44px] items-center text-sm font-semibold text-mag underline underline-offset-4">
          View all
        </Link>
      </div>
      {rows.length === 0 && <p className="mt-2 text-sm text-char/70">{empty}</p>}
      <ul className="mt-2 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center gap-3 rounded-2xl bg-cream p-3 text-sm">
            {children(row)}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function Home() {
  let shoots: Row[] = []
  let signups: Row[] = []
  let requests: Row[] = []
  let team: Row[] = []
  let months: Row[] = []
  let booked: Row[] = []
  let failed = false
  try {
    const sql = db()
    ;[shoots, signups, requests, team, months, booked] = await Promise.all([
      sql`SELECT s.id, string_agg(a.full_name, ', ' ORDER BY a.full_name) AS name, s.day::timestamp AS day, to_char(s.starts_at, 'HH24:MI') AS time, s.client
          FROM shoots s
          JOIN shoot_people sp ON sp.shoot_id = s.id
          JOIN applications a ON a.id = sp.application_id AND a.status = 'approved'
          WHERE s.day >= (now() AT TIME ZONE 'Asia/Colombo')::date
          GROUP BY s.id ORDER BY s.day, s.starts_at NULLS FIRST LIMIT 5`,
      sql`SELECT id, full_name AS name, status, created_at FROM applications WHERE status IN ('new', 'contacted') ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT id, name, contact, created_at FROM booking_requests WHERE status <> 'closed' ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT id, full_name AS name, category, (SELECT s3_key FROM application_photos p WHERE p.application_id = applications.id ORDER BY position LIMIT 1) AS key FROM applications WHERE status = 'approved' ORDER BY full_name LIMIT 12`,
      sql`SELECT to_char(m, 'Mon') AS month, count(s.id)::int AS n
          FROM generate_series(date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') - interval '4 months',
                               date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') + interval '1 month', interval '1 month') m
          LEFT JOIN shoots s ON date_trunc('month', s.day::timestamp) = m
          GROUP BY m ORDER BY m`,
      sql`SELECT sp.application_id AS id, to_char(s.day, 'YYYY-MM-DD') AS day
          FROM shoots s JOIN shoot_people sp ON sp.shoot_id = s.id
          WHERE s.day BETWEEN (now() AT TIME ZONE 'Asia/Colombo')::date AND (now() AT TIME ZONE 'Asia/Colombo')::date + 6`,
    ])
    team = await Promise.all(team.map(async (m, i) => ({ ...m, photo: await avatarUrl(m.key, i) })))
  } catch (error) {
    console.error("Home query failed", error)
    failed = true
  }

  if (failed) return <p className="mt-6 text-mag">Couldn’t load data. Check DATABASE_URL and run “npm run db:setup”.</p>

  const now = Date.now()
  const week = Array.from({ length: 7 }, (_, i) => new Date(now + i * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" }))
  const taken = new Set(booked.map((b) => `${b.id} ${b.day}`))
  const most = Math.max(1, ...months.map((m) => m.n))

  return (
    <div className="mt-3 grid gap-3 xl:h-[calc(100dvh-10.5rem)] xl:min-h-[32rem] xl:grid-cols-3 xl:grid-rows-2">
      <section className={card + " xl:col-span-2"}>
        <h2 className="text-xl font-semibold">Who’s free this week</h2>
        <p className="mt-1 text-sm text-char/65">Red is booked. Tap a name to open their calendar.</p>
        {team.length === 0 && <p className="mt-3 text-sm text-char/70">No approved people yet.</p>}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[26rem] text-sm">
            <thead>
              <tr className="text-xs text-char/55">
                <th />
                {week.map((day) => (
                  <th key={day} scope="col" className="pb-2 font-semibold">
                    {new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.id}>
                  <th scope="row" className="py-1 pr-2 text-left font-semibold">
                    <Link href={`/staff/calendar?model=${m.id}`} className="flex items-center gap-2 whitespace-nowrap">
                      <img src={m.photo} alt="" className="h-9 w-9 rounded-full bg-sand object-cover object-top" />
                      {m.name}
                    </Link>
                  </th>
                  {week.map((day) => (
                    <td key={day} className="text-center">
                      <span className={"inline-block h-8 w-8 rounded-full " + (taken.has(`${m.id} ${day}`) ? "bg-mag" : "bg-sand")}>
                        <span className="sr-only">{taken.has(`${m.id} ${day}`) ? "Booked" : "Free"}</span>
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className={card + " flex flex-col"}>
        <h2 className="text-xl font-semibold">Shoots by month</h2>
        <ul className="mt-3 flex min-h-[9rem] flex-1 items-end gap-2">
          {months.map((m, i) => (
            <li key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs">
              <b>{m.n}</b>
              <span className={"w-full rounded-2xl " + (i === 4 ? "bg-mag" : "bg-ink")} style={{ height: `${Math.max(6, (m.n / most) * 75)}%` }} />
              <span className="text-char/65">{m.month}</span>
            </li>
          ))}
        </ul>
      </section>
      <Section title="Upcoming shoots" href="/staff/calendar" empty="No upcoming shoots." rows={shoots}>
        {(s) => (
          <>
            <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-mag text-paper">
              <b className="leading-none">{date(s.day, { day: "numeric" })}</b>
              <span className="text-[10px] uppercase">{date(s.day, { month: "short" })}</span>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{s.client}</span>
              <span className="block truncate text-char/65">{[s.name, s.time].filter(Boolean).join(" · ")}</span>
            </span>
          </>
        )}
      </Section>
      <Section title="New sign-ups" href="/staff?tab=signups" empty="No new sign-ups." rows={signups}>
        {(a) => (
          <>
            <Avatar name={a.name} />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{a.name}</span>
              <span className="block capitalize text-char/65">{a.status} · {date(a.created_at, { day: "numeric", month: "short" })}</span>
            </span>
          </>
        )}
      </Section>
      <Section title="Booking requests" href="/staff?tab=bookings" empty="No open requests." rows={requests}>
        {(r) => (
          <>
            <Avatar name={r.name} />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{r.name}</span>
              <span className="block truncate text-char/65">{r.contact}</span>
            </span>
          </>
        )}
      </Section>
    </div>
  )
}
