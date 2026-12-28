"use client"

import * as React from "react"
import { gsap } from "@/lib/motion"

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
  brand?: string
  brandLogo?: string
  /** Muted looping background video, with an upright cut for phones. */
  video?: { src: string; mobileSrc: string; poster: string }
  /** Buttons shown under the intro on phones. */
  actions?: { label: string; onClick: () => void }[]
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
  bio: [0, 0.45],
  split: [0, 1],
  calmOut: [0.1, 0.8],
}

export function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]))
  return { l1: t, l2: -t, gone: t >= 1 }
}

// #endregion

const CSS = [
  ".hrh-root{position:relative;width:100%;isolation:isolate}",
  ".hrh-root img{max-width:none;display:block}",
  ".hrh-stage{position:sticky;top:0;overflow:hidden;color:var(--flow-fg,var(--hrh-fg));background:transparent;--hrh-g:clamp(16px,2.2vw,32px);font-family:'Plus Jakarta Sans',ui-sans-serif,system-ui,sans-serif}",
  ".hrh-video{position:absolute;inset:0;overflow:hidden;pointer-events:none;container-type:size}",
  ".hrh-video::after{content:'';position:absolute;left:0;right:0;top:0;height:200px;background:linear-gradient(rgba(23,18,15,.7),rgba(23,18,15,.35) 55%,transparent)}",
  ".hrh-video~* :is(a,p,.hrh-line,.hrh-cta){text-shadow:0 1px 3px rgba(23,18,15,.65)}",
  ".hrh-video~* .hrh-brand-logo{filter:drop-shadow(0 1px 4px rgba(23,18,15,.7))}",
  ".hrh-video video{width:100%;height:100%;object-fit:cover}",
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
  ".hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:'Playfair Display',Georgia,serif;font-weight:700;line-height:1;letter-spacing:-0.015em;text-transform:uppercase;will-change:transform,opacity}",
  ".hrh-line-cursive{font-style:italic;font-weight:600;text-transform:none;letter-spacing:0.01em;line-height:0.96;padding-right:0.08em}",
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
  ".hrh-nav{position:absolute;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;justify-content:space-between;gap:32px;padding:calc(var(--hrh-g) * .68) var(--hrh-g);background:transparent;font-size:13px;font-weight:600;letter-spacing:.04em;line-height:1}",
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
  "@keyframes hrh-rise{from{transform:translateY(55%);opacity:0}to{transform:none;opacity:1}}",
  "@keyframes hrh-card3d{from{opacity:0;transform:translateY(36px) scale(.84)}to{opacity:1;transform:none}}",
  "@keyframes hrh-fade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
  "@keyframes hrh-pin-in{from{opacity:0;transform:translate3d(0,18px,0) scale(.9)}to{opacity:1;transform:none}}",
  "@media (max-width:767px){.hrh-links{display:none}}",
  ".hrh-actions{display:none}",
  "@media (max-width:767px){.hrh-pin-1,.hrh-pin-3,.hrh-pin-4,.hrh-pin-6{display:none}.hrh-pin-0,.hrh-pin-2{left:8%}.hrh-pin-5,.hrh-pin-7{right:8%}.hrh-pin-0,.hrh-pin-5{width:76px;top:12%}.hrh-pin-2,.hrh-pin-7{width:76px;top:auto;bottom:32%}.hrh-root{height:auto !important}.hrh-bio{text-align:center;max-width:28em;margin:0 auto;font-size:14px;font-weight:400;opacity:.9}.hrh-foot{flex-direction:column;align-items:stretch;gap:14px;padding-bottom:calc(20px + env(safe-area-inset-bottom))}.hrh-actions{display:grid;gap:10px}.hrh-actions button{min-height:50px;border-radius:999px;font:600 13px/1 'Plus Jakarta Sans',sans-serif;letter-spacing:.09em;text-transform:uppercase;cursor:pointer;border:1px solid rgba(247,242,234,.55);background:transparent;color:inherit}.hrh-actions button:first-child{background:#F7F2EA;border-color:#F7F2EA;color:#C8184F}}",
  "@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port-inner,.hrh-root[data-ready=true] .hrh-fade,.hrh-root[data-ready=true] .hrh-pin-in{animation:none}}",
].join("\n")

const px = (v: number) => v.toFixed(2) + "px"

