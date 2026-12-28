import * as React from "react"
import { CheckCircle2, X } from "lucide-react"
import type { BookingTalent } from "@/data/roster"
import ModelSignup from "@/components/ModelSignup"
import FormShell, { type Blank } from "@/components/FormShell"
import { useSmoothScroll } from "@/lib/motion"

export type InquiryMode = "brand" | "model"

interface InquiryDrawerProps {
  open: boolean
  mode: InquiryMode
  preselectedTalent?: BookingTalent | null
  onModeChange: (mode: InquiryMode) => void
  onClose: () => void
}

export default function InquiryDrawer({
  open,
  mode,
  preselectedTalent,
  onModeChange,
  onClose,
}: InquiryDrawerProps) {
  const [name, setName] = React.useState("")
  const [contact, setContact] = React.useState("")
  const [details, setDetails] = React.useState("")
  const [error, setError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)
  const [sending, setSending] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const { stopScroll, startScroll } = useSmoothScroll()

  React.useEffect(() => {
    if (!open) return
    setSubmitted(false)
    setError("")
    setStep(0)
    if (preselectedTalent && mode === "brand") {
      setDetails(`Requesting availability & comp card for ${preselectedTalent.talentName} (${preselectedTalent.title}).`)
    }
  }, [open, preselectedTalent, mode])

  React.useEffect(() => {
    if (!open) return
    stopScroll()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      startScroll()
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open, onClose, stopScroll, startScroll])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedContact = contact.trim()
    const trimmedDetails = details.trim()

    const problems = [
      trimmedName ? "" : "Please enter your name or brand.",
      trimmedContact.includes("@") || trimmedContact.length >= 4 ? "" : "Please enter a valid email address or Instagram handle.",
      trimmedDetails ? "" : "Please share a quick note on your shoot dates or casting brief.",
    ]
    if (problems[step]) return setError(problems[step])
    setError("")
    if (step < 2) return setStep(step + 1)
    if (sending) return
    setSending(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, contact: trimmedContact, details: trimmedDetails }),
      })
      if (res.ok) setSubmitted(true)
      else setError((await res.json().catch(() => null))?.error ?? "Something went wrong. Please try again.")
    } catch {
      setError("No connection. Please try again.")
    }
    setSending(false)
  }

  const answers = [
    { label: "Name", value: name, set: setName, ask: "Your name and brand or production house?", placeholder: "Studio North · Colombo" },
    { label: "Contact", value: contact, set: setContact, ask: "Your email or Instagram handle?", placeholder: "casting@brand.lk or @handle" },
    { label: "Brief", value: details, set: setDetails, ask: "What’s the shoot? Dates and budget help.", placeholder: "Two commercial models in Colombo for a half-day skincare shoot next Thursday..." },
  ]
  const blank = (i: number, placeholder: string): Blank => {
    const text = answers[i].value.trim()
    return { value: text.length > 48 ? text.slice(0, 48) + "…" : text, placeholder, active: step === i }
  }
  const current = answers[step]
  const inputClass = "mt-4 w-full rounded-md border border-ink/20 bg-paper px-5 py-4 text-lg placeholder:text-char/40 focus:border-mag focus:outline-none"

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Model Grid Casting & Applications"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <aside
        data-lenis-prevent
        className="flex h-[min(820px,calc(100dvh-32px))] w-full max-w-5xl rounded-3xl flex-col justify-between overflow-y-auto bg-cream p-6 text-ink shadow-2xl md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={mode === "brand" ? "flex flex-1 flex-col" : undefined}>
          <div className="flex items-center justify-between gap-4 border-b border-ink/10 pb-5">
            <span className="font-serif text-2xl font-semibold tracking-tight">Model Grid</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiry drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors duration-150 hover:bg-ink hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 inline-flex rounded-lg bg-sand p-1" role="tablist" aria-label="Inquiry type">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "brand"}
              onClick={() => {
                onModeChange("brand")
                setSubmitted(false)
                setError("")
              }}
              className={
                "rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 " +
                (mode === "brand" ? "bg-paper text-ink shadow-sm" : "text-char/70 hover:text-ink")
              }
            >
              Book talent
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "model"}
              onClick={() => {
                onModeChange("model")
                setSubmitted(false)
                setError("")
              }}
              className={
                "rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 " +
                (mode === "model" ? "bg-paper text-ink shadow-sm" : "text-char/70 hover:text-ink")
              }
            >
              Apply as model
            </button>
          </div>

          {mode === "model" ? null : submitted ? (
            <div className="mt-10 border-t border-ink/10 pt-8">
              <div className="flex items-center gap-2.5 text-mag">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em]">Brief received</span>
              </div>
              <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight">
                Thank you, {name.trim()}.
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-char/85">
                Your casting brief has reached our Colombo booking desk. For same-day shortlists, you can also message @modelgridlk on Instagram.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="https://ig.me/m/modelgridlk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-mag px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-paper transition-colors hover:bg-deep whitespace-nowrap shrink-0"
                >
                  Open Instagram DM
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setName("")
                    setContact("")
                    setDetails("")
                    setStep(0)
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-ink/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-ink transition-colors hover:bg-ink hover:text-cream whitespace-nowrap shrink-0"
                >
                  Send another note
                </button>
              </div>
            </div>
          ) : (
            <FormShell
              title="Book talent"
              cardTitle="Your casting brief"
              sentence={["I’m ", blank(0, "name"), ". Reach me at ", blank(1, "contact"), ". I’m casting for ", blank(2, "your shoot"), "."]}
              rows={answers.map((a) => ({ label: a.label, value: a.value.trim() }))}
              stepName={current.label}
              index={step}
              total={answers.length}
              error={error}
              busy={sending}
              submitLabel={sending ? "Sending…" : step < 2 ? "Continue →" : "Send casting brief"}
              onBack={() => {
                setStep(step - 1)
                setError("")
              }}
              onSubmit={handleSubmit}
            >
              <label htmlFor="mg-brand" className="block text-lg font-semibold">
                {current.ask}
              </label>
              {step === 2 ? (
                <textarea
                  key={step}
                  id="mg-brand"
                  autoFocus
                  rows={4}
                  value={current.value}
                  onChange={(e) => current.set(e.target.value)}
                  placeholder={current.placeholder}
                  className={inputClass + " resize-none text-base"}
                />
              ) : (
                <input
                  key={step}
                  id="mg-brand"
                  autoFocus
                  type="text"
                  enterKeyHint="next"
                  value={current.value}
                  onChange={(e) => current.set(e.target.value)}
                  placeholder={current.placeholder}
                  className={inputClass}
                />
              )}
            </FormShell>
          )}
        </div>

        {mode === "model" && <ModelSignup onClose={onClose} />}

        <p className="mt-8 border-t border-ink/10 pt-4 text-xs text-char/65">
          Colombo &amp; island-wide bookings · Direct desk{" "}
          <a
            href="https://www.instagram.com/modelgridlk/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-ink underline underline-offset-4 hover:text-mag"
          >
            @modelgridlk
          </a>
        </p>
      </aside>
    </div>
  )
}
