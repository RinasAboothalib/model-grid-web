// Run once: node --env-file=.env.local scripts/normalize-shoots.mjs
// Moves shoots from one row per person to one row per shoot. All or nothing.
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL)
const old = await sql`SELECT 1 FROM information_schema.columns WHERE table_name = 'shoots' AND column_name = 'application_id'`
if (!old.length) {
  console.log("Already normalised.")
  process.exit(0)
}
await sql.transaction([
  sql`CREATE TABLE IF NOT EXISTS shoot_people (
    shoot_id uuid NOT NULL REFERENCES shoots (id) ON DELETE CASCADE,
    application_id uuid NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
    PRIMARY KEY (shoot_id, application_id))`,
  // Rows with the same details were one shoot: keep the first and point everyone at it.
  sql`INSERT INTO shoot_people (shoot_id, application_id)
    SELECT first_value(id) OVER (PARTITION BY day, starts_at, ends_at, client, notes ORDER BY created_at, id), application_id
    FROM shoots ON CONFLICT DO NOTHING`,
  sql`DELETE FROM shoots WHERE id NOT IN (SELECT shoot_id FROM shoot_people)`,
  sql`ALTER TABLE shoots DROP COLUMN application_id`,
  sql`CREATE INDEX IF NOT EXISTS shoots_day ON shoots (day)`,
  sql`CREATE INDEX IF NOT EXISTS shoot_people_person ON shoot_people (application_id)`,
])
console.log("Shoots normalised.")
