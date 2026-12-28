import type { Metadata } from "next"
import Link from "next/link"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { photoUrl } from "@/lib/server/s3"
import { socialLinks } from "@/lib/social"
import Home from "./Home"
import PhotoEditor from "./PhotoEditor"
import Shell from "./Shell"
import SubmitButton from "./SubmitButton"
import { login, setApplicationStatus, setBookingStatus, saveDetails } from "./actions"

export const metadata: Metadata = { title: "Staff | Model Grid", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const PAGE = 20
const TABS = [
  { id: "signups", label: "New sign-ups" },
  { id: "available", label: "Available to book" },
  { id: "rejected", label: "Rejected" },
  { id: "bookings", label: "Booking requests" },
]
const DOTS: Record<string, string> = { new: "bg-mag", contacted: "bg-amber-500", approved: "bg-green-600", rejected: "bg-red-700", closed: "bg-ink/30" }
const STATUSES: Record<string, string[]> = {
  signups: ["new", "contacted"],
  available: ["approved"],
  rejected: ["rejected"],
}

type Row = Record<string, any>

const when = (value: string) =>
  new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" })

function StatusButton({
  action,
  id,
  status,
  label,
  primary,
}: {
  action: (f: FormData) => Promise<void>
  id: string
  status: string
  label: string
  primary?: boolean
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton className={"min-h-[44px] rounded-xl px-5 text-sm font-medium " + (primary ? "st-btn-red text-paper" : "st-btn")}>
        {label}
      </SubmitButton>
    </form>
  )
}

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string; error?: string; type?: string; q?: string }> }) {
  const params = await searchParams
  const configured = Boolean(process.env.STAFF_EMAIL && process.env.STAFF_PASSWORD && process.env.SESSION_SECRET)

  if (!configured || !(await isStaff())) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6 text-ink">
        <form action={login} className="w-full max-w-sm st-panel rounded-2xl p-8">
          <h1 className="text-3xl font-medium tracking-tight">Staff login</h1>
          {!configured && <p className="mt-3 text-sm text-mag">Set STAFF_EMAIL, STAFF_PASSWORD and SESSION_SECRET to turn on staff login.</p>}
          <label htmlFor="email" className="mt-6 block text-sm font-medium">
            Admin email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="username"
            className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base"
          />
          <label htmlFor="password" className="mt-4 block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base"
          />
          {params.error && (
            <p role="alert" className="mt-2 text-sm text-mag">
              {params.error === "3"
                ? "Can't reach the database. Check DATABASE_URL on the server, then redeploy."
                : params.error === "2"
                  ? "Login is blocked for now. Wait 15 minutes and try again."
                  : "Wrong email or password."}
            </p>
          )}
          <SubmitButton disabled={!configured} className="mt-6 min-h-[48px] w-full st-btn-red rounded-xl font-medium text-paper disabled:opacity-50">
            Log in
          </SubmitButton>
          <Link href="/" className="mt-4 block text-center text-sm underline">
            Back to the site
          </Link>
        </form>
      </main>
    )
  }

  const tab = TABS.some((t) => t.id === params.tab) ? params.tab! : "home"
  const page = Math.max(1, Math.floor(Number(params.page)) || 1)
  const offset = (page - 1) * PAGE
  const type = tab === "available" && (params.type === "model" || params.type === "influencer") ? params.type : ""
  const q = String(params.q ?? "").trim().slice(0, 80)
  // strpos, so a typed % or _ is just a character.
  const needle = q.toLowerCase()
  const listUrl = (n: number) => `/staff?${new URLSearchParams({ tab, page: String(n), ...(type && { type }), ...(q && { q }) })}`

  let rows: Row[] = []
  let failed = false
  let counts: Row = {}
  try {
    const sql = db()
    // Only Home shows the numbers, and it still loads if they fail.
    if (tab === "home") counts = await sql`
      SELECT
        (SELECT count(*) FROM applications WHERE status IN ('new', 'contacted'))::int AS signups,
        (SELECT count(*) FROM applications WHERE status = 'approved')::int AS available,
        (SELECT count(*) FROM booking_requests WHERE status <> 'closed')::int AS requests,
        (SELECT count(*) FROM shoots WHERE day >= (now() AT TIME ZONE 'Asia/Colombo')::date)::int AS shoots`
      .then((r) => r[0] as Row)
      .catch((error) => (console.error("Counts failed", error), {}))
    // One extra row tells us whether there is a next page.
    rows =
      tab === "home"
        ? []
        : tab === "bookings"
        ? await sql`SELECT * FROM booking_requests WHERE ${needle} = '' OR strpos(lower(name), ${needle}) > 0 ORDER BY created_at DESC LIMIT ${PAGE + 1} OFFSET ${offset}`
        : await sql`
            SELECT pe.*, a.status, a.created_at, m.past_work AS model_work, i.past_work AS influencer_work,
                   ARRAY(SELECT coalesce(p.s3_key, '') FROM generate_series(1, 4) n
                         LEFT JOIN photos p ON p.person_id = pe.id AND p.position = n ORDER BY n) AS keys,
                   (SELECT coalesce(json_agg(json_build_object('id', s.id, 'client', s.client, 'day', s.day, 'done', s.day < (now() AT TIME ZONE 'Asia/Colombo')::date) ORDER BY s.day DESC), '[]')
                    FROM shoots s JOIN shoot_people sp ON sp.shoot_id = s.id WHERE sp.person_id = pe.id) AS shoots,
                   ARRAY(SELECT url FROM social_links l WHERE l.person_id = pe.id ORDER BY url) AS links
            FROM people pe
            JOIN applications a ON a.person_id = pe.id
            LEFT JOIN models m ON m.person_id = pe.id
            LEFT JOIN influencers i ON i.person_id = pe.id
            WHERE a.status = ANY(${STATUSES[tab]})
              AND (${type} = '' OR (${type} = 'model' AND m.person_id IS NOT NULL) OR (${type} = 'influencer' AND i.person_id IS NOT NULL))
              AND (${needle} = '' OR strpos(lower(pe.full_name), ${needle}) > 0)
            ORDER BY a.created_at DESC LIMIT ${PAGE + 1} OFFSET ${offset}`
  } catch (error) {
    console.error("Dashboard query failed", error)
    failed = true
  }

  const more = rows.length > PAGE
  rows = rows.slice(0, PAGE)
  // Four per person; a missing one shows a silhouette.
  const photos = await Promise.all(
    rows.map((row, i) =>
      Promise.all(((row.keys ?? []) as string[]).map(async (key, n) => (key && (await photoUrl(key).catch(() => ""))) || `/assets/sample/${(i % 4) + 1}-${n + 1}.svg`)),
    ),
  )

  const hour = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Colombo" }))
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  const stats = [
    { label: "New sign-ups", value: counts.signups, href: "/staff?tab=signups" },
    { label: "Available", value: counts.available, href: "/staff?tab=available" },
    { label: "Open requests", value: counts.requests, href: "/staff?tab=bookings" },
    { label: "Upcoming shoots", value: counts.shoots, href: "/staff/calendar" },
  ]

  const title =
    tab === "home" ? greeting : type === "model" ? "Models" : type === "influencer" ? "Influencers" : (TABS.find((t) => t.id === tab)?.label ?? "Home")

  return (
    <Shell active={type ? `${type}s` : tab} title={title}>
      {tab === "home" && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((stat) => (
            <Link key={stat.label} href={stat.href} className="st-panel group rounded-2xl px-5 py-3">
              <p className="text-sm text-char/75 group-hover:text-mag">{stat.label}</p>
              <p className="text-3xl font-medium tabular-nums tracking-tight">
                {stat.value === undefined ? "–" : <><span className="sr-only">{stat.value}</span><span aria-hidden="true" className="count" style={{ "--to": stat.value } as React.CSSProperties} /></>}
              </p>
            </Link>
          ))}
        </div>
      )}

      <div>
        {tab !== "home" && (
          <form key={`${tab}-${type}-${q}`} action="/staff" role="search" className="flex max-w-md gap-2">
            <input type="hidden" name="tab" value={tab} />
            {type && <input type="hidden" name="type" value={type} />}
            <input type="search" name="q" defaultValue={q} aria-label="Search by name" placeholder="Search by name" className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-ink/15 bg-white/70 px-4 text-base" />
            <button className="min-h-[44px] rounded-xl st-btn-dark px-5 text-sm font-medium text-cream">Search</button>
          </form>
        )}
      </div>

      {tab === "home" && <Home />}

      {failed && <p className="mt-6 text-mag">Couldn’t load data. Check DATABASE_URL and run “npm run db:setup”.</p>}
      {!failed && tab !== "home" && rows.length === 0 && <p className="mt-6 text-char/70">{q ? "No one by that name." : "Nothing here yet."}</p>}

      <ul className="mt-4 grid items-start empty:hidden gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {rows.map((row, i) => (
          <li key={row.id} className="st-panel min-w-0 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              {tab !== "bookings" ? (
                <img src={photos[i][0]} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full bg-ink/10 object-cover object-top" />
              ) : (
                <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink/10 text-xl font-medium">
                  {String(row.full_name ?? row.name).charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h2 className="truncate text-lg font-medium">{row.full_name ?? row.name}</h2>
                <p className="flex items-center gap-2 text-xs text-char/75">
                  <span className={"h-2 w-2 rounded-full " + DOTS[row.status]} />
                  <span className="font-medium capitalize">{row.status}</span>
                  <span className="truncate">{when(row.created_at)}</span>
                </p>
              </div>
            </div>

            {tab === "bookings" ? (
              <>
                <p className="mt-4 break-all text-sm font-medium">{row.contact}</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{row.details}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {row.status === "new" && <StatusButton action={setBookingStatus} id={row.id} status="contacted" label="Mark contacted" primary />}
                  {row.status !== "closed" && <StatusButton action={setBookingStatus} id={row.id} status="closed" label="Close" />}
                </div>
              </>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
                  {[row.model_work !== null && "Model", row.influencer_work !== null && "Influencer", `${row.height_cm} cm`, `Size ${row.dress_size}`, row.shoot_preference]
                    .filter(Boolean)
                    .map((chip) => (
                      <span key={String(chip)} className="rounded-full bg-white/70 px-3 py-1 capitalize">
                        {chip}
                      </span>
                    ))}
                </div>
                <p className="mt-3 break-all text-sm font-medium">{row.phone}</p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {photos[i].map((url, n) => (
                    <a key={n} href={url} target="_blank" rel="noopener noreferrer">
                      <img src={url} alt={`${row.full_name} photo ${n + 1}`} loading="lazy" className="aspect-[4/5] w-full rounded-xl bg-ink/10 object-cover" />
                    </a>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2 empty:hidden">
                  {socialLinks(row.instagram, row.tiktok, row.links).map(({ label, href }) => (
                      <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center rounded-xl st-btn px-5 text-sm font-medium text-mag">
                        {label} ↗
                      </a>
                    ))}
                </div>

                {/* The browser's own popover: floats over the page, closes on Esc or a click outside. */}
                <button type="button" popoverTarget={`details-${row.id}`} className="mr-2 mt-3 min-h-[44px] rounded-xl st-btn px-5 text-sm font-medium">
                  Details and edit
                </button>
                <div id={`details-${row.id}`} popover="auto" className="m-auto max-h-[90dvh] w-[min(92vw,34rem)] overflow-y-auto st-float rounded-2xl p-6 text-ink backdrop:bg-ink/40">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="truncate text-xl font-medium">{row.full_name}</h3>
                    <button type="button" popoverTarget={`details-${row.id}`} popoverTargetAction="hide" aria-label="Close" className="h-11 w-11 shrink-0 rounded-full text-xl">
                      ×
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm ">
                    {[
                      ["Age", row.age],
                      ["Guardian", row.guardian_phone],
                    ]
                      .filter(([, v]) => v !== "")
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-xs uppercase tracking-wider text-char/70">{k}</dt>
                          <dd className="break-all font-medium">{v}</dd>
                        </div>
                      ))}
                  </dl>
                  <PhotoEditor id={row.id} name={row.full_name} photos={photos[i]} />
                  <section className="mt-4">
                    <h4 className="text-sm font-medium">Shoots</h4>
                    {row.shoots.length === 0 && <p className="text-sm text-char/75">No shoots booked yet.</p>}
                    <ul className="mt-1 max-h-40 space-y-1 overflow-y-auto">
                      {(row.shoots as Row[]).map((s) => (
                        <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/60 px-3 py-2 text-sm">
                          <span className="min-w-0 truncate font-medium">{s.client}</span>
                          <span className="shrink-0 text-xs text-char/75">
                            {new Date(s.day).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" })} · {s.done ? "Done" : "Upcoming"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                  {row.status === "approved" && (
                    <form action={saveDetails} className="mt-4">
                      <input type="hidden" name="id" value={row.id} />
                      {[
                        { name: "model", label: "Model", work: row.model_work },
                        { name: "influencer", label: "Influencer", work: row.influencer_work },
                      ].map((role) => (
                        <fieldset key={role.name} className="group/role mb-3">
                          <label className="flex min-h-[44px] items-center gap-3 text-sm font-medium">
                            <input type="checkbox" name={role.name} defaultChecked={role.work !== null} className="h-5 w-5 accent-mag" />
                            {role.label}
                          </label>
                          <label className="hidden text-sm font-medium group-has-[:checked]/role:block">
                            Past work as {role.name} (public, one job per line)
                            <textarea name={`${role.name}_work`} rows={3} maxLength={2000} defaultValue={role.work ?? ""} className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base font-normal" />
                          </label>
                        </fieldset>
                      ))}
                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-medium">
                        <label>
                          Instagram
                          <input name="instagram" maxLength={200} defaultValue={row.instagram} placeholder="@name" className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base font-normal" />
                        </label>
                        <label>
                          TikTok
                          <input name="tiktok" maxLength={200} defaultValue={row.tiktok} placeholder="tiktok.com/@name" className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base font-normal" />
                        </label>
                      </div>
                      <label htmlFor={`links-${row.id}`} className="mt-3 block text-sm font-medium">
                        Other social links (public, one per line)
                      </label>
                      <textarea
                        id={`links-${row.id}`}
                        name="links"
                        rows={3}
                        maxLength={2500}
                        defaultValue={row.links.join("\n")}
                        placeholder={"facebook.com/name\nyoutube.com/@name"}
                        className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base"
                      />
                      <SubmitButton className="mt-2 min-h-[44px] rounded-xl st-btn px-5 text-sm font-medium">Save</SubmitButton>
                      {row.age < 18 && <p className="mt-2 text-sm text-char/70">Under 18, so not shown on the website.</p>}
                    </form>
                  )}
                </div>

                <div className="mt-3 inline-flex flex-wrap gap-2 align-top">
                  {row.status === "new" && <StatusButton action={setApplicationStatus} id={row.id} status="contacted" label="Mark contacted" />}
                  {row.status !== "approved" && <StatusButton action={setApplicationStatus} id={row.id} status="approved" label="Approve" primary />}
                  {row.status !== "rejected" && row.status !== "approved" && <StatusButton action={setApplicationStatus} id={row.id} status="rejected" label="Reject" />}
                  {row.status === "approved" && (
                    <Link href={`/staff/calendar?model=${row.id}`} className="flex min-h-[44px] items-center rounded-xl st-btn-dark px-5 text-sm font-medium text-white">
                      Calendar
                    </Link>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      <div className={tab === "home" ? "hidden" : "mt-6 flex justify-between text-sm font-medium"}>
        {page > 1 ? <Link href={listUrl(page - 1)}>← Newer</Link> : <span />}
        {more && <Link href={listUrl(page + 1)}>Older →</Link>}
      </div>
    </Shell>
  )
}
