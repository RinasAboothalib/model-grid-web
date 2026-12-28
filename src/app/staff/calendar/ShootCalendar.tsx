"use client"

import dayGridPlugin from "@fullcalendar/daygrid"
import interactionPlugin from "@fullcalendar/interaction"
import FullCalendar from "@fullcalendar/react"
import timeGridPlugin from "@fullcalendar/timegrid"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { groupShoots } from "@/lib/calendar"
import { addShoot, moveShoot, removeShoot } from "../actions"
import HoldButton from "./HoldButton"

export type Shoot = { id: string; modelId: string; model: string; influencer: boolean; day: string; start: string | null; end: string | null; client: string; notes: string }
type Model = { id: string; name: string; photo: string }
type Popup = { shoot: Shoot[] } | { start: string }

const field = "mt-1 w-full rounded-xl border border-ink/15 bg-white/80 px-3 py-2.5 text-base"

export default function ShootCalendar({ shoots, models, selected, today, startBooking }: { startBooking: boolean; shoots: Shoot[]; models: Model[]; selected: string; today: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [popup, setPopup] = useState<Popup | null>(startBooking ? { start: "" } : null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const [who, setWho] = useState<string[]>([])
  const [day, setDay] = useState(today)
  const [search, setSearch] = useState("")
  const [moving, setMoving] = useState(false)

  useEffect(() => {
    if (popup) dialog.current?.showModal()
    else dialog.current?.close()
  }, [popup])

  const open = (next: Popup) => {
    setError("")
    setMoving(false)
    setWho(selected ? [selected] : [])
    setSearch("")
    setPopup(next)
  }

  const chosen = models.filter((m) => who.includes(m.id))
  const matches = models.filter((m) => !who.includes(m.id) && m.name.toLowerCase().includes(search.trim().toLowerCase()))
  const busy = (id: string) => shoots.filter((s) => s.modelId === id && s.day === day).map((s) => [s.start, s.client].filter(Boolean).join(" ")).join(", ")
  const add = (id: string) => {
    setWho((now) => [...now, id])
    setSearch("")
  }
  const groups = groupShoots(shoots).filter((g) => !selected || g.some((s) => s.modelId === selected))
  const book = (on: string, start: string) => {
    setDay(on)
    open({ start })
  }

  const cancel = async (id: string) => {
    const form = new FormData()
    form.set("id", id)
    await removeShoot(form)
    setPopup(null)
  }

  return (
    <div className="h-[calc(100dvh-13rem)] min-h-[420px] lg:h-[calc(100dvh-7.5rem)] min-w-0 st-panel rounded-2xl p-3">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView={typeof window !== "undefined" && window.innerWidth < 640 ? "timeGridDay" : "timeGridWeek"}
        headerToolbar={{ left: "title today prev,next", right: "dayGridMonth,timeGridWeek,timeGridDay" }}
        buttonText={{ today: "Today", month: "Month", week: "Week", day: "Day" }}
        firstDay={1}
        height="100%"
        scrollTime="08:00:00"
        slotMinTime="06:00:00"
        slotMaxTime="23:00:00"
        scrollTimeReset={false}
        nowIndicator
        dayMaxEvents={3}
        allDayText="Any time"
        dayHeaderContent={(a) =>
          a.view.type === "dayGridMonth" ? (
            a.text
          ) : (
            <>
              <span className="text-xs">{a.date.toLocaleDateString("en-GB", { weekday: "short" })}</span> <b className="text-2xl font-medium">{a.date.getDate()}</b>
            </>
          )
        }
        events={groups.map((g) => ({
          id: g[0].id,
          title: `${g[0].client} · ${g.map((s) => s.model).join(", ")}`,
          start: g[0].start ? `${g[0].day}T${g[0].start}` : g[0].day,
          end: g[0].end ? `${g[0].day}T${g[0].end}` : undefined,
          allDay: !g[0].start,
          display: "block",
          classNames: g.every((s) => s.influencer) ? ["influencer"] : [],
        }))}
        eventClick={(a) => open({ shoot: groups.find((g) => g[0].id === a.event.id)! })}
        dateClick={(a) => book(a.dateStr.slice(0, 10), a.allDay ? "" : a.dateStr.slice(11, 16))}
      />

      <button type="button" onClick={() => book(today, "")} className="fixed bottom-20 right-4 z-20 lg:bottom-5 lg:right-5 min-h-[52px] st-btn-red rounded-xl px-6 font-medium text-paper">
        + Book a shoot
      </button>

      <dialog ref={dialog} onClose={() => {
        setPopup(null)
        // So "+ New, Book a shoot" opens it again next time.
        if (startBooking) router.replace("/staff/calendar")
      }} className="m-auto max-h-[92dvh] w-[min(92vw,24rem)] overflow-y-auto st-float rounded-2xl p-5 text-ink backdrop:bg-ink/40">
        <button type="button" onClick={() => setPopup(null)} aria-label="Close" className="float-right h-11 w-11 rounded-full text-xl">
          ×
        </button>
        {popup && "shoot" in popup && (
          <div>
            <h2 className="break-words text-xl font-medium">{popup.shoot[0].client}</h2>
            <p className="mt-1 text-sm">{[popup.shoot[0].day, [popup.shoot[0].start, popup.shoot[0].end].filter(Boolean).join(" – ")].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm">{popup.shoot[0].notes}</p>
            <ul className="mt-3 space-y-1">
              {popup.shoot.map((s) => (
                <li key={s.modelId} className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 py-1 pl-4 pr-1 text-sm font-medium">
                  {s.model}
                  {popup.shoot.length > 1 && (
                    <form
                      action={async (form) => {
                        await removeShoot(form)
                        setPopup(null)
                      }}
                    >
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="person" value={s.modelId} />
                      <button className="min-h-[44px] px-3 text-mag underline">Take off</button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
            {moving ? (
              <form
                className="mt-4"
                onSubmit={async (event) => {
                  event.preventDefault()
                  setSaving(true)
                  const problem = await moveShoot(new FormData(event.currentTarget)).catch(() => "Couldn’t save. Please try again.")
                  setSaving(false)
                  if (problem) setError(problem)
                  else setPopup(null)
                }}
              >
                <input type="hidden" name="id" value={popup.shoot[0].id} />
                <label className="block text-sm font-medium">
                  New date
                  <input name="day" type="date" required defaultValue={popup.shoot[0].day} className={field} />
                </label>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-medium">
                  <label>
                    From
                    <input name="time" type="time" defaultValue={popup.shoot[0].start ?? ""} className={field} />
                  </label>
                  <label>
                    To
                    <input name="end" type="time" defaultValue={popup.shoot[0].end ?? ""} className={field} />
                  </label>
                </div>
                {error && (
                  <p role="alert" className="mt-2 text-sm text-mag">
                    {error}
                  </p>
                )}
                <button disabled={saving} aria-busy={saving} className={"mt-4 min-h-[48px] w-full rounded-xl st-btn-dark font-medium text-cream" + (saving ? " saving" : "")}>Save new time</button>
              </form>
            ) : (
              <button type="button" onClick={() => setMoving(true)} className="mt-4 min-h-[48px] w-full rounded-xl st-btn-dark font-medium text-cream">
                Reschedule
              </button>
            )}
            <div className="mt-2">
              <HoldButton key={popup.shoot[0].id} label="Cancel this shoot" onHeld={() => cancel(popup.shoot[0].id)} />
            </div>
          </div>
        )}
        {popup && "start" in popup && (
          <form
            // Submitted by hand so a rejected booking keeps what was typed.
            onSubmit={async (event) => {
              event.preventDefault()
              if (!who.length) return setError("Choose who to book.")
              setSaving(true)
              const problem = await addShoot(new FormData(event.currentTarget)).catch(() => "Couldn’t save. Please try again.")
              setSaving(false)
              if (problem) setError(problem)
              else setPopup(null)
            }}
          >
            <h2 className="text-xl font-medium">Book a shoot</h2>
            {who.map((id) => (
              <input key={id} type="hidden" name="model" value={id} />
            ))}
            <div className="clear-both pt-3 text-sm font-medium">
              <label>
                Models and influencers
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  // Enter adds the top match instead of submitting the booking.
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return
                    e.preventDefault()
                    if (matches[0]) add(matches[0].id)
                  }}
                  placeholder="Search by name, add as many as you need"
                  autoComplete="off"
                  className={field + " font-normal"}
                />
              </label>
              {chosen.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {chosen.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 rounded-2xl border border-mag bg-mag/10 p-2">
                      <img src={m.photo} alt="" className="h-9 w-9 rounded-full bg-ink/10 object-cover object-top" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{m.name}</span>
                        {busy(m.id) && <span className="block truncate text-xs font-normal text-mag">Already booked: {busy(m.id)}</span>}
                      </span>
                      <button type="button" onClick={() => setWho((now) => now.filter((id) => id !== m.id))} aria-label={`Take off ${m.name}`} className="h-11 w-11 text-xl text-mag">
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <ul className="mt-2 max-h-40 overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1">
                {matches.map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => add(m.id)} className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-cream focus-visible:bg-cream">
                      <img src={m.photo} alt="" className="h-9 w-9 rounded-full bg-ink/10 object-cover object-top" />
                      <span className="min-w-0">
                        <span className="block truncate">{m.name}</span>
                        {busy(m.id) && <span className="block truncate text-xs font-normal text-mag">Booked that day: {busy(m.id)}</span>}
                      </span>
                    </button>
                  </li>
                ))}
                {matches.length === 0 && <li className="p-3 font-normal text-char/70">No one else to add.</li>}
              </ul>
            </div>
            <label className="mt-3 block text-sm font-medium">
              Client or brand
              <input name="client" required maxLength={120} className={field} />
            </label>
            <label className="mt-3 block text-sm font-medium">
              Date
              <input name="day" type="date" required value={day} onChange={(e) => setDay(e.target.value)} className={field} />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-medium">
              <label>
                From
                <input name="time" type="time" defaultValue={popup.start} className={field} />
              </label>
              <label>
                To
                <input name="end" type="time" className={field} />
              </label>
            </div>
            <label className="mt-3 block text-sm font-medium">
              Notes (location, fee, contact)
              <textarea name="notes" rows={2} maxLength={1000} className={field} />
            </label>
            {error && (
              <p role="alert" className="mt-2 text-sm text-mag">
                {error}
              </p>
            )}
            {/* Stays in reach while a long form scrolls behind it. */}
            <div className="sticky -bottom-5 -mx-5 -mb-5 mt-2 bg-gradient-to-t from-[#f4f4f4] via-[#f4f4f4]/90 to-transparent px-5 pb-5 pt-4">
              <button disabled={saving} aria-busy={saving} className={"min-h-[48px] w-full rounded-xl st-btn-dark font-medium text-cream" + (saving ? " saving" : "")}>Book shoot</button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  )
}
