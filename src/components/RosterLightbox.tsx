import * as React from "react"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import type { TalentEntry } from "@/data/roster"
import { gsap, useReducedMotion, useSmoothScroll } from "@/lib/motion"

interface RosterLightboxProps {
  entries: TalentEntry[]
  activeId: string | null
  originRect?: DOMRect | null
  onClose: () => void
  onSelect: (id: string) => void
  onRequestBooking: (entry: TalentEntry) => void
}

export default function RosterLightbox({
  entries,
  activeId,
  originRect,
  onClose,
  onSelect,
  onRequestBooking,
}: RosterLightboxProps) {
  const index = activeId ? entries.findIndex((e) => e.id === activeId) : -1
  const entry = index >= 0 ? entries[index] : null
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const growRef = React.useRef<HTMLDivElement | null>(null)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const tlRef = React.useRef<gsap.core.Timeline | null>(null)
  const closingRef = React.useRef(false)
  const { stopScroll, startScroll } = useSmoothScroll()
  const reduced = useReducedMotion()

  const finishClose = React.useCallback(() => {
    closingRef.current = false
    startScroll()
    onClose()
  }, [onClose, startScroll])

  const triggerClose = React.useCallback(() => {
    if (closingRef.current) return
    if (tlRef.current && !reduced) {
      closingRef.current = true
      tlRef.current.eventCallback("onReverseComplete", finishClose).timeScale(1.4).reverse()
    } else {
      finishClose()
    }
  }, [finishClose, reduced])

  React.useEffect(() => {
    if (!entry) return
    closingRef.current = false
    stopScroll()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = prevOverflow
      startScroll()
    }
  }, [entry, stopScroll, startScroll])

  // Acetle-style expanding card-to-viewport FLIP animation on initial open
  React.useEffect(() => {
    if (!entry || reduced || !growRef.current || !panelRef.current) return
    const growEl = growRef.current
    const panelEl = panelRef.current
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      if (originRect && originRect.width > 20 && originRect.height > 20) {
        tl.from(growEl, {
          left: originRect.left,
          top: originRect.top,
          width: originRect.width,
          height: originRect.height,
          borderRadius: 24,
          duration: 0.56,
          ease: "power3.inOut",
        })
      } else {
        tl.from(growEl, {
          scale: 0.94,
          autoAlpha: 0,
          duration: 0.42,
          ease: "power3.out",
        })
      }
      tl.from(
        panelEl,
        {
          xPercent: 12,
          autoAlpha: 0,
          duration: 0.42,
          ease: "back.out(1.4)",
        },
        originRect ? 0.38 : 0.14,
      )
      tlRef.current = tl
    }, rootRef)

    return () => {
      tlRef.current = null
      ctx.revert()
    }
    // Run expand animation only when opening/closing the modal, not on prev/next switch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(entry), reduced])

  React.useEffect(() => {
    if (!entry) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose()
      if (e.key === "ArrowRight") {
        const next = entries[(index + 1) % entries.length]
        onSelect(next.id)
      }
      if (e.key === "ArrowLeft") {
        const prev = entries[(index - 1 + entries.length) % entries.length]
        onSelect(prev.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [entry, index, entries, triggerClose, onSelect])

  if (!entry) return null

  const goPrev = () => onSelect(entries[(index - 1 + entries.length) % entries.length].id)
  const goNext = () => onSelect(entries[(index + 1) % entries.length].id)

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${entry.talentName} preview`}
      className="fixed inset-0 z-50 overflow-hidden"
      onClick={triggerClose}
    >
      {/* Full-viewport expanding stage */}
      <div
        ref={growRef}
        className="absolute left-0 top-0 flex h-full w-full items-center justify-center overflow-hidden"
        style={{ backgroundColor: entry.surfaceBg || "#241d18" }}
      >
        <img
          src={entry.src}
          alt={entry.talentName}
          referrerPolicy="no-referrer"
          className={
            "h-full w-full lg:w-[60vw] lg:mr-auto " +
            (entry.isGraphicCard
              ? "object-contain p-6 pb-48 lg:p-14"
              : "object-cover object-[50%_18%]")
          }
        />
      </div>

      {/* Floating editorial spec panel */}
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-3 bottom-3 flex max-h-[58vh] flex-col justify-between overflow-y-auto rounded-[28px] bg-cream p-6 text-ink shadow-2xl md:p-8 lg:inset-y-8 lg:left-auto lg:right-8 lg:max-h-none lg:w-[min(38vw,540px)] lg:p-11"
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-char/65">
              <span>{entry.category}</span>
              <span aria-hidden="true">·</span>
              <span>{entry.location}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {String(index + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
              </span>
            </div>

            <button
              type="button"
              onClick={triggerClose}
              aria-label="Close lightbox"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-paper text-ink transition-colors duration-200 hover:bg-ink hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h3 className="mt-4 font-serif text-3xl font-semibold leading-[1.02] tracking-tight md:text-5xl">
            {entry.talentName}
          </h3>
          <p className="mt-2 text-sm text-char/75">{entry.credits}</p>
          <p className="mt-5 text-[15px] leading-relaxed text-ink/90">{entry.caption}</p>

          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink/10 pt-6">
            {[
              ["Height", entry.specs.height],
              ["Eyes", entry.specs.eyes],
              ["Hair", entry.specs.hair],
              ["Shoes", entry.specs.shoes],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-char/55">
                  {label}
                </dt>
                <dd className="mt-1 font-serif text-xl font-medium tabular-nums text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onRequestBooking(entry)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-mag px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-paper transition-colors duration-200 hover:bg-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              Shortlist for casting
            </button>
            <a
              href="https://ig.me/m/modelgridlk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-ink transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-cream whitespace-nowrap shrink-0"
            >
              DM on Instagram
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous item"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors duration-150 hover:bg-ink hover:text-cream"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next item"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors duration-150 hover:bg-ink hover:text-cream"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
