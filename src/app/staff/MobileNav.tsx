"use client"

import { useEffect, useRef, useState } from "react"
import { logout } from "./actions"
import { NAV } from "./nav"
import { NavLink, TabLink } from "./NavLink"

const ITEMS = NAV.flatMap((group) => group.items)
const TABS = ["home", "calendar", "", "models", "bookings"] // the gap is the + button

/** Phones only: a slim top bar with a menu, and an icon bar at the thumb. */
export default function MobileNav({ active }: { active: string }) {
  const menu = useRef<HTMLDivElement>(null)
  // Moves on tap, before the page has loaded.
  const [tapped, setTapped] = useState("")
  const [small, setSmall] = useState(false)
  useEffect(() => setTapped(""), [active])
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setSmall(y > last && y > 40)
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  const current = tapped || active
  const position = TABS.indexOf(current)
  return (
    <>
      <div className="mobile-bar sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink/10 px-4 lg:hidden">
        <p className="text-xl font-medium tracking-tight">Model Grid</p>
        <button type="button" popoverTarget="staff-menu" aria-label="Menu" className="-mr-2 flex h-11 w-11 items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      <div ref={menu} id="staff-menu" popover="auto" className="sheet st-float w-full max-w-none rounded-t-3xl p-4 pb-8 text-ink">
        <span aria-hidden="true" className="mx-auto mb-2 block h-1 w-10 rounded-full bg-ink/20" />
        <nav aria-label="All pages">
          {NAV.map(({ group, items }) => (
            <div key={group}>
              <p className="px-4 pb-1 pt-3 text-xs text-char/70">{group}</p>
              {items.map((item) => (
                <NavLink key={item.id} item={item} active={active} onClick={() => menu.current?.hidePopover()} />
              ))}
            </div>
          ))}
        </nav>
        <form action={logout} className="mt-3 border-t border-ink/10 pt-2">
          <button className="min-h-[44px] w-full rounded-xl px-4 text-left text-sm font-medium text-mag">Log out</button>
        </form>
      </div>

      <nav aria-label="Main" className={"tab-bar fixed inset-x-4 z-30 mx-auto flex max-w-md rounded-full p-1 lg:hidden" + (small ? " tab-bar-small" : "")}>
        <span aria-hidden="true" className="tab-pill absolute inset-y-1 left-1 rounded-full bg-ink/10" style={{ transform: `translateX(${Math.max(0, position) * 100}%)`, opacity: position < 0 ? 0 : 1 }} />
        {TABS.map((id) =>
          id ? (
            <TabLink key={id} item={ITEMS.find((item) => item.id === id)!} on={id === current} current={id === active} onClick={() => setTapped(id)} />
          ) : (
            <button key="new" type="button" popoverTarget="quick-actions" aria-label="New" className="tab-icon flex h-12 flex-1 items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5.5" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </button>
          ),
        )}
      </nav>
    </>
  )
}
