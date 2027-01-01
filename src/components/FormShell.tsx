import * as React from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

/** A blank in the sentence: what has been typed, its placeholder, and whether this step fills it. */
export type Blank = { value: string; placeholder: string; active?: boolean }

interface FormShellProps {
  title: string
  sentence: (string | Blank)[]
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

/** One question at a time, under a sentence that writes itself. Inside a `group on-page` element it takes light colours, for the pink page. */
export default function FormShell(props: FormShellProps) {
  const { index, total } = props

  return (
    <form onSubmit={props.onSubmit} noValidate className="flex w-full flex-1 flex-col">
      <div className="flex items-baseline justify-between gap-3 text-sm font-semibold">
        <p>{props.title}</p>
        <p aria-live="polite" className="tabular-nums">
          <span className="sr-only">Step </span>
          {index + 1} / {total}
        </p>
      </div>
      <div aria-hidden="true" className="mt-3 h-0.5 bg-ink/15 group-[.on-page]:bg-cream/30">
        <div className="h-full bg-mag transition-[width] duration-500 group-[.on-page]:bg-cream" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <div className="mt-8 grid flex-1 content-start gap-10 group-[.on-page]:md:mt-14 group-[.on-page]:md:grid-cols-2 group-[.on-page]:md:gap-20">
        <p className="font-serif text-[1.75rem] font-semibold leading-[1.5] group-[.on-page]:md:text-5xl group-[.on-page]:md:leading-[1.4]">
          {props.sentence.map((part, i) =>
            typeof part === "string" ? (
              part
            ) : (
              <span
                key={i}
                className={
                  "break-words border-b-2 italic transition-colors duration-300 " +
                  (part.active
                    ? "border-mag text-mag group-[.on-page]:border-cream group-[.on-page]:text-cream"
                    : part.value
                      ? "border-transparent text-mag group-[.on-page]:text-cream"
                      : "border-ink/20 text-char/50 group-[.on-page]:border-cream/30 group-[.on-page]:text-cream/70")
                }
              >
                {part.value || part.placeholder}
              </span>
            ),
          )}
        </p>

        <div className="flex min-h-[320px] flex-col">
          <div className="flex-1">{props.children}</div>
          {props.error && (
            <p role="alert" className="mt-5 text-sm font-semibold text-mag group-[.on-page]:text-cream">
              {props.error}
            </p>
          )}
          {props.note && <p className="mt-5 text-xs leading-relaxed text-char/75 group-[.on-page]:text-cream">{props.note}</p>}
          <div className="mt-6 flex items-center justify-between gap-4">
            <button type="button" onClick={props.onBack} disabled={index === 0 || props.busy} className="inline-flex min-h-[48px] items-center gap-2 pr-3 text-sm font-semibold hover:underline disabled:invisible">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back
            </button>
            <button type="submit" disabled={props.busy} className="inline-flex min-h-[52px] items-center gap-3 rounded-full bg-mag px-8 text-sm font-semibold text-paper transition-transform hover:bg-deep active:scale-[.97] disabled:opacity-60 group-[.on-page]:bg-paper group-[.on-page]:text-mag group-[.on-page]:hover:bg-cream">
              {props.submitLabel}
              {!props.busy && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
