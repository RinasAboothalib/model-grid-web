import * as React from "react"
import { CheckCircle2, Plus, X } from "lucide-react"
import { EMPTY_APPLICATION, GENDERS, PHOTO_COUNT, SHOOT_PREFERENCES, fieldError, linksMissing, type Field } from "@/lib/application"
import { socialLinks } from "@/lib/social"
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

const STEPS: Step[] = [
  { field: "fullName", title: "What’s your full name?", placeholder: "Ayesha Perera" },
  { field: "phone", title: "Your WhatsApp number?", hint: "So we can reply about shortlisting.", placeholder: "+94 77 123 4567", inputMode: "tel" },
  { field: "links", title: "Where can we find you online?", hint: "Any social media, one link per line. Just @name means Instagram. Shown on our website if you’re approved.", placeholder: "@yourname\ntiktok.com/@yourname\nfacebook.com/yourname" },
  { field: "photos", title: `Add ${PHOTO_COUNT} recent photos`, hint: "Clear, natural light, no heavy filters." },
  { field: "age", title: "How old are you?", placeholder: "21", inputMode: "numeric" },
  { field: "gender", title: "What’s your gender?", hint: "Clients can filter by female or male on our website.", options: GENDERS },
  { field: "guardianPhone", title: "Parent or guardian’s number?", hint: "Needed for anyone under 18.", placeholder: "+94 77 123 4567", inputMode: "tel" },
  { field: "height", title: "How tall are you?", hint: "In centimetres. 5′5″ is 165 cm.", placeholder: "165", inputMode: "numeric" },
  { field: "shootPreference", title: "What would you like to shoot?", options: SHOOT_PREFERENCES },
]

