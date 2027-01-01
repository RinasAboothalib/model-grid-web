import Link from "next/link"
import { ArrowLeft } from "lucide-react"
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
      <main className="min-h-screen bg-ink px-4 py-6 text-cream sm:px-[22px] sm:py-10">
        <div className="mx-auto max-w-[1220px]">
          <Link href="/#roster" className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-paper pl-4 pr-5 text-sm font-semibold text-ink hover:bg-mag hover:text-paper">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to the site
          </Link>
          <h1 className="editorial-display mt-8">{folder.label}</h1>
          {models.length === 0 && <p className="mt-6">No one in this folder yet.</p>}
          <CategoryFolder models={models} />
        </div>
      </main>
    </ViewTransition>
  )
}
