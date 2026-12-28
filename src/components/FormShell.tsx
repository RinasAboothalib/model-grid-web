import * as React from "react"
import { ChevronLeft } from "lucide-react"

/** A blank in the sentence: what has been typed, its placeholder, and whether this step fills it. */
export type Blank = { value: string; placeholder: string; active?: boolean }

interface FormShellProps {
  title: string
  cardTitle: string
  sentence: (string | Blank)[]
  rows: { label: string; value: string }[]
  stepName: string
  index: number
  total: number
  error: string
  busy: boolean
  submitLabel: string
  note?: React.ReactNode
  onBack: () => void
  onSubmit: (e: React.FormEvent) => void
  children: React.ReactNode
}

/** One question at a time, under a sentence that writes itself and beside a running summary. */
export default function FormShell(props: FormShellProps) {
  const { index, total } = props
  const number = String(index + 1).padStart(2, "0")

  return (
    // Sized by its own width, so it also works inside the narrow staff page.
    <div className="mt-6 flex flex-1 flex-col [container-type:inline-size]">
      <form onSubmit={props.onSubmit} noValidate className="grid flex-1 content-start gap-x-10 gap-y-6 [@container(min-width:700px)]:grid-cols-[250px_minmax(0,1fr)]">
        <aside>
          <p className="text-sm font-semibold uppercase tracking-[0.12em]">{props.title}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-char/60" aria-live="polite">
            Step {index + 1} / {total} · {props.stepName}
          </p>
          <div className="mt-6 hidden border border-ink [@container(min-width:700px)]:block">
            <p className="bg-ink px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-paper">{props.cardTitle}</p>
            <dl className="divide-y divide-ink/10 bg-paper">
              {props.rows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-char/55">{row.label}</dt>
                  <dd className="min-w-0 truncate text-sm font-medium">{row.value || "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <p className="font-serif text-2xl font-semibold leading-[1.6] [@container(min-width:700px)]:text-3xl [@container(min-width:700px)]:leading-[1.6]">
            {props.sentence.map((part, i) =>
              typeof part === "string" ? (
                part
              ) : (
                <span
                  key={i}
                  className={
                    "break-words border-b-2 px-1.5 " +
                    (part.active ? "border-mag bg-mag/15 " : "border-ink/20 ") +
                    (part.value ? "text-mag" : "text-char/35")
                  }
                >
                  {part.value || part.placeholder}
                </span>
              ),
            )}
          </p>

          <div className="mt-5 h-0.5 bg-ink/10">
            <div className="h-full bg-mag transition-all duration-300" style={{ width: `${((index + 1) / total) * 100}%` }} />
          </div>

          <div className="mt-6 flex-1">
            <p className="mb-3 text-xs uppercase tracking-[0.16em] text-char/55">{number}</p>
            {props.children}
          </div>

          <div className="sticky bottom-0 bg-cream pb-2 pt-4">
            {props.error && (
              <p role="alert" className="mb-2 text-sm font-medium text-mag">
                {props.error}
              </p>
            )}
            {props.note && <p className="mb-2 text-xs text-char/65">{props.note}</p>}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={props.onBack}
                disabled={index === 0 || props.busy}
                className="inline-flex min-h-[48px] items-center gap-1 pr-3 text-sm font-semibold disabled:invisible"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              <button type="submit" disabled={props.busy} className="min-h-[52px] bg-mag px-10 text-sm font-semibold text-paper hover:bg-deep disabled:opacity-60">
                {props.submitLabel}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
