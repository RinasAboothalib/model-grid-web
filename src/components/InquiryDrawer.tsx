import * as React from "react"
import { CheckCircle2, X } from "lucide-react"
import type { TalentEntry } from "@/data/roster"
import { useSmoothScroll } from "@/lib/motion"

export type InquiryMode = "brand" | "model"

interface InquiryDrawerProps {
  open: boolean
  mode: InquiryMode
  preselectedTalent?: TalentEntry | null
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
  const { stopScroll, startScroll } = useSmoothScroll()

  React.useEffect(() => {
    if (!open) return
    setSubmitted(false)
    setError("")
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedContact = contact.trim()
    const trimmedDetails = details.trim()

    if (!trimmedName) {
      setError("Please enter your name or brand.")
      return
    }
    if (!trimmedContact || (!trimmedContact.includes("@") && trimmedContact.length < 4)) {
      setError("Please enter a valid email address or Instagram handle.")
      return
    }
    if (!trimmedDetails) {
      setError(
        mode === "brand"
          ? "Please share a quick note on your shoot dates or casting brief."
          : "Please include your height, city, and portfolio or Instagram link.",
      )
      return
    }
    setError("")
    setSubmitted(true)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Model Grid Casting & Applications"
      className="fixed inset-0 z-50 flex justify-end bg-ink/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-cream p-6 text-ink shadow-2xl md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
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

          {submitted ? (
            <div className="mt-10 border-t border-ink/10 pt-8">
              <div className="flex items-center gap-2.5 text-mag">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em]">Brief received</span>
              </div>
              <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight">
                Thank you, {name.trim()}.
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-char/85">
                {mode === "brand"
                  ? "Your casting brief is logged for our Colombo booking desk. For same-day shortlists, you can also send this brief straight to @modelgridlk on Instagram."
                  : "Your talent note is logged with our scouting team. You can also message @modelgridlk directly with two natural-light portraits."}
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
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-ink/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-ink transition-colors hover:bg-ink hover:text-cream whitespace-nowrap shrink-0"
                >
                  Send another note
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              <div>
                <h3 className="font-serif text-3xl font-semibold leading-tight">
                  {mode === "brand" ? (
                    <>
                      Request a <em className="italic text-mag">shortlist</em>.
                    </>
                  ) : (
                    <>
                      Join the <em className="italic text-mag">grid</em>.
                    </>
                  )}
                </h3>
                <p className="mt-2 text-sm text-char/80">
                  {mode === "brand"
                    ? "Share your shoot mood, dates, and talent needs—we respond with vetted comp cards."
                    : "No agency experience required. Tell us where you are based and share your portfolio or Instagram."}
                </p>
              </div>

              <div>
                <label htmlFor="mg-name" className="block text-xs font-semibold uppercase tracking-[0.12em] text-char/75">
                  {mode === "brand" ? "Name & brand / production house" : "Full name"}
                </label>
                <input
                  id="mg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={mode === "brand" ? "e.g. Studio North · Colombo" : "e.g. Ayesha Perera"}
                  className="mt-2 w-full rounded-lg border border-ink/20 bg-paper px-4 py-3 text-sm text-ink placeholder:text-char/45 focus:border-mag focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="mg-contact" className="block text-xs font-semibold uppercase tracking-[0.12em] text-char/75">
                  Email or Instagram handle
                </label>
                <input
                  id="mg-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="casting@brand.lk or @handle"
                  className="mt-2 w-full rounded-lg border border-ink/20 bg-paper px-4 py-3 text-sm text-ink placeholder:text-char/45 focus:border-mag focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="mg-details" className="block text-xs font-semibold uppercase tracking-[0.12em] text-char/75">
                  {mode === "brand" ? "Brief, shoot dates & budget notes" : "City, height & portfolio link"}
                </label>
                <textarea
                  id="mg-details"
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={
                    mode === "brand"
                      ? "Looking for 2 commercial models in Colombo for a half-day skincare shoot next Thursday..."
                      : "Colombo · 5′6″ · instagram.com/..."
                  }
                  className="mt-2 w-full resize-none rounded-lg border border-ink/20 bg-paper px-4 py-3 text-sm text-ink placeholder:text-char/45 focus:border-mag focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-mag">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-mag px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors duration-200 hover:bg-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag focus-visible:ring-offset-2"
              >
                {mode === "brand" ? "Submit casting brief" : "Submit model application"}
              </button>
            </form>
          )}
        </div>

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
