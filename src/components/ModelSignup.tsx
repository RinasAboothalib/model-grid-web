import * as React from "react"
import { CheckCircle2, ImagePlus } from "lucide-react"
import { DRESS_SIZES, EMPTY_APPLICATION, PHOTO_COUNT, SHOOT_PREFERENCES, fieldError, type Field } from "@/lib/application"
import { compressImage } from "@/lib/compress-image"
import FormShell, { type Blank } from "@/components/FormShell"

type Step = {
  field: Field | "photos"
  title: string
  hint?: string
  placeholder?: string
  inputMode?: "tel" | "numeric" | "url"
  options?: string[]
}

const NAMES: Record<Field | "photos", string> = {
  fullName: "Name",
  phone: "WhatsApp",
  instagram: "Instagram",
  photos: "Photos",
  age: "Age",
  guardianPhone: "Guardian",
  height: "Height",
  dressSize: "Dress size",
  shootPreference: "Shoots",
  tiktok: "TikTok",
  links: "Other links",
}

const STEPS: Step[] = [
  { field: "fullName", title: "What’s your full name?", placeholder: "Ayesha Perera" },
  { field: "phone", title: "Your WhatsApp number?", hint: "So we can reply about shortlisting.", placeholder: "+94 77 123 4567", inputMode: "tel" },
  { field: "instagram", title: "Your Instagram handle?", hint: "Shown on our website if you’re approved, and so is your TikTok.", placeholder: "@yourhandle" },
  { field: "photos", title: `Add ${PHOTO_COUNT} recent photos`, hint: "Clear, natural light, no heavy filters." },
  { field: "age", title: "How old are you?", placeholder: "21", inputMode: "numeric" },
  { field: "guardianPhone", title: "Parent or guardian’s number?", hint: "Needed for anyone under 18.", placeholder: "+94 77 123 4567", inputMode: "tel" },
  { field: "height", title: "How tall are you?", hint: "In centimetres. 5′5″ is 165 cm.", placeholder: "165", inputMode: "numeric" },
  { field: "dressSize", title: "Your dress size?", options: DRESS_SIZES },
  { field: "shootPreference", title: "What would you like to shoot?", options: SHOOT_PREFERENCES },
  { field: "tiktok", title: "A link to your TikTok", hint: "No TikTok? Type “none”.", placeholder: "tiktok.com/@you", inputMode: "url" },
  { field: "links", title: "Any other social links?", hint: "Facebook, YouTube, X, Snapchat, anything. One per line, or leave it empty.", placeholder: "facebook.com/you\nyoutube.com/@you", inputMode: "url" },
]