function prefersReduced() {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export default function HelixRibbonHero({
  height = "100svh",
  screens = 0.8,
  greeting = "Model",
  name = "Grid",
  portrait,
  portraitAlt = "A Model Grid editorial portrait",
  portraits,
  pinnedImages = [],
  brand = "Model Grid",
  brandLogo,
  actions = [],
  video,
  links = [],
  cta = { label: "Book talent" },
  count = "",
  bio = "",
  scrollHint = "",
  background = "#C8184F",
  foreground = "#F7F3EE",
  onPortraitClick,
  onPinClick,
  className,
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef<HTMLElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const viewRef = React.useRef<HTMLDivElement | null>(null)
  const pinsRef = React.useRef<HTMLDivElement | null>(null)
  const l1Ref = React.useRef<HTMLHeadingElement | null>(null)
  const l2Ref = React.useRef<HTMLDivElement | null>(null)
  const portRef = React.useRef<HTMLDivElement | null>(null)
  const countRef = React.useRef<HTMLDivElement | null>(null)
  const footRef = React.useRef<HTMLDivElement | null>(null)

  const portraitStack = React.useMemo<HeroPortraitItem[]>(
    () =>
      portraits !== undefined
        ? portraits.slice(0, 3)
        : portrait
          ? [{ src: portrait, alt: portraitAlt }]
          : [],
    [portraits, portrait, portraitAlt],
  )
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

  // Wait for fonts AND pre-decode pin/portrait imagery so the scroll story stays smooth.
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
          fonts.load("italic 600 100px 'Playfair Display'"),
          fonts.load("600 14px 'Plus Jakarta Sans'"),
        ]).catch(() => undefined)
      : Promise.resolve()

    Promise.all([fontLoad, decodeImages]).then(go)

    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [portrait, portraitStack, pinnedImages])

  React.useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const view = viewRef.current
    const l1 = l1Ref.current
    const l2 = l2Ref.current
    const port = portRef.current
    const countEl = countRef.current
    const foot = footRef.current
    if (!ready || !root || !stage || !view || !l1 || !l2 || !countEl || !foot) return

    const L = {
      W: 0,
      H: 0,
      persp: 0,
      zHead: 0,
      l1x: 0,
      l2x: 0,
    }

    const layout = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      if (!W || !H) return
      L.W = W
      L.H = H
      const mobile = W < 720

      const U = Math.max(Math.min(W, H * 1.6), H * 0.62)
      L.persp = U * 1.05
      view.style.perspective = px(L.persp)
      L.zHead = -U * 0.2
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

      draw()
    }

    let cur = 0

    const draw = () => {
      const p = cur
      const { W } = L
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
        const pinOut = easeInOut(seg(p, 0, 0.85))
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

      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.3)
      countEl.style.opacity = String(1 - cT)
      countEl.style.transform = "translate3d(" + px(-cT * 30) + ",0,0)"

    }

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

    // GSAP eases the animation toward the scroll position; `scrub` is the catch-up time in seconds.
    const proxy = { p: 0 }
    const tween = gsap.to(proxy, {
      p: 1,
      ease: "none",
      onUpdate: () => {
        cur = proxy.p
        draw()
      },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: reduced ? true : 1 },
    })
    root.setAttribute("data-ready", "true")

    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      ro.disconnect()
      window.removeEventListener("scroll", onWindowScroll)
    }
  }, [ready, reduced, greeting, name, portraitStack.length, onPinClick])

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
        {video ? (
          <div className="hrh-video" aria-hidden="true">
            <video
              // React leaves "muted" out of server HTML, so set it before playing or autoplay is blocked.
              ref={(el) => {
                if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
                el.muted = true
                const seen = new IntersectionObserver(([entry]) => {
                  if (entry.isIntersecting) el.play().catch(() => {})
                  else el.pause()
                })
                seen.observe(el)
                return () => seen.disconnect()
              }}
              poster={video.poster}
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={-1}
            >
              <source src={video.mobileSrc} type="video/mp4" media="(max-width: 767px)" />
              <source src={video.src} type="video/mp4" />
            </video>
          </div>
        ) : null}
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

        <div ref={footRef} className="hrh-foot">
          <p className="hrh-bio hrh-fade">{bio}</p>
          <div className="hrh-actions hrh-fade">
            {actions.map((a) => (
              <button key={a.label} type="button" onClick={a.onClick}>
                {a.label}
              </button>
            ))}
          </div>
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
