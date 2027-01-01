import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { cache } from "react"
import { notFound } from "next/navigation"
import CategoryFolder from "@/components/CategoryFolder"
import { CATEGORIES } from "@/lib/categories"
import { getApprovedModels } from "@/lib/server/models"

export const dynamic = "force-dynamic" // approved people change; photo links expire

type Props = { params: Promise<{ category: string; id: string }> }

// Shared by the page and its link preview, so the database is asked once.
const load = cache(async (category: string, id: string) => {
  const folder = CATEGORIES.find((c) => c.slug === category)
  if (!folder) notFound()
  return { folder, model: (await getApprovedModels()).find((m) => m.category === folder.id && m.id === id) }
})

/** What WhatsApp and email show under the link. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, id } = await params
  const { model } = await load(category, id)
  const title = model ? `${model.name} | Model Grid` : "Model Grid"
  const description = model ? `${model.heightCm} cm${model.dressSize && ` · Size ${model.dressSize}`} · ${model.shoots}` : undefined
  const images = model?.photos.filter((url) => url.startsWith("https://")).slice(0, 1)
  return { title, description, openGraph: { title, description, images }, robots: { index: false } }
}

/** One person’s file, for clients to pass around. */
export default async function Page({ params }: Props) {
  const { category, id } = await params
  const { folder, model } = await load(category, id)

  return (
    <main className="min-h-screen bg-ink px-4 py-6 text-cream sm:px-[22px] sm:py-10">
      <div className="mx-auto max-w-[1220px]">
        <Link href={`/roster/${folder.slug}`} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-paper pl-4 pr-5 text-sm font-semibold text-ink hover:bg-mag hover:text-paper">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          See all {folder.label.toLowerCase()}
        </Link>
        <h1 className={model ? "sr-only" : "editorial-display mt-8"}>{model?.name ?? "Not available"}</h1>
        {model ? <CategoryFolder models={[model]} single /> : <p className="mt-6">This profile isn’t available right now.</p>}
      </div>
    </main>
  )
}
