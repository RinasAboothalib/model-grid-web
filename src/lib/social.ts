export function instagramUrl(value: string) {
  const handle = value.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0]
  return /^[\w.]{1,30}$/.test(handle) ? `https://www.instagram.com/${handle}/` : ""
}

export function tiktokUrl(value: string) {
  const v = value.trim()
  if (/^@[\w.]{2,24}$/.test(v)) return `https://www.tiktok.com/${v}`
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`)
    return /(^|\.)tiktok\.com$/i.test(url.hostname) && url.pathname.length > 1 ? `https://${url.host}${url.pathname}` : ""
  } catch {
    return ""
  }
}

export const MAX_LINKS = 8

const SITES: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(x\.com|twitter\.com)$/, "X"],
  [/(^|\.)snapchat\.com$/, "Snapchat"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)(threads\.net|threads\.com)$/, "Threads"],
  [/(^|\.)pinterest\.com$/, "Pinterest"],
]

/** Any web links, on separate lines or spaced apart. A bare @name is Instagram. What isn't a link comes back in `bad`. */
export function parseLinks(text: string) {
  const links: string[] = []
  const bad: string[] = []
  for (const line of text.split(/,?\s+/).filter(Boolean)) {
    try {
      const url = new URL(line.startsWith("@") ? instagramUrl(line) : /^[a-z][a-z\d+.-]*:/i.test(line) ? line : `https://${line}`)
      if (!/^https?:$/.test(url.protocol) || !/\.[a-z]{2,}$/i.test(url.hostname) || url.username || url.href.length > 300) throw 0
      if (!links.includes(url.href)) links.push(url.href)
    } catch {
      bad.push(line)
    }
  }
  return { links, bad }
}

/** Everything a person can be found on, named and ready to show. */
export function socialLinks(instagram: string, tiktok: string, urls: string[]) {
  return [instagramUrl(instagram), tiktokUrl(tiktok), ...parseLinks(urls.join("\n")).links]
    .filter((href, i, all) => href && all.indexOf(href) === i)
    .map((href) => {
      const host = new URL(href).hostname.replace(/^www\./, "")
      return { href, label: SITES.find(([site]) => site.test(host))?.[1] ?? host }
    })
}
