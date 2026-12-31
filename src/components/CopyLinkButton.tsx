"use client"

import { useState } from "react"

export default function CopyLinkButton({ path, className }: { path: string; className: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    const url = window.location.origin + path
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link:", url)
    }
  }

  return (
    <button type="button" onClick={copy} className={className}>
      <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
    </button>
  )
}
