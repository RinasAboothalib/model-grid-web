import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env.local first.")
const sql = neon(process.env.DATABASE_URL)
const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8").replace(/^--.*$/gm, "")
for (const statement of schema.split(";").map((s) => s.trim()).filter(Boolean)) await sql.query(statement)
console.log("Database tables are ready.")
