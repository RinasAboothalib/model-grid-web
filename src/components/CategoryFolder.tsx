"use client"

import * as React from "react"
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook"
import InquiryDrawer, { type InquiryMode } from "@/components/InquiryDrawer"
import CopyLinkButton from "@/components/CopyLinkButton"
import { CATEGORIES } from "@/lib/categories"
import { BRAND_LOGO_DARK, type BookingTalent } from "@/data/roster"
import type { PublicModel } from "@/lib/server/models"

type Liked = { name: string; path: string }
const LIKED_KEY = "mg-liked"
const MAX_LIKED = 10 // keeps the message inside the booking form's limit

const profilePath = (model: PublicModel) => `/roster/${CATEGORIES.find((c) => c.id === model.category)?.slug}/${model.id}`

/** The written page of a model's case file. */
function ModelFile({ model, liked, onLike, onBook, onPreview }: { model: PublicModel; liked: boolean; onLike: () => void; onBook: () => void; onPreview: (src: string) => void }) {
  return (
    <article
      data-lenis-prevent
      className="relative overflow-y-auto [scrollbar-width:thin] rounded-md bg-[#f6efdf] p-4 font-mono text-[13px] leading-snug text-ink shadow-xl lg:p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-3">
        <div className="min-w-0">
          <p className="font-bold">MODEL FILE</p>
          <h3 className="mt-2 break-words font-serif text-2xl lg:text-3xl font-semibold leading-none">{model.name}</h3>
          <p className="mt-3 inline-block -rotate-6 rounded border-2 border-mag px-2 py-0.5 text-sm font-bold uppercase text-mag">
            {model.id.startsWith("sample-") ? "Sample" : "Approved"}
          </p>
        </div>
        <button type="button" onClick={() => onPreview(model.photos[0])} aria-label={`Preview photo of ${model.name}`} className="shrink-0 rotate-3">
          <img src={model.photos[0]} alt="" className="h-28 w-[88px] border-4 border-paper object-cover object-[50%_20%] shadow-md" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 font-sans">
        {model.links.map(({ label, href }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-[44px] items-center rounded-full border border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-paper">
            {label}
          </a>
        ))}
      </div>
      <dl className="mt-3">
        {[
          ["Height", `${model.heightCm} cm`],
          ["Dress size", model.dressSize],
          ["Shoots", model.shoots],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-dashed border-ink/30 py-1.5">
            <dt className="text-char">{label}</dt>
            <dd className="text-right font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {model.work.length > 0 && (
        <>
          <h4 className="mt-3 font-bold">Past work</h4>
          <ol className="mt-1 list-inside list-decimal">
            {model.work.map((line, i) => (
              <li key={i} className="break-words py-0.5">{line}</li>
            ))}
          </ol>
        </>
      )}
      {model.photos.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {model.photos.map((src, i) => (
            <button key={src} type="button" onClick={() => onPreview(src)} aria-label={`Preview ${model.name}, photo ${i + 1}`}>
              <img src={src} alt="" loading="lazy" className="aspect-square w-full border-2 border-paper object-cover object-[50%_20%] shadow" />
            </button>
          ))}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2 font-sans text-sm font-semibold">
        <button type="button" onClick={onBook} className="min-h-[44px] rounded-full bg-mag px-6 text-paper hover:bg-deep">
          Book {model.name}
        </button>
        <button type="button" onClick={onLike} aria-pressed={liked} className="min-h-[44px] rounded-full border border-ink px-6 hover:bg-ink hover:text-paper aria-pressed:bg-ink aria-pressed:text-paper">
          {liked ? "♥ Liked" : "♡ Like"}
        </button>
        <CopyLinkButton path={profilePath(model)} className="min-h-[44px] rounded-full border border-ink px-6 hover:bg-ink hover:text-paper" />
      </div>
    </article>
  )
}

export default function CategoryFolder({ models, startOpen = false }: { models: PublicModel[]; startOpen?: boolean }) {
  const [openId, setOpenId] = React.useState<string | null>(startOpen ? models[0].id : null)
  const [talent, setTalent] = React.useState<BookingTalent | null>(null)
  const [mode, setMode] = React.useState<InquiryMode>("brand")
  // Kept in the browser, so the list survives moving between Models and Influencers.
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
  const [preview, setPreview] = React.useState("")
  const dialog = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => {
    if (preview) dialog.current?.showModal()
  }, [preview])
  return (
    <>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-6 lg:gap-6">
        {models.map((model) => {
          const isOpen = openId === model.id
          return (
            // The open folder takes the whole row, first.
            <div key={model.id} className={isOpen ? "md:order-first md:col-span-6" : openId ? "md:col-span-3" : "md:col-span-2"}>
              <FrostedFolderLookbook
                title={model.name}
                noun="file"
                logoSrc={BRAND_LOGO_DARK}
                logoAlt="Model Grid"
                sheets={model.photos.map((image, i) => ({ id: image, image, alt: `${model.name}, photo ${i + 1}`, title: model.name }))}
                open={isOpen}
                onSheetClick={(sheet) => setPreview(sheet.image)}
                onOpenChange={(next) => setOpenId(next ? model.id : null)}
                paper="#fffdf9"
                background="transparent"
                height={isOpen ? "max(440px, min(max(80svh, 600px), 80vw, 780px))" : "min(440px, 82vw)"}
                page={
                  <ModelFile
                    model={model}
                    liked={liked.some((l) => l.path === profilePath(model))}
                    onLike={() => toggleLike(model)}
                    onPreview={setPreview}
                    onBook={() => {
                      setMode("brand")
                      setTalent({ talentName: model.name, title: "Model Grid lookbook" })
                    }}
                  />
                }
              />
            </div>
          )
        })}
      </div>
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
