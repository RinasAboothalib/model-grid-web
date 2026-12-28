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
          ...(window.matchMedia("(max-width: 1023px)").matches ? { yPercent: 100 } : { xPercent: 12 }),
          autoAlpha: 0,
          duration: 0.42,
          ease: "power3.out",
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
        className="absolute left-0 top-0 flex h-full w-full items-start justify-center overflow-hidden lg:items-center"
        style={{ backgroundColor: entry.surfaceBg || "#241d18" }}
      >
        <img
          src={entry.src}
          // The picture itself must not close the card; the space around it still does.
          onClick={(e) => e.stopPropagation()}
          alt={entry.talentName}
          referrerPolicy="no-referrer"
          className={
            "h-[46dvh] w-full lg:h-full lg:w-[60vw] lg:mr-auto " +
            (entry.isGraphicCard
              ? "object-contain p-3 lg:p-6"
              : "object-contain lg:object-cover lg:object-[50%_18%]")
          }
        />
      </div>

      {/* Floating editorial spec panel */}
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="absolute inset-x-0 bottom-0 flex max-h-[54dvh] flex-col justify-between overflow-hidden rounded-t-[28px] bg-cream px-5 pt-2 lg:inset-x-3 lg:rounded-[28px] lg:p-6 text-ink shadow-2xl lg:inset-y-0 lg:my-auto lg:h-fit lg:left-auto lg:right-8 lg:max-h-[calc(100dvh-64px)] lg:overflow-y-auto lg:w-[min(38vw,540px)] lg:p-11"
      >
        <div data-lenis-prevent className="min-h-0 overflow-y-auto overscroll-contain lg:min-h-fit lg:overflow-visible">
          {/* Drag handle: swipe down or tap to close. */}
          <button
            type="button"
            aria-label="Close comp card"
            className="mx-auto flex h-6 w-24 touch-none items-center justify-center lg:hidden"
            onClick={triggerClose}
            onPointerDown={(e) => {
              e.currentTarget.dataset.y = String(e.clientY)
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerUp={(e) => {
              if (e.clientY - Number(e.currentTarget.dataset.y) > 40) triggerClose()
            }}
          >
            <span className="h-1.5 w-12 rounded-full bg-ink/20" />
          </button>
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-char/65">
              <span>{entry.category}</span>
              <span aria-hidden="true">·</span>
              <span>{entry.location}</span>
              {entries.length > 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {String(index + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
                  </span>
                </>
              )}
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

          <h3 className="mt-2 font-serif text-2xl lg:mt-4 lg:text-3xl font-semibold leading-[1.02] tracking-tight">
            {entry.talentName}
          </h3>
          <p className="mt-2 hidden text-sm text-char/75 lg:block">{entry.credits}</p>
          <p className="mt-3 text-sm lg:mt-5 lg:text-[15px] leading-relaxed text-ink/90">{entry.caption}</p>

          <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/10 pt-4 lg:mt-7 lg:gap-y-5 lg:pt-6">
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
                <dd className="mt-0.5 font-serif text-base lg:mt-1 lg:text-xl font-medium tabular-nums text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-ink/10 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 lg:mt-8 lg:pb-0 lg:pt-6">
          <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:flex-wrap lg:items-center lg:gap-3">
            <button
              type="button"
              onClick={() => onRequestBooking(entry)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-mag px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-paper lg:px-6 transition-colors duration-200 hover:bg-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              Shortlist<span className="hidden lg:inline">&nbsp;for casting</span>
            </button>
            <a
              href="https://ig.me/m/modelgridlk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink/25 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-ink lg:px-5 transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-cream whitespace-nowrap shrink-0"
            >
              <span className="hidden lg:inline">DM on&nbsp;</span>Instagram
            </a>
          </div>

          {entries.length > 1 && (
            <div className="mx-auto flex items-center gap-2 lg:mx-0">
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
          )}
        </div>
      </div>
    </div>
  )
}
