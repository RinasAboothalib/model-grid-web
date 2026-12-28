"use client"

import { useFormStatus } from "react-dom"

/** Shows that a click landed, and stops a second one while saving. */
export default function SubmitButton({ children, className, disabled }: { children: React.ReactNode; className: string; disabled?: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button disabled={disabled || pending} aria-busy={pending} className={className + (pending ? " saving" : "")}>
      {children}
    </button>
  )
}
