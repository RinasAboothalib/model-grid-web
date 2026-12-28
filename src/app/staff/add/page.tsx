import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { isStaff } from "@/lib/server/auth"
import Shell from "../Shell"
import AddModel from "./AddModel"

export const metadata: Metadata = { title: "Add model | Model Grid", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function AddModelPage() {
  if (!(await isStaff())) redirect("/staff")
  return (
    <Shell active="add" title="Add a model">
      <div className="mx-auto flex w-full max-w-lg flex-col">
        <AddModel />
      </div>
    </Shell>
  )
}
