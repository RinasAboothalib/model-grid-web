import { photoUrl } from "@/lib/server/s3"

/** A person's first photo, or one of the site's sample silhouettes if they have none. */
export async function avatarUrl(key: string | null, index: number) {
  const url = key ? await photoUrl(key).catch(() => "") : ""
  return url || `/assets/sample/${(index % 4) + 1}-1.svg`
}
