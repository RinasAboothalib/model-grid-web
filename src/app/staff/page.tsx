import type { Metadata } from "next"
import Link from "next/link"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { photoUrl } from "@/lib/server/s3"
import Home from "./Home"
import Shell from "./Shell"
import { login, setApplicationStatus, setBookingStatus, setModelWork } from "./actions"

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
      <button className={"min-h-[44px] rounded-full px-5 text-sm font-semibold " + (primary ? "bg-mag text-paper" : "border border-ink/20 bg-paper")}>
        {label}
      </button>
    </form>
  )
}

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string; error?: string; type?: string; q?: string }> }) {
  const params = await searchParams
  const configured = Boolean(process.env.STAFF_EMAIL && process.env.STAFF_PASSWORD && process.env.SESSION_SECRET)

  if (!configured || !(await isStaff())) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream p-6 text-ink">
        <form action={login} className="w-full max-w-sm rounded-3xl bg-paper p-8 shadow-lg">
          <h1 className="text-3xl font-semibold">Staff login</h1>
          {!configured && <p className="mt-3 text-sm text-mag">Set STAFF_EMAIL, STAFF_PASSWORD and SESSION_SECRET to turn on staff login.</p>}
          <label htmlFor="email" className="mt-6 block text-sm font-semibold">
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
          <label htmlFor="password" className="mt-4 block text-sm font-semibold">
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
          <button disabled={!configured} className="mt-6 min-h-[48px] w-full rounded-full bg-mag font-semibold text-paper disabled:opacity-50">
            Log in
          </button>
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
    // The stat cards are extra: the lists still load if this fails.
    counts = await sql`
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
            SELECT a.*, ARRAY(SELECT s3_key FROM application_photos p WHERE p.application_id = a.id ORDER BY position) AS keys
            FROM applications a WHERE status = ANY(${STATUSES[tab]})
              AND (${type} = '' OR a.category = ${type})
              AND (${needle} = '' OR strpos(lower(a.full_name), ${needle}) > 0)
            ORDER BY created_at DESC LIMIT ${PAGE + 1} OFFSET ${offset}`
  } catch (error) {
    console.error("Dashboard query failed", error)
    failed = true
  }

  const more = rows.length > PAGE
  rows = rows.slice(0, PAGE)
  const photos = await Promise.all(
    rows.map((row) => Promise.all(((row.keys ?? []) as string[]).map((key) => photoUrl(key).catch(() => "")))),
  )

  const stats = [
    { label: "New sign-ups", value: counts.signups, href: "/staff?tab=signups", tone: "bg-mag text-paper" },
    { label: "Available", value: counts.available, href: "/staff?tab=available", tone: "bg-sand" },
    { label: "Open requests", value: counts.requests, href: "/staff?tab=bookings", tone: "bg-paper" },
    { label: "Upcoming shoots", value: counts.shoots, href: "/staff/calendar", tone: "bg-ink text-cream" },
  ]

  return (
    <Shell active={type ? `${type}s` : tab}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className={"rounded-3xl px-4 py-3 " + stat.tone}>
            <p className="text-3xl font-semibold tabular-nums">{stat.value ?? "–"}</p>
            <p className="mt-1 text-sm font-medium opacity-70">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className={tab === "home" ? "sr-only" : "mt-8 flex flex-wrap items-center justify-between gap-3"}>
        <h1 className="text-3xl font-semibold">{type === "model" ? "Models" : type === "influencer" ? "Influencers" : (TABS.find((t) => t.id === tab)?.label ?? "Home")}</h1>
        {tab !== "home" && (
          <form key={`${tab}-${type}-${q}`} action="/staff" role="search" className="flex gap-2">
            <input type="hidden" name="tab" value={tab} />
            {type && <input type="hidden" name="type" value={type} />}
            <input type="search" name="q" defaultValue={q} aria-label="Search by name" placeholder="Search by name" className="min-h-[44px] w-56 rounded-full border border-ink/15 bg-paper px-4 text-base" />
            <button className="min-h-[44px] rounded-full bg-ink px-5 text-sm font-semibold text-cream">Search</button>
          </form>
        )}
      </div>

      {tab === "home" && <Home />}

      {failed && <p className="mt-6 text-mag">Couldn’t load data. Check DATABASE_URL and run “npm run db:setup”.</p>}
      {!failed && tab !== "home" && rows.length === 0 && <p className="mt-6 text-char/70">{q ? "No one by that name." : "Nothing here yet."}</p>}

      <ul className="mt-4 grid items-start gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {rows.map((row, i) => (
          <li key={row.id} className="min-w-0 rounded-3xl bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              {tab !== "bookings" ? (
                <img src={photos[i]?.[0] || `/assets/sample/${(i % 4) + 1}-1.svg`} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full bg-sand object-cover object-top" />
              ) : (
                <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sand text-xl font-semibold">
                  {String(row.full_name ?? row.name).charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold">{row.full_name ?? row.name}</h2>
                <p className="flex items-center gap-2 text-xs text-char/65">
                  <span className={"h-2 w-2 rounded-full " + DOTS[row.status]} />
                  <span className="font-semibold capitalize">{row.status}</span>
                  <span className="truncate">{when(row.created_at)}</span>
                </p>
              </div>
            </div>

            {tab === "bookings" ? (
              <>
                <p className="mt-4 break-all text-sm font-semibold">{row.contact}</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{row.details}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {row.status === "new" && <StatusButton action={setBookingStatus} id={row.id} status="contacted" label="Mark contacted" primary />}
                  {row.status !== "closed" && <StatusButton action={setBookingStatus} id={row.id} status="closed" label="Close" />}
                </div>
              </>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  {[tab === "available" && (row.category === "influencer" ? "Influencer" : "Model"), `${row.height_cm} cm`, `Size ${row.dress_size}`, row.shoot_preference]
                    .filter(Boolean)
                    .map((chip) => (
                      <span key={String(chip)} className="rounded-full bg-cream px-3 py-1 capitalize">
                        {chip}
                      </span>
                    ))}
                </div>
                <p className="mt-3 break-all text-sm font-semibold">{row.phone}</p>

                {/* The browser's own popover: floats over the page, closes on Esc or a click outside. */}
                <button type="button" popoverTarget={`details-${row.id}`} className="mt-3 min-h-[44px] rounded-full border border-ink/20 bg-paper px-5 text-sm font-semibold">
                  Details and photos
                </button>
                <div id={`details-${row.id}`} popover="auto" className="m-auto max-h-[90dvh] w-[min(92vw,34rem)] overflow-y-auto rounded-3xl bg-white p-6 text-ink shadow-2xl backdrop:bg-black/40">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="truncate text-xl font-semibold">{row.full_name}</h3>
                    <button type="button" popoverTarget={`details-${row.id}`} popoverTargetAction="hide" aria-label="Close" className="h-11 w-11 shrink-0 rounded-full text-xl">
                      ×
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm ">
                    {[
                      ["Instagram", row.instagram],
                      ["TikTok", row.tiktok],
                      ["Age", row.age],
                                            ["Guardian", row.guardian_phone],
                    ]
                      .filter(([, v]) => v !== "")
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-xs uppercase tracking-wider text-char/55">{k}</dt>
                          <dd className="break-all font-medium">{v}</dd>
                        </div>
                      ))}
                  </dl>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {photos[i].map((url, n) => (
                      <a key={n} href={url} target="_blank" rel="noopener noreferrer">
                        <img src={url} alt={`${row.full_name} photo ${n + 1}`} loading="lazy" className="aspect-[4/5] w-full rounded-xl bg-sand object-cover" />
                      </a>
                    ))}
                  </div>
                  {row.status === "approved" && (
                    <form action={setModelWork} className="mt-4">
                      <input type="hidden" name="id" value={row.id} />
                      <label htmlFor={`category-${row.id}`} className="mr-3 text-sm font-semibold">
                        Folder
                      </label>
                      <select id={`category-${row.id}`} name="category" defaultValue={row.category} className="mb-3 min-h-[44px] rounded-xl border border-ink/20 px-4 text-base">
                        <option value="model">Models</option>
                        <option value="influencer">Influencers</option>
                      </select>
                      <br />
                      <label htmlFor={`work-${row.id}`} className="text-sm font-semibold">
                        Past work (public, one job per line)
                      </label>
                      <textarea
                        id={`work-${row.id}`}
                        name="work"
                        rows={4}
                        maxLength={2000}
                        defaultValue={row.work ?? ""}
                        className="mt-2 w-full rounded-xl border border-ink/20 px-4 py-3 text-base"
                      />
                      <button className="mt-2 min-h-[44px] rounded-full border border-ink/20 bg-paper px-5 text-sm font-semibold">Save</button>
                      {row.age < 18 && <p className="mt-2 text-sm text-char/70">Under 18, so not shown on the website.</p>}
                    </form>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {row.status === "new" && <StatusButton action={setApplicationStatus} id={row.id} status="contacted" label="Mark contacted" />}
                  {row.status !== "approved" && <StatusButton action={setApplicationStatus} id={row.id} status="approved" label="Approve" primary />}
                  {row.status !== "rejected" && row.status !== "approved" && <StatusButton action={setApplicationStatus} id={row.id} status="rejected" label="Reject" />}
                  {row.status === "approved" && (
                    <Link href={`/staff/calendar?model=${row.id}`} className="flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-semibold text-white">
                      Calendar
                    </Link>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      <div className={tab === "home" ? "hidden" : "mt-6 flex justify-between text-sm font-semibold"}>
        {page > 1 ? <Link href={listUrl(page - 1)}>← Newer</Link> : <span />}
        {more && <Link href={listUrl(page + 1)}>Older →</Link>}
      </div>
    </Shell>
  )
}
