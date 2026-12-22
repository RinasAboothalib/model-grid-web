"use client"

import * as React from "react"

/* Frosted Folder Lookbook: white milky-transparent tabbed acrylic folders resting on a dark dotted
   surface. It tilts smoothly toward the pointer while a specular sheen sweeps across the frosted
   plastic and metallic clips catch the light. Hovering lifts the peeking prints inside; clicking
   pulls the binder clip off, swings the tabbed white-glass cover open round its spine, and
   springs the prints out across the table. */

export type FolderSheet = {
  id?: string
  /** Portrait photo or curated editorial graphic card. */
  image: string
  alt?: string
  /** Small caps label, e.g. "01". */
  code?: string
  title: string
  detail?: string
  isGraphicCard?: boolean
  surfaceBg?: string
}

export type FrostedFolderLookbookProps = {
  /** Folder name shown on the front pocket. */
  title?: string
  /** What the button calls it: "Open lookbook". */
  noun?: string
  /** Transparent dark-ink Model Grid logo shown on the front pocket. */
  logoSrc?: string
  logoAlt?: string
  /** The sheets inside; the first four are used. */
  sheets?: FolderSheet[]
  /** Written page: lies on the open cover beside the prints, or under them on narrow screens. */
  page?: React.ReactNode
  /** Sheet paper mat colour. */
  paper?: string
  /** Stage / table colour (defaults transparent so section backdrop shows through). */
  background?: string
  defaultOpen?: boolean
  /** Controlled open state. When provided, onOpenChange drives open/close transitions. */
  open?: boolean
  /** Automatically opens once when scrolled into view (when not reduced motion). */
  autoOpenInView?: boolean
  onOpenChange?: (open: boolean) => void
  /** Index of the print whose details are on the page. */
  activeSheet?: number
  onSheetClick?: (sheet: FolderSheet, index: number, rect?: DOMRect) => void
  height?: string
  className?: string
}

// #region geometry
const ASPECT = 0.94
const SPINE = 0.045
const HINT_H = 40
const PRINT_RATIO = 1.32
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/* Tabbed white-glass folder silhouettes (normalized 0..1 objectBoundingBox coordinates) */
const BACK_PATH =
  "M 0.075 0.14 H 0.42 C 0.495 0.14 0.495 0.015 0.57 0.015 H 0.925 Q 1 0.015 1 0.10 V 0.90 Q 1 1 0.925 1 H 0.075 Q 0 1 0 0.90 V 0.23 Q 0 0.14 0.075 0.14 Z"

const FRONT_PATH =
  "M 0.075 0.27 H 0.34 C 0.415 0.27 0.415 0.40 0.49 0.40 H 0.925 Q 1 0.40 1 0.49 V 0.90 Q 1 1 0.925 1 H 0.075 Q 0 1 0 0.90 V 0.36 Q 0 0.27 0.075 0.27 Z"

/* Blank pages tucked behind the prints inside the folder */
const PAPER = [
  { dx: 0.05, dy: 0.16, w: 0.89, h: 0.81, r: -1.6 },
  { dx: 0.06, dy: 0.18, w: 0.91, h: 0.79, r: 1.1 },
  { dx: 0.055, dy: 0.20, w: 0.86, h: 0.77, r: -0.5 },
]

/* Natural fan of the peeking prints tucked inside the pocket */
const STACK = [
  { dx: -0.11, dy: 0.025, r: -6.2 },
  { dx: 0.08, dy: 0.01, r: 4.5 },
  { dx: -0.02, dy: -0.005, r: -2.0 },
  { dx: 0.025, dy: 0.005, r: 1.6 },
]

const SPREAD_R = [-3, 1.6, -1.4, 2.8]

