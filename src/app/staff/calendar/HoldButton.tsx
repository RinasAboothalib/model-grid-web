"use client"

import { useEffect, useRef, useState } from "react"

const HOLD_MS = 1500

/** Only fires after being held down, so a stray tap can't cancel anything. */
export default function HoldButton({ label, onHeld }: { label: string; onHeld: () => void }) {
  const [holding, setHolding] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const stop = () => {
    clearTimeout(timer.current)
    setHolding(false)
  }
  const start = () => {
    stop()
    setHolding(true)
    timer.current = setTimeout(() => {
      setHolding(false)
      onHeld()
    }, HOLD_MS)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const key = (k: string) => k === "Enter" || k === " "

  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!key(e.key)) return
        e.preventDefault()
        if (!e.repeat) start()
      }}
      onKeyUp={(e) => key(e.key) && stop()}
      // Screen readers click without pressing, so they get asked instead.
      onClick={(e) => e.detail === 0 && window.confirm(`${label}?`) && onHeld()}
      className="relative min-h-[48px] w-full touch-none select-none overflow-hidden rounded-full border border-mag font-semibold text-mag"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-mag/25"
        style={{ width: holding ? "100%" : 0, transition: holding ? `width ${HOLD_MS}ms linear` : "none" }}
      />
      <span className="relative">Hold to {label.toLowerCase()}</span>
    </button>
  )
}
