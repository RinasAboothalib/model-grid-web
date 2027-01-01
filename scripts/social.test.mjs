// node scripts/social.test.mjs
import assert from "node:assert/strict"
import { instagramUrl, parseLinks, socialLinks, tiktokUrl } from "../src/lib/social.ts"

assert.equal(instagramUrl("@jane.doe"), "https://www.instagram.com/jane.doe/")
assert.equal(instagramUrl("https://instagram.com/jane_d?x=1"), "https://www.instagram.com/jane_d/")
assert.equal(instagramUrl("javascript:alert(1)"), "")
assert.equal(tiktokUrl("tiktok.com/@jane"), "https://tiktok.com/@jane")
assert.equal(tiktokUrl("none"), "")
assert.equal(tiktokUrl("https://evil.example/@jane"), "")
const parsed = parseLinks("facebook.com/jane\nhttps://youtu.be/abc\njavascript:alert(1)\nnot a link\nhttps://good.com@evil.example/\nfacebook.com/jane")
assert.deepEqual(parsed.links, ["https://facebook.com/jane", "https://youtu.be/abc"])
assert.deepEqual(parsed.bad, ["javascript:alert(1)", "not", "a", "link", "https://good.com@evil.example/"])
assert.deepEqual(parseLinks("@jane, tiktok.com/@jane snapchat.com/add/jane").links, ["https://www.instagram.com/jane/", "https://tiktok.com/@jane", "https://snapchat.com/add/jane"])
assert.deepEqual(parseLinks("@bad!name").bad, ["@bad!name"])
assert.deepEqual(socialLinks("@jane", "none", ["https://www.facebook.com/jane", "https://jane.lk/", "https://notfacebook.com/x"]).map((l) => l.label), ["Instagram", "Facebook", "jane.lk", "notfacebook.com"])
console.log("social links ok")
