import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Read-only client for the central HOR App content database.
 *
 * Reads only the secure public views `public_blog_prachi` and
 * `public_blog_redirects_prachi` — never private ERP tables. The existing
 * website client (`src/lib/supabase.ts`) is untouched and still serves
 * contact leads and other site functionality.
 */
const centralUrl = import.meta.env.VITE_CENTRAL_CONTENT_SUPABASE_URL as string;
const centralKey =
  (import.meta.env.VITE_CENTRAL_CONTENT_SUPABASE_ANON_KEY as string) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string);

if (!centralUrl || !centralKey) {
  console.warn(
    "[CentralCMS] VITE_CENTRAL_CONTENT_SUPABASE_URL or VITE_CENTRAL_CONTENT_SUPABASE_ANON_KEY not set. " +
      "Blog listing and articles will show as empty until configured.",
  );
}

export const centralContent: SupabaseClient = createClient(
  centralUrl || "https://placeholder.supabase.co",
  centralKey || "placeholder",
  { auth: { persistSession: false } },
);

// ── Central blog view types ──────────────────────────────────

export interface CentralBlogPost {
  id: string;
  site_slug: string;
  site_domain: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  content_html: string | null;
  category: string | null;
  tags: string[] | null;
  author_name: string | null;
  seo_title: string | null;
  meta_description: string | null;
  focus_keywords: string[] | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  reading_time_minutes: number | null;
  faq_json: Array<{ q: string; a: string }> | null;
  schema_json: Record<string, unknown> | null;
  published_at: string | null;
  updated_at: string | null;
}

export interface CentralBlogRedirect {
  old_slug: string;
  new_slug: string;
  post_id: string;
}
