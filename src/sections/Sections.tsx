import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import EditorialImage from "@/components/EditorialImage"
import type { InquiryMode } from "@/components/InquiryDrawer"
import {
  ALL_ENTRIES,
  BRAND_LOGO,
  FEATURED_COMPCARD_IMAGE,
  FEED_GALLERY_ENTRIES,
  STORY_IMAGE,
  type TalentEntry,
} from "@/data/roster"
import { gsap, useReducedMotion, useReveal } from "@/lib/motion"

const IG = "https://www.instagram.com/modelgridlk/"

const TILTS = [-3, 2.5, -2.5, 3, -2, 2.5]
const DROPS = [20, -6, 16, -8, 18, 0]

function Eyebrow({ children, onDark }: { children: React.ReactNode; onDark?: boolean }) {
  const { ref, visible } = useReveal(0.15)
  return (
    <div ref={ref} data-visible={visible ? "true" : "false"} className="reveal-fade">
      <p
        className={
          "mb-4 text-xs font-semibold uppercase tracking-[0.2em] " +
          (onDark ? "text-blush" : "text-mag")
        }
      >
        {children}
      </p>
    </div>
  )
}

function RevealHeadline({
  lines,
  className = "editorial-display",
  as = "h2",
}: {
  lines: React.ReactNode[]
  className?: string
  as?: "h2" | "h3"
}) {
  const { ref, visible } = useReveal(0.14)
  const Tag = as

  return (
    <div ref={ref}>
      <Tag className={className}>
        {lines.map((line, i) => (
          <span key={i} className="reveal-mask">
            <span
              className="reveal-line"
              data-visible={visible ? "true" : "false"}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              {line}
            </span>
          </span>
        ))}
      </Tag>
    </div>
  )
}

function RevealBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const { ref, visible } = useReveal(0.12)
  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      style={{ transitionDelay: `${delay}ms` }}
      className={"reveal-fade " + className}
    >
      {children}
    </div>
  )
}

const hireCards = [
  {
    id: "why-hire",
    step: "01.",
    title: "One brief, one shortlist",
    line: "Skip the endless DMs. Tell us the look, the shoot and the budget, and we send a tailored shortlist of vetted talent.",
    image: ALL_ENTRIES[7].src, // p5.jpg
    surface: "bg-paper text-ink border border-ink/10",
    shotBg: "#ffffff",
  },
  {
    id: "what-brands-look-for",
    step: "02.",
    title: "Specs up front",
    line: "Every face comes with a full comp card, so you cast on real information, not guesswork.",
    image: ALL_ENTRIES[8].src, // p7.jpg
    surface: "bg-sand text-ink border border-ink/10",
    shotBg: "#ffffff",
  },
  {
    id: "commercial-network",
    step: "03.",
    title: "Briefed before set",
    line: "We handle scheduling and briefing, so talent arrives prepped, on time and ready to shoot.",
    image: ALL_ENTRIES[9].src, // p9.jpg
    surface: "bg-mag text-paper border border-white/10",
    shotBg: "#ffffff",
  },
]

const joinCards = [
  {
    id: "why-join",
    step: "01.",
    title: "Get discovered",
    line: "Build a professional comp card and join a roster that real brands browse when they cast. No experience required to start.",
    image: ALL_ENTRIES[6].src, // p1.jpg
    surface: "bg-[#2f2620] text-cream border border-cream/10",
    shotBg: "#ffffff",
  },
  {
    id: "join-the-grid",
    step: "02.",
    title: "Get booked",
    line: "Paid commercial work on real productions — clear briefs, fair rates, and a team that has your back on set.",
    image: ALL_ENTRIES[5].src, // p8.jpg
    surface: "bg-mag text-paper border border-white/10",
    shotBg: "#1b1b1b",
  },
  {
    id: "attention",
    step: "03.",
    title: "Grow your book",
    line: "Every shoot builds your portfolio and your profile. The more you work, the more you're seen.",
    image: ALL_ENTRIES[10].src, // p10.jpg
    surface: "bg-paper text-ink border border-ink/10",
    shotBg: "#1b1b1b",
  },
]

