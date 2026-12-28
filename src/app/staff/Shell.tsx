import { logout } from "./actions"
import MobileNav from "./MobileNav"
import { NAV } from "./nav"
import { NavLink } from "./NavLink"
import QuickActions from "./QuickActions"


export default function Shell({ active, title, children }: { active: string; title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen text-ink lg:flex lg:gap-3 lg:p-3">
      <MobileNav active={active} />
      <aside className="st-panel hidden flex-col lg:sticky lg:top-3 lg:flex lg:h-[calc(100vh-1.5rem)] lg:w-52 lg:shrink-0 lg:rounded-2xl">
        <p className="px-5 pt-4 text-xl font-medium lg:pt-6">Model Grid</p>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto p-3 lg:min-h-0 lg:flex-col lg:overflow-y-auto">
          {NAV.map(({ group, items }) => (
            <div key={group} className="flex gap-1 lg:flex-col">
              <p className="hidden px-4 pt-3 text-[11px] font-normal text-char/70 lg:block">{group}</p>
              {items.map((item) => (
                <NavLink key={item.id} item={item} active={active} />
              ))}
            </div>
          ))}
          <form action={logout} className="lg:mt-2">
            <button className="min-h-[44px] whitespace-nowrap rounded-2xl px-4 text-sm font-medium text-char/75 hover:bg-ink/5">Log out</button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-3 pb-24 pt-4 lg:px-6 lg:py-5">
        <header className="mb-4 flex items-center justify-between gap-3">
          <h1 className="min-w-0 truncate text-3xl font-medium tracking-tight">{title}</h1>
          <QuickActions />
        </header>
        {children}
      </main>
    </div>
  )
}