function layoutFor(W: number, H: number, n: number, paged: boolean) {
  const compact = W < (paged ? 620 : 700)
  const book = paged && !compact
  const g = compact ? 16 : W < 1100 ? 40 : 56
  const vp = compact ? 16 : 24
  const cy = (H - vp - HINT_H) / 2
  const areaH = cy * 2 - vp * 2
  const fh = Math.max(
    140,
    Math.round(
      compact
        ? Math.min(areaH / 1.12, (W - g * 2) / 1.06 / ASPECT)
        : book
          ? Math.min(areaH / 1.06, (W / 2 - 16) / ASPECT)
          : Math.min(areaH / 1.24, H * 0.7, (W / 2 - g) / 1.2 / ASPECT),
    ),
  )
  const fw = Math.round(fh * ASPECT)
  const closed = { x: W / 2 - fw / 2, y: cy - fh / 2 }
  const cols = compact || book ? 2 : Math.max(1, n)
  const rows = Math.ceil(Math.max(1, n) / cols)
  const gap = Math.max(12, Math.round(fw * 0.055))
  const turn = Math.sin(((compact ? 1.5 : 3) * Math.PI) / 180) * (PRINT_RATIO / 2)
  const pw = Math.floor(
    Math.min(
      (W - g * 2 - gap * (cols - 1)) / (cols + turn * 2),
      fw * 0.68,
      compact || book ? (fh * (book ? 0.94 : 1.06) - gap * (rows - 1)) / rows / PRINT_RATIO : fw,
    ),
  )
  const ph = Math.round(pw * PRINT_RATIO)
  const closedScale = Math.max(1, (fw * 0.6) / Math.max(1, pw))
  const cards = []
  for (let i = 0; i < n; i++) {
    const c = i % cols
    const r = Math.floor(i / cols)
    const inRow = Math.min(cols, n - r * cols)
    cards.push({
      x: W / 2 + (book ? fw * 0.46 : 0) + (c - (inRow - 1) / 2) * (pw + gap),
      y: cy + (r - (rows - 1) / 2) * (ph + gap),
      r: compact ? SPREAD_R[i % 4] * 0.5 : SPREAD_R[i % 4],
    })
  }
  const bcW = fw * (compact ? 0.21 : 0.23)
  const jaw = { x: closed.x + fw - (bcW * 8) / 120, y: closed.y + fh * 0.58 }
  const hintTop = H - vp - HINT_H
  const rest = compact
    ? { x: W / 2 + fw * 0.3, y: closed.y + fh + (hintTop - closed.y - fh) * 0.52, r: -16 }
    : { x: jaw.x + fw * 0.42 + bcW * 0.9, y: closed.y + fh * 0.94, r: 18 }
  const via = compact
    ? { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 }
    : { x: jaw.x + (rest.x - jaw.x) * 0.85, y: jaw.y }
  return {
    W,
    H,
    compact,
    g,
    vp,
    cy,
    fw,
    fh,
    closed,
    pw,
    ph,
    closedScale,
    gap,
    cards,
    n,
    bcW,
    jaw,
    rest,
    via,
  }
}

type Layout = ReturnType<typeof layoutFor>
type Motion = { cover: number; vc: number; clip: number; vk: number; prints: number[]; vp: number[] }

function restState(n: number, open: boolean): Motion {
  const v = open ? 1 : 0
  return {
    cover: v,
    vc: 0,
    clip: v,
    vk: 0,
    prints: Array.from({ length: n }, () => v),
    vp: Array.from({ length: n }, () => 0),
  }
}

function step(S: Motion, open: boolean, ms: number) {
  const n = S.prints.length
  let left = Math.min(ms, 100) / 1000
  while (left > 1e-6) {
    const dt = Math.min(left, 0.008)
    left -= dt
    const clipTo = open || S.cover > 0.02 ? 1 : 0
    S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt
    S.clip += S.vk * dt
    let home = true
    for (let i = 0; i < n; i++) if (S.prints[i] > 0.06) home = false
    const coverTo = open ? (S.clip > 0.4 || S.cover > 0.001 ? 1.07 : -0.07) : home ? -0.07 : 1.07
    S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt
    S.cover += S.vc * dt
    if (S.cover > 1) {
      S.cover = 1
      S.vc = S.vc > 0.3 ? -S.vc * 0.3 : 0
    } else if (S.cover < 0) {
      S.cover = 0
      S.vc = S.vc < -0.3 ? -S.vc * 0.24 : 0
    }
    for (let i = 0; i < n; i++) {
      const p = S.prints[i]
      const to = open
        ? (S.cover > 0.56 && (i === n - 1 || S.prints[i + 1] > 0.2)) || p > 0.02
          ? 1
          : 0
        : i === 0 || S.prints[i - 1] < 0.8 || p < 0.98
          ? 0
          : 1
      S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt
      S.prints[i] = p + S.vp[i] * dt
    }
  }
  const goal = open ? 1 : 0
  let still =
    Math.abs(S.clip - goal) < 0.002 &&
    Math.abs(S.vk) < 0.02 &&
    S.cover === goal &&
    S.vc === 0
  for (let i = 0; i < n; i++)
    if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) still = false
  if (still) {
    S.clip = goal
    S.vk = 0
    for (let i = 0; i < n; i++) {
      S.prints[i] = goal
      S.vp[i] = 0
    }
  }
  return still
}