const MARQUEE_ITEMS = [
  "Vetted Roster",
  "Briefed Before Set",
  "Colombo & Island-Wide",
  "Full Comp Cards",
  "Editorial & Commercial",
  "Campaign Casting",
]

interface SectionsProps {
  onOpenLightbox: (id: string, rect?: DOMRect) => void
  onOpenInquiry: (mode: InquiryMode, talent?: TalentEntry) => void
}

export default function Sections({ onOpenLightbox, onOpenInquiry }: SectionsProps) {
  const reduced = useReducedMotion()
  const [activeReelIdx, setActiveReelIdx] = React.useState(0)

  const workSectionRef = React.useRef<HTMLElement | null>(null)
  const trackRef = React.useRef<HTMLUListElement | null>(null)
  const storySectionRef = React.useRef<HTMLElement | null>(null)
  const compSectionRef = React.useRef<HTMLElement | null>(null)
  const hireSectionRef = React.useRef<HTMLElement | null>(null)
  const joinSectionRef = React.useRef<HTMLElement | null>(null)
  const ctaSectionRef = React.useRef<HTMLElement | null>(null)

  const featuredEntry = ALL_ENTRIES[0]
  const activeReelEntry = FEED_GALLERY_ENTRIES[activeReelIdx] ?? FEED_GALLERY_ENTRIES[0]

  // 1. Acetle-style Pinned Horizontal Roster Reel with Velocity Skew & Staggered Tilted Drops
  React.useEffect(() => {
    const section = workSectionRef.current
    const track = trackRef.current
    if (!section || !track || reduced) return

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        const skewTo = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3.out" })

        const tl = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: section,
            pin: true,
            start: "top top",
            end: () => "+=" + Math.max(520, track.scrollWidth - window.innerWidth + 120),
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.round(self.progress * (FEED_GALLERY_ENTRIES.length - 1))
              setActiveReelIdx(idx)
              skewTo(gsap.utils.clamp(-7, 7, -(self.getVelocity() / 350)))
            },
            onScrubComplete: () => {
              skewTo(0)
            },
          },
        })

        tl.to(track, { x: () => -(track.scrollWidth - window.innerWidth + 40) }, 0)
          .to("[data-reel-top]", { xPercent: -9 }, 0)
          .to("[data-reel-front]", { xPercent: 4 }, 0)

        gsap.from("[data-reel-card]", {
          y: 240,
          rotation: 14,
          stagger: 0.08,
          duration: 0.9,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: section,
            start: "top 62%",
            once: true,
          },
        })
      })
    }, workSectionRef)

    return () => ctx.revert()
  }, [reduced])

  // 2. Acetle-style Tilted Card Drops + Scrubbed Shot Parallax for #hire and #join
  React.useEffect(() => {
    if (reduced) return
    const runSection = (root: HTMLElement | null) => {
      if (!root) return () => undefined
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-service-card]", root)
        const rotations = [-7, 4, 8]
        cards.forEach((card, idx) => {
          const parent = card.parentElement
          if (!parent) return
          gsap.from(card, {
            y: 170,
            rotation: rotations[idx % rotations.length],
            duration: 0.9,
            delay: 0.09 * idx,
            ease: "back.out(1.4)",
            scrollTrigger: {
              trigger: parent,
              start: "top 88%",
              once: true,
            },
          })
          const shot = card.querySelector("[data-shot]")
          if (shot) {
            gsap.from(shot, {
              yPercent: 24,
              ease: "none",
              scrollTrigger: {
                trigger: parent,
                start: "top bottom",
                end: "center center",
                scrub: 0.5,
              },
            })
          }
        })
      }, root)
      return () => ctx.revert()
    }

    const cleanHire = runSection(hireSectionRef.current)
    const cleanJoin = runSection(joinSectionRef.current)
    return () => {
      cleanHire()
      cleanJoin()
    }
  }, [reduced])

  // 3. Scrubbed Parallax & Opposing Kinetic Drift on Story, Comp Card & CTA
  React.useEffect(() => {
    if (reduced) return
    const cleanups: Array<() => void> = []

    if (storySectionRef.current) {
      const ctx = gsap.context(() => {
        gsap.from("[data-story-stat]", {
          y: 36,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 0.65,
          ease: "back.out(1.5)",
          scrollTrigger: {
            trigger: "[data-story-stats]",
            start: "top 85%",
            once: true,
          },
        })
      }, storySectionRef)
      cleanups.push(() => ctx.revert())
    }

    if (compSectionRef.current) {
      const ctx = gsap.context(() => {
        gsap.from("[data-comp-card]", {
          y: 90,
          rotation: -4,
          duration: 0.95,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: compSectionRef.current,
            start: "top 75%",
            once: true,
          },
        })
      }, compSectionRef)
      cleanups.push(() => ctx.revert())
    }

    if (ctaSectionRef.current) {
      const ctx = gsap.context(() => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ctaSectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          })
          .fromTo("[data-cta-left]", { xPercent: 8 }, { xPercent: -8 }, 0)
          .fromTo("[data-cta-right]", { xPercent: -8 }, { xPercent: 8 }, 0)
      }, ctaSectionRef)
      cleanups.push(() => ctx.revert())
    }

    return () => cleanups.forEach((fn) => fn())
  }, [reduced])

  return (
    <>
      {/* Editorial marquee band */}
      <div className="mg-marquee-wrap overflow-hidden border-y border-cream/10 bg-ink py-4 text-cream">
        <div className="mg-marquee-track items-center gap-8 text-xs font-semibold uppercase tracking-[0.2em]">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={loop === 1}>
              {MARQUEE_ITEMS.map((item, idx) => (
                <React.Fragment key={item + idx}>
                  <span className={idx % 3 === 2 ? "text-blush" : "text-cream/90"}>{item}</span>
                  <span aria-hidden="true" className="text-blush/60">
                    ·
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Pinned Horizontal Feed Reel — Acetle-style velocity skew & tilted card stack */}
      <section
        ref={workSectionRef}
        id="roster"
        aria-labelledby="roster-title"
        className="relative overflow-clip bg-ink text-cream lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center"
      >
        <div className="relative mx-auto w-full py-20 lg:h-full lg:py-0">
          {/* Split-layer monumental serif typography */}
          <h2
            id="roster-title"
            className="px-6 font-serif text-[13vw] font-semibold leading-[0.92] tracking-[-0.03em] lg:px-0"
          >
            <span
              data-reel-top=""
              className="block text-cream lg:absolute lg:left-[5vw] lg:top-[8vh] lg:text-[clamp(4.5rem,9.5vw,9.5rem)]"
            >
              Faces &amp; stories
            </span>
            <span
              data-reel-front=""
              className="pointer-events-none relative z-20 block text-blush lg:absolute lg:right-[5vw] lg:bottom-[10vh] lg:text-[clamp(4.5rem,9.5vw,9.5rem)]"
            >
              for every <em className="italic">brief</em>.
            </span>
          </h2>

          {/* Horizontal track */}
          <ul
            ref={trackRef}
            className="no-bar relative z-10 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 lg:absolute lg:left-0 lg:top-[24vh] lg:mt-0 lg:w-max lg:snap-none lg:gap-10 lg:overflow-visible lg:px-[6vw] lg:py-6"
          >
            {FEED_GALLERY_ENTRIES.map((entry, idx) => (
              <li
                key={entry.id}
                className="w-[74vw] max-w-[360px] shrink-0 snap-start lg:w-[27vw] lg:max-w-[400px]"
              >
                <div
                  data-reel-card=""
                  style={{
                    transform: `translateY(${DROPS[idx % DROPS.length]}px) rotate(${TILTS[idx % TILTS.length]}deg)`,
                  }}
                >
                  <button
                    type="button"
                    aria-label={`Inspect ${entry.talentName}`}
                    onClick={(e) =>
                      onOpenLightbox(entry.id, e.currentTarget.getBoundingClientRect())
                    }
                    style={{ backgroundColor: entry.surfaceBg || "#ffffff" }}
                    className="group block w-full cursor-pointer overflow-hidden rounded-[22px] border border-cream/15 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.2,1.3,.4,1)] hover:rotate-0 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush"
                  >
                    <img
                      src={entry.src}
                      alt={entry.talentName}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="aspect-[4/5] w-full object-contain"
                    />
                  </button>
                </div>

                {/* Mobile visible caption */}
                <div className="mt-4 flex items-baseline justify-between gap-2 lg:hidden">
                  <span className="font-serif text-lg font-semibold text-cream">
                    {entry.title}
                  </span>
                  <span className="text-xs text-cream/65">{entry.category}</span>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop live active-card readout & quick CTA */}
          <div className="hidden lg:absolute lg:bottom-[5.5vh] lg:left-[5vw] lg:z-30 lg:flex lg:items-end lg:gap-10">
            <div className="max-w-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blush tabular-nums">
                {String(activeReelIdx + 1).padStart(2, "0")} /{" "}
                {String(FEED_GALLERY_ENTRIES.length).padStart(2, "0")} · {activeReelEntry.category}
              </p>
              <p className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-cream">
                {activeReelEntry.talentName}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-cream/75">
                {activeReelEntry.caption}
              </p>
            </div>
            <a
              href={IG}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center rounded-full border border-cream/30 px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-cream transition-colors duration-200 hover:border-cream hover:bg-cream hover:text-ink whitespace-nowrap shrink-0"
            >
              See full feed
            </a>
          </div>
        </div>
      </section>

      {/* Story */}
      <section ref={storySectionRef} id="story" className="bg-char py-24 text-cream md:py-32">
        <div className="mx-auto grid w-[min(1220px,100%-44px)] items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <button
            type="button"
            onClick={(e) => onOpenLightbox("campaign", e.currentTarget.getBoundingClientRect())}
            aria-label="Inspect Influence That Drives Results campaign card"
            className="group block w-full overflow-hidden rounded-[26px] bg-[#1c1c1c] text-left shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush"
          >
            <EditorialImage
              src={STORY_IMAGE}
              alt="Influence that drives results"
              className="aspect-[4/5] w-full"
              imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              objectFit="cover"
              objectPosition="50% 35%"
              parallaxRange={18}
            />
          </button>

          <div className="flex flex-col justify-center">
            <Eyebrow onDark>Why it matters</Eyebrow>
            <RevealHeadline
              lines={[
                "Don’t just show",
                "the product.",
                <>
                  Show the <em className="italic font-semibold text-blush">story</em>.
                </>,
              ]}
            />
            <RevealBlock delay={160}>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-cream/85">
                The right model turns a flat product shot into a moment people connect with — and connection is what sells. Attention is the new currency; we help brands become unforgettable, not just seen.
              </p>
              <div
                data-story-stats=""
                className="mt-10 grid grid-cols-2 gap-6 border-t border-cream/15 pt-8 sm:grid-cols-3"
              >
                {[
                  ["20+", "Active roster faces"],
                  ["48h", "Shortlist turnaround"],
                  ["100%", "Briefed before set"],
                ].map(([stat, label]) => (
                  <div key={label} data-story-stat="">
                    <span className="block font-serif text-3xl font-semibold tabular-nums text-cream md:text-4xl">
                      {stat}
                    </span>
                    <span className="mt-1 block text-xs text-cream/70">{label}</span>
                  </div>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* Featured Talent & Comp Card */}
      <section ref={compSectionRef} className="bg-sand py-24 md:py-32">
        <div className="mx-auto grid w-[min(1220px,100%-44px)] items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div data-comp-card="">
            <button
              type="button"
              onClick={(e) =>
                onOpenLightbox(featuredEntry.id, e.currentTarget.getBoundingClientRect())
              }
              aria-label="Inspect Anjana Heenatigala full comp card"
              className="group mx-auto block w-full max-w-[440px] overflow-hidden rounded-[26px] bg-[#d6bea2] text-left shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] hover:-rotate-1 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag focus-visible:ring-offset-4 focus-visible:ring-offset-sand lg:mx-0"
            >
              <EditorialImage
                src={FEATURED_COMPCARD_IMAGE}
                alt="Anjana Heenatigala comp card"
                className="aspect-[4/5] w-full"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                objectFit="cover"
                objectPosition="50% 25%"
                parallaxRange={14}
              />
            </button>
          </div>

          <div className="flex flex-col justify-center">
            <Eyebrow>Featured talent</Eyebrow>
            <RevealHeadline
              lines={[
                "The comp card,",
                <>
                  the <em className="italic font-semibold text-mag">signature</em>.
                </>,
              ]}
            />
            <RevealBlock delay={140}>
              <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-char/85">
                Every model comes with a full comp card — the specs a brand needs up front, so you cast on real information, not guesswork.
              </p>

              <dl className="my-8 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-ink/12 py-7">
                {[
                  ["Height", featuredEntry.specs.height],
                  ["Eyes", featuredEntry.specs.eyes],
                  ["Hair", featuredEntry.specs.hair],
                  ["Shoes", featuredEntry.specs.shoes],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-char/60">
                      {k}
                    </dt>
                    <dd className="mt-1 font-serif text-2xl font-medium tabular-nums text-ink">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(featuredEntry.id)}
                  className="inline-flex min-h-[46px] items-center rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-cream transition-colors duration-200 hover:bg-mag whitespace-nowrap shrink-0"
                >
                  Open full comp card
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInquiry("brand", featuredEntry)}
                  className="inline-flex min-h-[46px] items-center rounded-full border border-ink/30 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-ink transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-cream whitespace-nowrap shrink-0"
                >
                  Book Anjana
                </button>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* For Brands — Acetle-style Tilted Card Drops + Scrubbed Shot Parallax */}
      <section ref={hireSectionRef} id="hire" className="overflow-clip py-24 md:py-32">
        <div className="mx-auto w-[min(1220px,100%-44px)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Eyebrow>For brands &amp; producers</Eyebrow>
              <RevealHeadline
                lines={[
                  <>
                    Why <em className="italic font-semibold text-mag">hire</em> from us.
                  </>,
                ]}
              />
            </div>
            <RevealBlock delay={120}>
              <button
                type="button"
                onClick={() => onOpenInquiry("brand")}
                className="inline-flex min-h-[46px] items-center rounded-full border border-ink/30 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-ink transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-cream whitespace-nowrap shrink-0"
              >
                Start a casting brief
              </button>
            </RevealBlock>
          </div>

          <ul className="mt-14 grid gap-6 md:grid-cols-3 lg:gap-8">
            {hireCards.map((card) => (
              <li key={card.id}>
                <button
                  type="button"
                  data-service-card=""
                  onClick={(e) => onOpenLightbox(card.id, e.currentTarget.getBoundingClientRect())}
                  className={`group relative block h-[450px] w-full overflow-hidden rounded-[28px] p-7 text-left shadow-sm transition-shadow duration-300 hover:shadow-xl lg:h-[520px] lg:p-8 ${card.surface}`}
                >
                  <span className="flex items-start justify-between gap-4">
                    <span className="font-serif text-2xl font-semibold leading-tight tracking-tight lg:text-3xl">
                      <span className="mb-2 block text-xs font-sans font-semibold uppercase tracking-[0.16em] opacity-65 tabular-nums">
                        {card.step}
                      </span>
                      {card.title}
                    </span>
                    <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </span>
                  <span className="mt-3 block max-w-[34ch] text-sm leading-relaxed opacity-85">
                    {card.line}
                  </span>

                  <span
                    data-shot=""
                    style={{ backgroundColor: card.shotBg }}
                    className="absolute left-7 right-0 top-[53%] block h-[60%] overflow-hidden rounded-tl-2xl border-l border-t border-ink/10 shadow-lg lg:left-8"
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-full w-full object-contain p-2 transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] group-hover:-translate-x-1.5 group-hover:-translate-y-3"
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* For Models — Acetle-style Tilted Card Drops + Scrubbed Shot Parallax */}
      <section ref={joinSectionRef} id="join" className="overflow-clip bg-char py-24 text-cream md:py-32">
        <div className="mx-auto w-[min(1220px,100%-44px)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Eyebrow onDark>For models</Eyebrow>
              <RevealHeadline
                lines={[
                  <>
                    Why <em className="italic font-semibold text-blush">join</em> with us.
                  </>,
                ]}
              />
            </div>
            <RevealBlock delay={120}>
              <button
                type="button"
                onClick={() => onOpenInquiry("model")}
                className="inline-flex min-h-[46px] items-center rounded-full border border-cream/35 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-cream transition-colors duration-200 hover:border-cream hover:bg-cream hover:text-ink whitespace-nowrap shrink-0"
              >
                Apply as talent
              </button>
            </RevealBlock>
          </div>

          <ul className="mt-14 grid gap-6 md:grid-cols-3 lg:gap-8">
            {joinCards.map((card) => (
              <li key={card.id}>
                <button
                  type="button"
                  data-service-card=""
                  onClick={(e) => onOpenLightbox(card.id, e.currentTarget.getBoundingClientRect())}
                  className={`group relative block h-[450px] w-full overflow-hidden rounded-[28px] p-7 text-left shadow-sm transition-shadow duration-300 hover:shadow-2xl lg:h-[520px] lg:p-8 ${card.surface}`}
                >
                  <span className="flex items-start justify-between gap-4">
                    <span className="font-serif text-2xl font-semibold leading-tight tracking-tight lg:text-3xl">
                      <span className="mb-2 block text-xs font-sans font-semibold uppercase tracking-[0.16em] opacity-65 tabular-nums">
                        {card.step}
                      </span>
                      {card.title}
                    </span>
                    <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </span>
                  <span className="mt-3 block max-w-[34ch] text-sm leading-relaxed opacity-85">
                    {card.line}
                  </span>

                  <span
                    data-shot=""
                    style={{ backgroundColor: card.shotBg }}
                    className="absolute left-7 right-0 top-[53%] block h-[60%] overflow-hidden rounded-tl-2xl border-l border-t border-white/10 shadow-lg lg:left-8"
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-full w-full object-contain p-2 transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] group-hover:-translate-x-1.5 group-hover:-translate-y-3"
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Signature Magenta CTA Band with opposing scroll scrub */}
      <section ref={ctaSectionRef} id="contact" className="overflow-clip bg-mag py-24 text-center text-paper md:py-32">
        <div className="mx-auto w-[min(1100px,100%-44px)]">
          <RevealBlock>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-paper/80">
              Get in touch
            </p>
          </RevealBlock>
          <h2 className="editorial-display-lg mx-auto">
            <span data-cta-left="" className="block will-change-transform">
              Let’s find your
            </span>
            <span data-cta-right="" className="block will-change-transform">
              next <em className="italic font-semibold">big</em> face.
            </span>
          </h2>
          <RevealBlock delay={160}>
            <p className="mx-auto mt-6 max-w-[46ch] text-base leading-relaxed text-paper/90">
              Start a casting or apply as talent — reach us here or send a direct message on Instagram.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenInquiry("brand")}
                className="inline-flex min-h-[48px] items-center rounded-full bg-paper px-7 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-mag transition-transform duration-300 ease-[cubic-bezier(.2,1.3,.4,1)] hover:scale-[1.04] whitespace-nowrap shrink-0"
              >
                Start a casting
              </button>
              <a
                href={IG}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center rounded-full border border-paper/55 px-7 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors duration-200 hover:bg-paper/10 whitespace-nowrap shrink-0"
              >
                @modelgridlk
              </a>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Quiet Editorial Footer with original logo */}
      <footer className="bg-ink py-12 text-cream">
        <div className="mx-auto flex w-[min(1220px,100%-44px)] flex-wrap items-center justify-between gap-6 text-sm">
          <a href="#" aria-label="Model Grid" className="inline-flex items-center">
            <img
              src={BRAND_LOGO}
              alt="Model Grid"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain"
            />
          </a>
          <span className="text-xs uppercase tracking-[0.16em] text-cream/65">
            Colombo, Sri Lanka
          </span>
          <a
            href={IG}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/85 transition-colors hover:text-blush"
          >
            @modelgridlk
          </a>
        </div>
      </footer>
    </>
  )
}
