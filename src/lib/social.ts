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