function pose(L: Layout, S: Motion, lift: number) {
  const angle = clamp01(S.cover) * 180
  const cos = Math.cos((angle * Math.PI) / 180)
  const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos)
  const bx = L.W / 2 - (leftEdge + L.fw) / 2
  const by = L.closed.y
  const prints = []
  for (let i = 0; i < L.n; i++) {
    const k = STACK[i % 4]
    const p = S.prints[i]
    const pc = clamp01(p)
    const sc = L.closedScale + (1 - L.closedScale) * p
    const hx = bx + L.fw * (0.52 + k.dx)
    const hy =
      by +
      L.fh * (0.165 + k.dy + i * 0.008) +
      (L.ph * sc) / 2 -
      lift * (1 - clamp01(S.cover * 6)) * (0.065 + 0.01 * i) * L.fh
    const c = L.cards[i]
    const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1)
    prints.push({
      x: hx + (c.x - hx) * p,
      y: hy + (c.y - hy) * p,
      r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI),
      sc,
      p,
    })
  }
  const u = clamp01(S.clip)
  const t = 1 - u
  const jx = t * t * L.jaw.x + 2 * t * u * L.via.x + u * u * L.rest.x
  const jy = t * t * L.jaw.y + 2 * t * u * L.via.y + u * u * L.rest.y
  return {
    bx,
    by,
    angle,
    front: angle < 90,
    flash: Math.sin((angle * Math.PI) / 180) * 0.22,
    clip: { x: jx, y: jy, r: L.rest.r * u },
    prints,
  }
}
// #endregion

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")"

