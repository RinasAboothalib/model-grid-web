"use client"

import Link, { useLinkStatus } from "next/link"

/** The icon pulses while the page it opens is loading. */
function Icon({ path, size, bold }: { path: string; size: string; bold?: boolean }) {
  const { pending } = useLinkStatus()
  return (
    <svg viewBox="0 0 24 24" className={"nav-icon shrink-0 " + size + (pending ? " nav-pending" : "")} fill={bold ? "currentColor" : "none"} fillOpacity={0.18} stroke="currentColor" strokeWidth={bold ? 2.5 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

type Item = { id: string; label: string; href: string; icon: string }

export function NavLink({ item, active, onClick }: { item: Item; active: string; onClick?: () => void }) {
  const on = item.id === active
  return (
    <Link href={item.href} onClick={onClick} aria-current={on ? "page" : undefined} className={"flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-xl px-4 text-sm font-medium lg:min-h-[40px] " + (on ? "bg-ink text-cream" : "text-ink/80 hover:bg-ink/5")}>
      <Icon path={item.icon} size="h-5 w-5" />
      {item.label}
    </Link>
  )
}

/** Icon only, for the phone's bottom bar. */
export function TabLink({ item, on, current, onClick }: { item: Item; on: boolean; current: boolean; onClick: () => void }) {
  return (
    <Link href={item.href} onClick={onClick} aria-label={item.label} aria-current={current ? "page" : undefined} className={"tab-icon relative flex h-12 flex-1 items-center justify-center" + (on ? " tab-on" : "")}>
      <Icon path={item.icon} size="h-7 w-7" bold={on} />
    </Link>
  )
}
