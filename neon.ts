import { defineConfig } from "@neon/config/v1"

// Postgres comes with every project; this adds the private bucket for applicant photos.
export default defineConfig({
  buckets: {
    "applicant-photos": {},
  },
})
