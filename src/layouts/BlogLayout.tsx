import { useRef, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Rss, Tag } from "lucide-react";
import Navbar from "../components/Navbar";
import TableOfContents from "../components/TableOfContents";
import BlogSidebar from "../components/BlogSidebar";
import { BLOG_BASE_PATH, getBlogPost, getBlogTags } from "../lib/blog";

export interface BlogLayoutContext {
  scrollContainerRef: React.RefObject<HTMLElement | null>;
}

const BlogLayout = () => {
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);

  const path = location.pathname;
  const isTag = path.startsWith("/blog/tag/");
  const isPost = path.startsWith("/blog/") && !isTag;
  const post = isPost ? getBlogPost(path.slice("/blog/".length)) : null;
  const tags = getBlogTags();

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash) {
      root.scrollTo(0, 0);
      return;
    }

    // The scroll container is the <main>, not the window, so browser fragment
    // navigation does not always reach the target. Scroll it explicitly.
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash);
      if (!target) {
        root.scrollTo(0, 0);
        return;
      }
      const top =
        target.getBoundingClientRect().top -
        root.getBoundingClientRect().top +
        root.scrollTop -
        20;
      root.scrollTo({ top, behavior: "auto" });
    });

    return () => cancelAnimationFrame(frame);
  }, [path, location.hash]);

  return (
    <div className="min-h-screen h-dvh flex flex-col overflow-hidden bg-paper-100 text-ink">
      <Navbar />
      <div className="max-w-[96rem] mx-auto md:border-x border-paper-300 flex-1 w-full min-h-0 relative bg-paper-100">
        <div className="flex h-full">
          <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-paper-300 bg-paper-100 [scrollbar-gutter:stable] xl:block">
            <BlogSidebar activeSlug={post?.slug} />
          </aside>

          <main
            ref={mainRef}
            className="flex-1 min-w-0 overflow-y-auto w-full bg-paper-100 [scrollbar-gutter:stable]"
          >
            <div className="px-6 sm:px-8 md:px-10 lg:px-12 py-8 w-full">
              <Outlet
                context={
                  { scrollContainerRef: mainRef } satisfies BlogLayoutContext
                }
              />
            </div>
          </main>

          <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-paper-300 bg-paper-100 [scrollbar-gutter:stable] xl:block 2xl:w-72">
            {post ? (
              <TableOfContents
                content={post.content}
                scrollContainerRef={mainRef}
              />
            ) : (
              <div className="px-5 py-8">
                <div className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-ink-muted font-sans">
                  <Tag size={13} />
                  Topics
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Link
                      key={tag.slug}
                      to={`${BLOG_BASE_PATH}/tag/${tag.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-paper-300 bg-paper-50 px-2 py-1 text-[11px] font-semibold text-ink-secondary transition-colors hover:border-paper-400 hover:text-accent font-sans"
                    >
                      {tag.name}
                      <span className="font-mono text-[9px] text-ink-muted">
                        {tag.count}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="mt-6 border-t border-paper-300 pt-5">
                  <a
                    href="/rss.xml"
                    className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted transition-colors hover:text-accent font-sans"
                  >
                    <Rss size={13} />
                    RSS feed
                  </a>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default BlogLayout;
