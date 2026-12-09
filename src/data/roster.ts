import logoDarkImg from "@/assets/enhanced/logo-dark.png"
import logoImg from "@/assets/enhanced/logo-light.png"
import p1Img from "@/assets/enhanced/p1.jpg"
import p2Img from "@/assets/enhanced/p2.jpg"
import p3Img from "@/assets/enhanced/p3.jpg"
import p4Img from "@/assets/enhanced/p4.jpg"
import p5Img from "@/assets/enhanced/p5.jpg"
import p6Img from "@/assets/enhanced/p6.jpg"
import p7Img from "@/assets/enhanced/p7.jpg"
import p8Img from "@/assets/enhanced/p8.jpg"
import p9Img from "@/assets/enhanced/p9.jpg"
import p10Img from "@/assets/enhanced/p10.jpg"
import p11Img from "@/assets/enhanced/p11.jpg"
import p12Img from "@/assets/enhanced/p12.jpg"

export type TalentCategory = "Editorial" | "Commercial" | "Campaign"

export interface TalentEntry {
  id: string
  src: string
  aspect: number
  isGraphicCard?: boolean
  surfaceBg?: string
  title: string
  talentName: string
  category: TalentCategory
  location: string
  year: string
  caption: string
  specs: {
    height: string
    eyes: string
    hair: string
    shoes: string
  }
  credits: string
}

export const BRAND_LOGO = logoImg
export const BRAND_LOGO_DARK = logoDarkImg
export const HERO_PORTRAIT = p3Img
export const STORY_IMAGE = p11Img
export const FEATURED_COMPCARD_IMAGE = p6Img

export const ALL_ENTRIES: TalentEntry[] = [
  {
    id: "anjana-h",
    src: p6Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#d6bea2",
    title: "Anjana H.",
    talentName: "Anjana Heenatigala",
    category: "Commercial",
    location: "Colombo",
    year: "2026",
    caption: "Verified Model Grid comp card featuring full specs up front for immediate production casting.",
    specs: {
      height: "5′3″",
      eyes: "Brown",
      hair: "Brown & blond highlights",
      shoes: "41",
    },
    credits: "Model Grid Featured Comp Card · @modelgridlk",
  },
  {
    id: "on-set",
    src: p3Img,
    aspect: 9 / 16,
    isGraphicCard: false,
    surfaceBg: "#241d18",
    title: "On set",
    talentName: "Model Grid On Set",
    category: "Campaign",
    location: "Colombo",
    year: "2026",
    caption: "Behind the scenes during a Colombo commercial production shoot.",
    specs: {
      height: "5′6″",
      eyes: "Brown",
      hair: "Dark curly",
      shoes: "39",
    },
    credits: "Commercial Reel Production · @modelgridlk",
  },
  {
    id: "campaign",
    src: p11Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#1c1c1c",
    title: "Campaign",
    talentName: "Influence That Drives Results",
    category: "Campaign",
    location: "Colombo",
    year: "2026",
    caption: "We connect your brand with the right talent and creators who inspire, engage, and convert.",
    specs: {
      height: "Roster",
      eyes: "Vetted",
      hair: "All looks",
      shoes: "Colombo",
    },
    credits: "Brand Campaign Pairing · @modelgridlk",
  },
  {
    id: "show-the-story",
    src: p4Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#ffffff",
    title: "Show the story",
    talentName: "Show The Story",
    category: "Editorial",
    location: "Colombo",
    year: "2026",
    caption: "Don't just show your product—the right model turns a product shot into a moment people connect with.",
    specs: {
      height: "Roster",
      eyes: "Vetted",
      hair: "Editorial",
      shoes: "Colombo",
    },
    credits: "Model Grid Philosophy · @modelgridlk",
  },
  {
    id: "who-we-are",
    src: p2Img,
    aspect: 1,
    isGraphicCard: true,
    surfaceBg: "#ffffff",
    title: "Who we are",
    talentName: "Who We Are",
    category: "Commercial",
    location: "Colombo",
    year: "2026",
    caption: "Your commercial talent network for everyday productions across Sri Lanka.",
    specs: {
      height: "20+ faces",
      eyes: "Vetted",
      hair: "Briefed",
      shoes: "Island-wide",
    },
    credits: "Agency Overview · @modelgridlk",
  },
  {
    id: "join-the-grid",
    src: p8Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#1b1b1b",
    title: "Join the grid",
    talentName: "Join Model Grid",
    category: "Editorial",
    location: "Colombo",
    year: "2026",
    caption: "Commercial models, influencers, and creators—your smile, expressions, and attitude make a campaign memorable.",
    specs: {
      height: "Open",
      eyes: "All looks",
      hair: "All types",
      shoes: "Apply",
    },
    credits: "Talent Scouting · @modelgridlk",
  },
  {
    id: "why-join",
    src: p1Img,
    aspect: 1,
    isGraphicCard: true,
    surfaceBg: "#ffffff",
    title: "Why join",
    talentName: "Why Join With Us",
    category: "Editorial",
    location: "Colombo",
    year: "2026",
    caption: "Get discovered, get booked, and get more commercial production opportunities.",
    specs: {
      height: "Open",
      eyes: "Paid work",
      hair: "Comp card",
      shoes: "Colombo",
    },
    credits: "For Models · @modelgridlk",
  },
  {
    id: "why-hire",
    src: p5Img,
    aspect: 1,
    isGraphicCard: true,
    surfaceBg: "#ffffff",
    title: "Why hire",
    talentName: "Why Hire From Us",
    category: "Commercial",
    location: "Colombo",
    year: "2026",
    caption: "The right talent for the right production—curated shortlists and briefed faces.",
    specs: {
      height: "Vetted",
      eyes: "Shortlist",
      hair: "Briefed",
      shoes: "On time",
    },
    credits: "For Brands · @modelgridlk",
  },
  {
    id: "what-brands-look-for",
    src: p7Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#ffffff",
    title: "What brands look for",
    talentName: "What Brands Look For",
    category: "Commercial",
    location: "Colombo",
    year: "2026",
    caption: "Five qualities every commercial talent should bring to set and camera.",
    specs: {
      height: "Vetted",
      eyes: "Camera",
      hair: "Presence",
      shoes: "Colombo",
    },
    credits: "Talent Guide · @modelgridlk",
  },
  {
    id: "commercial-network",
    src: p9Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#ffffff",
    title: "Commercial network",
    talentName: "Commercial Talent Network",
    category: "Campaign",
    location: "Colombo",
    year: "2026",
    caption: "Built specifically as a responsive commercial talent network for brands, reels, and catalogues.",
    specs: {
      height: "20+ faces",
      eyes: "Commercial",
      hair: "Reels",
      shoes: "Catalogues",
    },
    credits: "Network Positioning · @modelgridlk",
  },
  {
    id: "attention",
    src: p10Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#1b1b1b",
    title: "Attention",
    talentName: "Attention Is The New Currency",
    category: "Campaign",
    location: "Colombo",
    year: "2026",
    caption: "Don't compete for views—become unforgettable with casting that holds attention.",
    specs: {
      height: "Campaigns",
      eyes: "Identity",
      hair: "Presence",
      shoes: "Colombo",
    },
    credits: "Creative Direction · @modelgridlk",
  },
  {
    id: "belief",
    src: p12Img,
    aspect: 4 / 5,
    isGraphicCard: true,
    surfaceBg: "#1b1b1b",
    title: "Belief",
    talentName: "People Don't Buy Products First",
    category: "Editorial",
    location: "Colombo",
    year: "2026",
    caption: "They buy stories, they buy trust, and they buy people they believe.",
    specs: {
      height: "Stories",
      eyes: "Trust",
      hair: "Belief",
      shoes: "Colombo",
    },
    credits: "Brand Belief · @modelgridlk",
  },
]

