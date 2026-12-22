import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import EditorialImage from "@/components/EditorialImage"
import type { InquiryMode } from "@/components/InquiryDrawer"
import { FrostedFolderLookbook, type FolderSheet } from "@/components/ui/frosted-folder-lookbook"
import {
  ALL_ENTRIES,
  BRAND_LOGO,
  BRAND_LOGO_DARK,
  FEATURED_COMPCARD_IMAGE,
  type BookingTalent,
} from "@/data/roster"
import type { PublicModel } from "@/lib/server/models"
import { gsap, ScrollTrigger, useReducedMotion, useReveal } from "@/lib/motion"

const IG = "https://www.instagram.com/modelgridlk/"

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
  },
  {
    id: "join-the-grid",
    step: "02.",
    title: "Get booked",
    line: "Paid commercial work on real productions — clear briefs, fair rates, and a team that has your back on set.",
  },
  {
    id: "attention",
    step: "03.",
    title: "Grow your book",
    line: "Every shoot builds your portfolio and your profile. The more you work, the more you're seen.",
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
  models: PublicModel[]
  onOpenLightbox: (id: string, rect?: DOMRect) => void
  onOpenInquiry: (mode: InquiryMode, talent?: BookingTalent) => void
}

/** The written page of a model's case file. */
function ModelFile({ model, onBook }: { model: PublicModel; onBook: () => void }) {
  return (
    <article
      data-lenis-prevent
      className="relative overflow-y-auto [scrollbar-width:thin] rounded-md bg-[#f6efdf] p-4 font-mono text-[13px] leading-snug text-ink shadow-xl lg:p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-3">
        <div className="min-w-0">
          <p className="font-bold">MODEL FILE</p>
          <h3 className="mt-2 break-words font-serif text-2xl lg:text-3xl font-semibold leading-none">{model.name}</h3>
          <p className="mt-3 inline-block -rotate-6 rounded border-2 border-mag px-2 py-0.5 text-sm font-bold uppercase text-mag">
            {model.id.startsWith("sample-") ? "Sample" : "Approved"}
          </p>
        </div>
        <img src={model.photos[0]} alt="" className="h-28 w-[88px] shrink-0 rotate-3 border-4 border-paper object-cover object-[50%_20%] shadow-md" />
      </div>
      <dl className="mt-3">
        {[
          ["Height", `${model.heightCm} cm`],
          ["Dress size", model.dressSize],
          ["Shoots", model.shoots],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-dashed border-ink/30 py-1.5">
            <dt className="text-char">{label}</dt>
            <dd className="text-right font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {model.work.length > 0 && (
        <>
          <h4 className="mt-3 font-bold">Past work</h4>
          <ol className="mt-1 list-inside list-decimal">
            {model.work.map((line, i) => (
              <li key={i} className="break-words py-0.5">{line}</li>
            ))}
          </ol>
        </>
      )}
      {model.photos.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {model.photos.map((src, i) => (
            <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${model.name}, photo ${i + 1}`}>
              <img src={src} alt="" loading="lazy" className="aspect-square w-full border-2 border-paper object-cover object-[50%_20%] shadow" />
            </a>
          ))}
        </div>
      )}
      <button type="button" onClick={onBook} className="mt-4 min-h-[44px] rounded-full bg-mag px-6 font-sans text-sm font-semibold text-paper hover:bg-deep">
        Book {model.name}
      </button>
    </article>
  )
}

export default function Sections({ models, onOpenLightbox, onOpenInquiry }: SectionsProps) {
  const reduced = useReducedMotion()
  const [openBookId, setOpenBookId] = React.useState<string | null>(null)
  const [activeModel, setActiveModel] = React.useState(0)
  // Four models to a folder; clicking a photo puts that model's details on the page.
  const folders = React.useMemo(
    () =>
      Array.from({ length: Math.ceil(models.length / 4) }, (_, n) => {
        const group = models.slice(n * 4, n * 4 + 4)
        return {
          id: `file-${n + 1}`,
          name: group.map((m) => m.name.replace(" ", "\u00a0")).join(", "),
          group,
          sheets: group.map((m): FolderSheet => ({ id: m.id, image: m.photos[0], alt: m.name, title: m.name, detail: `${m.heightCm} cm` })),
        }
      }),
    [models],
  )

  const compSectionRef = React.useRef<HTMLElement | null>(null)
  const hireSectionRef = React.useRef<HTMLElement | null>(null)
  const ctaSectionRef = React.useRef<HTMLElement | null>(null)

  const featuredEntry = ALL_ENTRIES[0]

  React.useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80)
    return () => window.clearTimeout(id)
  }, [openBookId])

  // 2. Acetle-style Tilted Card Drops + Scrubbed Shot Parallax for #hire and #join
  React.useEffect(() => {
    if (reduced) return
    const runSection = (root: HTMLElement | null) => {
      // The drop-in would be clipped by the phone swipe row.
      if (!root || window.matchMedia("(max-width: 767px)").matches) return () => undefined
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
                scrub: 1.15,
              },
            })
          }
        })
      }, root)
      return () => ctx.revert()
    }

    const cleanHire = runSection(hireSectionRef.current)
    return () => {
      cleanHire()
    }
  }, [reduced])

  // 3. Scrubbed Parallax & Opposing Kinetic Drift on Comp Card & CTA
  React.useEffect(() => {
    if (reduced) return
    const cleanups: Array<() => void> = []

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
              scrub: 1.25,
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
      {/* Editorial marquee band — borderless flow */}
      <div className="mg-marquee-wrap hidden md:block overflow-hidden py-5 text-[var(--flow-fg)]">
        <div className="mg-marquee-track items-center gap-8 text-xs font-semibold uppercase tracking-[0.2em]">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={loop === 1}>
              {MARQUEE_ITEMS.map((item, idx) => (
                <React.Fragment key={item + idx}>
                  <span className={idx % 3 === 2 ? "text-[var(--flow-accent)]" : "opacity-90"}>
                    {item}
                  </span>
                  <span aria-hidden="true" className="text-[var(--flow-accent)] opacity-60">
                    ·
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Model signup */}
      <section
        id="signup"
        data-flow-stop="signup"
        aria-labelledby="signup-title"
        className="flex min-h-[100svh] flex-col justify-center py-14 text-center md:min-h-0 text-[var(--flow-fg)] md:py-28"
      >
        <div className="mx-auto w-[min(820px,100%-44px)]">
          <h2 id="signup-title" className="editorial-display">
            Interested in <em className="italic font-semibold text-[var(--flow-accent)]">modeling</em>?
          </h2>
          <p className="mx-auto mt-6 max-w-[48ch] text-base leading-relaxed text-[var(--flow-muted)]">
            No agency experience required. Tell us where you are based and share your portfolio or Instagram.
          </p>
          <button
            type="button"
            onClick={() => onOpenInquiry("model")}
            className="mt-9 inline-flex min-h-[48px] items-center rounded-full bg-paper px-8 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-mag transition-colors duration-200 hover:bg-cream"
          >
            Sign up as a model
          </button>
        </div>
      </section>

      {/* For Models — Acetle-style Tilted Card Drops + Scrubbed Shot Parallax */}
      <section
        id="join"
        data-flow-stop="join"
        className="overflow-clip py-14 text-[var(--flow-fg)] md:py-32"
      >
        <div className="mx-auto w-[min(1220px,100%-44px)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <RevealHeadline
                lines={[
                  <>
                    Why <em className="italic font-semibold text-[var(--flow-accent)]">join</em> with us.
                  </>,
                ]}
              />
            </div>
          </div>

          <ul className="mt-8 grid gap-6 md:mt-14 md:grid-cols-3 lg:gap-8">
            {joinCards.map((card) => (
              <li key={card.id} className="border-t border-[var(--flow-border)] pt-6">
                <h3 className="font-serif text-2xl font-semibold leading-tight tracking-tight lg:text-3xl">
                  {card.title}
                </h3>
                <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[var(--flow-muted)]">{card.line}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* White-Glass Tabbed Lookbook Folders with Spring Physics */}
      <section
        id="roster"
        data-flow-stop="roster"
        aria-labelledby="roster-title"
        className="relative overflow-clip py-14 text-[var(--flow-fg)] md:py-28"
      >
        <div aria-hidden="true" className="mg-dot-layer" />
        <div className="relative z-10 mx-auto w-[min(1320px,100%-44px)]">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h2
                id="roster-title"
                className="editorial-display text-[var(--flow-fg)]"
              >
                Faces for every{" "}
                <em className="italic font-semibold text-[var(--flow-accent)]">brief</em>.
              </h2>
            </div>

            <a
              href={IG}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] self-start items-center rounded-full border border-[var(--flow-border)] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--flow-fg)] transition-colors duration-200 hover:bg-[var(--flow-fg)] hover:text-[var(--flow-bg)] whitespace-nowrap shrink-0 lg:self-end"
            >
              See full feed
            </a>
          </div>

          <div
            role="region"
            aria-label="Model files"
            className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-6 lg:gap-6"
          >
            {folders.length === 0 && (
              <div className="flex min-h-[440px] flex-col items-center justify-center rounded-2xl border border-[var(--flow-border)] px-6 text-center md:col-span-6">
                <p className="font-serif text-2xl font-semibold">Our models’ files are on the way.</p>
                <button
                  type="button"
                  onClick={() => onOpenInquiry("model")}
                  className="mt-6 min-h-[44px] rounded-full bg-mag px-6 text-sm font-semibold text-paper hover:bg-deep"
                >
                  Sign up as a model
                </button>
              </div>
            )}
            {folders.map(({ id, name, group, sheets }) => {
              const isOpen = openBookId === id
              const model = group[isOpen ? activeModel : 0]
              const hasOpen = openBookId !== null
              const spanClass = isOpen
                ? "md:col-span-6 md:order-first"
                : hasOpen
                  ? "md:col-span-3"
                  : "md:col-span-2"
              return (
                <div key={id} className={spanClass}>
                  <FrostedFolderLookbook
                    title={name}
                    noun="file"
                    logoSrc={BRAND_LOGO_DARK}
                    logoAlt="Model Grid"
                    sheets={sheets}
                    open={isOpen}
                    onOpenChange={(nextOpen) => {
                      setActiveModel(0)
                      setOpenBookId(nextOpen ? id : null)
                    }}
                    paper="#fffdf9"
                    background="transparent"
                    height={isOpen ? "max(440px, min(max(80svh, 600px), 80vw, 780px))" : "min(440px, 100vw)"}
                    page={
                      <ModelFile
                        key={model.id}
                        model={model}
                        onBook={() => onOpenInquiry("brand", { talentName: model.name, title: "Model Grid lookbook" })}
                      />
                    }
                    activeSheet={isOpen ? activeModel : undefined}
                    onSheetClick={(_sheet, i) => setActiveModel(i)}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Talent & Comp Card */}
      <section
        ref={compSectionRef}
        data-flow-stop="comp"
        className="py-14 text-[var(--flow-fg)] md:py-32"
      >
        <div className="mx-auto grid w-[min(1220px,100%-44px)] items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div data-comp-card="">
            <button
              type="button"
              onClick={(e) =>
                onOpenLightbox(featuredEntry.id, e.currentTarget.getBoundingClientRect())
              }
              aria-label="Inspect Anjana Heenatigala full comp card"
              className="group mx-auto block w-full max-w-[300px] md:max-w-[440px] overflow-hidden rounded-[26px] bg-[#d6bea2] text-left shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] hover:-rotate-1 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mag focus-visible:ring-offset-4 lg:mx-0"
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
            <RevealHeadline
              lines={[
                "The comp card,",
                <>
                  the <em className="italic font-semibold text-[var(--flow-accent)]">signature</em>.
                </>,
              ]}
            />
            <RevealBlock delay={140}>
              <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-[var(--flow-muted)]">
                Every model comes with a full comp card — the specs a brand needs up front, so you cast on real information, not guesswork.
              </p>

              <dl className="my-8 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-[var(--flow-border)] py-7">
                {[
                  ["Height", featuredEntry.specs.height],
                  ["Eyes", featuredEntry.specs.eyes],
                  ["Hair", featuredEntry.specs.hair],
                  ["Shoes", featuredEntry.specs.shoes],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--flow-subtle)]">
                      {k}
                    </dt>
                    <dd className="mt-1 font-serif text-2xl font-medium tabular-nums text-[var(--flow-fg)]">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(featuredEntry.id)}
                  className="inline-flex min-h-[46px] items-center rounded-full bg-[var(--flow-fg)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--flow-bg)] transition-colors duration-200 hover:bg-mag hover:text-paper whitespace-nowrap shrink-0"
                >
                  Open full comp card
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInquiry("brand", featuredEntry)}
                  className="inline-flex min-h-[46px] items-center rounded-full border border-[var(--flow-border)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--flow-fg)] transition-colors duration-200 hover:bg-[var(--flow-fg)] hover:text-[var(--flow-bg)] whitespace-nowrap shrink-0"
                >
                  Book Anjana
                </button>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* For Brands — Acetle-style Tilted Card Drops + Scrubbed Shot Parallax */}
      <section
        ref={hireSectionRef}
        id="hire"
        data-flow-stop="hire"
        className="overflow-clip py-14 text-[var(--flow-fg)] md:py-32"
      >
        <div className="mx-auto w-[min(1220px,100%-44px)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <RevealHeadline
                lines={[
                  <>
                    Why <em className="italic font-semibold text-[var(--flow-accent)]">hire</em> from us.
                  </>,
                ]}
              />
            </div>
            <RevealBlock delay={120}>
              <button
                type="button"
                onClick={() => onOpenInquiry("brand")}
                className="inline-flex min-h-[46px] items-center rounded-full border border-[var(--flow-border)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--flow-fg)] transition-colors duration-200 hover:bg-[var(--flow-fg)] hover:text-[var(--flow-bg)] whitespace-nowrap shrink-0"
              >
                Start a casting brief
              </button>
            </RevealBlock>
          </div>

          <ul className="-mx-[22px] mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[22px] pb-4 md:mx-0 md:mt-14 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:gap-8">
            {hireCards.map((card) => (
              <li key={card.id} className="w-[82%] shrink-0 snap-center md:w-auto">
                <button
                  type="button"
                  data-service-card=""
                  onClick={(e) => onOpenLightbox(card.id, e.currentTarget.getBoundingClientRect())}
                  className={`group relative block h-[440px] w-full md:h-[450px] overflow-hidden rounded-[28px] p-7 text-left shadow-sm transition-shadow duration-300 hover:shadow-xl lg:h-[520px] lg:p-8 ${card.surface}`}
                >
                  <span className="flex items-start justify-between gap-4">
                    <span className="font-serif text-2xl font-semibold leading-tight tracking-tight lg:text-3xl">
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
                    className="absolute left-7 right-0 top-[62%] block h-[60%] md:top-[53%] overflow-hidden rounded-tl-2xl border-l border-t border-ink/10 shadow-lg lg:left-8"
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
      <section
        ref={ctaSectionRef}
        id="contact"
        data-flow-stop="contact"
        className="overflow-clip py-14 text-center text-[var(--flow-fg)] md:py-32"
      >
        <div className="mx-auto w-[min(1100px,100%-44px)]">
          <h2 className="editorial-display-lg mx-auto">
            <span data-cta-left="" className="block will-change-transform">
              Let’s find your
            </span>
            <span data-cta-right="" className="block will-change-transform">
              next <em className="italic font-semibold">big</em> face.
            </span>
          </h2>
          <RevealBlock delay={160}>
            <p className="mx-auto mt-6 max-w-[46ch] text-base leading-relaxed text-[var(--flow-muted)]">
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
                className="inline-flex min-h-[48px] items-center rounded-full border border-[var(--flow-border)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--flow-fg)] transition-colors duration-200 hover:bg-paper/10 whitespace-nowrap shrink-0"
              >
                @modelgridlk
              </a>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Quiet Editorial Footer with original logo */}
      <footer data-flow-stop="footer" className="py-14 text-[var(--flow-fg)]">
        <div className="mx-auto flex w-[min(1220px,100%-44px)] flex-col items-center justify-between gap-6 text-center text-sm md:flex-row md:text-left">
          <div className="order-2 flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium tracking-wide text-[var(--flow-subtle)] md:order-1 md:justify-start">
            <span>©2026 Model</span>
            <span className="font-serif text-base font-semibold italic text-[var(--flow-accent)]">
              Grid
            </span>
            <span>All rights reserved.</span>
          </div>

          <div className="order-1 flex justify-center md:order-2">
            <a href="#" aria-label="Model Grid" className="inline-flex items-center justify-center">
              <img
                src={BRAND_LOGO}
                alt="Model Grid"
                referrerPolicy="no-referrer"
                className="h-14 w-auto object-contain"
              />
            </a>
          </div>

          <span className="order-3 hidden text-xs uppercase tracking-[0.16em] text-[var(--flow-subtle)] md:block md:text-right">
            Colombo, Sri Lanka
          </span>
        </div>
        <div className="mt-8 text-center">
          <a href="/staff" className="inline-block px-4 py-3 text-xs uppercase tracking-[0.16em] text-[var(--flow-subtle)] underline underline-offset-4">
            Staff login
          </a>
        </div>
      </footer>
    </>
  )
}
