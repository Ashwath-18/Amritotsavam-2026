-- ============================================================================
-- Amritotsavam 2026 - Supabase PostgreSQL Schema
-- Run this entire script inside your Supabase SQL Editor
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (Students & Admins)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  phone_number TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  academic_year TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('ADMIN', 'STUDENT')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'BLOCKED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Events & Cultural Programs
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  rules TEXT DEFAULT '',
  venue TEXT NOT NULL,
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '/fallback.jpg',
  is_group BOOLEAN NOT NULL DEFAULT FALSE,
  min_team_size INT NOT NULL DEFAULT 1,
  max_team_size INT NOT NULL DEFAULT 1,
  max_participants INT NOT NULL DEFAULT 100,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UPCOMING', 'ONGOING', 'COMPLETED', 'CLOSED')),
  organizer_name TEXT NOT NULL DEFAULT 'Cultural Committee',
  organizer_phone TEXT NOT NULL DEFAULT '',
  prizes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Event Registrations (Solo & Team — stores manually submitted per-event details)
CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  participant_name TEXT NOT NULL DEFAULT '',
  participant_roll_number TEXT NOT NULL DEFAULT '',
  participant_email TEXT NOT NULL DEFAULT '',
  participant_phone TEXT NOT NULL DEFAULT '',
  participant_department TEXT NOT NULL DEFAULT '',
  participant_academic_year TEXT NOT NULL DEFAULT '',
  team_name TEXT DEFAULT '',
  total_members INT NOT NULL DEFAULT 1,
  members JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'CONFIRMED' CHECK (status IN ('CONFIRMED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe migration if you already ran an earlier version of schema.sql
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS participant_name TEXT NOT NULL DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS participant_roll_number TEXT NOT NULL DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS participant_email TEXT NOT NULL DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS participant_phone TEXT NOT NULL DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS participant_department TEXT NOT NULL DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS participant_academic_year TEXT NOT NULL DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_registration
  ON registrations (event_id, user_id)
  WHERE status = 'CONFIRMED';

-- 4. Live Updates & Fest News
CREATE TABLE IF NOT EXISTS live_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Announcement' CHECK (
    category IN ('Announcement', 'Upcoming', 'Completed', 'Schedule Change', 'Results', 'News')
  ),
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  image_url TEXT DEFAULT '',
  author_name TEXT NOT NULL DEFAULT 'Amritotsavam Admin',
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Results & Department Scoreboard
CREATE TABLE IF NOT EXISTS results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  department TEXT NOT NULL,
  position TEXT NOT NULL,
  winner_name TEXT NOT NULL,
  points INT NOT NULL DEFAULT 0,
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful Indexes
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_registrations_event ON registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user ON registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_updates_created ON live_updates(created_at DESC);

-- Enable Row Level Security (RLS) on all tables.
-- Server routes use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS,
-- while anon/public client keys are denied direct table access.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- Ensure service_role always has table & sequence permissions (required on newer Supabase projects)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ============================================================================
-- Seed Default Admin Account (Change password immediately after first login!)
-- Default Admin: admin@amritotsavam.edu / Admin@2026
-- ============================================================================
INSERT INTO users (name, email, password_hash, roll_number, phone_number, department, academic_year, role, status)
VALUES
  (
    'ADMIN',
    'admin@amritotsavam.edu',
    '$2a$10$0rILcLEQnmY3/FnVONl4Me0NfUrlN4h2/QxXOkr241U54DfTjCswW',
    'ADMIN',
    '',
    '',
    '',
    'ADMIN',
    'ACTIVE'
  )
ON CONFLICT (email) DO NOTHING;

-- Optional starter events (only inserted when the events table is empty)
INSERT INTO events (title, category, description, rules, venue, event_date, event_time, image_url, is_group, min_team_size, max_team_size, max_participants, status, organizer_name, organizer_phone, prizes)
SELECT v.title, v.category, v.description, v.rules, v.venue, v.event_date, v.event_time, v.image_url, v.is_group, v.min_team_size, v.max_team_size, v.max_participants, v.status, v.organizer_name, v.organizer_phone, v.prizes
FROM (VALUES
  (
    'Nrityanjali — Classical & Folk Dance',
    'Dance',
    'Celebrate rhythm and heritage on the main Amriteshwari Hall stage. Open to solo classical and folk dancers across all departments.',
    E'1. Performance duration: 4-6 minutes.\n2. Audio tracks must be submitted in MP3 format 2 hours before the slot.\n3. Props are allowed with prior approval from the stage coordinator.',
    'Amriteshwari Hall', '2026-03-20', '10:00 AM', '/posters/dance.jpg', FALSE, 1, 1, 40, 'OPEN', 'Meera Nair', '9491550825', '1st: Trophy + Gold Medal • 2nd: Silver Medal • 3rd: Bronze Medal'
  ),
  (
    'Swara Tarang — Battle of Bands',
    'Music',
    'Bring your acoustic, fusion, or rock band to electrify the evening amphitheatre crowd with live original or cover sets.',
    E'1. Team size: 3 to 7 members.\n2. Standard drum kit and stage monitors provided; bring your own guitars/keyboards.\n3. Stage setup + performance window: 15 minutes total.',
    'AB3 Open Air Amphitheatre', '2026-03-21', '05:30 PM', '/posters/music.jpg', TRUE, 3, 7, 20, 'OPEN', 'Lingesh K V', '9489762816', '1st: Championship Trophy • 2nd: Runner-Up Plaque'
  ),
  (
    'Rangabhoomi — Street Play (Nukkad Natak)',
    'Drama & Theatre',
    'High-energy street theatre spotlighting social themes through music, mime, and powerful ensemble storytelling.',
    E'1. Team size: 5 to 10 members.\n2. No microphones or electronic sound systems allowed.\n3. Maximum performance time: 12 minutes.',
    'Academic Block 1 Quadrangle', '2026-03-21', '02:00 PM', '/posters/drama.jpg', TRUE, 5, 10, 15, 'UPCOMING', 'Karthik Subramanian', '9840011223', 'Best Ensemble • Best Script • Best Performer'
  ),
  (
    'Chitrakala — Live Canvas & Mandala Art',
    'Fine Arts',
    'Express cultural motifs and contemporary themes on canvas within 2 hours using acrylics or ink.',
    E'1. Individual participation.\n2. A3 canvas sheet will be provided at the venue; bring your own brushes and colors.\n3. Theme will be revealed on the spot.',
    'Sudhamani Hall Studio', '2026-03-20', '11:30 AM', '/posters/fine-arts.jpg', FALSE, 1, 1, 50, 'OPEN', 'Divya S', '9789022334', '1st, 2nd & 3rd Place Certificates & Art Kits'
  ),
  (
    'Vagdevi — Turncoat Debate & Elocution',
    'Literary',
    'Test wit, clarity, and rhetorical agility by switching stances on cultural and contemporary topics mid-speech.',
    E'1. Solo event.\n2. 3 minutes speaking time + 1 minute rebuttal.\n3. Language: English.',
    'ASB Seminar Hall 2', '2026-03-19', '09:30 AM', '/posters/literary.jpg', FALSE, 1, 1, 30, 'COMPLETED', 'Prathibha Prasad', '9491550825', 'Best Orator Trophy & Department Points'
  ),
  (
    'Drishya — On-Campus Cultural Photowalk',
    'Photography & Film',
    'Capture the candid emotions, colors, and moments of Amritotsavam in a curated 3-frame visual story.',
    E'1. Solo entry (DSLR or Mobile).\n2. Basic color correction allowed; no AI generation or heavy manipulation.\n3. Submit 3 RAW + JPEG frames by 6:00 PM.',
    'Main Campus Grounds', '2026-03-20', '01:00 PM', '/posters/photography.jpg', FALSE, 1, 1, 60, 'ONGOING', 'Arjun Menon', '9940880052', 'Featured Campus Exhibition + Best Storyteller Award'
  )
) AS v(title, category, description, rules, venue, event_date, event_time, image_url, is_group, min_team_size, max_team_size, max_participants, status, organizer_name, organizer_phone, prizes)
WHERE NOT EXISTS (SELECT 1 FROM events);

-- Optional starter live update
INSERT INTO live_updates (title, content, category, author_name, is_pinned)
SELECT
  'Registrations Open for Amritotsavam 2026!',
  'Welcome to the official Amritotsavam 2026 portal. Browse upcoming cultural programs, register solo or with your team, and receive instant confirmation in your student mail.',
  'Announcement',
  'Amritotsavam Admin',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM live_updates);

-- ============================================================================
-- Supabase Storage Bucket (Run via Dashboard -> Storage or SQL below)
-- Create a public bucket named: amritotsavam-media
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('amritotsavam-media', 'amritotsavam-media', true)
ON CONFLICT (id) DO NOTHING;
