"use client"

import * as React from "react"

export type HelixProject = {
  id?: string
  /** Original enhanced Instagram asset. */
  src: string
  /** Natural aspect ratio (width / height) to prevent slice distortion. */
  aspect?: number
  /** Image fit mode inside the closing grid tile. */
  fit?: "cover" | "contain"
  /** Matching backdrop color when fit is contain. */
  surfaceBg?: string
  /** Caption under the card in the closing grid. */
  title: string
}

export type HeroPortraitItem = {
  id?: string
  src: string
  alt: string
}

export type HeroPinnedItem = {
  id?: string
  src: string
  alt?: string
  aspectRatio?: string
  surfaceBg?: string
  fit?: "cover" | "contain"
}

export interface HelixRibbonHeroProps {
  /** Stage height. Must be a definite length. */
  height?: string
  /** Screen heights of scroll the story takes. */
  screens?: number
  /** First line of the headline. */
  greeting?: string
  /** Second line, set under the first. */
  name?: string
  portrait?: string
  portraitAlt?: string
  /** Optional trio of images rendered in 3D scattered positions in the hero slot. */
  portraits?: HeroPortraitItem[]
  /** Optional editorial snapshots pinned around the hero under the model layer. */
  pinnedImages?: HeroPinnedItem[]
  /** Up to twelve ride the ribbon; the first six fill the closing grid. */
  projects: HelixProject[]
  brand?: string
  brandLogo?: string
  links?: { label: string; href: string }[]
  cta?: { label: string; href?: string; onClick?: () => void }
  /** Small label beside the headline. */
  count?: string
  bio?: string
  scrollHint?: string
  /** Field colour. */
  background?: string
  /** Type colour. */
  foreground?: string
  autoPlay?: boolean
  onTileClick?: (project: HelixProject, index: number, rect?: DOMRect) => void
  onPortraitClick?: (item: HeroPortraitItem, rect?: DOMRect) => void
  onPinClick?: (item: HeroPinnedItem, rect?: DOMRect) => void
  className?: string
}

// #region motion
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t)

export const PHASE = {
  bio: [0, 0.06],
  split: [0.08, 0.36],
  helix: [0.02, 0.62],
  grid: [0.53, 0.63],
  gridStagger: 0.026,
  gridScroll: [0.8, 1],
  calmOut: [0.04, 0.2],
  calmIn: [0.42, 0.58],
}

export const HELIX = { perTurn: 7, slices: 4, pitch: 1.34, tiltZ: -17, tiltX: -9 }

export function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]))
  return { l1: t, l2: -t, gone: t >= 1 }
}

export function helix(p: number) {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1])
  return { rise: easeSine(t) * 0.35 + t * 0.65, spin: -0.85 * Math.PI + t * 2.1 * Math.PI, t }
}

export function gridCard(p: number, i: number) {
  const a = PHASE.grid[0] + i * PHASE.gridStagger
  return easeOut(seg(p, a, a + (PHASE.grid[1] - PHASE.grid[0])))
}

export function gridScroll(p: number) {
  return easeInOut(seg(p, PHASE.gridScroll[0], PHASE.gridScroll[1]))
}

export const AUTO = { play: 10000, hold: 2400, rewind: 3400, rest: 1600 }
export function autoProgress(ms: number) {
  const cycle = AUTO.play + AUTO.hold + AUTO.rewind + AUTO.rest
  const m = ((ms % cycle) + cycle) % cycle
  if (m < AUTO.play) return easeSine(m / AUTO.play)
  if (m < AUTO.play + AUTO.hold) return 1
  if (m < AUTO.play + AUTO.hold + AUTO.rewind) return 1 - easeSine((m - AUTO.play - AUTO.hold) / AUTO.rewind)
  return 0
}
// #endregion

