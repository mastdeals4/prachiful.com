import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { centralContent, type CentralBlogPost } from "@/lib/centralContent";

export const Route = createFileRoute("/admin/blog")({
  component: AdminBlog,
});

const HOR_APP_URL = (import.meta.env.VITE_HOR_APP_URL as string) || "";

function AdminBlog() {
  const [posts, setPosts] = useState<CentralBlogPost[] | null>(null);

  useEffect(() => {
    centralContent
      .from("public_blog_prachi")
      .select("id, title, slug, published_at, updated_at")
      .order("published_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setPosts((data as CentralBlogPost[]) || []));
  }, []);

  return (
    <div>
      <p className="pf-eyebrow mb-2">Admin</p>
      <h1 className="font-heading text-[32px] font-light text-foreground mb-1">
        Blog
      </h1>
      <p className="pf-body mb-6">
        Blog writing, editing and AI generation now happen in the HOR App. This
        website publishes the articles automatically — no need to manage them
        here.
      </p>

      <div className="pf-card rounded-xl p-6 mb-8">
        <p className="text-[10px] font-medium tracking-[2px] text-accent uppercase mb-1">
          Where to write
        </p>
        <h2 className="font-heading text-[20px] font-light text-foreground mb-2">
          Open the HOR App to write and publish
        </h2>
        <p className="text-[13px] font-light leading-relaxed text-muted-foreground mb-4">
          Articles you create and publish there appear on
          prachifulfagar.com/blog within moments. Old links keep working through
          automatic redirects.
        </p>
        {HOR_APP_URL ? (
          <a
            href={HOR_APP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition hover:brightness-105"
          >
            Open HOR App
          </a>
        ) : (
          <p className="text-[12px] text-muted-foreground">
            Add the HOR App web address (VITE_HOR_APP_URL) to enable the open
            button.
          </p>
        )}
      </div>

      <div className="pf-card rounded-xl p-6">
        <p className="text-[12px] font-medium text-foreground mb-3">
          Recently published on the website
        </p>
        {posts === null ? (
          <p className="text-[13px] text-muted-foreground">Loading…</p>
        ) : posts.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">
            No articles published yet. Once you publish in the HOR App, they
            will be listed here.
          </p>
        ) : (
          <ul>
            {posts.map((p) => (
              <li
                key={p.id}
                className="flex justify-between items-center py-2.5 border-b border-border last:border-0"
              >
                <span className="text-[13px] font-medium text-foreground truncate pr-4">
                  {p.title}
                </span>
                <span className="text-[11px] text-muted-foreground flex-shrink-0">
                  {p.published_at
                    ? new Date(p.published_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
