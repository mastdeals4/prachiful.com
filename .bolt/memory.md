# Project memory

## Product intent & audience

- Astrology / Vastu consultancy marketing site for prachifulfagar.com: services (palmistry, career astrology, pyramidology, residential/commercial/industrial Vastu, plot selection), blog, Vastu guide, contact/lead capture, calendar/booking, about.
- Public visitor-facing pages plus an admin back-office (admin, settings, leads, social routes).
- Blog authoring/AI generation/publishing now lives in the external central "HOR App" CMS; this site only reads and displays published articles in its own design.

## Brand personality & voice

- Celestial/mystical theme: "celestial palm" branding asset, compass badge, `CelestialDecor` components, palm + Vastu combo imagery.
- Authoritative yet spiritual tone typical of Vastu/astrology consultancies.

## Visual design & UX direction

- Image-led pages: hero background images, WebP service imagery, shared `PageHero` component.
- Reusable components: `ServiceCard`, `PageHero`, `CelestialDecor`, `Motion`.
- Blog design is frozen: existing background/colours, typography, header/nav, footer, spacing, branding, and consultation/WhatsApp CTA sections must not be redesigned. Only article content, title, photos, and metadata come from the central CMS.
- Blog listing: article cards (cover photo, category chip, reading time, date, title, excerpt, "Read more") with loading skeletons and a "Coming soon" empty state.
- Article page: warm-toned header, author block, cover photo, FAQ cards, CTA band; sanitised HTML content from CMS (old Markdown renderer retired).

## Decisions, constraints & rationale

- Stack: Vite + React with TanStack Start/Router (SSR build), Supabase, Nitro-based deployment; Vite config enables the Nitro deploy plugin (`nitro: true`).
- Site is mostly static; Supabase used for admin back-office (leads, calendar, social drafts, settings) — no credentials in code or memory.
- Blog now reads from the central HOR App Supabase project (ref `gtyxjbpbsvzdqfiamnvh`) via separate public env vars (`VITE_CENTRAL_CONTENT_SUPABASE_URL`, anon key as `VITE_CENTRAL_CONTENT_SUPABASE_ANON_KEY`) and a dedicated read-only client.
- Read only the secure public views `public_blog_prachi` (published articles incl. SEO metadata, FAQ, structured data fields) and `public_blog_redirects_prachi` (permanent redirects for changed slugs). Never query private `blog_posts`/ERP tables.
- The pre-existing local Supabase client for contact/leads/settings was NOT replaced; contact form still only opens WhatsApp (does not save to DB).
- URLs preserved: `/blog` and `/blog/:slug`; original slugs kept; unknown slugs → 404.
- Sitemap is generated at build time from published articles only — drafts can never appear publicly.
- Old local Blog Writer retired: admin blog page is now a pointer to HOR App (URL configurable via `VITE_HOR_APP_URL`, not set yet); dashboard blog card counts central published articles; calendar "Write" button points to HOR App. Leads, social drafts, settings untouched.
- Migration check: old `vp_blog_posts` and central `blog_posts` both empty (0 rows) — no data migration or backup needed.
- On Bolt static hosting, article pages load the shell first then fetch content (full metadata present; not fully pre-rendered HTML per article).
- Benign TanStack build warnings about unused `@tanstack/router-core` re-exports — ignored.

## Open questions & assumptions

- Assume Supabase auth protects admin routes; exact role/RLS model not yet confirmed.
- Hosting platform details (Nitro preset target) inferred but not confirmed.
- Pending offer: connect contact form submissions to Supabase leads table (currently WhatsApp-only).
- `VITE_HOR_APP_URL` not yet set, so the admin "Open HOR App" button is inert until configured.
- Blog pages can't be fully verified against real data until the first article is published in HOR App (CMS currently empty).
- Two pre-existing loose-typing lint warnings in the admin dashboard file, not yet addressed.