const CSS = [
  ".hrh-root{position:relative;width:100%;isolation:isolate}",
  ".hrh-root img{max-width:none;display:block}",
  ".hrh-stage{position:sticky;top:0;overflow:hidden;color:var(--flow-fg,var(--hrh-fg));background:transparent;--hrh-g:clamp(16px,2.2vw,32px);font-family:'Plus Jakarta Sans',ui-sans-serif,system-ui,sans-serif}",
  ".hrh-view{position:absolute;inset:0;z-index:2;pointer-events:none;perspective-origin:50% 50%}",
  ".hrh-pins{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}",
  ".hrh-pin{position:absolute;will-change:transform,opacity}",
  ".hrh-pin-btn{display:block;width:100%;height:100%;padding:0;border:0;background:transparent;cursor:pointer;text-align:left}",
  ".hrh-pin-card{position:relative;width:100%;height:100%;padding:5px 5px 12px;border-radius:4px;background:rgba(247,242,234,0.94);box-shadow:0 16px 34px rgba(23,18,15,0.32),0 4px 10px rgba(23,18,15,0.18);transition:transform .28s cubic-bezier(.2,1.3,.4,1),box-shadow .28s ease}",
  ".hrh-pin-btn:hover .hrh-pin-card{box-shadow:0 22px 44px rgba(23,18,15,0.44);transform:translateY(-4px) scale(1.06) rotate(0deg) !important}",
  ".hrh-pin-tape{position:absolute;left:50%;top:-5px;width:36%;height:10px;background:rgba(247,242,234,0.46);border:1px solid rgba(255,255,255,0.3);transform:translateX(-50%) rotate(-3deg);backdrop-filter:blur(2px)}",
  ".hrh-pin-frame{width:100%;height:100%;overflow:hidden;border-radius:2px;background:#241d18}",
  ".hrh-pin-frame img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block}",
  ".hrh-pin-0{left:2%;top:12%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-1{left:17%;top:13%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-2{left:5%;top:55%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-3{left:17%;top:72%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-4{right:18%;top:11%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-5{right:3%;top:24%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-6{right:15%;top:58%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin-7{right:2.5%;top:66%;width:clamp(74px,7.6vw,114px)}",
  ".hrh-pin{pointer-events:none}",
  ".hrh-pin-card{animation:hrh-float 6s ease-in-out infinite;animation-delay:calc(var(--i,0) * -0.9s)}",
  ".hrh-pin-btn:hover .hrh-pin-card{transform:none !important;box-shadow:0 16px 34px rgba(23,18,15,0.32),0 4px 10px rgba(23,18,15,0.18)}",
  ".hrh-view{transition:transform .25s ease-out;transform:perspective(1200px) rotateY(calc(var(--mx,0) * 6deg)) rotateX(calc(var(--my,0) * -4deg))}",
  "@keyframes hrh-float{0%,100%{translate:0 0}50%{translate:0 -10px}}",
  ".hrh-root:not([data-ready=true]) .hrh-pins{visibility:hidden}",
  ".hrh-root[data-ready=true] .hrh-pin-in{animation:hrh-pin-in .85s cubic-bezier(.16,1,.3,1) both}",
  ".hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}",
  ".hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d;will-change:transform}",
  ".hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat;backface-visibility:hidden}",
  ".hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:'Playfair Display',Georgia,serif;font-weight:700;line-height:1;letter-spacing:-0.015em;text-transform:uppercase;will-change:transform,opacity}",
  ".hrh-line-cursive{font-family:'Dancing Script',cursive;font-weight:700;text-transform:none;letter-spacing:0.01em;line-height:0.96;padding-right:0.08em}",
  ".hrh-ch{display:inline-block}",
  ".hrh-port{position:absolute;left:0;top:0;transform-style:preserve-3d;perspective:900px;will-change:transform,opacity}",
  ".hrh-port-card{position:absolute;padding:0;border:0;background:transparent;cursor:pointer;transform-style:preserve-3d;backface-visibility:hidden;will-change:transform,opacity}",
  ".hrh-port-inner{display:block;width:100%;height:100%;border:1.5px solid rgba(247,242,234,0.58);border-radius:10px;overflow:hidden;background:#241d18;box-shadow:0 18px 36px rgba(23,18,15,0.34);transition:transform .38s cubic-bezier(.2,1.3,.4,1),box-shadow .35s cubic-bezier(.2,1.3,.4,1),border-color .25s ease}",
  ".hrh-port-card img{width:100%;height:100%;object-fit:cover;object-position:50% 24%;transition:transform .45s cubic-bezier(.2,1.3,.4,1)}",
  ".hrh-port-card:hover{z-index:10 !important}",
  ".hrh-port-card:hover .hrh-port-inner{transform:translateY(-6px) scale(1.06);border-color:#F7F2EA;box-shadow:0 24px 48px rgba(23,18,15,0.48)}",
  ".hrh-port-card:hover img{transform:scale(1.05)}",
  ".hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}",
  ".hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .78s cubic-bezier(.16,1,.3,1) both}",
  ".hrh-root[data-ready=true] .hrh-port-inner{animation:hrh-card3d .85s cubic-bezier(.2,1.3,.4,1) both}",
  ".hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .75s cubic-bezier(.16,1,.3,1) .5s both}",
  ".hrh-nav{position:absolute;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;justify-content:space-between;gap:32px;padding:calc(var(--hrh-g) * .68) var(--hrh-g);background:var(--flow-bg,var(--hrh-bg));font-size:13px;font-weight:600;letter-spacing:.04em;line-height:1}",
  ".hrh-brand{display:inline-flex;align-items:center;flex-shrink:0;color:inherit;text-decoration:none;cursor:pointer}",
  ".hrh-brand-logo{height:36px;width:auto;object-fit:contain;background:transparent;border:0;border-radius:0;flex-shrink:0;display:block}",
  ".hrh-links{display:flex;align-items:center;gap:24px;white-space:nowrap}",
  ".hrh-links a{position:relative;color:inherit;text-decoration:none;white-space:nowrap;flex-shrink:0;text-transform:uppercase;font-size:12px;letter-spacing:.08em;opacity:.88;transition:opacity .18s ease}",
  ".hrh-links a:hover{opacity:1;text-decoration:underline;text-underline-offset:5px}",
  ".hrh-cta{display:inline-flex;align-items:center;justify-content:center;padding:10px 18px;border-radius:999px;border:1px solid var(--flow-border,rgba(247,243,238,0.45));background:transparent;color:inherit;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:background-color .2s cubic-bezier(.16,1,.3,1),color .2s cubic-bezier(.16,1,.3,1),border-color .2s ease}",
  ".hrh-cta:hover{background:#F7F2EA;color:#C8184F;border-color:#F7F2EA}",
  ".hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g);will-change:transform,opacity}",
  ".hrh-bio{margin:0;max-width:28em;font-size:clamp(14px,1.25vw,18px);font-weight:500;line-height:1.38;letter-spacing:-0.01em}",
  ".hrh-hint{font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;line-height:1;white-space:nowrap;opacity:.9}",
  ".hrh-count{position:absolute;left:0;top:0;z-index:3;font-size:12px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}",
  ".hrh-grid{position:absolute;inset:0;z-index:5;pointer-events:none}",
  ".hrh-card{position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity}",
  ".hrh-card-btn{display:block;width:100%;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer}",
  ".hrh-card-img{position:relative;overflow:hidden;border-radius:6px;background:#8f1138}",
  ".hrh-card-img img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%;transition:transform .5s cubic-bezier(.16,1,.3,1)}",
  ".hrh-card-btn:hover .hrh-card-img img{transform:scale(1.04)}",
  ".hrh-cap{display:flex;justify-content:space-between;align-items:baseline;padding-top:10px;font-size:12px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;line-height:1;font-variant-numeric:tabular-nums}",
  "@keyframes hrh-rise{from{transform:translateY(55%);opacity:0}to{transform:none;opacity:1}}",
  "@keyframes hrh-card3d{from{opacity:0;transform:translateY(36px) scale(.84)}to{opacity:1;transform:none}}",
  "@keyframes hrh-fade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
  "@keyframes hrh-pin-in{from{opacity:0;transform:translate3d(0,18px,0) scale(.9)}to{opacity:1;transform:none}}",
  "@media (max-width:767px){.hrh-links{display:none}}",
  "@media (max-width:639px){.hrh-pin-1,.hrh-pin-3,.hrh-pin-4,.hrh-pin-6{display:none}.hrh-pin-0{left:6%;top:14%}.hrh-pin-5{right:6%;top:14%}.hrh-pin-2{left:6%;top:auto;bottom:24%}.hrh-pin-7{right:6%;top:auto;bottom:24%}}",
  "@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port-inner,.hrh-root[data-ready=true] .hrh-fade,.hrh-root[data-ready=true] .hrh-pin-in{animation:none}}",
].join("\n")