const CSS =
  ".ffl-root{position:relative;overflow:hidden;width:100%;background:var(--ffl-bg);color:#f7f2ea;font-family:'Plus Jakarta Sans',ui-sans-serif,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;isolation:isolate;transition:height .45s cubic-bezier(.2,.8,.2,1);scroll-margin-top:76px}" +
  ".ffl-root img{max-width:none}" +
  ".ffl-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(54% 48% at 50% 46%,rgba(255,255,255,.07),transparent 74%)}" +
  ".ffl-rig{position:absolute;inset:0;perspective:1900px}" +
  ".ffl-shell{position:absolute;left:0;top:0;perspective:2600px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  ".ffl-back-wrap{position:absolute;inset:0;z-index:1;filter:drop-shadow(0 28px 50px rgba(0,0,0,.78))}" +
  ".ffl-back{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,rgba(255,255,255,.32),rgba(246,247,250,.18) 44%,rgba(255,255,255,.26));-webkit-backdrop-filter:blur(16px) saturate(1.2);backdrop-filter:blur(16px) saturate(1.2)}" +
  ".ffl-rim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}" +
  ".ffl-paper{position:absolute;z-index:1;border-radius:10px;background:linear-gradient(180deg,#ffffff,#eceef2);box-shadow:0 0 0 1px rgba(23,18,15,.1),0 6px 16px -8px rgba(0,0,0,.4)}" +
  ".ffl-ruled:after{content:'';position:absolute;inset:10% 11% 14%;background:repeating-linear-gradient(180deg,transparent 0 3.2%,rgba(23,18,15,.07) 3.2% 3.5%)}" +
  ".ffl-sheet{position:absolute;left:0;top:0;z-index:2}" +
  ".ffl-sheet-btn{position:relative;display:block;width:100%;height:100%;padding:0;border:0;background:transparent;text-align:left;color:inherit;cursor:pointer}" +
  ".ffl-in{position:absolute;inset:0;display:flex;flex-direction:column;padding:var(--ffl-m);background:var(--ffl-paper);border-radius:10px;box-shadow:0 0 0 1px rgba(23,18,15,.14),0 14px 28px -10px rgba(0,0,0,.65);transition:transform .38s cubic-bezier(.2,.8,.2,1),box-shadow .38s}" +
  ".ffl-photo{position:relative;flex:1 1 0;min-height:0;overflow:hidden;border-radius:6px;background:#1b1b1b}" +
  ".ffl-photo img{position:absolute;inset:0;width:100%;height:100%;display:block;transition:transform .5s cubic-bezier(.16,1,.3,1)}" +
  ".ffl-cap{flex:none;display:grid;grid-template-columns:1fr auto;column-gap:8px;row-gap:3px;align-items:baseline;padding-top:var(--ffl-m);color:#17120f;font-size:var(--ffl-c);line-height:1.25}" +
  ".ffl-name{font-family:'Playfair Display',Georgia,serif;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ffl-code{font-size:.74em;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#a1123f;white-space:nowrap}" +
  ".ffl-det{grid-column:1 / -1;font-size:.82em;color:#5c4d45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ffl-open .ffl-sheet-btn:hover .ffl-in,.ffl-open .ffl-sheet-btn:focus-visible .ffl-in{transform:translateY(-10px);box-shadow:0 0 0 1px rgba(255,255,255,.7),0 28px 46px -14px rgba(0,0,0,.78)}" +
  ".ffl-open .ffl-sheet-btn:hover .ffl-photo img{transform:scale(1.04)}" +
  ".ffl-cover{position:absolute;z-index:3;top:0;bottom:0;right:0;filter:drop-shadow(0 18px 34px rgba(0,0,0,.38))}" +
  ".ffl-pocket{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,rgba(255,255,255,.36) 0%,rgba(246,247,250,.76) 44%,rgba(255,255,255,.92) 78%,rgba(255,255,255,.96) 100%);-webkit-backdrop-filter:blur(22px) saturate(1.25);backdrop-filter:blur(22px) saturate(1.25)}" +
  ".ffl-pocket:before{content:'';position:absolute;inset:0;background-image:NOISE_URL;opacity:.07;mix-blend-mode:soft-light;pointer-events:none}" +
  ".ffl-sheen{position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 22%,rgba(255,255,255,var(--ffl-fl)) 50%,transparent 78%),radial-gradient(60% 46% at var(--ffl-lx) var(--ffl-ly),rgba(255,255,255,.52),rgba(255,255,255,.14) 46%,transparent 70%)}" +
  ".ffl-face{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:space-between;gap:8%;padding:44% 8.5% 8% 7.5%}" +
  ".ffl-meta{min-width:0;display:flex;flex-direction:column;gap:4px}" +
  ".ffl-title{margin:0;font-family:'Playfair Display',Georgia,serif;font-size:var(--ffl-t);font-weight:600;letter-spacing:-.015em;line-height:1.12;color:#17120f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ffl-count{margin:0;font-size:var(--ffl-s);font-weight:500;letter-spacing:.02em;line-height:1.2;color:rgba(23,18,15,.65);font-variant-numeric:tabular-nums}" +
  ".ffl-logo{height:var(--ffl-l);width:auto;flex:none;object-fit:contain;opacity:.92;pointer-events:none}" +
  ".ffl-spine{position:absolute;z-index:4;left:0;top:27%;bottom:0;border-radius:14px 0 0 14px;pointer-events:none;background:linear-gradient(90deg,rgba(255,255,255,.88),rgba(232,235,241,.72) 45%,rgba(255,255,255,.84));box-shadow:inset 1px 0 0 rgba(255,255,255,.95),-6px 0 18px -8px rgba(255,255,255,.28)}" +
  ".ffl-pclip{position:absolute;left:5.2%;overflow:visible;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}" +
  ".ffl-bclip{position:absolute;z-index:9;left:0;top:0;overflow:visible;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.5))}" +
  ".ffl-open .ffl-sheet-btn[aria-pressed=true] .ffl-in{outline:3px solid #c8184f;outline-offset:2px}" +
  ".ffl-page{position:absolute;z-index:5;left:-88%;width:85%;display:flex;align-items:center;pointer-events:none;animation:ffl-page-in .45s ease-out .75s both}" +
  ".ffl-page>*{width:100%;min-height:var(--ffl-pmin);max-height:100%;pointer-events:auto;cursor:auto}" +
  ".ffl-page-below{position:relative;margin-top:-8px;animation:ffl-page-in .45s ease-out .5s both}" +
  "@keyframes ffl-page-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
  ".ffl-hint{position:absolute;left:0;right:0;margin:0 auto;width:max-content;min-height:40px;display:inline-flex;align-items:center;gap:.65em;padding:0 18px;border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.09);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);cursor:pointer;color:#f7f2ea;font:inherit;font-size:11px;font-weight:600;line-height:1;letter-spacing:.16em;text-transform:uppercase;border-radius:999px;transition:color .2s,border-color .2s,background-color .2s}" +
  ".ffl-hint:hover{background:#ffffff;color:#17120f;border-color:#ffffff}" +
  ".ffl-hint:focus-visible{outline:2px solid #ffffff;outline-offset:2px}" +
  "@media (prefers-reduced-motion:reduce){.ffl-page,.ffl-page-below{animation:none}.ffl-in,.ffl-hint,.ffl-photo img{transition:none}.ffl-open .ffl-sheet-btn:hover .ffl-in{transform:none}.ffl-open .ffl-sheet-btn:hover .ffl-photo img{transform:none}}"

