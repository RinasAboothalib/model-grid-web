"use client"

import Link from "next/link"
import { useRef } from "react"

const ACTIONS = [
  { label: "Book a shoot", hint: "Pick people, day and time", href: "/staff/calendar?book=1", icon: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 12v6M9 15h6" },
  { label: "Add model", hint: "Create a profile yourself", href: "/staff/add", icon: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6" },
  { label: "Review sign-ups", hint: "Approve or reject", href: "/staff?tab=signups", icon: "M4 12l5 5L20 6" },
  { label: "Booking requests", hint: "Reply to clients", href: "/staff?tab=bookings", icon: "M4 6h16v12H4zM4 7l8 6 8-6" },
]

/** "+ New": the page blurs and four cards rise in. The browser's popover handles Esc, focus and clicks outside. */
export default function QuickActions() {
  const menu = useRef<HTMLDivElement>(null)
  return (
    <>
      <button type="button" popoverTarget="quick-actions" className="hidden min-h-[44px] shrink-0 items-center gap-2 rounded-xl st-btn-dark lg:flex px-5 text-sm font-medium text-cream">
        <span aria-hidden="true" className="text-lg leading-none">+</span> New
      </button>
      <div ref={menu} id="quick-actions" popover="auto" role="group" aria-label="Quick actions" className="quick-actions m-auto w-[min(92vw,46rem)] overflow-visible bg-transparent">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {ACTIONS.map((action, i) => (
            <Link key={action.href} href={action.href} onClick={() => menu.current?.hidePopover()} style={{ "--i": i } as React.CSSProperties} className="quick-card flex min-h-[11rem] flex-col justify-between rounded-2xl p-4 text-ink">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mag text-paper">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={action.icon} />
                </svg>
              </span>
              <span>
                <span className="block font-medium">{action.label}</span>
                <span className="block text-xs text-char/75">{action.hint}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
