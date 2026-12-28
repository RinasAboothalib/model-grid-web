"use client"

import Link from "next/link"
import { useState } from "react"

type Model = { id: string; full_name: string; category: string; photo: string }

export default function ModelList({ models, selected }: { models: Model[]; selected: string }) {
  const [search, setSearch] = useState("")
  const matches = models.filter((m) => m.full_name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <nav aria-label="Models" className="flex min-w-0 flex-col gap-2 st-panel rounded-2xl p-3 xl:max-h-[calc(100dvh-7.5rem)]">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search by name"
        placeholder="Search by name"
        className="min-h-[44px] w-full shrink-0 rounded-2xl bg-white/70 px-4 text-base placeholder:text-char/70"
      />
      <div className="flex min-h-0 gap-2 overflow-auto xl:flex-col">
        <Link
          href="/staff/calendar"
          aria-current={selected ? undefined : "page"}
          className={"flex min-h-[56px] shrink-0 items-center whitespace-nowrap rounded-2xl px-4 text-sm font-medium " + (selected ? "hover:bg-ink/5" : "bg-ink text-cream")}
        >
          All shoots
        </Link>
        {matches.map((m) => (
          <Link
            key={m.id}
            href={`/staff/calendar?model=${m.id}`}
            aria-current={m.id === selected ? "page" : undefined}
            className={"flex shrink-0 items-center gap-3 rounded-2xl p-2 pr-4 text-sm font-medium " + (m.id === selected ? "bg-ink text-cream" : "hover:bg-ink/5")}
          >
            <img src={m.photo} alt="" className="h-10 w-10 shrink-0 rounded-full bg-ink/10 object-cover object-top" />
            <span className="min-w-0 whitespace-nowrap xl:whitespace-normal">
              {m.full_name}
              <span className="block text-xs font-normal opacity-75">{m.category === "influencer" ? "Influencer" : "Model"}</span>
            </span>
          </Link>
        ))}
        {matches.length === 0 && <p className="shrink-0 self-center p-2 text-sm text-char/75">No one by that name.</p>}
      </div>
    </nav>
  )
}