export default function ModelSignup({ onClose, staff, inline }: { onClose: () => void; staff?: boolean; inline?: boolean }) {
  const inputId = React.useId() // the page and the pop-up can both show this form
  const [data, setData] = React.useState(EMPTY_APPLICATION)
  const [photos, setPhotos] = React.useState<{ file: File; url: string }[]>([])
  const [index, setIndex] = React.useState(0)
  const [error, setError] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)

  const steps = STEPS.filter((s) => s.field !== "guardianPhone" || (data.age !== "" && Number(data.age) < 18))
  const step = steps[index]
  const last = index === steps.length - 1
  // On the page itself, focusing the first question would scroll visitors down to it on arrival.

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
        : fieldError(step.field, data) || (step.field === "links" ? linksMissing(data) : "")
    if (problem) return setError(problem)
    setError("")
    if (last) void submit()
    else setIndex(index + 1)
  }

  if (done) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <CheckCircle2 className="h-12 w-12 text-mag group-[.on-page]:text-cream" />
        <h3 className="mt-4 font-serif text-3xl font-semibold">{staff ? "Model added." : "Thanks for your interest."}</h3>
        <p className="mt-3 max-w-[32ch] text-sm text-char/80 group-[.on-page]:text-cream">
          {staff ? "They are now in Available to book." : "We have your details and will get back to you about shortlisting."}
        </p>
        <button type="button" onClick={onClose} className="mt-8 min-h-[48px] rounded-full bg-mag px-10 text-sm font-semibold text-paper group-[.on-page]:bg-paper group-[.on-page]:text-mag">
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

  return (
    <FormShell
      title={staff ? "Add a model" : "Apply as a model"}
      sentence={[
        "I’m ", blank("fullName", "name"), ", ", blank("age", "age"), " years old and ", blank("height", "height", " cm"),
        " tall and want to shoot ", blank("shootPreference", "kind of"), " work. Find me on ",
        { value: [...new Set(socialLinks("", "", [data.links]).map((l) => l.label))].join(", "), placeholder: "social media", active: step.field === "links" }, ".",
      ]}
      index={index}
      total={steps.length}
      error={error}
      busy={busy}
      submitLabel={busy ? "Please wait…" : last ? (staff ? "Add model" : "Send application") : "Continue"}
      note={
        last && !staff
          ? "By sending, you agree that Model Grid may store these details and photos to review your application and, if you’re approved and 18 or over, show your first name, gender, photos, height, social links and past work on this website."
          : null
      }
      onBack={() => {
        setIndex(index - 1)
        setError("")
      }}
      onSubmit={next}
    >
      <div key={step.field}>
        <label htmlFor={inputId} className="block text-xl font-semibold">
          {step.title}
        </label>
        {step.hint && <p className="mt-1 text-sm text-char/75 group-[.on-page]:text-cream">{step.hint}</p>}

        {step.field === "photos" ? (
          <div className="relative mt-5 grid grid-cols-3 gap-3">
            <input
              id={inputId}
              type="file"
              accept="image/*"
              multiple
              disabled={busy || photos.length === PHOTO_COUNT}
              className="peer sr-only"
              onChange={(e) => {
                // Copy before clearing: the FileList empties when the value is reset.
                const files = Array.from(e.target.files ?? [])
                e.target.value = ""
                void addPhotos(files)
              }}
            />
            {Array.from({ length: PHOTO_COUNT }, (_, i) => {
              const photo = photos[i]
              return photo ? (
                <button
                  key={photo.url}
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos((p) => p.filter((_, n) => n !== i))}
                  className="relative aspect-[3/4] overflow-hidden rounded-xl"
                >
                  <img src={photo.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-paper">
                    <X aria-hidden="true" className="h-4 w-4" />
                  </span>
                </button>
              ) : (
                <label
                  key={i}
                  htmlFor={inputId}
                  className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-ink/30 text-xs font-semibold outline-offset-2 hover:bg-ink/5 peer-focus-visible:outline peer-focus-visible:outline-2 group-[.on-page]:border-cream/50 group-[.on-page]:hover:bg-cream/10"
                >
                  <Plus aria-hidden="true" className="h-6 w-6" />
                  {busy ? "Adding…" : `Photo ${i + 1}`}
                </label>
              )
            })}
          </div>
        ) : step.options ? (
          <div id={inputId} role="radiogroup" className="mt-5 flex flex-wrap gap-3">
            {step.options.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={data[step.field as Field] === option}
                onClick={() => set(step.field as Field, option)}
                className={
                  "min-h-[52px] rounded-full border px-7 font-semibold transition-colors first-letter:uppercase " +
                  (data[step.field as Field] === option ? "border-mag bg-mag text-paper group-[.on-page]:border-paper group-[.on-page]:bg-paper group-[.on-page]:text-mag" : "border-ink/30 hover:bg-ink/5 group-[.on-page]:border-cream/50 group-[.on-page]:hover:bg-cream/10")
                }
              >
                {option}
              </button>
            ))}
          </div>
        ) : step.field === "links" ? (
          <textarea
            id={inputId}
            autoFocus={!inline || index > 0}
            rows={4}
            value={data.links}
            placeholder={step.placeholder}
            onChange={(e) => set("links", e.target.value)}
            className="mt-5 w-full rounded-none border-0 border-b-2 border-ink/25 bg-transparent px-0 py-3 text-2xl placeholder:text-char/50 focus:border-mag focus:outline-none group-[.on-page]:border-cream/40 group-[.on-page]:placeholder:text-cream/70 group-[.on-page]:focus:border-cream"
          />
        ) : (
          <input
            id={inputId}
            autoFocus={!inline || index > 0}
            type="text"
            inputMode={step.inputMode}
            enterKeyHint={last ? "send" : "next"}
            value={data[step.field]}
            placeholder={step.placeholder}
            onChange={(e) => set(step.field as Field, e.target.value)}
            className="mt-5 w-full rounded-none border-0 border-b-2 border-ink/25 bg-transparent px-0 py-3 text-2xl placeholder:text-char/50 focus:border-mag focus:outline-none group-[.on-page]:border-cream/40 group-[.on-page]:placeholder:text-cream/70 group-[.on-page]:focus:border-cream"
          />
        )}
      </div>
    </FormShell>
  )
}
