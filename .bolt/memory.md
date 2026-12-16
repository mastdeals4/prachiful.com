# Project memory

## Product intent & audience

- Astrology / Vastu consultancy marketing site: services (palmistry, career astrology, pyramidology, residential/commercial/industrial Vastu, plot selection), blog, Vastu guide, contact/lead capture, calendar/booking, about.
- Public visitor-facing pages plus an admin back-office (admin, settings, leads, social routes) for content and lead management.

## Brand personality & voice

- Celestial/mystical theme: "celestial palm" branding asset, compass badge, `CelestialDecor` components, palm + Vastu combo imagery.
- Authoritative yet spiritual tone typical of Vastu/astrology consultancies.

## Visual design & UX direction

- Image-led pages: hero background images (services, Vastu guide), WebP service imagery, shared `PageHero` component for page headers.
- Reusable components: `ServiceCard`, `PageHero`, `CelestialDecor`, `Motion` (animation).
- TanStack Start file-based routes: dynamic blog slugs, dynamic service slugs, sitemap.xml route.
- Single global stylesheet (~123 kB CSS bundle).

## Decisions, constraints & rationale

- Stack: Vite + React with TanStack Start/Router (SSR build, client + server environments), Supabase backend, Nitro-based deployment.
- Production builds run twice (client then SSR); ~1.5 min client + ~13 s server.
- Vite config explicitly enables the Nitro deploy plugin (`nitro: true`) so a deployable server bundle is always produced regardless of environment detection.
- Benign TanStack build warnings about unused re-exports from `@tanstack/router-core` — ignored.
- Site is mostly static but not purely: Supabase is required for (1) blog posts loaded from DB and (2) the admin back-office (AI blog writer, leads inbox, content calendar, social post drafter, settings incl. API keys/integrations). Public pages other than blog are hardcoded static content.
- Contact form does NOT save enquiries to Supabase — it only opens a WhatsApp message; leads inbox stays empty. Wiring form → DB leads was offered as follow-up.
- Admin/lead/settings routes imply authentication; Supabase is the auth/data layer. Do not store credentials in code or memory.

## Open questions & assumptions

- Assume Supabase auth protects admin routes; exact role/RLS model not yet confirmed.
- Hosting platform details (Nitro preset target) inferred but not confirmed.
- Pending offer: connect contact form submissions to Supabase leads table so enquiries appear in admin leads inbox (currently WhatsApp-only).