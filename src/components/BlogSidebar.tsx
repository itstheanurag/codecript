import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PenLine, Rss, Search, X } from "lucide-react";
import {
  BLOG_BASE_PATH,
  formatBlogDate,
  getBlogPosts,
  type BlogPost,
} from "../lib/blog";

const matchesQuery = (post: BlogPost, query: string) =>
  [post.title, post.description, post.author, ...post.tags].some((value) =>
    value.toLowerCase().includes(query),
  );

const BlogSidebar = ({ activeSlug }: { activeSlug?: string | null }) => {
  const posts = getBlogPosts();
  const [query, setQuery] = useState("");

  const filteredPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return posts;
    return posts.filter((post) => matchesQuery(post, normalized));
  }, [posts, query]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-paper-300 px-5 pb-5 pt-8">
        <Link
          to={BLOG_BASE_PATH}
          className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent font-sans"
        >
          <PenLine size={13} />
          Engineering Notes
        </Link>

        <label className="relative mt-4 block">
          <span className="sr-only">Search blog posts</span>
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search posts…"
            className="w-full rounded-lg border border-paper-300 bg-paper-50 py-2 pl-8 pr-8 text-xs font-medium text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent font-sans"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-ink-muted transition-colors hover:bg-paper-200 hover:text-ink"
            >
              <X size={12} />
            </button>
          )}
        </label>
      </div>

      <nav
        aria-label="Blog posts"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-4 [scrollbar-gutter:stable]"
      >
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted font-sans">
            {query ? "Results" : "All posts"}
          </span>
          <span className="font-mono text-[10px] text-ink-faint">
            {filteredPosts.length}
          </span>
        </div>

        {filteredPosts.length === 0 ? (
          <p className="px-2 py-6 font-serif text-xs leading-relaxed text-ink-muted">
            No posts match &ldquo;{query.trim()}&rdquo;.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {filteredPosts.map((post) => {
              const isActive = post.slug === activeSlug;
              return (
                <li key={post.slug}>
                  <Link
                    to={`${BLOG_BASE_PATH}/${post.slug}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`block rounded-md border-l-2 px-2.5 py-2 transition-colors ${
                      isActive
                        ? "border-accent bg-paper-200 text-ink"
                        : "border-transparent text-ink-secondary hover:bg-paper-200/70 hover:text-ink"
                    }`}
                  >
                    <span className="line-clamp-2 font-sans text-[13px] font-semibold leading-snug">
                      {post.title}
                    </span>
                    <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      {formatBlogDate(post.date)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="flex items-center justify-between gap-2 border-t border-paper-300 px-5 py-4 font-sans text-[11px] font-semibold">
        <Link
          to={BLOG_BASE_PATH}
          className="text-ink-muted transition-colors hover:text-accent"
        >
          All posts
        </Link>
        <a
          href="/rss.xml"
          className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-accent"
        >
          <Rss size={12} />
          RSS
        </a>
      </div>
    </div>
  );
};

export default BlogSidebar;
