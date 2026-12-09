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
import { SmoothScrollProvider } from "@/lib/motion"
import Sections from "@/sections/Sections"

const HERO_PORTRAITS: HeroPortraitItem[] = [
  { id: ALL_ENTRIES[0].id, src: ALL_ENTRIES[0].src, alt: "Anjana Heenatigala comp card" },
  { id: ALL_ENTRIES[1].id, src: HERO_PORTRAIT, alt: "A Model Grid model on set" },
  { id: ALL_ENTRIES[2].id, src: ALL_ENTRIES[2].src, alt: "Influence That Drives Results" },
]

export default function App() {
  const [lightboxState, setLightboxState] = React.useState<{
    id: string | null
    rect?: DOMRect
  }>({ id: null })
  const [inquiryOpen, setInquiryOpen] = React.useState(false)
  const [inquiryMode, setInquiryMode] = React.useState<InquiryMode>("brand")
  const [preselectedTalent, setPreselectedTalent] = React.useState<TalentEntry | null>(null)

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
      <main style={{ width: "100%" }}>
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
          count="( 20+ faces )"
          bio="Model Grid is a commercial model agency in Colombo — a curated network of faces for the campaigns, catalogues, launches and reels that keep local brands moving."
          scrollHint="Scroll down"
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
