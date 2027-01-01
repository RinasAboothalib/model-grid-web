import { MAX_LINKS, parseLinks } from "./social"

// Shared by the signup steps (browser) and the API route (server).

export const PHOTO_COUNT = 3 // asked for at sign-up
export const PHOTO_SLOTS = 4 // what staff can fill
export const PHOTO_MAX_BYTES = 1_000_000
export const DRESS_SIZES = ["XS", "S", "M", "L", "XL", "XXL"]
export const GENDERS = ["female", "male", "prefer not to say"]
export const SHOOT_PREFERENCES = ["fashion", "commercial", "both"]

export const EMPTY_APPLICATION = {
  fullName: "",
  phone: "",
  instagram: "",
  tiktok: "",
  age: "",
  gender: "",
  guardianPhone: "",
  height: "",
  dressSize: "",
  shootPreference: "",
  links: "",
}

export type Application = typeof EMPTY_APPLICATION
export type Field = keyof Application

export function readApplication(get: (key: Field) => string): Application {
  const data = { ...EMPTY_APPLICATION }
  for (const key of Object.keys(data) as Field[]) data[key] = get(key).trim().slice(0, key === "links" ? 2500 : 200)
  if (Number(data.age) >= 18) data.guardianPhone = ""
  return data
}

const isPhone = (v: string) => /^\+?[\d\s-]{9,18}$/.test(v)
const inRange = (v: string, min: number, max: number) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max

export function fieldError(field: Field, data: Application): string {
  const v = data[field].trim()
  switch (field) {
    case "fullName":
      return v.length >= 2 ? "" : "Please enter your full name."
    case "phone":
      return isPhone(v) ? "" : "Please enter a phone or WhatsApp number."
    case "instagram": // only staff fill these two; sign-ups give everything in links
    case "tiktok":
      return ""
    case "age":
      return inRange(v, 5, 90) ? "" : "Please enter your age."
    case "gender":
      return GENDERS.includes(v) ? "" : "Please choose one."
    case "guardianPhone":
      return Number(data.age) >= 18 || isPhone(v) ? "" : "Under 18s need a parent or guardian’s number."
    case "height":
      return inRange(v, 90, 230) ? "" : "Please enter your height in centimetres."
    case "dressSize":
      return !v || DRESS_SIZES.includes(v) ? "" : "Please choose a dress size."
    case "shootPreference":
      return SHOOT_PREFERENCES.includes(v) ? "" : "Please choose one."
    case "links": {
      const { links, bad } = parseLinks(v)
      if (bad.length) return `“${bad.join(" ").slice(0, 60)}” isn’t a link. Paste the address of your page, like facebook.com/you.`
      return links.length <= MAX_LINKS ? "" : `Please add up to ${MAX_LINKS} links.`
    }
  }
}

/** Sign-ups need at least one; staff may leave it empty. */
export const linksMissing = (data: Application) => (data.links.trim() ? "" : "Please add at least one social media page.")

export function applicationError(data: Application) {
  for (const key of Object.keys(data) as Field[]) {
    const error = fieldError(key, data)
    if (error) return error
  }
  return linksMissing(data)
}
