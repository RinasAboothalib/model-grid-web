import type { Metadata } from "next"
import Link from "next/link"
import { isStaff } from "@/lib/server/auth"
import { db } from "@/lib/server/db"
import { photoUrl } from "@/lib/server/s3"
import { login, logout, setApplicationStatus, setBookingStatus, setModelWork } from "./actions"

export const metadata: Metadata = { title: "Staff | Model Grid", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const PAGE = 20
const TABS = [
  { id: "signups", label: "New sign-ups" },
  { id: "available", label: "Available to book" },
  { id: "rejected", label: "Rejected" },
  { id: "bookings", label: "Booking requests" },
]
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

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string; error?: string }> }) {
  const params = await searchParams
  const configured = Boolean(process.env.STAFF_EMAIL && process.env.STAFF_PASSWORD && process.env.SESSION_SECRET)

  if (!configured || !(await isStaff())) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream p-6 text-ink">
        <form action={login} className="w-full max-w-sm rounded-3xl bg-paper p-8 shadow-lg">
          <h1 className="font-serif text-3xl font-semibold">Staff login</h1>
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

  const tab = TABS.some((t) => t.id === params.tab) ? params.tab! : "signups"
  const page = Math.max(1, Math.floor(Number(params.page)) || 1)
  const offset = (page - 1) * PAGE

  let rows: Row[] = []
  let failed = false
  try {
    const sql = db()
    // One extra row tells us whether there is a next page.
    rows =
      tab === "bookings"
        ? await sql`SELECT * FROM booking_requests ORDER BY created_at DESC LIMIT ${PAGE + 1} OFFSET ${offset}`
        : await sql`
            SELECT a.*, ARRAY(SELECT s3_key FROM application_photos p WHERE p.application_id = a.id ORDER BY position) AS keys
            FROM applications a WHERE status = ANY(${STATUSES[tab]})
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

  return (
    <main className="min-h-screen bg-cream px-4 py-6 text-ink md:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between gap-4">
          <h1 className="font-serif text-2xl font-semibold md:text-3xl">Model Grid staff</h1>
          <form action={logout}>
            <button className="min-h-[44px] rounded-full border border-ink/20 px-5 text-sm font-semibold">Log out</button>
          </form>
        </header>

        <nav className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/staff?tab=${t.id}`}
              className={"whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold " + (t.id === tab ? "bg-ink text-cream" : "bg-sand")}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <Link href="/staff/add" className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-mag px-6 text-sm font-semibold text-paper">
          + Add model
        </Link>

        {failed && <p className="mt-8 text-mag">Couldn’t load data. Check DATABASE_URL and run “npm run db:setup”.</p>}
        {!failed && rows.length === 0 && <p className="mt-8 text-char/70">Nothing here yet.</p>}

        <ul className="mt-4 space-y-4">
          {rows.map((row, i) => (
            <li key={row.id} className="rounded-3xl bg-paper p-5 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold">{row.full_name ?? row.name}</h2>
                <span className="text-xs text-char/65">
                  <span className="mr-2 rounded-full bg-sand px-3 py-1 font-semibold capitalize">{row.status}</span>
                  {when(row.created_at)}
                </span>
              </div>

              {tab === "bookings" ? (
                <>
                  <p className="mt-2 break-all text-sm font-semibold">{row.contact}</p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">{row.details}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {row.status === "new" && <StatusButton action={setBookingStatus} id={row.id} status="contacted" label="Mark contacted" primary />}
                    {row.status !== "closed" && <StatusButton action={setBookingStatus} id={row.id} status="closed" label="Close" />}
                  </div>
                </>
              ) : (
                <>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                    {[
                      ["WhatsApp", row.phone],
                      ["Instagram", row.instagram],
                      ["TikTok", row.tiktok],
                      ["Age", row.age],
                      ["Height", `${row.height_cm} cm`],
                      ["Dress size", row.dress_size],
                      ["Shoots", row.shoot_preference],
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
                  <div className="mt-4 flex flex-wrap gap-2">
                    {row.status === "new" && <StatusButton action={setApplicationStatus} id={row.id} status="contacted" label="Mark contacted" />}
                    {row.status !== "approved" && <StatusButton action={setApplicationStatus} id={row.id} status="approved" label="Approve" primary />}
                    {row.status !== "rejected" && <StatusButton action={setApplicationStatus} id={row.id} status="rejected" label="Reject" />}
                    {row.status === "approved" && <StatusButton action={setApplicationStatus} id={row.id} status="contacted" label="Move back" />}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-between text-sm font-semibold">
          {page > 1 ? <Link href={`/staff?tab=${tab}&page=${page - 1}`}>← Newer</Link> : <span />}
          {more && <Link href={`/staff?tab=${tab}&page=${page + 1}`}>Older →</Link>}
        </div>
      </div>
    </main>
  )
}
