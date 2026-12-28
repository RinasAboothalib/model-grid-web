// Run once, together with the deploy that needs it: npm run db:split
// Splits the old applications table into people, applications, models and influencers. All or nothing.
import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env.local first.")
const sql = neon(process.env.DATABASE_URL)
const old = await sql`SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'applications' AND column_name = 'full_name'`
if (!old.length) {
  console.log("Already split.")
  process.exit(0)
}
// Renaming keeps every row, photo and booking attached to the same person.
await sql.transaction([
  sql`ALTER TABLE applications RENAME TO people`,
  sql`CREATE TABLE applications (
    person_id  uuid PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE,
    status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'approved', 'rejected')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now())`,
  sql`INSERT INTO applications SELECT id, status, created_at, updated_at FROM people`,
  sql`CREATE INDEX applications_by_status ON applications (status, created_at DESC)`,
  sql`CREATE TABLE models (person_id uuid PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE, past_work text NOT NULL DEFAULT '')`,
  sql`CREATE TABLE influencers (person_id uuid PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE, past_work text NOT NULL DEFAULT '')`,
  // Work or a folder set before approval is kept too.
  sql`INSERT INTO models SELECT id, work FROM people WHERE category = 'model' AND (status = 'approved' OR work <> '')`,
  sql`INSERT INTO influencers SELECT id, work FROM people WHERE category = 'influencer'`,
  sql`ALTER TABLE people DROP COLUMN status, DROP COLUMN created_at, DROP COLUMN category, DROP COLUMN work`,
  sql`ALTER TABLE application_photos RENAME TO photos`,
  sql`ALTER TABLE photos RENAME COLUMN application_id TO person_id`,
  sql`ALTER TABLE social_links RENAME COLUMN application_id TO person_id`,
  sql`ALTER TABLE shoot_people RENAME COLUMN application_id TO person_id`,
])
const [n] = await sql`SELECT (SELECT count(*) FROM people)::int AS people, (SELECT count(*) FROM applications)::int AS applications,
  (SELECT count(*) FROM models)::int AS models, (SELECT count(*) FROM influencers)::int AS influencers, (SELECT count(*) FROM photos)::int AS photos`
console.log("Tables split.", n)
