import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from "@tanstack/react-router";
import { ArrowLeft, Clock, Calendar } from "lucide-react";
import DOMPurify from "isomorphic-dompurify";
import { Button } from "@/components/ui/button";
import { MotionSection } from "@/components/prachi/Motion";
import { centralContent, type CentralBlogPost } from "@/lib/centralContent";
import { prerenderPosts, prerenderRedirects } from "@/generated/blogPrerender";
import { whatsappUrl } from "@/components/prachi/site-data";

const SITE_URL = "https://prachifulfagar.com";

async function loadPost(slug: string): Promise<CentralBlogPost | null> {
  // During build-time prerender, use the fetched CMS snapshot; in the browser,
  // always go live so freshly published or edited articles show up immediately.
  if (typeof window === "undefined") {
    return prerenderPosts.find((p) => p.slug === slug) ?? null;
  }
  const { data } = await centralContent
    .from("public_blog_prachi")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  return data ?? null;
}

export const Route = createFileRoute("/blog/$slug")({
  // Server-side load so crawlers see the real article content and metadata.
  loader: async ({ params }) => {
    const post = await loadPost(params.slug);
    if (!post) {
      // Old slug? Permanently redirect to the new URL from the central CMS.
      const redir = prerenderRedirects.find((r) => r.old_slug === params.slug);
      if (redir) {
        throw redirect({
          to: "/blog/$slug",
          params: { slug: redir.new_slug },
          replace: true,
          statusCode: 301,
        });
      }
      const { data: liveRedir } = await centralContent
        .from("public_blog_redirects_prachi")
        .select("new_slug")
        .eq("old_slug", params.slug)
        .maybeSingle();
      if (liveRedir?.new_slug) {
        throw redirect({
          to: "/blog/$slug",
          params: { slug: liveRedir.new_slug },
          replace: true,
          statusCode: 301,
        });
      }
      throw notFound();
    }
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post as CentralBlogPost | undefined;
    if (!post) {
      return { meta: [{ title: "Article not found | Prachi Fulfagar" }] };
    }
    const url = post.canonical_url || `${SITE_URL}/blog/${post.slug}`;
    const title = post.seo_title || post.title;
    const description = post.meta_description || post.excerpt || "";
    const image = post.og_image_url || post.cover_image_url || undefined;
    return {
      meta: [
        { title: `${title} | Prachi Fulfagar` },
        { name: "description", content: description },
        { property: "og:title", content: post.og_title || title },
        {
          property: "og:description",
          content: post.og_description || description,
        },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(image ? [{ property: "og:image", content: image }] : []),
        {
          name: "twitter:card",
          content: image ? "summary_large_image" : "summary",
        },
        { name: "twitter:title", content: post.og_title || title },
        {
          name: "twitter:description",
          content: post.og_description || description,
        },
        ...(image ? [{ name: "twitter:image", content: image }] : []),
        ...(post.focus_keywords?.length
          ? [{ name: "keywords", content: post.focus_keywords.join(", ") }]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: BlogPostPage,
});

// Strip scripts, event handlers, javascript: URLs and iframes/objects from
// CMS-provided HTML before it is rendered. Keeps headings, links, tables,
// images, captions and formatting. Runs in the browser AND during build-time
// prerendering (isomorphic-dompurify uses jsdom on the server side).
function sanitizeArticleHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    FORBID_TAGS: ["style", "form", "input", "textarea", "button"],
    FORBID_ATTR: ["style"],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|\/|#)/i,
  });
}

function BlogPostPage() {
  const { post } = Route.useLoaderData() as { post: CentralBlogPost };
  const safeHtml = sanitizeArticleHtml(post.content_html || "");
  const faqs = post.faq_json ?? [];

  // The CMS defaults schema_json to an empty object — only trust it when it
  // actually carries content, otherwise build the Article schema ourselves.
  const cmsSchema =
    post.schema_json && Object.keys(post.schema_json).length > 0
      ? post.schema_json
      : null;
  const articleSchema = cmsSchema ?? {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    author: {
      "@type": "Person",
      name: post.author_name || "Prachi Fulfagar",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "Prachi Fulfagar",
      url: SITE_URL,
    },
    description: post.meta_description || post.excerpt || "",
    ...(post.cover_image_url ? { image: post.cover_image_url } : {}),
    ...(post.published_at ? { datePublished: post.published_at } : {}),
    ...(post.updated_at ? { dateModified: post.updated_at } : {}),
  };

  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <>
      <script type="application/ld+json">
        {JSON.stringify(articleSchema)}
      </script>
      {faqSchema && (
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      )}

      {/* Article header */}
      <div className="bg-warm py-16">
        <div className="pf-container max-w-[720px]">
          <Link
            to="/blog"
            className="mb-8 inline-flex items-center gap-2 text-[12px] text-muted-foreground transition hover:text-accent"
          >
            <ArrowLeft className="h-3 w-3" /> Back to Blog
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
            {post.category && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-[10px] font-medium text-accent">
                {post.category}
              </span>
            )}
            {post.reading_time_minutes != null && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {post.reading_time_minutes} min
                read
              </span>
            )}
            {post.published_at && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(post.published_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
          <h1 className="font-heading mt-5 text-[40px] font-light leading-[1.15] text-foreground md:text-[48px]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-4 text-[16px] font-light leading-relaxed text-muted-foreground">
              {post.excerpt}
            </p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-[12px] font-medium text-accent">
              PF
            </div>
            <div>
              <p className="text-[13px] font-medium text-foreground">
                {post.author_name || "Prachi Fulfagar"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Vastu · Palmistry · Astrology
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cover photograph */}
      {post.cover_image_url && (
        <MotionSection className="bg-background pt-10">
          <div className="pf-container max-w-[880px]">
            <img
              src={post.cover_image_url}
              alt={post.cover_image_alt || post.title}
              className="aspect-[16/9] w-full rounded-2xl border border-border object-cover"
            />
          </div>
        </MotionSection>
      )}

      {/* Article body */}
      <MotionSection className="pf-section bg-background pt-10">
        <div className="pf-container max-w-[720px]">
          <div
            className="prose-pf"
            // Sanitized above: scripts, event handlers and javascript: URLs removed.
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />

          {/* FAQ section — LLM friendly */}
          {faqs.length > 0 && (
            <div className="mt-14 border-t border-border pt-10">
              <h2 className="font-heading text-[28px] font-light text-foreground mb-6">
                Frequently asked questions
              </h2>
              <div className="space-y-6">
                {faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border bg-warm p-5"
                  >
                    <h3 className="text-[14px] font-medium text-foreground mb-2">
                      {faq.q}
                    </h3>
                    <p className="text-[13px] font-light leading-relaxed text-muted-foreground">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA band */}
          <div className="mt-14 rounded-2xl border border-accent/30 bg-warm p-8 text-center">
            <p className="pf-eyebrow pf-eyebrow-center mb-3">Ready to begin?</p>
            <h2 className="font-heading text-[28px] font-light text-foreground">
              Book a personal consultation
            </h2>
            <p className="pf-body mt-2 max-w-sm mx-auto">
              In person across India — Mumbai, Pune, Nashik, Kopargaon — or
              online from anywhere in the world.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild variant="hero">
                <Link to="/contact">Book a Consultation</Link>
              </Button>
              <Button asChild variant="whatsapp">
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  WhatsApp Prachi
                </a>
              </Button>
            </div>
          </div>

          {/* Tags — hidden but crawlable */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-background border border-border px-3 py-1 text-[11px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </MotionSection>
    </>
  );
}