// Feed gallery matches the original 6 Instagram feed assets: p1, p2, p5, p7, p8, p12
export const FEED_GALLERY_ENTRIES: TalentEntry[] = [
  ALL_ENTRIES[6], // p1
  ALL_ENTRIES[4], // p2
  ALL_ENTRIES[7], // p5
  ALL_ENTRIES[8], // p7
  ALL_ENTRIES[5], // p8
  ALL_ENTRIES[11], // p12
]

// Original @modelgridlk assets arranged for pinned moodboard placement around the hero gaps
export const HERO_PINNED_IMAGES = [
  ALL_ENTRIES[0],  // p6 - Anjana H.
  ALL_ENTRIES[3],  // p4 - Show the story
  ALL_ENTRIES[1],  // p3 - On set
  ALL_ENTRIES[4],  // p2 - Who we are
  ALL_ENTRIES[2],  // p11 - Campaign
  ALL_ENTRIES[5],  // p8 - Join the grid
  ALL_ENTRIES[7],  // p5 - Why hire
  ALL_ENTRIES[10], // p10 - Attention
  ALL_ENTRIES[6],  // p1 - Why join
  ALL_ENTRIES[8],  // p7 - What brands look for
  ALL_ENTRIES[11], // p12 - Belief
  ALL_ENTRIES[9],  // p9 - Commercial network
].map((entry) => ({
  id: entry.id,
  src: entry.src,
  alt: entry.talentName,
  aspectRatio: entry.aspect === 1 ? "1 / 1" : "4 / 5",
  surfaceBg: entry.surfaceBg,
  fit: entry.isGraphicCard ? ("contain" as const) : ("cover" as const),
}))

// Exact 12-item ribbon from the original repository (first 6 fill the closing grid)
export const HELIX_RIBBON_PROJECTS = ALL_ENTRIES.map((item) => ({
  id: item.id,
  src: item.src,
  title: item.title,
  aspect: item.aspect,
  fit: item.isGraphicCard ? ("contain" as const) : ("cover" as const),
  surfaceBg: item.surfaceBg,
}))