const STYLE = CSS.replace("NOISE_URL", NOISE)

export function FrostedFolderLookbook({
  title = "Agency Brief",
  noun = "lookbook",
  logoSrc = "",
  logoAlt = "Model Grid",
  sheets = [],
  page,
  paper = "#fffdf9",
  background = "transparent",
  defaultOpen = false,
  open: controlledOpen,
  autoOpenInView = false,
  onOpenChange,
  activeSheet,
  onSheetClick,
  height = "clamp(540px, 76svh, 760px)",
  className,
}: FrostedFolderLookbookProps) {
  const initialOpen = controlledOpen !== undefined ? controlledOpen : defaultOpen
  const list = React.useMemo(() => sheets.slice(0, 4), [sheets])
  const n = list.length
  const paged = Boolean(page)
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const backClipId = uid + "-bclip"
  const frontClipId = uid + "-fclip"

  const [open, setOpen] = React.useState(initialOpen)
  const [L, setL] = React.useState(null as Layout | null)
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const shellRef = React.useRef(null as HTMLDivElement | null)
  const coverRef = React.useRef(null as HTMLDivElement | null)
  const faceRef = React.useRef(null as HTMLDivElement | null)
  const bclipRef = React.useRef(null as SVGSVGElement | null)
  const sheetRefs = React.useRef([] as (HTMLDivElement | null)[])
  const gradRef = React.useRef(null as SVGLinearGradientElement | null)
  const glossRef = React.useRef(null as SVGRectElement | null)
  const autoOpenedRef = React.useRef(false)

  const m = React.useRef({
    L: null as Layout | null,
    S: restState(n, initialOpen),
    open: initialOpen,
    raf: 0,
    last: 0,
    reduced: false,
    mx: 0,
    my: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    hover: 0,
    lift: 0,
    vl: 0,
  })

  const paint = React.useCallback(() => {
    const s = m.current
    const lay = s.L
    const shell = shellRef.current
    const cover = coverRef.current
    if (!lay || !shell || !cover) return
    const P = pose(lay, s.S, s.lift)
    const amp = 10 - 7.5 * (P.angle / 180)
    shell.style.transformOrigin =
      (lay.W / 2 - P.bx).toFixed(1) + "px " + (lay.cy - P.by).toFixed(1) + "px"
    shell.style.transform =
      "translate3d(" +
      P.bx.toFixed(2) +
      "px," +
      P.by.toFixed(2) +
      "px,0) rotateX(" +
      (-s.ty * amp).toFixed(3) +
      "deg) rotateY(" +
      (s.tx * amp).toFixed(3) +
      "deg)"
    shell.style.setProperty("--ffl-lx", (50 + s.tx * 40).toFixed(1) + "%")
    shell.style.setProperty("--ffl-ly", (38 + s.ty * 34).toFixed(1) + "%")
    shell.style.setProperty("--ffl-fl", P.flash.toFixed(3))
    cover.style.transform = "rotateY(" + (-P.angle).toFixed(2) + "deg)"
    if (faceRef.current) faceRef.current.style.opacity = P.front ? "1" : "0"
    for (let i = 0; i < P.prints.length; i++) {
      const el = sheetRefs.current[i]
      if (!el) continue
      const q = P.prints[i]
      const deep = (1 - Math.max(0, Math.min(1, q.p))) * lay.fw * 0.007 * (1 + i * 0.2)
      el.style.transform =
        "translate3d(" +
        (q.x - lay.pw / 2 - P.bx - s.tx * deep).toFixed(2) +
        "px," +
        (q.y - lay.ph / 2 - P.by - s.ty * deep).toFixed(2) +
        "px,0) rotate(" +
        q.r.toFixed(3) +
        "deg) scale(" +
        q.sc.toFixed(4) +
        ")"
      el.style.zIndex = P.front ? "2" : "6"
    }
    const bc = bclipRef.current
    if (bc)
      bc.style.transform =
        "translate3d(" +
        (P.clip.x - lay.jaw.x - (P.bx - lay.closed.x)).toFixed(2) +
        "px," +
        (P.clip.y - lay.jaw.y).toFixed(2) +
        "px,0) rotate(" +
        P.clip.r.toFixed(2) +
        "deg)"
    if (gradRef.current)
      gradRef.current.setAttribute(
        "gradientTransform",
        "rotate(" + (18 + s.tx * 50 + s.ty * 24).toFixed(1) + " .5 .5)",
      )
    if (glossRef.current) glossRef.current.setAttribute("x", (86 + s.tx * 9).toFixed(1))
  }, [])

  const kick = React.useCallback(() => {
    const s = m.current
    if (s.raf) return
    s.last = 0
    const tick = () => {
      const now = performance.now()
      const dt = s.last ? Math.min(100, now - s.last) : 16
      s.last = now
      let still = true
      if (s.reduced) {
        s.S = restState(s.S.prints.length, s.open)
        s.tx = s.ty = s.vx = s.vy = s.lift = s.vl = 0
      } else {
        still = step(s.S, s.open, dt)
        let left = dt / 1000
        while (left > 1e-6) {
          const h = Math.min(left, 0.008)
          left -= h
          s.vx += ((s.mx - s.tx) * 58 - s.vx * 12.2) * h
          s.tx += s.vx * h
          s.vy += ((s.my - s.ty) * 58 - s.vy * 12.2) * h
          s.ty += s.vy * h
          s.vl += ((s.hover - s.lift) * 125 - s.vl * 14.5) * h
          s.lift += s.vl * h
        }
        if (
          Math.abs(s.mx - s.tx) > 0.002 ||
          Math.abs(s.my - s.ty) > 0.002 ||
          Math.abs(s.vx) > 0.01 ||
          Math.abs(s.vy) > 0.01
        )
          still = false
        if (Math.abs(s.hover - s.lift) > 0.003 || Math.abs(s.vl) > 0.01) still = false
      }
      paint()
      s.raf = still ? 0 : requestAnimationFrame(tick)
    }
    s.raf = requestAnimationFrame(tick)
  }, [paint])

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    m.current.reduced = mq.matches
    if (mq.matches && autoOpenInView) {
      m.current.open = true
      m.current.S = restState(n, true)
      setOpen(true)
    }
    const onMq = () => {
      m.current.reduced = mq.matches
      kick()
    }
    mq.addEventListener("change", onMq)
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect
      if (r.width < 10 || r.height < 10) return
      const lay = layoutFor(r.width, r.height, n, paged)
      m.current.L = lay
      if (m.current.S.prints.length !== n) m.current.S = restState(n, m.current.open)
      setL(lay)
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      mq.removeEventListener("change", onMq)
      cancelAnimationFrame(m.current.raf)
      m.current.raf = 0
    }
  }, [n, paged, kick, autoOpenInView])

  React.useLayoutEffect(() => {
    paint()
  }, [L, paint])

  const applyOpenState = React.useCallback(
    (to: boolean) => {
      const s = m.current
      if (to === s.open) return
      s.open = to
      if (to) s.hover = 0
      setOpen(to)
      kick()
      const root = rootRef.current
      if (root && s.L && (to || s.L.compact)) {
        window.setTimeout(() => root.scrollIntoView({ behavior: "smooth", block: "start" }), 120)
      }
    },
    [kick],
  )

  const toggle = React.useCallback(
    (next?: boolean) => {
      const s = m.current
      const to = next === undefined ? !s.open : next
      if (to === s.open) return
      if (controlledOpen === undefined) {
        applyOpenState(to)
      }
      if (onOpenChange) onOpenChange(to)
    },
    [controlledOpen, applyOpenState, onOpenChange],
  )

  React.useEffect(() => {
    if (controlledOpen === undefined) return
    applyOpenState(controlledOpen)
  }, [controlledOpen, applyOpenState])

  React.useEffect(() => {
    if (!autoOpenInView || autoOpenedRef.current) return
    const el = rootRef.current
    if (!el) return
    let timer = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.28)) {
          autoOpenedRef.current = true
          timer = window.setTimeout(() => toggle(true), 220)
          io.disconnect()
        }
      },
      { threshold: 0.28 },
    )
    io.observe(el)
    return () => {
      window.clearTimeout(timer)
      io.disconnect()
    }
  }, [autoOpenInView, toggle])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, toggle])

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = m.current
    if (e.pointerType !== "mouse" || s.reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    s.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    s.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    kick()
  }

  const onPointerLeave = () => {
    const s = m.current
    s.mx = s.my = 0
    s.hover = 0
    kick()
  }

  const onHover = (v: number) => (e: React.PointerEvent) => {
    const s = m.current
    if (e.pointerType !== "mouse" || s.reduced) return
    s.hover = s.open ? 0 : v
    kick()
  }

  const fw = L ? L.fw : 0
  const fh = L ? L.fh : 0
  const pw = L ? L.pw : 0
  const vars = {
    height,
    "--ffl-bg": background,
    "--ffl-paper": paper,
    "--ffl-lx": "50%",
    "--ffl-ly": "38%",
    "--ffl-fl": "0",
    "--ffl-t": Math.max(17, Math.min(24, fw * 0.068)).toFixed(1) + "px",
    "--ffl-s": Math.max(11, Math.min(13, fw * 0.036)).toFixed(1) + "px",
    "--ffl-l": Math.max(26, Math.min(38, fh * 0.115)).toFixed(1) + "px",
    "--ffl-m": Math.max(6, Math.round(pw * 0.044)) + "px",
    "--ffl-c": Math.max(11, Math.min(14, pw * 0.065)).toFixed(1) + "px",
  } as React.CSSProperties

  const pcH = Math.max(28, fh * 0.145)
  const bcW = L ? L.bcW : 60

  return (
    <>
    <div
      ref={rootRef}
      className={"ffl-root" + (open ? " ffl-open" : "") + (className ? " " + className : "")}
      style={vars}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={(e) => {
        if (open && !(e.target as HTMLElement).closest(".ffl-sheet,.ffl-hint,.ffl-shell"))
          toggle(false)
      }}
    >
      <style>{STYLE}</style>

      {/* Shared SVG clipPaths for the tabbed back shell and curved front glass pocket */}
      <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
        <defs>
          <clipPath id={backClipId} clipPathUnits="objectBoundingBox">
            <path d={BACK_PATH} />
          </clipPath>
          <clipPath id={frontClipId} clipPathUnits="objectBoundingBox">
            <path d={FRONT_PATH} />
          </clipPath>
        </defs>
      </svg>

      <div className="ffl-glow" aria-hidden="true" />
      <div className="ffl-rig">
        <div
          ref={shellRef}
          className="ffl-shell"
          style={{ width: fw, height: fh, visibility: L ? "visible" : "hidden" }}
          onPointerEnter={onHover(1)}
          onPointerLeave={onHover(0)}
          onClick={(e) => {
            if (!(e.target as HTMLElement).closest(".ffl-sheet,.ffl-page")) toggle()
          }}
        >
          {/* Back frosted white glass shell with top-right raised folder tab */}
          <div className="ffl-back-wrap" aria-hidden="true">
            <div className="ffl-back" style={{ clipPath: "url(#" + backClipId + ")" }}>
              {PAPER.map((p, i) => (
                <div
                  key={i}
                  className={"ffl-paper" + (i === 1 ? " ffl-ruled" : "")}
                  style={{
                    left: p.dx * 100 + "%",
                    top: p.dy * 100 + "%",
                    width: p.w * 100 + "%",
                    height: p.h * 100 + "%",
                    transform: "rotate(" + p.r + "deg)",
                  }}
                />
              ))}
            </div>
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="ffl-rim" aria-hidden="true">
              <path d={BACK_PATH} fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="0.006" />
            </svg>
          </div>

          {/* 4 Peeking & Fanned Model Grid Prints */}
          {list.map((sh, i) => (
            <div
              key={sh.id ?? i}
              ref={(el) => {
                sheetRefs.current[i] = el
              }}
              className="ffl-sheet"
              style={{ width: L ? L.pw : 0, height: L ? L.ph : 0 }}
            >
              <button
                type="button"
                className="ffl-sheet-btn"
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
                aria-pressed={activeSheet === undefined ? undefined : activeSheet === i}
                aria-label={open ? `Inspect ${sh.title}` : undefined}
                onClick={(e) => {
                  e.stopPropagation()
                  if (open && onSheetClick) {
                    onSheetClick(sh, i, e.currentTarget.getBoundingClientRect())
                  } else {
                    toggle()
                  }
                }}
              >
                <div className="ffl-in">
                  <div className="ffl-photo" style={{ background: sh.surfaceBg || "#1b1b1b" }}>
                    <img
                      src={sh.image}
                      alt={sh.alt ?? sh.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      loading="lazy"
                      style={{
                        objectFit: sh.isGraphicCard ? "contain" : "cover",
                        objectPosition: sh.isGraphicCard ? "50% 50%" : "50% 20%",
                      }}
                    />
                  </div>
                  <div className="ffl-cap">
                    <span className="ffl-name">{sh.title}</span>
                    {sh.code ? <span className="ffl-code">{sh.code}</span> : <span />}
                    {sh.detail ? <span className="ffl-det">{sh.detail}</span> : null}
                  </div>
                </div>
              </button>
            </div>
          ))}

          {/* Swinging Milky-White Glass Front Pocket Cover */}
          <div
            ref={coverRef}
            className="ffl-cover"
            style={{ left: SPINE * 100 + "%", transformOrigin: "0 50%" }}
          >
            <div className="ffl-pocket" style={{ clipPath: "url(#" + frontClipId + ")" }}>
              <div className="ffl-sheen" aria-hidden="true" />
              <div ref={faceRef} className="ffl-face">
                <div className="ffl-meta">
                  <h3 className="ffl-title">{title}</h3>
                  <p className="ffl-count">{n} {n === 1 ? "model" : "models"}</p>
                </div>
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={logoAlt}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="ffl-logo"
                  />
                ) : null}
              </div>
            </div>

            <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="ffl-rim" aria-hidden="true">
              <path d={FRONT_PATH} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="0.007" />
            </svg>

            <svg
              className="ffl-pclip"
              viewBox="0 0 24 94"
              width={pcH * (24 / 94)}
              height={pcH}
              style={{ top: fh * 0.21 }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  ref={gradRef}
                  id={uid + "p"}
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                  gradientTransform="rotate(18 .5 .5)"
                >
                  <stop offset="0" stopColor="#7d848d" />
                  <stop offset=".3" stopColor="#ffffff" />
                  <stop offset=".5" stopColor="#636972" />
                  <stop offset=".72" stopColor="#f0f2f5" />
                  <stop offset="1" stopColor="#555b63" />
                </linearGradient>
              </defs>
              <path
                d="M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30"
                fill="none"
                stroke={"url(#" + uid + "p)"}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {open && page && L && !L.compact ? (
            // The page may stand taller than a small folder, but stays clear of the button.
            <div
              className="ffl-page"
              style={{ top: fh / 2 - L.cy + 12, height: L.cy * 2 - 24, "--ffl-pmin": Math.round(fh * 0.94) + "px" } as React.CSSProperties}
            >
              {page}
            </div>
          ) : null}

          <div className="ffl-spine" style={{ width: SPINE * 100 + "%" }} aria-hidden="true" />

          <svg
            ref={bclipRef}
            className="ffl-bclip"
            viewBox="0 0 120 64"
            width={bcW}
            height={bcW * (64 / 120)}
            style={{
              marginLeft: fw - bcW * (104 / 120),
              marginTop: fh * 0.58 - bcW * (32 / 120),
              transformOrigin: "80% 50%",
            }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={uid + "w"} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#faf5f7" />
                <stop offset=".5" stopColor="#99858c" />
                <stop offset="1" stopColor="#ebe1e4" />
              </linearGradient>
              <linearGradient id={uid + "b"} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2f2729" />
                <stop offset=".35" stopColor="#110d0f" />
                <stop offset="1" stopColor="#221b1d" />
              </linearGradient>
              <linearGradient id={uid + "g"} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset=".5" stopColor="#ffffff" stopOpacity=".5" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <clipPath id={uid + "k"}>
                <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" />
              </clipPath>
            </defs>
            <path
              d="M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49"
              fill="none"
              stroke={"url(#" + uid + "w)"}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" fill={"url(#" + uid + "b)"} />
            <g clipPath={"url(#" + uid + "k)"}>
              <rect ref={glossRef} x="86" y="5" width="9" height="54" fill={"url(#" + uid + "g)"} />
            </g>
            <path d="M76 5v54" stroke="#45393d" strokeWidth="1.4" />
          </svg>
        </div>
      </div>

      <button
        type="button"
        className="ffl-hint"
        style={{ bottom: L ? L.vp : 16 }}
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
      >
        {open ? "Close" : "Open"} {noun}
      </button>
    </div>
    {open && page && L && L.compact ? <div className="ffl-page-below">{page}</div> : null}
    </>
  )
}

export default FrostedFolderLookbook
