import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export function useReducedMotion() {
  const [reduced, setReduced] = React.useState(() =>
    typeof window !== "undefined" && !!window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  )

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  return reduced
}

interface SmoothScrollContextValue {
  stopScroll: () => void
  startScroll: () => void
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void
}

const SmoothScrollContext = React.createContext<SmoothScrollContextValue>({
  stopScroll: () => undefined,
  startScroll: () => undefined,
  scrollTo: () => undefined,
})

export function useSmoothScroll() {
  return React.useContext(SmoothScrollContext)
}

/**
 * Syncs Lenis inertial wheel scrolling (lerp: 0.11) with GSAP's ticker & ScrollTrigger,
 * matching the liquid scroll responsiveness of acetle.vercel.app.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = React.useRef<Lenis | null>(null)
  const reduced = useReducedMotion()

  React.useEffect(() => {
    if (reduced) {
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      lerp: 0.068,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
      smoothWheel: true,
      autoRaf: false,
      anchors: true,
    })
    lenisRef.current = lenis

    const onScroll = () => ScrollTrigger.update()
    lenis.on("scroll", onScroll)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener("load", onLoad)
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350)

    return () => {
      window.clearTimeout(refreshTimer)
      window.removeEventListener("load", onLoad)
      gsap.ticker.remove(update)
      lenis.off("scroll", onScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reduced])

  const value = React.useMemo<SmoothScrollContextValue>(
    () => ({
      stopScroll: () => lenisRef.current?.stop(),
      startScroll: () => lenisRef.current?.start(),
      scrollTo: (target, offset = 0) => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset })
        } else if (typeof target === "string") {
          const el = document.querySelector(target)
          el?.scrollIntoView({ behavior: "auto" })
        } else if (typeof target === "number") {
          window.scrollTo(0, target)
        } else {
          target.scrollIntoView({ behavior: "auto" })
        }
      },
    }),
    [],
  )

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
}

export function useReveal(threshold = 0.14) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = React.useState(false)
  const reduced = useReducedMotion()

  React.useEffect(() => {
    if (reduced) {
      setVisible(true)
      return
    }
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            io.disconnect()
            break
          }
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced, threshold])

  return { ref, visible: reduced || visible }
}

type ParallaxSubscriber = {
  container: HTMLElement
  target: HTMLElement
  rangePx: number
  scaleBoost: number
  cur: number
}

const subscribers = new Set<ParallaxSubscriber>()
let rafId = 0
let lastTime = 0
let listenersAttached = false

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v
}

function stepParallax(now: number) {
  const dt = lastTime ? Math.min(64, now - lastTime) : 16
  lastTime = now
  const alpha = 1 - Math.exp(-dt / 130)
  const vh = window.innerHeight || 900
  let anyActive = false

  subscribers.forEach((sub) => {
    const rect = sub.container.getBoundingClientRect()
    if (rect.bottom < -120 || rect.top > vh + 120) return
    const centerProgress = clamp((vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.65), -1, 1)
    const goal = centerProgress * sub.rangePx
    sub.cur += (goal - sub.cur) * alpha
    if (Math.abs(goal - sub.cur) > 0.05) anyActive = true
    else sub.cur = goal

    sub.target.style.transform = `translate3d(0, ${sub.cur.toFixed(2)}px, 0) scale(${sub.scaleBoost})`
  })

  if (anyActive) {
    rafId = requestAnimationFrame(stepParallax)
  } else {
    rafId = 0
  }
}

function wakeParallax() {
  if (!rafId && subscribers.size > 0) {
    lastTime = performance.now()
    rafId = requestAnimationFrame(stepParallax)
  }
}

function attachGlobalListeners() {
  if (listenersAttached || typeof window === "undefined") return
  listenersAttached = true
  window.addEventListener("scroll", wakeParallax, { passive: true })
  window.addEventListener("resize", wakeParallax, { passive: true })
}

export function useDampedParallax(
  containerRef: React.RefObject<HTMLElement | null>,
  targetRef: React.RefObject<HTMLElement | null>,
  rangePx = 18,
  scaleBoost = 1.07,
) {
  const reduced = useReducedMotion()

  React.useEffect(() => {
    const container = containerRef.current
    const target = targetRef.current
    if (!container || !target) return

    if (reduced) {
      target.style.transform = "none"
      return
    }

    attachGlobalListeners()
    const sub: ParallaxSubscriber = {
      container,
      target,
      rangePx,
      scaleBoost,
      cur: 0,
    }
    subscribers.add(sub)
    wakeParallax()

    return () => {
      subscribers.delete(sub)
      if (subscribers.size === 0 && rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }
  }, [containerRef, targetRef, rangePx, scaleBoost, reduced])
}

export interface FlowStop {
  id: string
  bg: string
  fg: string
  muted: string
  subtle: string
  accent: string
  border: string
  dotOpacity: number
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Continuously interpolates root CSS theme variables (--flow-bg, --flow-fg, etc.)
 * as [data-flow-stop] sections glide through the viewport so page colors flow
 * seamlessly without hard section divisions.
 */
