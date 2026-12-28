"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { compressImage } from "@/lib/compress-image"

/** Four pictures; choosing a file replaces that one straight away. */
export default function PhotoEditor({ id, name, photos }: { id: string; name: string; photos: string[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(0)
  const [message, setMessage] = useState("")

  const replace = async (position: number, original: File) => {
    setBusy(position)
    setMessage("")
    try {
      const form = new FormData()
      form.set("id", id)
      form.set("position", String(position))
      form.set("photo", await compressImage(original))
      const res = await fetch("/api/photos", { method: "POST", body: form })
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error)
      setMessage("Photo saved.")
      router.refresh()
    } catch (error) {
      setMessage((error instanceof Error && error.message) || "Couldn’t save the photo. Please try again.")
    }
    setBusy(0)
  }

  return (
    <section className="mt-4">
      <h4 className="text-sm font-medium">Photos</h4>
      <p className="text-xs text-char/75">Click a photo to replace it. It saves straight away.</p>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {photos.map((url, n) => (
          <label key={n} className="relative cursor-pointer overflow-hidden rounded-xl focus-within:ring-2 focus-within:ring-mag">
            <img src={url} alt={`${name} photo ${n + 1}`} loading="lazy" className="aspect-[4/5] w-full bg-ink/10 object-cover" />
            <span className="absolute inset-x-1 bottom-1 rounded-full bg-ink/75 py-1 text-center text-xs font-medium text-cream">{busy === n + 1 ? "Saving…" : "Replace"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={busy > 0}
              aria-label={`Replace photo ${n + 1} of ${name}`}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ""
                if (file) void replace(n + 1, file)
              }}
            />
          </label>
        ))}
      </div>
      <p role="status" className="mt-1 text-sm text-mag empty:hidden">
        {message}
      </p>
    </section>
  )
}