const px = (v: number) => v.toFixed(2) + "px"

function prefersReduced() {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export default function HelixRibbonHero({
  height = "100svh",
  screens = 5,
  greeting = "Model",
  name = "Grid",
  portrait,
  portraitAlt = "A Model Grid editorial portrait",
  portraits,
  pinnedImages = [],
  projects,
  brand = "Model Grid",
  brandLogo,
  links = [],
  cta = { label: "Book talent" },
  count = "",
  bio = "",
  scrollHint = "",
  background = "#C8184F",
  foreground = "#F7F3EE",
  autoPlay = false,
  onTileClick,
  onPortraitClick,
  onPinClick,
  className,
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef<HTMLElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const viewRef = React.useRef<HTMLDivElement | null>(null)
  const pinsRef = React.useRef<HTMLDivElement | null>(null)
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  const screwRef = React.useRef<HTMLDivElement | null>(null)
  const l1Ref = React.useRef<HTMLHeadingElement | null>(null)
  const l2Ref = React.useRef<HTMLDivElement | null>(null)
  const portRef = React.useRef<HTMLDivElement | null>(null)
  const countRef = React.useRef<HTMLDivElement | null>(null)
  const footRef = React.useRef<HTMLDivElement | null>(null)
  const gridRef = React.useRef<HTMLDivElement | null>(null)

  const portraitStack = React.useMemo<HeroPortraitItem[]>(
    () =>
      portraits !== undefined
        ? portraits.slice(0, 3)
        : portrait
          ? [{ src: portrait, alt: portraitAlt }]
          : [],
    [portraits, portrait, portraitAlt],
  )
  const ribbon = projects.slice(0, 12).reverse()
  const tiles = projects.slice(0, 6)
  const [ready, setReady] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)
  const [portraitOrder, setPortraitOrder] = React.useState([0, 1, 2])
  const [swipeX, setSwipeX] = React.useState(0)
  const [isSwiping, setIsSwiping] = React.useState(false)

  React.useEffect(() => {
    if (reduced || portraitStack.length <= 1 || isSwiping) return
    const timer = window.setInterval(() => {
      setSwipeX(-28)
      window.setTimeout(() => {
        setPortraitOrder((prev) => [(prev[1] ?? 1), (prev[2] ?? 2), (prev[0] ?? 0)])
        setSwipeX(28)
        window.setTimeout(() => setSwipeX(0), 50)
      }, 350)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [reduced, portraitStack.length, isSwiping])

  // Wait for fonts AND pre-decode ribbon/portrait imagery so the 3D helix glides at full FPS.
  React.useEffect(() => {
    setReduced(prefersReduced())
    let live = true
    const go = () => live && setReady(true)
    const fonts = typeof document !== "undefined" ? document.fonts : undefined
    const t = window.setTimeout(go, 2200)

    const uniqueSrcs = Array.from(
      new Set([
        ...(portrait ? [portrait] : []),
        ...portraitStack.map((p) => p.src),
        ...pinnedImages.map((p) => p.src),
        ...projects.slice(0, 12).map((p) => p.src),
      ]),
    )
    const decodeImages = Promise.all(
      uniqueSrcs.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image()
            img.src = src
            if (typeof img.decode === "function") {
              img.decode().then(() => resolve()).catch(() => resolve())
            } else {
              img.onload = () => resolve()
              img.onerror = () => resolve()
            }
          }),
      ),
    )

    const fontLoad = fonts
      ? Promise.all([
          fonts.load("700 100px 'Playfair Display'"),
          fonts.load("700 100px 'Dancing Script'"),
          fonts.load("600 14px 'Plus Jakarta Sans'"),
        ]).catch(() => undefined)
      : Promise.resolve()

    Promise.all([fontLoad, decodeImages]).then(go)

    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [portrait, portraitStack, pinnedImages, projects])

  React.useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const view = viewRef.current
    const group = groupRef.current
    const screw = screwRef.current
    const l1 = l1Ref.current
    const l2 = l2Ref.current
    const port = portRef.current
    const countEl = countRef.current
    const foot = footRef.current
    const grid = gridRef.current
    if (!ready || !root || !stage || !view || !group || !screw || !l1 || !l2 || !countEl || !foot || !grid) return

    const slices = Array.from(screw.children) as HTMLDivElement[]
    const cards = Array.from(grid.children) as HTMLDivElement[]
    const n = ribbon.length
    const S = HELIX.slices

    const L = {
      W: 0,
      H: 0,
      R: 0,
      cw: 0,
      ch: 0,
      pitch: 0,
      dTheta: 0,
      persp: 0,
      zHead: 0,
      l1x: 0,
      l2x: 0,
      cols: 3,
      slot: [] as { x: number; y: number }[],
      tw: 0,
      th: 0,
      gridH: 0,
      top: 0,
      g: 0,
    }

    const layout = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      if (!W || !H) return
      L.W = W
      L.H = H
      const mobile = W < 720
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24
      L.g = g

      const U = Math.max(Math.min(W, H * 1.6), H * 0.62)
      L.cw = U * 0.4
      L.ch = L.cw / 1.5
      L.dTheta = (Math.PI * 2) / HELIX.perTurn
      L.R = L.cw / L.dTheta
      L.pitch = L.ch * HELIX.pitch
      L.persp = U * 1.05
      view.style.perspective = px(L.persp)
      const sw = 2 * L.R * Math.sin(L.dTheta / S / 2)
      const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2)
      const skew = (Math.atan2(dy, sw) * 180) / Math.PI

      for (let k = 0; k < slices.length; k++) {
        const back = k % 2
        const i = Math.floor(k / (2 * S))
        const j = Math.floor(k / 2) % S
        const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S)
        const y = -(L.pitch * a) / (Math.PI * 2)
        const el = slices[k]
        const imgAspect = ribbon[i]?.aspect ?? 1.5
        const cardW = sw * S
        const bgW = imgAspect > 1.5 ? L.ch * imgAspect : cardW
        const bgH = imgAspect > 1.5 ? L.ch : bgW / imgAspect
        const xPad = (bgW - cardW) / 2
        const bgY = -(bgH - L.ch) * 0.22

        el.style.width = px(sw + 2)
        el.style.height = px(L.ch)
        el.style.backgroundSize = px(bgW) + " " + px(bgH)
        el.style.backgroundPosition = px(1 - xPad - (back ? S - 1 - j : j) * sw) + " " + px(bgY)
        el.style.transform =
          "rotateY(" +
          ((a * 180) / Math.PI).toFixed(3) +
          "deg) translate3d(" +
          px(-sw / 2 - 1) +
          "," +
          px(y - L.ch / 2 + dy / 2) +
          "," +
          px(L.R) +
          ") skewY(" +
          (-skew).toFixed(3) +
          "deg)" +
          (back ? " translateX(" + px(sw + 2) + ") rotateY(180deg)" : "")
      }

      L.zHead = -L.R * 0.45
      const s = L.persp / (L.persp - L.zHead)
      const l2Scale = 1.18
      l1.style.fontSize = "100px"
      l2.style.fontSize = "100px"
      const w1 = l1.offsetWidth
      const w2 = l2.offsetWidth * l2Scale
      const cap = 0.7
      const base = 0.88
      const lead1 = l1.querySelector("[data-lead]") as HTMLElement | null
      const o2 = lead1 ? lead1.offsetWidth / 100 : 0.5
      const hasPortraits = portraitStack.length > 0 && !!port
      const pw = hasPortraits ? cap * 1.15 : 0
      const gap = hasPortraits ? 0.1 : 0
      const lg = cap * 0.1
      const bw = Math.max(w1 / 100 + (hasPortraits ? gap + pw : 0), o2 + w2 / 100)
      const bh = cap * 2 + lg
      const f = Math.min(((mobile ? 0.9 : 0.8) * W) / bw, ((mobile ? 0.5 : 0.47) * H) / bh)
      const capH = cap * f
      const left = -(bw * f) / 2 + (mobile ? 0 : hasPortraits ? W * 0.015 : 0)
      const topY = H * (mobile ? -0.08 : -0.06) - (bh * f) / 2
      const place = (el: HTMLElement, x: number, capTop: number, scale = 1) => {
        el.style.fontSize = px((f * scale) / s)
        el.dataset.x = String(x / s)
        el.dataset.y = String((capTop - base * f + capH - (scale > 1 ? f * 0.05 : 0)) / s)
      }
      place(l1, left, topY, 1)
      place(l2, left + o2 * f, topY + capH + lg * f, l2Scale)
      L.l1x = left
      L.l2x = left + o2 * f
      if (port) {
        port.style.width = px((pw * f) / s)
        port.style.height = px((capH * 1.08) / s)
        port.dataset.x = String((left + (w1 / 100 + gap) * f) / s)
        port.dataset.y = String((topY - capH * 0.04) / s)
      }

      const ch = countEl.offsetHeight
      const baseline2 = topY + capH * 2 + lg * f
      if (mobile) {
        countEl.style.left = px(W / 2 + left)
        countEl.style.top = px(H / 2 + baseline2 + 22)
      } else {
        countEl.style.left = px(W / 2 + left)
        countEl.style.top = px(H / 2 + baseline2 - ch)
      }

      const cols = mobile ? 2 : 3
      const gx = mobile ? 12 : Math.round(g * 0.9)
      const gy = mobile ? 22 : Math.round(g * 1.2)
      const navH = (stage.querySelector(".hrh-nav") as HTMLElement).offsetHeight
      L.cols = cols
      L.tw = (W - 2 * g - (cols - 1) * gx) / cols
      L.th = L.tw / 1.5
      const capRow = 22
      const rows = Math.ceil(tiles.length / cols)
      L.gridH = rows * (L.th + capRow) + (rows - 1) * gy
      L.top = navH + (mobile ? 12 : g * 0.6)
      L.slot = tiles.map((_, i) => ({
        x: g + (i % cols) * (L.tw + gx),
        y: Math.floor(i / cols) * (L.th + capRow + gy),
      }))
      cards.forEach((c) => {
        const btn = c.firstElementChild as HTMLElement
        const img = btn.firstElementChild as HTMLElement
        img.style.width = px(L.tw)
        img.style.height = px(L.th)
        c.style.width = px(L.tw)
      })
      draw(true)
    }

    let cur = 0
    let goal = 0
    const shade = new Float32Array(slices.length).fill(-1)

    const draw = (force?: boolean) => {
      const p = cur
      const { W, H } = L
      if (!W) return
      const calm = reduced

      const hd = headline(p)
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1
      const shift = W * 0.95
      const z = L.zHead
      const s = L.persp / (L.persp - z)
      const setHead = (el: HTMLElement, dx: number) => {
        const x = Number(el.dataset.x) + dx / s
        const y = Number(el.dataset.y)
        el.style.transform = "translate3d(" + px(x) + "," + px(y) + "," + px(z) + ")"
        el.style.opacity = calm ? String(out) : hd.gone ? "0" : "1"
      }
      setHead(l1, calm ? 0 : hd.l1 * shift)
      if (port) setHead(port, calm ? 0 : hd.l1 * shift)
      setHead(l2, calm ? 0 : hd.l2 * shift)
      if (port) {
        port.style.pointerEvents = hd.gone ? "none" : "auto"

        // Scatter & 3D parallax depth on the 3 hero portrait cards as the headline splits
        const portCards = Array.from(port.children) as HTMLElement[]
        const scatter = calm ? 0 : hd.l1
        const cardPose = [
          { dx: -scatter * 48, dy: -scatter * 24, dz: -34 - scatter * 30, rx: 9, ry: -17 - scatter * 14, rz: -11 - scatter * 9 },
          { dx: scatter * 12, dy: scatter * 10, dz: 28 + scatter * 22, rx: -4, ry: 7 + scatter * 10, rz: 4 + scatter * 7 },
          { dx: scatter * 56, dy: scatter * 26, dz: -8 + scatter * 14, rx: 7, ry: 16 + scatter * 14, rz: 13 + scatter * 11 },
        ]
        portCards.forEach((card, idx) => {
          const pose = cardPose[idx % cardPose.length]
          card.style.transform =
            "translate3d(" +
            pose.dx.toFixed(1) +
            "px," +
            pose.dy.toFixed(1) +
            "px," +
            pose.dz.toFixed(1) +
            "px) rotateX(" +
            pose.rx.toFixed(1) +
            "deg) rotateY(" +
            pose.ry.toFixed(1) +
            "deg) rotateZ(" +
            pose.rz.toFixed(1) +
            "deg)"
        })
      }

      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1])
      foot.style.opacity = String(1 - bioT)
      foot.style.transform = "translate3d(0," + px(bioT * 40) + ",0)"

      const pins = pinsRef.current ? (Array.from(pinsRef.current.children) as HTMLElement[]) : []
      if (pins.length > 0) {
        const pinOut = easeInOut(seg(p, 0, 0.24))
        const pinAlpha = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1 - pinOut
        const drift = [
          [-34, -22],
          [-24, -28],
          [-40, 12],
          [-28, 26],
          [0, -34],
          [16, -32],
          [28, -24],
          [38, -18],
          [-10, 34],
          [14, 32],
          [42, 10],
          [28, 30],
        ]
        const pinsClickable = pinAlpha > 0.75
        pins.forEach((pinEl, idx) => {
          const [dx, dy] = drift[idx % drift.length]
          const tx = calm ? 0 : pinOut * dx
          const ty = calm ? 0 : pinOut * dy
          pinEl.style.opacity = String(pinAlpha)
          pinEl.style.transform = "translate3d(" + px(tx) + "," + px(ty) + ",0)"
          pinEl.style.pointerEvents = pinsClickable && onPinClick ? "auto" : "none"
        })
      }

      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.08)
      countEl.style.opacity = String(1 - cT)
      countEl.style.transform = "translate3d(" + px(-cT * 30) + ",0,0)"

      const hx = helix(p)
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = "hidden"
      } else {
        group.style.visibility = "visible"
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2)
        const reach = H / 2 + span / 2 + L.ch * 1.6
        const rise = reach - hx.rise * 2 * reach
        const phi = hx.spin
        const screwY = -(L.pitch * phi) / (Math.PI * 2)
        const centre = -(span / 2) + screwY
        group.style.transform =
          "translate3d(" +
          px(-W * 0.04) +
          "," +
          px(rise - centre) +
          "," +
          px(-L.R) +
          ") rotateZ(" +
          HELIX.tiltZ +
          "deg) rotateX(" +
          HELIX.tiltX +
          "deg)"
        screw.style.transform = "rotateY(" + ((phi * 180) / Math.PI).toFixed(3) + "deg) translateY(" + px(screwY) + ")"
        for (let k = 0; k < slices.length; k++) {
          const i = Math.floor(k / (2 * S))
          const j = Math.floor(k / 2) % S
          const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S) + phi
          const c = k % 2 ? -Math.cos(a) : Math.cos(a)
          if (c < -0.05) continue
          const b = 0.68 + 0.32 * Math.max(0, c)
          if (force || Math.abs(b - shade[k]) > 0.04) {
            shade[k] = b
            slices[k].style.filter = "brightness(" + b.toFixed(3) + ")"
          }
        }
      }

      const scrollY = gridScroll(p)
      const avail = H - L.top - L.g
      const landY = H * 0.4
      const endY = L.gridH <= avail ? L.top + (avail - L.gridH) / 2 : H - L.g - L.gridH
      const baseY = landY + (endY - landY) * scrollY
      let gridInteractive = false

      for (let i = 0; i < cards.length; i++) {
        const el = cards[i]
        const slot = L.slot[i]
        const t = calm ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1]) : gridCard(p, i)
        if (t <= 0) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          continue
        }
        if (t > 0.85) {
          gridInteractive = true
          el.style.pointerEvents = "auto"
        } else {
          el.style.pointerEvents = "none"
        }

        const btn = el.firstElementChild as HTMLElement
        const img = btn.firstElementChild as HTMLElement
        const cap = btn.lastElementChild as HTMLElement
        if (calm) {
          el.style.opacity = String(t)
          el.style.transform = "translate3d(" + px(slot.x) + "," + px(baseY + slot.y) + ",0)"
          img.style.width = px(L.tw)
          img.style.height = px(L.th)
          cap.style.opacity = "1"
          continue
        }

        const k = 1 - t
        const grow = 1 + 0.34 * k
        const w = L.tw * grow
        const h = L.th * grow
        const row = Math.floor(i / L.cols)
        const col = i % L.cols
        const sx = slot.x - (w - L.tw) / 2
        const sy = baseY + slot.y
        let fromX = sx
        let fromY = sy
        if (row > 0) fromY = H + h * 0.1
        else if (col === 0) fromX = -w * 1.05
        else if (col === L.cols - 1) fromX = W + w * 0.05
        else fromY = -h * 1.05
        const x = sx + (fromX - sx) * k
        const y = sy + (fromY - sy) * k
        img.style.width = px(w)
        img.style.height = px(h)
        el.style.width = px(w)
        el.style.opacity = String(Math.min(1, t * 3))
        el.style.transform =
          "translate3d(" + px(x) + "," + px(y) + ",0) perspective(" + px(L.persp) + ") rotateX(" + (k * 14).toFixed(2) + "deg)"
        cap.style.opacity = String(seg(t, 0.78, 1))
      }

      grid.style.pointerEvents = gridInteractive ? "auto" : "none"
    }

    const target = () => {
      const r = root.getBoundingClientRect()
      const run = r.height - stage.offsetHeight
      return run > 0 ? clamp01(-r.top / run) : 0
    }

    let auto = autoPlay && !reduced && target() < 0.002
    let autoT0 = -1
    const INTRO = 1400
    const stop = () => {
      if (!auto) return
      auto = false
      goal = target()
    }

    let raf = 0
    let last = performance.now()
    const start = last
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (auto) {
        if (now - start > INTRO) {
          if (autoT0 < 0) autoT0 = now
          goal = autoProgress(now - autoT0)
        } else goal = 0
      } else goal = target()

      if (reduced) cur = goal
      else {
        const k = 1 - Math.exp(-dt / (auto ? 40 : 135))
        cur += (goal - cur) * k
        if (Math.abs(goal - cur) < 0.00004) cur = goal
      }
      draw()
      raf = visible ? requestAnimationFrame(tick) : 0
    }

    let visible = true
    const io = new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(root)

    const onUser = () => stop()
    const onScroll = () => {
      if (auto && Math.abs(target() - 0) > 0.002) stop()
    }
    window.addEventListener("wheel", onUser, { passive: true })
    window.addEventListener("touchstart", onUser, { passive: true })
    window.addEventListener("keydown", onUser)
    window.addEventListener("scroll", onScroll, { passive: true })

    let lastScrollY = window.scrollY
    let ticking = false
    const navEl = stage.querySelector(".hrh-nav") as HTMLElement | null
    const handleNavScroll = () => {
      if (!navEl) return
      const currentY = window.scrollY
      if (currentY <= 80) {
        navEl.removeAttribute("data-hidden")
      } else if (currentY > lastScrollY + 6) {
        navEl.setAttribute("data-hidden", "true")
      } else if (currentY < lastScrollY - 6) {
        navEl.removeAttribute("data-hidden")
      }
      lastScrollY = currentY
      ticking = false
    }
    const onWindowScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(handleNavScroll)
      }
    }
    window.addEventListener("scroll", onWindowScroll, { passive: true })

    const ro = new ResizeObserver(() => layout())
    ro.observe(stage)
    layout()
    cur = auto ? 0 : target()
    draw(true)
    root.setAttribute("data-ready", "true")
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("wheel", onUser)
      window.removeEventListener("touchstart", onUser)
      window.removeEventListener("keydown", onUser)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("scroll", onWindowScroll)
    }
  }, [ready, reduced, autoPlay, greeting, name, ribbon, tiles, portraitStack.length, onPinClick])

  const letters = (text: string, delay0: number) =>
    Array.from(text).map((c, i) => (
      <span key={i} className="hrh-ch" style={{ animationDelay: delay0 + i * 0.042 + "s" }}>
        {c === " " ? <span style={{ display: "inline-block", width: "0.14em" }} /> : c}
      </span>
    ))
  const firstWord = greeting.split(" ")[0]
  const restWords = greeting.slice(firstWord.length)

  return (
    <section
      ref={rootRef}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2
        const y = ((e.clientY - r.top) / r.height - 0.5) * 2
        e.currentTarget.style.setProperty("--mx", x.toFixed(3))
        e.currentTarget.style.setProperty("--my", y.toFixed(3))
      }}
      className={"hrh-root" + (className ? " " + className : "")}
      style={{
        height: "calc(" + height + " * " + (screens + 1) + ")",
        ["--hrh-bg" as string]: background,
        ["--hrh-fg" as string]: foreground,
      }}
      aria-label={greeting + " " + name}
    >
      <style>{CSS}</style>
      <div ref={stageRef} className="hrh-stage" style={{ height, width: "100%" }}>
        {pinnedImages.length > 0 ? (
          <div ref={pinsRef} className="hrh-pins" aria-hidden="true">
            {pinnedImages.slice(0, 8).map((item, idx) => {
              const rotations = [-7.5, 5.8, 6.8, -5.4, -4.2, 6.2, -6.5, 8.2]
              const rot = rotations[idx % rotations.length]
              const cardContent = (
                <div
                  className="hrh-pin-in"
                  style={{
                    width: "100%",
                    height: "100%",
                    animationDelay: `${0.32 + idx * 0.055}s`,
                  }}
                >
                  <div
                    className="hrh-pin-card"
                    style={{ transform: `rotate(${rot}deg)` }}
                  >
                    <span className="hrh-pin-tape" />
                    <div
                      className="hrh-pin-frame"
                      style={{
                        aspectRatio: item.aspectRatio || "4 / 5",
                        backgroundColor: item.surfaceBg || "#241d18",
                      }}
                    >
                      <img
                        src={item.src}
                        alt={item.alt || ""}
                        referrerPolicy="no-referrer"
                        style={{
                          objectFit: item.fit || "cover",
                          objectPosition: item.fit === "contain" ? "50% 50%" : "50% 24%",
                        }}
                        draggable={false}
                      />
                    </div>
                  </div>
                </div>
              )
              return (
                <div key={(item.id || item.src) + idx} className={`hrh-pin hrh-pin-${idx}`} style={{ ["--i" as string]: idx }}>
                  {onPinClick ? (
                    <button
                      type="button"
                      className="hrh-pin-btn"
                      onClick={(e) => onPinClick(item, e.currentTarget.getBoundingClientRect())}
                      aria-label={item.alt ? `Inspect ${item.alt}` : "Inspect agency card"}
                    >
                      {cardContent}
                    </button>
                  ) : (
                    cardContent
                  )}
                </div>
              )
            })}
          </div>
        ) : null}
        <div ref={viewRef} className="hrh-view">
          <div className="hrh-scene">
            <h1 ref={l1Ref} className="hrh-line" style={{ margin: 0 }} aria-label={greeting + " " + name}>
              <span data-lead="" style={{ display: "inline-block" }}>
                {letters(firstWord + " ", 0.08)}
              </span>
              {letters(restWords.trimStart(), 0.08 + (firstWord.length + 1) * 0.042)}
            </h1>
            {portraitStack.length > 0 ? (
              <div
                ref={portRef}
                className="hrh-port"
                style={{
                  touchAction: "pan-y",
                  transform: `translate3d(${swipeX}px, 0, 0)`,
                  transition: swipeX === 0 ? "transform 0.55s cubic-bezier(0.16,1,0.3,1)" : "transform 0.25s cubic-bezier(0.16,1,0.3,1)",
                }}
                onPointerDown={(e) => {
                  setIsSwiping(true)
                  ;(e.currentTarget as any)._startX = e.clientX
                  ;(e.currentTarget as any)._startTime = Date.now()
                }}
                onPointerMove={(e) => {
                  const startX = (e.currentTarget as any)._startX
                  if (startX === undefined) return
                  const dx = e.clientX - startX
                  setSwipeX(Math.max(-45, Math.min(45, dx * 0.35)))
                }}
                onPointerUp={(e) => {
                  const startX = (e.currentTarget as any)._startX
                  const startTime = (e.currentTarget as any)._startTime
                  if (startX === undefined) {
                    setIsSwiping(false)
                    return
                  }
                  const dx = e.clientX - startX
                  const dt = Date.now() - (startTime || 0)
                  if (Math.abs(dx) > 35 || (Math.abs(dx) > 12 && dt < 320)) {
                    setPortraitOrder((prev) =>
                      dx > 0 ? [(prev[2] ?? 2), (prev[0] ?? 0), (prev[1] ?? 1)] : [(prev[1] ?? 1), (prev[2] ?? 2), (prev[0] ?? 0)],
                    )
                  }
                  setSwipeX(0)
                  ;(e.currentTarget as any)._startX = undefined
                  window.setTimeout(() => setIsSwiping(false), 600)
                }}
                onPointerCancel={(e) => {
                  setSwipeX(0)
                  ;(e.currentTarget as any)._startX = undefined
                  setIsSwiping(false)
                }}
              >
                {portraitStack.map((_, slotIdx) => {
                  const itemIdx = portraitOrder[slotIdx % portraitOrder.length] ?? slotIdx
                  const item = portraitStack[itemIdx] ?? portraitStack[0]
                  const layouts = [
                    { left: "-4%", top: "-8%", width: "62%", height: "78%", zIndex: 1 },
                    { left: "22%", top: "4%", width: "64%", height: "82%", zIndex: 3 },
                    { left: "48%", top: "24%", width: "58%", height: "74%", zIndex: 2 },
                  ]
                  const pos = layouts[slotIdx % layouts.length]
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      className="hrh-port-card"
                      onClick={(e) => {
                        if (Math.abs(swipeX) > 4) return
                        onPortraitClick?.(item, e.currentTarget.getBoundingClientRect())
                      }}
                      aria-label={item.alt}
                      style={{
                        left: pos.left,
                        top: pos.top,
                        width: pos.width,
                        height: pos.height,
                        zIndex: pos.zIndex,
                        transition: "transform 0.55s cubic-bezier(0.16,1,0.3,1)",
                      }}
                    >
                      <span
                        className="hrh-port-inner"
                        style={{
                          animationDelay: `${0.24 + slotIdx * 0.11}s`,
                          transition: "all 0.55s cubic-bezier(0.16,1,0.3,1)",
                        }}
                      >
                        <img
                          src={item.src}
                          alt={item.alt}
                          referrerPolicy="no-referrer"
                          width={480}
                          height={600}
                          style={{ maxWidth: "none", transition: "opacity 0.4s ease, transform 0.5s ease" }}
                          draggable={false}
                        />
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : null}
            <div ref={l2Ref} className="hrh-line hrh-line-cursive" aria-hidden="true">
              <span className="hrh-ch" style={{ animationDelay: "0.28s" }}>
                {name}
              </span>
            </div>
            <div ref={groupRef} className="hrh-group" aria-hidden="true" style={{ visibility: "hidden" }}>
              <div ref={screwRef} className="hrh-screw">
                {ribbon.flatMap((pr, i) =>
                  Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                    <div
                      key={i + "-" + j}
                      className="hrh-slice"
                      style={{ backgroundImage: "url(" + JSON.stringify(pr.src) + ")" }}
                    />
                  )),
                )}
              </div>
            </div>
          </div>
        </div>

        <div
          ref={countRef}
          className="hrh-count"
          style={count ? undefined : { visibility: "hidden", pointerEvents: "none" }}
        >
          {count ? (
            <span className="hrh-fade" style={{ display: "block" }}>
              {count}
            </span>
          ) : null}
        </div>

        <div ref={gridRef} className="hrh-grid">
          {tiles.map((pr, i) => (
            <div key={pr.id || i} className="hrh-card">
              <button
                type="button"
                className="hrh-card-btn"
                onClick={(e) => onTileClick?.(pr, i, e.currentTarget.getBoundingClientRect())}
                aria-label={`Inspect ${pr.title}`}
              >
                <div
                  className="hrh-card-img"
                  style={pr.surfaceBg ? { background: pr.surfaceBg } : undefined}
                >
                  <img
                    src={pr.src}
                    alt={pr.title}
                    referrerPolicy="no-referrer"
                    width={720}
                    height={480}
                    style={{
                      maxWidth: "none",
                      objectFit: pr.fit || "cover",
                      objectPosition: pr.fit === "contain" ? "50% 50%" : "50% 30%",
                    }}
                    draggable={false}
                  />
                </div>
                <div className="hrh-cap" style={{ opacity: 0 }}>
                  <span>{pr.title}</span>
                  <span>
                    {i + 1}/{tiles.length}
                  </span>
                </div>
              </button>
            </div>
          ))}
        </div>

        <div ref={footRef} className="hrh-foot">
          <p className="hrh-bio hrh-fade">{bio}</p>
          {scrollHint ? <span className="hrh-hint hrh-fade">{scrollHint}</span> : null}
        </div>

        <nav className="hrh-nav hrh-fade" aria-label="Main">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="hrh-brand"
            aria-label={brand + " - Scroll to top"}
            style={{ background: "transparent", border: 0, padding: 0, cursor: "pointer" }}
          >
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brand}
                referrerPolicy="no-referrer"
                className="hrh-brand-logo"
              />
            ) : (
              <span>{brand}</span>
            )}
          </button>
          <div className="hrh-links">
            {links.map((l) => (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
          {cta.onClick ? (
            <button type="button" onClick={cta.onClick} className="hrh-cta">
              {cta.label}
            </button>
          ) : (
            <a href={cta.href || "#contact"} className="hrh-cta">
              {cta.label}
            </a>
          )}
        </nav>
      </div>
    </section>
  )
}
