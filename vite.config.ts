// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Bolt hosting publishes a static folder, so the build emits a static site into dist/:
// - Prerendered marketing pages (each route gets real HTML for SEO).
// - An SPA shell at dist/index.html that also serves /blog, /blog/$slug, /admin
//   (they load data from Supabase in the browser; deep-link refresh is handled
//   by the public/_redirects fallback rule).
// - A build-time sitemap.xml (published blog slugs are merged in by
//   scripts/merge-blog-sitemap.mjs after the build).
// `nitro: false` skips the Cloudflare server bundle so the static client output
// stays directly inside dist/.
export default defineConfig({
  nitro: false,
  vite: {
    build: { outDir: "dist" },
    environments: {
      client: { build: { outDir: "dist" } },
      server: { build: { outDir: ".server" } },
    },
  },
  tanstackStart: {
    spa: {
      enabled: true,
      maskPath: "/",
      prerender: { outputPath: "/index.html" },
    },
    prerender: {
      crawlLinks: true,
    },
    pages: [
      { path: "/", prerender: { enabled: true }, sitemap: { priority: 1.0, changefreq: "weekly" } },
      { path: "/about", prerender: { enabled: true }, sitemap: { priority: 0.8, changefreq: "monthly" } },
      { path: "/services", prerender: { enabled: true }, sitemap: { priority: 0.9, changefreq: "monthly" } },
      { path: "/services/palm-vastu-combo", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/residential-vastu", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/commercial-vastu", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/industrial-vastu", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/palmistry", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/pyramidology", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/energy-balancing", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/colour-guidelines", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/remote", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/plot-selection", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/career-astrology", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/services/marriage-astrology", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/vastu-guide", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "monthly" } },
      { path: "/contact", prerender: { enabled: true }, sitemap: { priority: 0.8, changefreq: "monthly" } },
      { path: "/blog", prerender: { enabled: true }, sitemap: { priority: 0.7, changefreq: "weekly" } },
    ],
    sitemap: {
      enabled: true,
      outputPath: "sitemap.xml",
      host: "https://prachifulfagar.com",
    },
  },
});
