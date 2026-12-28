import Link from "next/link"
import { logout } from "./actions"

const PERSON = "M12 11a4 4 0 100-8 4 4 0 000 8zM5 21c0-4 3-6 7-6s7 2 7 6"

const NAV = [
  {
    group: "Overview",
    items: [
      { id: "home", label: "Home", href: "/staff", icon: "M4 11l8-7 8 7M6 10v10h12V10" },
      { id: "calendar", label: "Calendar", href: "/staff/calendar", icon: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" },
    ],
  },
  {
    group: "Talent",
    items: [
      { id: "models", label: "Models", href: "/staff?tab=available&type=model", icon: PERSON },
      { id: "influencers", label: "Influencers", href: "/staff?tab=available&type=influencer", icon: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z" },
      { id: "add", label: "Add model", href: "/staff/add", icon: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6" },
    ],
  },
  {
    group: "Onboarding",
    items: [
      { id: "signups", label: "New sign-ups", href: "/staff?tab=signups", icon: "M12 5v14M5 12h14" },
      { id: "rejected", label: "Rejected", href: "/staff?tab=rejected", icon: "M6 6l12 12M18 6L6 18" },
    ],
  },
  {
    group: "Business",
    items: [
      { id: "bookings", label: "Requests", href: "/staff?tab=bookings", icon: "M4 6h16v12H4zM4 7l8 6 8-6" },
    ],
  },
]

export default function Shell({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream text-ink lg:flex lg:gap-3 lg:p-3">
      <aside className="flex flex-col bg-ink text-cream lg:sticky lg:top-3 lg:h-[calc(100vh-1.5rem)] lg:w-52 lg:shrink-0 lg:rounded-3xl">
        <p className="px-5 pt-4 text-xl font-semibold lg:pt-6">Model Grid</p>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto p-3 lg:min-h-0 lg:flex-col lg:overflow-y-auto">
          {NAV.map(({ group, items }) => (
            <div key={group} className="flex gap-1 lg:flex-col">
              <p className="hidden px-4 pt-3 text-[11px] font-semibold uppercase tracking-widest text-white/35 lg:block">{group}</p>
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={item.id === active ? "page" : undefined}
                  className={
                    "flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-2xl px-4 text-sm font-semibold lg:min-h-[40px] " +
                    (item.id === active ? "bg-mag text-paper" : "text-white/70 hover:bg-white/10")
                  }
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={item.icon} />
                  </svg>
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
          <form action={logout} className="lg:mt-2">
            <button className="min-h-[44px] whitespace-nowrap rounded-2xl px-4 text-sm font-semibold text-white/50 hover:bg-white/10">Log out</button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-5 lg:px-6">{children}</main>
    </div>
  )
}
