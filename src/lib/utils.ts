import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Resolve a path in /public against Vite's base, so it works under the Pages sub-path. */
export function asset(p: string) {
  return import.meta.env.BASE_URL + p.replace(/^\//, "")
}
