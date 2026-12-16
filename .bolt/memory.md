# Project memory

## Product intent & audience

- Astrology / Vastu consultancy marketing site: services (palmistry, career astrology, pyramidology, residential/commercial/industrial Vastu, plot selection), blog, Vastu guide, contact/lead capture, calendar/booking, about.
- Public visitor-facing pages plus an admin area (admin, settings, leads, social routes) for content and lead management.

## Brand personality & voice

- Celestial/mystical theme: "celestial palm" branding asset, compass badge, celestial decorative components (`CelestialDecor`), palm + Vastu combo imagery.
- Authoritative yet spiritual tone typical of Vastu/astrology consultancies.

## Visual design & UX direction

- Rich image-led pages: hero background images (services, Vastu guide), WebP service imagery, shared `PageHero` component for page headers.
- Reusable components: `ServiceCard`, `PageHero`, `CelestialDecor`, `Motion` (animation).
- Routed architecture (TanStack Start file-based routes): dynamic blog slugs, dynamic service slugs, sitemap.xml route.
- Styling via a single global stylesheet (~123 kB CSS bundle).

## Decisions, constraints & rationale

- Stack: Vite + React with TanStack Start/Router (SSR build, client + server environments), Supabase backend, Nitro-based deployment.
- Production builds run twice (client then SSR); normal build duration ~1.5 min client + ~13 s server.
- Vite config explicitly enables the Nitro deploy plugin (`nitro: true`) so a deployable server bundle is always produced regardless of environment detection; verified a clean full build after this fix.
- Benign TanStack build warnings about unused re-exports from `@tanstack/router-core` — ignored, not errors.
- Admin/lead/settings routes imply authentication requirements; Supabase is the auth/data layer. Do not store credentials in code or memory.

## Open questions & assumptions

- Assume Supabase auth protects admin routes; exact role/RLS model not yet confirmed.
- Hosting platform details (Nitro preset target) inferred but not confirmed.
- Lead/contact submission flow exists (contact route is largest page chunk); backend handling details unknown.