import Link from "next/link"
import { db } from "@/lib/server/db"
import { avatarUrl } from "./avatar"
import MonthChart from "./MonthChart"

type Row = Record<string, any>

const card = "st-panel flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl p-5"
const date = (value: string | Date, options: Intl.DateTimeFormatOptions) =>
  new Date(value).toLocaleDateString("en-GB", { ...options, timeZone: "Asia/Colombo" })

function Section({ title, href, empty, rows, className = "", children }: { className?: string; title: string; href: string; empty: string; rows: Row[]; children: (row: Row) => React.ReactNode }) {
  return (
    <section className={`${card} ${className}`}>
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h2 className="text-xl font-medium tracking-tight">{title}</h2>
        <Link href={href} aria-label={`${title}, view all`} className="st-btn flex min-h-[32px] items-center rounded-lg px-3 text-xs font-medium hover:text-mag">
          {rows[0]?.total ?? 0} total
        </Link>
      </div>
      {rows.length === 0 && <p className="mt-2 text-sm text-char/70">{empty}</p>}
      <ul className="mt-3 max-h-72 min-h-0 divide-y divide-white/70 overflow-y-auto xl:max-h-none">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center gap-4 py-3 text-sm">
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
      sql`SELECT s.id, string_agg(pe.full_name, ', ' ORDER BY pe.full_name) AS name,
                 (array_agg((SELECT s3_key FROM photos p WHERE p.person_id = pe.id ORDER BY position LIMIT 1) ORDER BY pe.full_name))[1] AS key,
                 s.day = (now() AT TIME ZONE 'Asia/Colombo')::date AS today, s.day::timestamp AS day, to_char(s.starts_at, 'HH24:MI') AS time, s.client, count(*) OVER ()::int AS total
          FROM shoots s
          JOIN shoot_people sp ON sp.shoot_id = s.id
          JOIN people pe ON pe.id = sp.person_id
          JOIN applications a ON a.person_id = pe.id AND a.status = 'approved'
          WHERE s.day >= (now() AT TIME ZONE 'Asia/Colombo')::date
          GROUP BY s.id ORDER BY s.day, s.starts_at NULLS FIRST LIMIT 5`,
      sql`SELECT pe.id, pe.full_name AS name, a.status, a.created_at, count(*) OVER ()::int AS total,
                 (SELECT s3_key FROM photos p WHERE p.person_id = pe.id ORDER BY position LIMIT 1) AS key
          FROM applications a JOIN people pe ON pe.id = a.person_id
          WHERE a.status IN ('new', 'contacted') ORDER BY a.created_at DESC LIMIT 5`,
      sql`SELECT id, name, contact, created_at, count(*) OVER ()::int AS total FROM booking_requests WHERE status <> 'closed' ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT pe.id, pe.full_name AS name, (SELECT s3_key FROM photos p WHERE p.person_id = pe.id ORDER BY position LIMIT 1) AS key
          FROM applications a JOIN people pe ON pe.id = a.person_id
          WHERE a.status = 'approved' ORDER BY pe.full_name LIMIT 12`,
      sql`SELECT to_char(m, 'Mon') AS month, count(s.id)::int AS n
          FROM generate_series(date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') - interval '4 months',
                               date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') + interval '1 month', interval '1 month') m
          LEFT JOIN shoots s ON date_trunc('month', s.day::timestamp) = m
          GROUP BY m ORDER BY m`,
      sql`SELECT sp.person_id AS id, to_char(s.day, 'YYYY-MM-DD') AS day
          FROM shoots s JOIN shoot_people sp ON sp.shoot_id = s.id
          WHERE s.day BETWEEN (now() AT TIME ZONE 'Asia/Colombo')::date AND (now() AT TIME ZONE 'Asia/Colombo')::date + 6`,
    ])
    const withPhoto = (list: Row[]) => Promise.all(list.map(async (row, i) => ({ ...row, photo: await avatarUrl(row.key, i) })))
    ;[team, shoots, signups] = await Promise.all([withPhoto(team), withPhoto(shoots), withPhoto(signups)])
  } catch (error) {
    console.error("Home query failed", error)
    failed = true
  }

  if (failed) return <p className="mt-6 text-mag">Couldn’t load data. Check DATABASE_URL and run “npm run db:setup”.</p>

  const now = Date.now()
  const week = Array.from({ length: 7 }, (_, i) => new Date(now + i * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" }))
  const taken = new Set(booked.map((b) => `${b.id} ${b.day}`))

  const tick = (
    <span className="tick ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mag text-paper">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12l5 5 9-10" />
      </svg>
      <span className="sr-only">Time confirmed</span>
    </span>
  )

  return (
    <>
    {/* Phones: everyone at a glance. A red ring means booked today. */}
    <ul aria-label="People" className="-mx-3 mt-4 flex snap-x gap-4 overflow-x-auto px-3 [scrollbar-width:none] lg:hidden">
      {team.map((m) => (
        <li key={m.id} className="w-[4.5rem] shrink-0 snap-start">
          <Link href={`/staff/calendar?model=${m.id}`} className="block text-center text-xs">
            <span className={"block rounded-full p-[3px] " + (taken.has(`${m.id} ${week[0]}`) ? "story-booked" : "bg-white")}>
              <img src={m.photo} alt="" className="aspect-square w-full rounded-full border-2 border-white bg-ink/10 object-cover object-top" />
            </span>
            <span className="mt-1 block truncate">{m.name}</span>
            {taken.has(`${m.id} ${week[0]}`) && <span className="sr-only">Booked today</span>}
          </Link>
        </li>
      ))}
    </ul>
    <div className="mt-3 grid gap-3 xl:h-[calc(100dvh-14.5rem)] xl:min-h-[31rem] xl:grid-cols-3 xl:grid-rows-2">
      <section className={card + " xl:col-span-2"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-medium tracking-tight">Shoots by month</h2>
          <span className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium">
            <span className="h-2.5 w-2.5 rounded-sm bg-mag" /> This month
          </span>
        </div>
        <MonthChart data={months as React.ComponentProps<typeof MonthChart>["data"]} />
      </section>

      <section className={card}>
        <h2 className="text-xl font-medium tracking-tight">Who’s free this week</h2>
        <p className="mt-1 text-xs text-char/75">Red is booked. Tap a name for their calendar.</p>
        {team.length === 0 && <p className="mt-3 text-sm text-char/75">No approved people yet.</p>}
        {/* Only the people scroll; the stable gutter keeps them lined up with the day names. */}
        <table className="mt-3 flex min-h-0 flex-col text-xs">
          <thead className="block shrink-0 overflow-hidden [scrollbar-gutter:stable]">
            <tr className="table w-full table-fixed text-char/75">
              <th className="w-[45%]" />
              {week.map((day) => (
                <th key={day} scope="col" className="pb-1 font-normal">
                  <abbr title={new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" })} className="no-underline">
                    {new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "narrow", timeZone: "UTC" })}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="relative block max-h-72 min-h-0 overflow-y-auto [scrollbar-gutter:stable] xl:max-h-none">
            {team.map((m) => (
              <tr key={m.id} className="table w-full table-fixed">
                <th scope="row" className="w-[45%] pr-2 text-left font-medium">
                  <Link href={`/staff/calendar?model=${m.id}`} className="flex min-h-[40px] items-center gap-2 hover:text-mag">
                    <img src={m.photo} alt="" className="h-7 w-7 shrink-0 rounded-full bg-ink/10 object-cover object-top" />
                    <span className="truncate">{m.name}</span>
                  </Link>
                </th>
                {week.map((day) => (
                  <td key={day} className="text-center">
                    <span className={"inline-block h-4 w-4 rounded-full align-middle " + (taken.has(`${m.id} ${day}`) ? "bg-mag" : "bg-white")}>
                      <span className="sr-only">{taken.has(`${m.id} ${day}`) ? "Booked" : "Free"}</span>
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Section title="Next shoots" className="max-xl:order-first" href="/staff/calendar" empty="Nothing booked yet." rows={shoots}>
        {(s) => (
          <>
            <img src={s.photo} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-ink/10 object-cover object-top" />
            <span className="min-w-0">
              <span className="block truncate text-base font-medium">{s.client}</span>
              <span className="block truncate text-char/75">{s.name}</span>
              <span className="block text-char/75">
                {s.today ? "Today" : date(s.day, { weekday: "short", day: "numeric", month: "short" })} — {s.time ?? "Time not set"}
              </span>
            </span>
            {s.time && tick}
          </>
        )}
      </Section>
      <Section title="New sign-ups" href="/staff?tab=signups" empty="No new sign-ups." rows={signups}>
        {(a) => (
          <>
            <img src={a.photo} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-ink/10 object-cover object-top" />
            <span className="min-w-0">
              <span className="block truncate text-base font-medium">{a.name}</span>
              <span className="block capitalize text-char/75">{a.status} — {date(a.created_at, { day: "numeric", month: "short" })}</span>
            </span>
          </>
        )}
      </Section>
      <Section title="Booking requests" href="/staff?tab=bookings" empty="No open requests." rows={requests}>
        {(r) => (
          <span className="min-w-0">
            <span className="block truncate text-base font-medium">{r.name}</span>
            <span className="block truncate text-char/75">{r.contact}</span>
          </span>
        )}
      </Section>
    </div>
    </>
  )
}