export default function ModelSignup({ onClose, staff }: { onClose: () => void; staff?: boolean }) {
  const [data, setData] = React.useState(EMPTY_APPLICATION)
  const [photos, setPhotos] = React.useState<{ file: File; url: string }[]>([])
  const [index, setIndex] = React.useState(0)
  const [error, setError] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)

  const steps = STEPS.filter((s) => s.field !== "guardianPhone" || (data.age !== "" && Number(data.age) < 18))
  const step = steps[index]
  const last = index === steps.length - 1

  const set = (field: Field, value: string) => {
    setData((d) => ({ ...d, [field]: value }))
    setError("")
  }

  const addPhotos = async (files: File[]) => {
    if (!files.length) return
    setBusy(true)
    setError("")
    try {
      const added: { file: File; url: string }[] = []
      for (const original of files.slice(0, PHOTO_COUNT - photos.length)) {
        const file = await compressImage(original)
        added.push({ file, url: URL.createObjectURL(file) })
      }
      setPhotos((p) => [...p, ...added].slice(0, PHOTO_COUNT))
    } catch {
      setError("That photo couldn’t be read. Please try a JPG or PNG.")
    }
    setBusy(false)
  }

  const submit = async () => {
    setBusy(true)
    const form = new FormData()
    Object.entries(data).forEach(([k, v]) => form.append(k, v))
    photos.forEach((p) => form.append("photos", p.file))
    try {
      const res = await fetch(staff ? "/api/applications?staff" : "/api/applications", { method: "POST", body: form })
      if (res.ok) setDone(true)
      else setError((await res.json().catch(() => null))?.error ?? "Something went wrong. Please try again.")
    } catch {
      setError("No connection. Please try again.")
    }
    setBusy(false)
  }

  const next = (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    const problem =
      step.field === "photos"
        ? photos.length === PHOTO_COUNT ? "" : `Please add ${PHOTO_COUNT} photos.`
        : fieldError(step.field, data)
    if (problem) return setError(problem)
    setError("")
    if (last) void submit()
    else setIndex(index + 1)
  }

  if (done) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <CheckCircle2 className="h-12 w-12 text-mag" />
        <h3 className="mt-4 font-serif text-3xl font-semibold">{staff ? "Model added." : "Thanks for your interest."}</h3>
        <p className="mt-3 max-w-[32ch] text-sm text-char/80">
          {staff ? "They are now in Available to book." : "We have your details and will get back to you about shortlisting."}
        </p>
        <button type="button" onClick={onClose} className="mt-8 min-h-[48px] rounded-full bg-mag px-10 text-sm font-semibold text-paper">
          Done
        </button>
      </div>
    )
  }

  const blank = (field: Field, placeholder: string, suffix = ""): Blank => ({
    value: data[field].trim() && data[field].trim() + suffix,
    placeholder,
    active: step.field === field,
  })
  const value = (field: Field | "photos") =>
    field === "photos" ? (photos.length ? `${photos.length} of ${PHOTO_COUNT}` : "") : data[field]

  return (
    <FormShell
      title={staff ? "Add a model" : "Apply as a model"}
      cardTitle={staff ? "New model" : "Your application"}
      sentence={[
        "I’m ", blank("fullName", "name"), ", ", blank("age", "age"), " years old and ", blank("height", "height", " cm"),
        " tall. I wear size ", blank("dressSize", "size"), " and want to shoot ", blank("shootPreference", "kind of"),
        " work. Find me at ", blank("instagram", "Instagram"), ".",
      ]}
      rows={steps.map((item) => ({ label: NAMES[item.field], value: value(item.field) }))}
      stepName={NAMES[step.field]}
      index={index}
      total={steps.length}
      error={error}
      busy={busy}
      submitLabel={busy ? "Please wait…" : last ? (staff ? "Add model" : "Send application") : "Continue →"}
      note={
        last && !staff
          ? "By sending, you agree that Model Grid may store these details and photos to review your application and, if you’re approved and 18 or over, show your first name, photos, sizes, social links and past work on this website."
          : null
      }
      onBack={() => {
        setIndex(index - 1)
        setError("")
      }}
      onSubmit={next}
    >
      <div key={step.field}>
        <label htmlFor="mg-step" className="block text-lg font-semibold">
          {step.title}
        </label>
        {step.hint && <p className="mt-1 text-sm text-char/75">{step.hint}</p>}

        {step.field === "photos" ? (
          <div className="mt-4 grid grid-cols-4 gap-2">
            {photos.map((photo, i) => (
              <button
                key={photo.url}
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => setPhotos((p) => p.filter((_, n) => n !== i))}
                className="relative aspect-[4/5] overflow-hidden rounded-md"
              >
                <img src={photo.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                <span className="absolute bottom-2 right-2 rounded-full bg-ink/80 px-3 py-1 text-xs text-paper">Remove</span>
              </button>
            ))}
            {photos.length < PHOTO_COUNT && (
              <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-ink/25 text-sm text-char/75">
                <ImagePlus className="h-7 w-7" />
                {busy ? "Compressing…" : "Add photos"}
                <input
                  id="mg-step"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={busy}
                  className="sr-only"
                  onChange={(e) => {
                    // Copy before clearing: the FileList empties when the value is reset.
                    const files = Array.from(e.target.files ?? [])
                    e.target.value = ""
                    void addPhotos(files)
                  }}
                />
              </label>
            )}
          </div>
        ) : step.options ? (
          <div id="mg-step" role="radiogroup" className="mt-4 grid grid-cols-2 gap-2">
            {step.options.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={data[step.field as Field] === option}
                onClick={() => set(step.field as Field, option)}
                className={
                  "min-h-[64px] border px-5 text-left text-base font-semibold capitalize " +
                  (data[step.field as Field] === option ? "border-mag bg-mag text-paper" : "border-ink/20 bg-paper")
                }
              >
                {option}
              </button>
            ))}
          </div>
        ) : step.field === "links" ? (
          <textarea
            id="mg-step"
            autoFocus
            rows={4}
            inputMode="url"
            value={data.links}
            placeholder={step.placeholder}
            onChange={(e) => set("links", e.target.value)}
            className="mt-4 w-full rounded-md border border-ink/20 bg-paper px-5 py-4 text-lg placeholder:text-char/40 focus:border-mag focus:outline-none"
          />
        ) : (
          <input
            id="mg-step"
            autoFocus
            type="text"
            inputMode={step.inputMode}
            enterKeyHint={last ? "send" : "next"}
            value={data[step.field]}
            placeholder={step.placeholder}
            onChange={(e) => set(step.field as Field, e.target.value)}
            className="mt-4 w-full rounded-md border border-ink/20 bg-paper px-5 py-4 text-lg placeholder:text-char/40 focus:border-mag focus:outline-none"
          />
        )}
      </div>
    </FormShell>
  )
}
