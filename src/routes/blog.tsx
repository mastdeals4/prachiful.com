import {
  createFileRoute,
  Link,
  Outlet,
  useLocation,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, ArrowRight, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/prachi/PageHero";
import { MotionSection } from "@/components/prachi/Motion";
import { centralContent, type CentralBlogPost } from "@/lib/centralContent";
import { prerenderPosts } from "@/generated/blogPrerender";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      {
        title: "Blog | Prachi Fulfagar — Vastu, Palmistry & Astrology Insights",
      },
      {
        name: "description",
        content:
          "Expert insights on Vastu Shastra, Palmistry and Vedic Astrology from internationally awarded consultant Prachi Fulfagar.",
      },
      { property: "og:title", content: "Blog | Prachi Fulfagar" },
      {
        property: "og:description",
        content:
          "Vastu, Palmistry and Astrology insights — for India and international readers.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://prachifulfagar.com/blog" },
      { name: "twitter:title", content: "Blog | Prachi Fulfagar" },
      {
        name: "twitter:description",
        content:
          "Vastu, Palmistry and Astrology insights — for India and international readers.",
      },
    ],
    links: [{ rel: "canonical", href: "https://prachifulfagar.com/blog" }],
  }),
  component: BlogPage,
});

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function BlogPage() {
  const location = useLocation();
  // Seeded from build-time fetch so the prerendered HTML already contains the
  // article cards; refreshed live from the central CMS in the browser.
  const [posts, setPosts] = useState<CentralBlogPost[]>(prerenderPosts);
  const [loading, setLoading] = useState(prerenderPosts.length === 0);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    async function load() {
      const centralUrl = import.meta.env.VITE_CENTRAL_CONTENT_SUPABASE_URL;
      if (!centralUrl || centralUrl.includes("placeholder")) {
        // CMS not configured — a connection problem, not an empty blog.
        setLoadError(true);
        setLoading(false);
        return;
      }
      const { data, error } = await centralContent
        .from("public_blog_prachi")
        .select("*")
        .order("published_at", { ascending: false });

      if (error) {
        setLoadError(true);
      } else if (data) {
        setPosts(data);
      }
      setLoading(false);
    }
    load();
  }, []);

  // Article pages (/blog/$slug) are children of this route — render them via
  // the outlet instead of the listing (same pattern as the services layout).
  if (location.pathname !== "/blog") {
    return <Outlet />;
  }

  return (
    <>
      <PageHero
        eyebrow="BLOG"
        title="Insights for a balanced life"
        copy="Notes on homes, hands and planetary wisdom — written for readers across India and internationally."
      />

      <MotionSection className="pf-section bg-background pt-10">
        <div className="pf-container">
          {loading && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="pf-card animate-pulse rounded-xl p-6">
                  <div className="mb-4 h-3 w-20 rounded bg-border" />
                  <div className="mb-2 h-5 w-3/4 rounded bg-border" />
                  <div className="h-4 w-full rounded bg-border" />
                  <div className="mt-2 h-4 w-2/3 rounded bg-border" />
                </div>
              ))}
            </div>
          )}

          {!loading && loadError && (
            <div className="mx-auto max-w-xl rounded-2xl border border-border bg-warm p-10 text-center">
              <TriangleAlert className="mx-auto mb-4 h-8 w-8 text-accent" />
              <p className="pf-eyebrow pf-eyebrow-center mb-3">
                Connection issue
              </p>
              <h2 className="font-heading text-2xl font-light text-foreground">
                We couldn't load the articles
              </h2>
              <p className="pf-body mt-3">
                Something went wrong while connecting to the content library.
                Please try again in a moment.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild variant="hero">
                  <a href="/blog">Try Again</a>
                </Button>
                <Button asChild variant="porcelain">
                  <Link to="/contact">Contact Prachi</Link>
                </Button>
              </div>
            </div>
          )}

          {!loading && !loadError && posts.length === 0 && (
            <div className="mx-auto max-w-xl rounded-2xl border border-border bg-warm p-10 text-center">
              <BookOpen className="mx-auto mb-4 h-8 w-8 text-accent" />
              <p className="pf-eyebrow pf-eyebrow-center mb-3">Coming soon</p>
              <h2 className="font-heading text-2xl font-light text-foreground">
                New articles coming soon
              </h2>
              <p className="pf-body mt-3">
                In the meantime, explore the Vastu Directional Guide or get in
                touch with Prachi directly.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild variant="porcelain">
                  <Link to="/vastu-guide">View Vastu Guide</Link>
                </Button>
                <Button asChild variant="hero">
                  <Link to="/contact">Book a Consultation</Link>
                </Button>
              </div>
            </div>
          )}

          {!loading && posts.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="pf-card group block overflow-hidden rounded-xl transition hover:border-accent"
                >
                  {post.cover_image_url && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-warm">
                      <img
                        src={post.cover_image_url}
                        alt={post.cover_image_alt || post.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      {post.category && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-medium text-amber-700">
                          {post.category}
                        </span>
                      )}
                      {post.reading_time_minutes != null && (
                        <span className="text-[11px] text-muted-foreground">
                          {post.reading_time_minutes} min read
                        </span>
                      )}
                      {post.published_at && (
                        <span className="ml-auto text-[10px] text-muted-foreground">
                          {formatDate(post.published_at)}
                        </span>
                      )}
                    </div>
                    <h2 className="font-heading text-[20px] font-light leading-snug text-foreground group-hover:text-accent transition">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="mt-2 text-[13px] font-light leading-relaxed text-muted-foreground line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="mt-5 flex items-center gap-1 text-[12px] font-medium text-accent">
                      Read more
                      <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </MotionSection>
    </>
  );
}
