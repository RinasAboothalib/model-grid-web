-- Safe to run more than once: npm run db:setup

CREATE TABLE IF NOT EXISTS applications (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name        text NOT NULL,
  phone            text NOT NULL,
  instagram        text NOT NULL,
  tiktok           text NOT NULL DEFAULT '',
  age              smallint NOT NULL CHECK (age BETWEEN 5 AND 90),
  guardian_phone   text NOT NULL DEFAULT '',
  height_cm        smallint NOT NULL CHECK (height_cm BETWEEN 90 AND 230),
  dress_size       text NOT NULL,
  shoot_preference text NOT NULL CHECK (shoot_preference IN ('fashion', 'commercial', 'both')),
  status           text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'approved', 'rejected')),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Which public folder an approved person appears in.
ALTER TABLE applications ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'model' CHECK (category IN ('model', 'influencer'));

-- Past jobs shown in the public lookbook, one per line. Staff fill this in.
ALTER TABLE applications ADD COLUMN IF NOT EXISTS work text NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS applications_status_created ON applications (status, created_at DESC);

CREATE TABLE IF NOT EXISTS application_photos (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
  position       smallint NOT NULL,
  s3_key         text NOT NULL UNIQUE,
  size_bytes     integer NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (application_id, position)
);

-- Extra social links; Instagram and TikTok stay on applications because every applicant answers them.
CREATE TABLE IF NOT EXISTS social_links (
  application_id uuid NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
  url            text NOT NULL,
  PRIMARY KEY (application_id, url)
);

CREATE TABLE IF NOT EXISTS booking_requests (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  contact    text NOT NULL,
  details    text NOT NULL,
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS booking_requests_created ON booking_requests (created_at DESC);

CREATE TABLE IF NOT EXISTS rate_limits (
  key       text PRIMARY KEY,
  hits      integer NOT NULL,
  resets_at timestamptz NOT NULL
);

-- One row per shoot. Who is on it lives in shoot_people, so shoot details are stored once.
-- A database made before this split needs scripts/normalize-shoots.mjs run once.
CREATE TABLE IF NOT EXISTS shoots (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day        date NOT NULL,
  starts_at  time,
  ends_at    time,
  client     text NOT NULL,
  notes      text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shoot_people (
  shoot_id       uuid NOT NULL REFERENCES shoots (id) ON DELETE CASCADE,
  application_id uuid NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
  PRIMARY KEY (shoot_id, application_id)
);

CREATE INDEX IF NOT EXISTS shoots_day ON shoots (day);
CREATE INDEX IF NOT EXISTS shoot_people_person ON shoot_people (application_id);
