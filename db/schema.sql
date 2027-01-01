-- Safe to run more than once: npm run db:setup

-- Everyone who has signed up or been added: details that are true whatever they are booked as.
CREATE TABLE IF NOT EXISTS people (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name        text NOT NULL,
  phone            text NOT NULL,
  instagram        text NOT NULL,
  tiktok           text NOT NULL DEFAULT '',
  age              smallint CHECK (age BETWEEN 5 AND 90),
  guardian_phone   text NOT NULL DEFAULT '',
  height_cm        smallint CHECK (height_cm BETWEEN 90 AND 230),
  dress_size       text NOT NULL,
  shoot_preference text NOT NULL CHECK (shoot_preference IN ('fashion', 'commercial', 'both')),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Staff can add someone before knowing these. Without an age they never show on the website.
ALTER TABLE people ALTER COLUMN age DROP NOT NULL;
ALTER TABLE people ALTER COLUMN height_cm DROP NOT NULL;

-- For the Female / Male filter on the website. Empty until the person or staff say which.
ALTER TABLE people ADD COLUMN IF NOT EXISTS gender text;
ALTER TABLE people DROP CONSTRAINT IF EXISTS people_gender_check,
  ADD CONSTRAINT people_gender_check CHECK (gender IN ('female', 'male', 'prefer not to say'));

-- Where each person's sign-up has got to. Only approved people can be booked or shown.
CREATE TABLE IF NOT EXISTS applications (
  person_id  uuid PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE,
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS applications_by_status ON applications (status, created_at DESC);

-- Who is a model and who is an influencer. Someone who is both has a row in each.
-- past_work is shown on the website, one job per line.
CREATE TABLE IF NOT EXISTS models (
  person_id uuid PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE,
  past_work text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS influencers (
  person_id uuid PRIMARY KEY REFERENCES people (id) ON DELETE CASCADE,
  past_work text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS photos (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  person_id  uuid NOT NULL REFERENCES people (id) ON DELETE CASCADE,
  position   smallint NOT NULL,
  s3_key     text NOT NULL UNIQUE,
  size_bytes integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (person_id, position)
);

-- Social pages on any site. people.instagram and people.tiktok hold what earlier sign-ups and staff entered.
CREATE TABLE IF NOT EXISTS social_links (
  person_id uuid NOT NULL REFERENCES people (id) ON DELETE CASCADE,
  url       text NOT NULL,
  PRIMARY KEY (person_id, url)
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
  shoot_id  uuid NOT NULL REFERENCES shoots (id) ON DELETE CASCADE,
  person_id uuid NOT NULL REFERENCES people (id) ON DELETE CASCADE,
  PRIMARY KEY (shoot_id, person_id)
);

CREATE INDEX IF NOT EXISTS shoots_day ON shoots (day);
CREATE INDEX IF NOT EXISTS shoot_people_person ON shoot_people (person_id);
