// node scripts/social.test.mjs
import assert from "node:assert/strict"
import { instagramUrl, tiktokUrl } from "../src/lib/social.ts"

assert.equal(instagramUrl("@jane.doe"), "https://www.instagram.com/jane.doe/")
assert.equal(instagramUrl("https://instagram.com/jane_d?x=1"), "https://www.instagram.com/jane_d/")
assert.equal(instagramUrl("javascript:alert(1)"), "")
assert.equal(tiktokUrl("tiktok.com/@jane"), "https://tiktok.com/@jane")
assert.equal(tiktokUrl("none"), "")
assert.equal(tiktokUrl("https://evil.example/@jane"), "")
console.log("social links ok")
