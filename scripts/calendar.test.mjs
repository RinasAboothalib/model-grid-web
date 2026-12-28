import assert from "node:assert/strict"
import { groupShoots, isDay, validTimes } from "../src/lib/calendar.ts"

assert.ok(isDay("2028-02-29"))
for (const bad of ["2027-02-29", "2027-13-01", "2027-1-1", "", "x"]) assert.ok(!isDay(bad), bad)
for (const [a, b] of [["", ""], ["10:00", ""], ["10:00", "12:30"]]) assert.ok(validTimes(a, b), `${a}-${b}`)
for (const [a, b] of [["", "12:00"], ["12:00", "10:00"], ["10:00", "10:00"], ["25:00", ""]]) assert.ok(!validTimes(a, b), `${a}-${b}`)
console.log("calendar ok")

const row = (id, model) => ({ id, model })
assert.deepEqual(groupShoots([row("1", "a"), row("2", "c"), row("1", "b")]).map((g) => g.map((r) => r.model)), [["a", "b"], ["c"]])
console.log("grouping ok")
