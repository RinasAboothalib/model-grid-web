import * as React from "react"
import InquiryDrawer, { type InquiryMode } from "@/components/InquiryDrawer"
import RosterLightbox from "@/components/RosterLightbox"
import HelixRibbonHero, { type HeroPortraitItem } from "@/components/ui/helix-ribbon-hero"
import {
  ALL_ENTRIES,
  BRAND_LOGO,
  HELIX_RIBBON_PROJECTS,
  HERO_PORTRAIT,
  type TalentEntry,
} from "@/data/roster"
import { SmoothScrollProvider, useScrollColorFlow, type FlowStop } from "@/lib/motion"
import Sections from "@/sections/Sections"

const HERO_PORTRAITS: HeroPortraitItem[] = [
  { id: ALL_ENTRIES[0].id, src: ALL_ENTRIES[0].src, alt: "Anjana Heenatigala comp card" },
  { id: ALL_ENTRIES[1].id, src: HERO_PORTRAIT, alt: "A Model Grid model on set" },
  { id: ALL_ENTRIES[2].id, src: ALL_ENTRIES[2].src, alt: "Influence That Drives Results" },
]

const FLOW_STOPS: FlowStop[] = [
  {
    id: "hero",
    bg: "#C8184F",
    fg: "#F7F2EA",
    muted: "rgba(247, 242, 234, 0.86)",
    subtle: "rgba(247, 242, 234, 0.68)",
    accent: "#F7F2EA",
    border: "rgba(247, 242, 234, 0.30)",
    dotOpacity: 0,
  },
  {
    id: "roster",
    bg: "#17120F",
    fg: "#F7F2EA",
    muted: "rgba(247, 242, 234, 0.84)",
    subtle: "rgba(247, 242, 234, 0.64)",
    accent: "#E68AA6",
    border: "rgba(247, 242, 234, 0.22)",
    dotOpacity: 1,
  },
  {
    id: "story",
    bg: "#241D18",
    fg: "#F7F2EA",
    muted: "rgba(247, 242, 234, 0.85)",
    subtle: "rgba(247, 242, 234, 0.68)",
    accent: "#E68AA6",
    border: "rgba(247, 242, 234, 0.16)",
    dotOpacity: 0,
  },
  {
    id: "comp",
    bg: "#EFE6D8",
    fg: "#17120F",
    muted: "rgba(36, 29, 24, 0.84)",
    subtle: "rgba(36, 29, 24, 0.62)",
    accent: "#C8184F",
    border: "rgba(23, 18, 15, 0.16)",
    dotOpacity: 0,
  },
  {
    id: "hire",
    bg: "#F7F2EA",
    fg: "#17120F",
    muted: "rgba(36, 29, 24, 0.84)",
    subtle: "rgba(36, 29, 24, 0.62)",
    accent: "#C8184F",
    border: "rgba(23, 18, 15, 0.22)",
    dotOpacity: 0,
  },
  {
    id: "join",
    bg: "#241D18",
    fg: "#F7F2EA",
    muted: "rgba(247, 242, 234, 0.85)",
    subtle: "rgba(247, 242, 234, 0.68)",
    accent: "#E68AA6",
    border: "rgba(247, 242, 234, 0.26)",
    dotOpacity: 0,
  },
  {
    id: "contact",
    bg: "#C8184F",
    fg: "#FFFDF9",
    muted: "rgba(255, 253, 249, 0.90)",
    subtle: "rgba(255, 253, 249, 0.78)",
    accent: "#FFFDF9",
    border: "rgba(255, 253, 249, 0.50)",
    dotOpacity: 0,
  },
  {
    id: "footer",
    bg: "#17120F",
    fg: "#F7F2EA",
    muted: "rgba(247, 242, 234, 0.82)",
    subtle: "rgba(247, 242, 234, 0.65)",
    accent: "#E68AA6",
    border: "rgba(247, 242, 234, 0.20)",
    dotOpacity: 0,
  },
]

export default function App() {
  const mainRef = React.useRef<HTMLElement | null>(null)
  const [lightboxState, setLightboxState] = React.useState<{
    id: string | null
    rect?: DOMRect
  }>({ id: null })
  const [inquiryOpen, setInquiryOpen] = React.useState(false)
  const [inquiryMode, setInquiryMode] = React.useState<InquiryMode>("brand")
  const [preselectedTalent, setPreselectedTalent] = React.useState<TalentEntry | null>(null)

  useScrollColorFlow(mainRef, FLOW_STOPS)

  const openLightbox = React.useCallback((id: string, rect?: DOMRect) => {
    setLightboxState({ id, rect })
  }, [])

  const openInquiry = React.useCallback((mode: InquiryMode, talent?: TalentEntry) => {
    setLightboxState({ id: null })
    setInquiryMode(mode)
    setPreselectedTalent(talent ?? null)
    setInquiryOpen(true)
  }, [])

  return (
    <SmoothScrollProvider>
      <main
        ref={mainRef}
        style={{
          width: "100%",
          backgroundColor: "var(--flow-bg, #C8184F)",
          color: "var(--flow-fg, #F7F2EA)",
        }}
      >
        <HelixRibbonHero
          greeting="Model"
          name="Grid"
          portrait={HERO_PORTRAIT}
          portraitAlt="A Model Grid model on set"
          portraits={HERO_PORTRAITS}
          projects={HELIX_RIBBON_PROJECTS}
          brand="Model Grid"
          brandLogo={BRAND_LOGO}
          links={[
            { label: "Roster", href: "#roster" },
            { label: "Story", href: "#story" },
            { label: "For brands", href: "#hire" },
            { label: "For models", href: "#join" },
          ]}
          cta={{
            label: "Book talent",
            onClick: () => openInquiry("brand"),
          }}
          bio="Model Grid is a commercial model agency in Colombo — a curated network of faces for the campaigns, catalogues, launches and reels that keep local brands moving."
          background="#C8184F"
          foreground="#F7F2EA"
          onTileClick={(project, _idx, rect) => {
            if (project.id) openLightbox(project.id, rect)
          }}
          onPortraitClick={(item, rect) => {
            if (item.id) openLightbox(item.id, rect)
          }}
        />

        <Sections
          onOpenLightbox={openLightbox}
          onOpenInquiry={openInquiry}
        />

        <RosterLightbox
          entries={ALL_ENTRIES}
          activeId={lightboxState.id}
          originRect={lightboxState.rect}
          onClose={() => setLightboxState({ id: null })}
          onSelect={(id) => setLightboxState((prev) => ({ ...prev, id }))}
          onRequestBooking={(entry) => openInquiry("brand", entry)}
        />

        <InquiryDrawer
          open={inquiryOpen}
          mode={inquiryMode}
          preselectedTalent={preselectedTalent}
          onModeChange={setInquiryMode}
          onClose={() => setInquiryOpen(false)}
        />
      </main>
    </SmoothScrollProvider>
  )
}
