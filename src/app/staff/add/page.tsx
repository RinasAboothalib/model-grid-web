import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { isStaff } from "@/lib/server/auth"
import AddModel from "./AddModel"

export const metadata: Metadata = { title: "Add model | Model Grid", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function AddModelPage() {
  if (!(await isStaff())) redirect("/staff")
  return (
    <main className="flex min-h-screen justify-center bg-cream px-4 py-6 text-ink">
      <div className="flex w-full max-w-lg flex-col">
        <Link href="/staff?tab=available" className="text-sm font-semibold underline underline-offset-4">
          ← Back to dashboard
        </Link>
        <AddModel />
      </div>
    </main>
  )
}
