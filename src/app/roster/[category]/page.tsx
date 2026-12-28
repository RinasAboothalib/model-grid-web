import Link from "next/link"
import { ViewTransition } from "react"
import { notFound } from "next/navigation"
import CategoryFolder from "@/components/CategoryFolder"
import { CATEGORIES } from "@/lib/categories"
import { getApprovedModels } from "@/lib/server/models"

export const dynamic = "force-dynamic" // approved people change; photo links expire

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  const folder = CATEGORIES.find((c) => c.slug === category)
  if (!folder) notFound()
  const models = (await getApprovedModels()).filter((m) => m.category === folder.id)

  return (
    <ViewTransition name={`folder-${folder.slug}`} share="morph" default="none">
      <main className="min-h-screen bg-ink px-[22px] py-10 text-cream">
        <div className="mx-auto max-w-[1220px]">
          <Link href="/#roster" className="inline-block py-3 text-sm underline underline-offset-4">
            Back to the site
          </Link>
          <h1 className="editorial-display mt-4">{folder.label}</h1>
          {models.length === 0 && <p className="mt-6">No one in this folder yet.</p>}
          <CategoryFolder models={models} />
        </div>
      </main>
    </ViewTransition>
  )
}