export function useScrollColorFlow(
  rootRef: React.RefObject<HTMLElement | null>,
  stops: FlowStop[],
) {
  React.useEffect(() => {
    const container = rootRef.current
    if (!container || stops.length === 0 || typeof window === "undefined") return

    const htmlStyle = document.documentElement.style
    let raf = 0
    let lastTs = 0
    const curRaw = new Float32Array(Math.max(0, stops.length - 1))

    const applyStop = (state: {
      bg: string
      fg: string
      muted: string
      subtle: string
      accent: string
      border: string
      dotOpacity: number
    }) => {
      htmlStyle.setProperty("--flow-bg", state.bg)
      htmlStyle.setProperty("--flow-fg", state.fg)
      htmlStyle.setProperty("--flow-muted", state.muted)
      htmlStyle.setProperty("--flow-subtle", state.subtle)
      htmlStyle.setProperty("--flow-accent", state.accent)
      htmlStyle.setProperty("--flow-border", state.border)
      htmlStyle.setProperty("--flow-dot-opacity", state.dotOpacity.toFixed(3))
    }

    const computeTargets = () => {
      const vh = window.innerHeight || 900
      const startY = vh * 1.06
      const endY = vh * 0.14
      const span = Math.max(160, startY - endY)
      return stops.slice(1).map((stop) => {
        const el = container.querySelector<HTMLElement>(`[data-flow-stop="${stop.id}"]`)
        if (!el) return 0
        const top = el.getBoundingClientRect().top
        return clamp((startY - top) / span, 0, 1)
      })
    }

    const renderFromWeights = (weights: ArrayLike<number>) => {
      let bg = stops[0].bg
      let fg = stops[0].fg
      let muted = stops[0].muted
      let subtle = stops[0].subtle
      let accent = stops[0].accent
      let border = stops[0].border
      let dotOpacity = stops[0].dotOpacity

      for (let i = 1; i < stops.length; i++) {
        const stop = stops[i]
        const raw = weights[i - 1] ?? 0
        if (raw <= 0.0005) continue

        const bgT = 0.5 - 0.5 * Math.cos(Math.PI * raw)
        const fgT = smoothstep(0.26, 0.74, raw)

        bg = gsap.utils.interpolate(bg, stop.bg, bgT)
        fg = gsap.utils.interpolate(fg, stop.fg, fgT)
        muted = gsap.utils.interpolate(muted, stop.muted, fgT)
        subtle = gsap.utils.interpolate(subtle, stop.subtle, fgT)
        accent = gsap.utils.interpolate(accent, stop.accent, fgT)
        border = gsap.utils.interpolate(border, stop.border, fgT)
        dotOpacity = dotOpacity + (stop.dotOpacity - dotOpacity) * bgT
      }

      applyStop({ bg, fg, muted, subtle, accent, border, dotOpacity })
    }

    const tick = (now: number) => {
      const dt = lastTs ? Math.min(64, now - lastTs) : 16
      lastTs = now
      const alpha = 1 - Math.exp(-dt / 95)
      const targets = computeTargets()
      let settled = true

      for (let i = 0; i < targets.length; i++) {
        const diff = targets[i] - curRaw[i]
        if (Math.abs(diff) > 0.0008) {
          curRaw[i] += diff * alpha
          settled = false
        } else {
          curRaw[i] = targets[i]
        }
      }

      renderFromWeights(curRaw)
      raf = settled ? 0 : requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (!raf) {
        lastTs = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    // Snap initial state cleanly without initial flash
    const init = computeTargets()
    for (let i = 0; i < init.length; i++) curRaw[i] = init[i]
    renderFromWeights(curRaw)

    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule, { passive: true })
    ScrollTrigger.addEventListener("refresh", schedule)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      ScrollTrigger.removeEventListener("refresh", schedule)
    }
  }, [rootRef, stops])
}

