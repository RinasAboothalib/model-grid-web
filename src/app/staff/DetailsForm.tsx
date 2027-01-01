"use client"

import { useState, useTransition } from "react"
import { DRESS_SIZES, GENDERS, SHOOT_PREFERENCES } from "@/lib/application"
import { saveDetails } from "./actions"

const box = "mt-2 w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-base font-normal"

/** Everything stored about one person, except their photos. */
export default function DetailsForm({ row }: { row: Record<string, any> }) {
  const [message, setMessage] = useState("")
  const [saving, startSaving] = useTransition()

  return (
    <form
      // Not `action`: React would empty the form when a detail is refused.
      onSubmit={(e) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        setMessage("")
        startSaving(async () => {
          try {
            setMessage((await saveDetails(form)) ?? "Saved.")
          } catch {
            setMessage("Couldn’t save. Please try again.")
          }
        })
      }}
      className="mt-4 text-sm font-medium"
    >
      <input type="hidden" name="id" value={row.id} />
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2">
          Full name
          <input name="fullName" required maxLength={200} defaultValue={row.full_name} className={box} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" required maxLength={18} defaultValue={row.phone} className={box} />
        </label>
        <label>
          Age
          <input name="age" type="number" required min={5} max={90} defaultValue={row.age ?? ""} className={box} />
        </label>
        <label>
          Gender
          <select name="gender" required defaultValue={row.gender ?? ""} className={box + " capitalize"}>
            <option value="">Choose</option>
            {GENDERS.map((gender) => (
              <option key={gender}>{gender}</option>
            ))}
          </select>
        </label>
        <label>
          Height (cm)
          <input name="height" type="number" required min={90} max={230} defaultValue={row.height_cm ?? ""} className={box} />
        </label>
        <label>
          Dress size
          <select name="dressSize" defaultValue={row.dress_size} className={box}>
            <option value="">Not set</option>
            {DRESS_SIZES.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <label>
          Shoots
          <select name="shootPreference" defaultValue={row.shoot_preference} className={box + " capitalize"}>
            {SHOOT_PREFERENCES.map((shoot) => (
              <option key={shoot}>{shoot}</option>
            ))}
          </select>
        </label>
        <label>
          Guardian’s phone (under 18)
          <input name="guardianPhone" type="tel" maxLength={18} defaultValue={row.guardian_phone} className={box} />
        </label>
        <label>
          Instagram
          <input name="instagram" maxLength={200} defaultValue={row.instagram} placeholder="@name" className={box} />
        </label>
        <label>
          TikTok
          <input name="tiktok" maxLength={200} defaultValue={row.tiktok} placeholder="tiktok.com/@name" className={box} />
        </label>
        <label className="col-span-2">
          Other social links (public, one per line)
          <textarea name="links" rows={3} maxLength={2500} defaultValue={row.links.join("\n")} placeholder={"facebook.com/name\nyoutube.com/@name"} className={box} />
        </label>
      </div>
      {[
        { name: "model", label: "Model", work: row.model_work },
        { name: "influencer", label: "Influencer", work: row.influencer_work },
      ].map((role) => (
        <fieldset key={role.name} className="group/role mt-3">
          <label className="flex min-h-[44px] items-center gap-3">
            <input type="checkbox" name={role.name} defaultChecked={role.work !== null} className="h-5 w-5 accent-mag" />
            {role.label}
          </label>
          <label className="hidden group-has-[:checked]/role:block">
            Past work as {role.name} (public, one job per line)
            <textarea name={`${role.name}_work`} rows={3} maxLength={2000} defaultValue={role.work ?? ""} className={box} />
          </label>
        </fieldset>
      ))}
      <button disabled={saving} aria-busy={saving} className={"mt-3 min-h-[44px] rounded-xl st-btn-dark px-6 text-white" + (saving ? " saving" : "")}>
        Save
      </button>
      <p role="status" className="mt-2 text-mag empty:hidden">
        {message}
      </p>
      {(row.age === null || row.age < 18) && (
        <p className="mt-2 font-normal text-char/70">{row.age === null ? "Age missing" : "Under 18"}, so not shown on the website.</p>
      )}
    </form>
  )
}
