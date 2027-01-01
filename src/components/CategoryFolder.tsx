"use client"

import * as React from "react"
import { BadgeCheck, Heart, Mail } from "lucide-react"
import InquiryDrawer, { type InquiryMode } from "@/components/InquiryDrawer"
import CopyLinkButton from "@/components/CopyLinkButton"
import { CATEGORIES } from "@/lib/categories"
import { type BookingTalent } from "@/data/roster"
import type { PublicModel } from "@/lib/server/models"

type Liked = { name: string; path: string }
const LIKED_KEY = "mg-liked"
const MAX_LIKED = 10 // keeps the message inside the booking form's limit

const profilePath = (model: PublicModel) => `/roster/${CATEGORIES.find((c) => c.id === model.category)?.slug}/${model.id}`

const glass = "border border-white/25 bg-white/15 backdrop-blur-md hover:bg-white/30"

/** One person's card: their photo, with everything about them laid over the bottom. */
function ModelFile({ model, liked, onLike, onBook, onPreview }: { model: PublicModel; liked: boolean; onLike: () => void; onBook: () => void; onPreview: (src: string) => void }) {
  const [shown, setShown] = React.useState(0)
  const stats = [
    [`${model.heightCm} cm`, "Height"],
    [model.dressSize, "Size"],
    [model.gender, "Gender"],
  ].filter(([value]) => value)
  return (
    <article className="relative flex aspect-[3/5] max-h-[90dvh] w-full flex-col justify-end overflow-hidden rounded-[2rem] bg-char text-paper shadow-2xl">
      {model.photos.length > 0 && (
        <button type="button" onClick={() => onPreview(model.photos[shown])} aria-label={`See the whole photo of ${model.name}`} className="absolute inset-0">
          <img src={model.photos[shown]} alt="" className="h-full w-full object-cover object-[50%_20%]" />
        </button>
      )}
      {/* The photo fades into a dark blur, so the words stay readable on any picture. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-black via-black/70 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_top,black_45%,transparent)]" />
      <div className="relative p-4 sm:p-5">
        {model.photos.length > 1 && (
          <div className="mb-3 flex gap-2">
            {model.photos.map((src, i) => (
              <button key={src} type="button" onClick={() => setShown(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={shown === i} className="h-14 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-white/40 shadow-lg aria-pressed:border-white">
                <img src={src} alt="" className="h-full w-full object-cover object-[50%_20%]" />
              </button>
            ))}
          </div>
        )}
        <h3 className="flex items-center gap-2 text-2xl font-semibold">
          <span className="min-w-0 truncate">{model.name}</span>
          {model.id.startsWith("sample-") ? (
            <span className="rounded-full border border-white/40 px-2 text-xs">Sample</span>
          ) : (
            <BadgeCheck role="img" aria-label="Approved by Model Grid" className="h-6 w-6 shrink-0 fill-mag" />
          )}
        </h3>
        <p className="mt-1 text-white/80">{model.shoots} shoots</p>
        {model.work.length > 0 && (
          <p className="mt-1 max-h-16 overflow-y-auto break-words text-sm text-white/80">Past work: {model.work.join(" · ")}</p>
        )}
        <dl className="mt-3 flex divide-x divide-white/25 text-center">
          {stats.map(([value, label]) => (
            <div key={label} className="flex flex-1 flex-col-reverse">
              <dt className="text-sm text-white/75">{label}</dt>
              <dd className="text-lg font-semibold first-letter:uppercase">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex gap-2 overflow-x-auto whitespace-nowrap text-sm font-medium [scrollbar-width:none]">
          {model.links.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer nofollow" className={"inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 " + glass}>
              {label}
            </a>
          ))}
          <CopyLinkButton path={profilePath(model)} className={"min-h-[44px] shrink-0 rounded-full px-4 " + glass} />
        </div>
        <div className="mt-3 flex gap-3">
          <button type="button" onClick={onBook} className="flex min-h-[56px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 font-semibold text-ink hover:bg-cream">
            <Mail aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="truncate">Book {model.name}</span>
          </button>
          <button type="button" onClick={onLike} aria-pressed={liked} aria-label={`Like ${model.name}`} className={"flex min-h-[56px] w-20 shrink-0 items-center justify-center rounded-full " + glass}>
            <Heart aria-hidden="true" className={"h-6 w-6 " + (liked ? "fill-mag text-mag" : "")} />
          </button>
        </div>
      </div>
    </article>
  )
}

export default function CategoryFolder({ models, single = false }: { models: PublicModel[]; single?: boolean }) {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [talent, setTalent] = React.useState<BookingTalent | null>(null)
  const [mode, setMode] = React.useState<InquiryMode>("brand")
  // Kept in the browser, so the list survives moving between folders.
  const [liked, setLiked] = React.useState<Liked[]>([])
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LIKED_KEY) ?? "[]")
      if (Array.isArray(saved)) setLiked(saved)
    } catch {} // private browsing or a damaged value: start empty
  }, [])
  const saveLiked = (next: Liked[]) => {
    setLiked(next)
    try {
      localStorage.setItem(LIKED_KEY, JSON.stringify(next))
    } catch {}
  }
  const toggleLike = (model: PublicModel) => {
    const path = profilePath(model)
    const rest = liked.filter((l) => l.path !== path)
    saveLiked(rest.length < liked.length ? rest : [...liked, { name: model.name, path }].slice(-MAX_LIKED))
  }
  const [gender, setGender] = React.useState("")
  const shown = models.filter((m) => !gender || m.gender === gender)
  const openModel = models.find((m) => m.id === openId)
  const card = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => {
    if (openId) card.current?.showModal()
  }, [openId])
  const file = (model: PublicModel) => (
    <ModelFile
      model={model}
      liked={liked.some((l) => l.path === profilePath(model))}
      onLike={() => toggleLike(model)}
      onPreview={setPreview}
      onBook={() => {
        card.current?.close() // the booking form can't appear above an open dialog
        setMode("brand")
        setTalent({ talentName: model.name, title: "Model Grid lookbook" })
      }}
    />
  )
  const [preview, setPreview] = React.useState("")
  const dialog = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => {
    if (preview) dialog.current?.showModal()
  }, [preview])
  return (
    <>
      {single ? (
        <div className="mx-auto mt-6 max-w-[27rem]">{file(models[0])}</div>
      ) : (
        <>
          {models.length > 0 && (
            <>
              <p role="status" className="mt-2 text-sm text-cream/75">
                {shown.length ? `${shown.length} to choose from` : "No one here yet."}
              </p>
              <div role="group" aria-label="Filter by gender" className="sticky top-3 z-20 mx-auto mt-5 flex w-fit rounded-full bg-paper/90 p-1.5 text-sm font-semibold shadow-xl ring-1 ring-ink/10 backdrop-blur-md">
                {["", "female", "male"].map((g) => (
                  <button key={g} type="button" aria-pressed={gender === g} onClick={() => setGender(g)} className="min-h-[44px] rounded-full px-6 capitalize text-char transition-colors aria-pressed:bg-ink aria-pressed:text-paper">
                    {g || "All"}
                  </button>
                ))}
              </div>
            </>
          )}
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {shown.map((model) => {
              const isLiked = liked.some((l) => l.path === profilePath(model))
              return (
                <li key={model.id} className="group relative aspect-[3/4] overflow-hidden rounded-3xl bg-char text-paper shadow-lg sm:rounded-[2rem]">
                  <button type="button" onClick={() => setOpenId(model.id)} className="absolute inset-0 text-left focus-visible:outline-offset-[-6px]">
                    {model.photos[0] && <img src={model.photos[0]} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                    <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/85 to-transparent p-3 pt-16 sm:p-6 sm:pt-24">
                      <span className="block truncate text-lg font-semibold sm:text-2xl">{model.name}</span>
                      <span className="block truncate text-xs text-white/80 sm:text-base">
                        {model.heightCm} cm{model.dressSize && ` · Size ${model.dressSize}`}
                      </span>
                    </span>
                  </button>
                  <button type="button" onClick={() => toggleLike(model)} aria-pressed={isLiked} aria-label={`Like ${model.name}`} className={"absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full sm:right-4 sm:top-4 " + glass}>
                    <Heart aria-hidden="true" className={"h-5 w-5 " + (isLiked ? "fill-mag text-mag" : "")} />
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
      <dialog
        ref={card}
        data-lenis-prevent
        // A photo preview closing inside doesn't close the card.
        onClose={(e) => e.target === e.currentTarget && setOpenId(null)}
        onClick={(e) => e.target === e.currentTarget && card.current?.close()}
        aria-label={openModel ? `${openModel.name}’s card` : "Model card"}
        className="m-auto max-h-[92dvh] w-[min(94vw,27rem)] overflow-hidden rounded-[2rem] bg-transparent p-0 backdrop:bg-ink/90"
      >
        {openModel && (
          <>
            {file(openModel)}
            <button type="button" onClick={() => card.current?.close()} aria-label="Close" className={"absolute right-4 top-4 h-11 w-11 rounded-full text-xl text-paper " + glass}>
              ×
            </button>
          </>
        )}
      </dialog>
      {liked.length > 0 && (
        <div className="sticky bottom-4 z-30 mx-auto mt-8 flex w-fit max-w-full items-center gap-2 rounded-full bg-paper p-2 pl-5 text-sm font-semibold text-ink shadow-2xl">
          <span>♥ {liked.length} liked</span>
          <button type="button" onClick={() => saveLiked([])} className="min-h-[44px] shrink-0 px-3 underline underline-offset-4">
            Clear
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("brand")
              setTalent({ talentName: liked.map((l) => l.name).join(", "), title: liked.map((l) => window.location.origin + l.path).join(" , ") })
            }}
            className="min-h-[44px] shrink-0 rounded-full bg-mag px-5 text-paper hover:bg-deep"
          >
            Send to Model Grid
          </button>
        </div>
      )}
      {/* Native dialog: Esc closes it and focus returns to the photo. A click anywhere off the picture closes it too. */}
      <dialog
        ref={dialog}
        data-lenis-prevent
        onClose={() => setPreview("")}
        onClick={() => dialog.current?.close()}
        aria-label="Photo preview"
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-ink/90"
      >
        {preview && (
          <>
            <img src={preview} alt="" onClick={(e) => e.stopPropagation()} className="max-h-[85dvh] max-w-[92vw] min-w-[260px] rounded-md object-contain" />
            <button type="button" className="mx-auto mt-3 block min-h-[44px] rounded-full bg-paper px-6 text-sm font-semibold text-ink">
              Close
            </button>
          </>
        )}
      </dialog>
      <InquiryDrawer open={talent !== null} mode={mode} preselectedTalent={talent} onModeChange={setMode} onClose={() => setTalent(null)} />
    </>
  )
}
