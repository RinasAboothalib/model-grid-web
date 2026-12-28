/** True for a real date written as YYYY-MM-DD. */
export function isDay(value: string) {
  const t = Date.parse(value + "T00:00:00Z")
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(t) && new Date(t).toISOString().startsWith(value)
}

/** Both times are optional "HH:MM"; an end needs an earlier start. */
export function validTimes(start: string, end: string) {
  const ok = (t: string) => t === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
  return ok(start) && ok(end) && (end === "" || (start !== "" && end > start))
}

/** The query returns one row per person on a shoot; this puts each shoot's people together. */
export function groupShoots<T extends { id: string }>(rows: T[]) {
  const groups = new Map<string, T[]>()
  for (const row of rows) groups.set(row.id, [...(groups.get(row.id) ?? []), row])
  return [...groups.values()]
}
