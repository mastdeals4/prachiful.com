/*
# Create Prachi Fulfagar CMS tables

1. New Tables
- `vp_blog_posts`: blog articles (title, slug, meta_title, meta_description, body, excerpt,
  target_market, content_pillar, faq_json, schema_json, og_image_url, reading_time_mins,
  keywords, published, published_at, created_at, updated_at).
- `vp_contact_leads`: consultation enquiries (full_name, email, phone, city_country,
  service_interested, preferred_mode, message, source, status, notes, created_at).
- `vp_social_drafts`: social media post drafts (topic, content_pillar, per-platform captions,
  hashtags_instagram, image_prompt, status, platform_targets, created_at).
- `vp_content_calendar`: weekly content plan (week_number, week_start_date, topic,
  content_pillar, target_market, blog_done, social_done, priority, notes).
- `vp_settings`: key/value settings store (key, value, description, is_secret, updated_at).
- `vp_social_accounts`: social account connections (platform, account_name, account_id,
  is_connected, postiz_channel_id, connected_at, updated_at).

2. Security
- RLS enabled on every table.
- Public read access to PUBLISHED blog posts only (SELECT with `published = true` filter).
- Full CRUD for `vp_blog_posts`, `vp_social_drafts`, `vp_content_calendar`, `vp_settings`,
  `vp_social_accounts` granted to anon + authenticated because the current admin panel
  uses a browser-side password gate, not Supabase auth. NOTE: this matches the existing
  app's trust model; tightening comes with the HOR App migration (Part C).
- `vp_contact_leads`: anyone can INSERT (public contact form path), authenticated can
  read/update for the leads inbox.

3. Important Notes
- Column shapes mirror the TypeScript interfaces in src/lib/supabase.ts exactly, so the
  existing app code works without changes.
- The old migration file in supabase/migrations/ only granted on vp_contact_leads and was
  never applied to this database; this migration is the authoritative schema.
*/

-- ── vp_blog_posts ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vp_blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  meta_title text,
  meta_description text,
  body text NOT NULL,
  excerpt text,
  target_market text NOT NULL DEFAULT 'India',
  content_pillar text NOT NULL DEFAULT 'General',
  faq_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  schema_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  og_image_url text,
  reading_time_mins integer NOT NULL DEFAULT 5,
  keywords text[] NOT NULL DEFAULT '{}',
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.vp_blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published blog posts" ON public.vp_blog_posts;
CREATE POLICY "Public can read published blog posts"
  ON public.vp_blog_posts FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Admin can insert blog posts" ON public.vp_blog_posts;
CREATE POLICY "Admin can insert blog posts"
  ON public.vp_blog_posts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update blog posts" ON public.vp_blog_posts;
CREATE POLICY "Admin can update blog posts"
  ON public.vp_blog_posts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete blog posts" ON public.vp_blog_posts;
CREATE POLICY "Admin can delete blog posts"
  ON public.vp_blog_posts FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vp_blog_posts TO anon, authenticated;

-- ── vp_contact_leads ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vp_contact_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text,
  phone text,
  city_country text,
  service_interested text,
  preferred_mode text,
  message text,
  source text NOT NULL DEFAULT 'website',
  status text NOT NULL DEFAULT 'new',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.vp_contact_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit a contact lead" ON public.vp_contact_leads;
CREATE POLICY "Anyone can submit a contact lead"
  ON public.vp_contact_leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can read contact leads" ON public.vp_contact_leads;
CREATE POLICY "Admin can read contact leads"
  ON public.vp_contact_leads FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can update contact leads" ON public.vp_contact_leads;
CREATE POLICY "Admin can update contact leads"
  ON public.vp_contact_leads FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete contact leads" ON public.vp_contact_leads;
CREATE POLICY "Admin can delete contact leads"
  ON public.vp_contact_leads FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT INSERT ON public.vp_contact_leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.vp_contact_leads TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.vp_contact_leads TO service_role;

-- ── vp_social_drafts ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vp_social_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  content_pillar text NOT NULL DEFAULT 'General',
  caption_instagram text,
  caption_youtube text,
  caption_facebook text,
  caption_linkedin text,
  caption_pinterest text,
  caption_threads text,
  hashtags_instagram text,
  image_prompt text,
  status text NOT NULL DEFAULT 'draft',
  platform_targets text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.vp_social_drafts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin can read social drafts" ON public.vp_social_drafts;
CREATE POLICY "Admin can read social drafts"
  ON public.vp_social_drafts FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can insert social drafts" ON public.vp_social_drafts;
CREATE POLICY "Admin can insert social drafts"
  ON public.vp_social_drafts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update social drafts" ON public.vp_social_drafts;
CREATE POLICY "Admin can update social drafts"
  ON public.vp_social_drafts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete social drafts" ON public.vp_social_drafts;
CREATE POLICY "Admin can delete social drafts"
  ON public.vp_social_drafts FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vp_social_drafts TO anon, authenticated;

-- ── vp_content_calendar ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vp_content_calendar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number integer NOT NULL,
  week_start_date date,
  topic text NOT NULL,
  content_pillar text NOT NULL DEFAULT 'General',
  target_market text NOT NULL DEFAULT 'India',
  blog_done boolean NOT NULL DEFAULT false,
  social_done boolean NOT NULL DEFAULT false,
  priority text NOT NULL DEFAULT 'medium',
  notes text
);

ALTER TABLE public.vp_content_calendar ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin can read calendar items" ON public.vp_content_calendar;
CREATE POLICY "Admin can read calendar items"
  ON public.vp_content_calendar FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can insert calendar items" ON public.vp_content_calendar;
CREATE POLICY "Admin can insert calendar items"
  ON public.vp_content_calendar FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update calendar items" ON public.vp_content_calendar;
CREATE POLICY "Admin can update calendar items"
  ON public.vp_content_calendar FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete calendar items" ON public.vp_content_calendar;
CREATE POLICY "Admin can delete calendar items"
  ON public.vp_content_calendar FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vp_content_calendar TO anon, authenticated;

-- ── vp_settings ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vp_settings (
  key text PRIMARY KEY,
  value text,
  description text,
  is_secret boolean NOT NULL DEFAULT false,
  updated_at timestamptz
);

ALTER TABLE public.vp_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin can read settings" ON public.vp_settings;
CREATE POLICY "Admin can read settings"
  ON public.vp_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can insert settings" ON public.vp_settings;
CREATE POLICY "Admin can insert settings"
  ON public.vp_settings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update settings" ON public.vp_settings;
CREATE POLICY "Admin can update settings"
  ON public.vp_settings FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete settings" ON public.vp_settings;
CREATE POLICY "Admin can delete settings"
  ON public.vp_settings FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vp_settings TO anon, authenticated;

-- ── vp_social_accounts ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vp_social_accounts (
  platform text PRIMARY KEY,
  account_name text,
  account_id text,
  is_connected boolean NOT NULL DEFAULT false,
  postiz_channel_id text,
  connected_at timestamptz,
  updated_at timestamptz
);

ALTER TABLE public.vp_social_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin can read social accounts" ON public.vp_social_accounts;
CREATE POLICY "Admin can read social accounts"
  ON public.vp_social_accounts FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can insert social accounts" ON public.vp_social_accounts;
CREATE POLICY "Admin can insert social accounts"
  ON public.vp_social_accounts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update social accounts" ON public.vp_social_accounts;
CREATE POLICY "Admin can update social accounts"
  ON public.vp_social_accounts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can delete social accounts" ON public.vp_social_accounts;
CREATE POLICY "Admin can delete social accounts"
  ON public.vp_social_accounts FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vp_social_accounts TO anon, authenticated;
