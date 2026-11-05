import { Link } from "react-router-dom";
import { BookOpen, PenLine, Rss, Tag } from "lucide-react";
import SEO from "../components/SEO";
import BlogPostCard from "../components/BlogPostCard";
import { BLOG_BASE_PATH, getBlogPosts, getBlogTags } from "../lib/blog";
import { buildBlogJsonLd, buildBreadcrumbJsonLd, absoluteUrl } from "../lib/seo";

const BlogIndexPage = () => {
  const posts = getBlogPosts();
  const tags = getBlogTags();
  const [featured, ...rest] = posts;

  const canonical = BLOG_BASE_PATH;
  const jsonLd = [
    buildBlogJsonLd({
      canonical: absoluteUrl(canonical),
      posts: posts.map((post) => ({
        title: post.title,
        path: `${BLOG_BASE_PATH}/${post.slug}`,
        date: post.date,
      })),
    }),
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: canonical },
    ]),
  ];

  return (
    <div className="max-w-5xl mx-auto py-2">
      <SEO
        title="Blog — Engineering Notes"
        description="Long-form notes on software engineering, distributed systems, databases, and the craft of building software."
        canonical={canonical}
        ogType="website"
        jsonLd={jsonLd}
      />

      <header className="border-b border-paper-300 pb-10 mb-10">
        <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase tracking-[0.18em] mb-3 font-sans">
          <PenLine size={14} />
          <span>Engineering Notes</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold font-sans text-ink tracking-[-0.03em] leading-[1.1] mb-4">
          The Codecript Blog
        </h1>
        <p className="text-base sm:text-[17px] text-ink-secondary font-serif leading-[1.7] max-w-2xl">
          Notes from the workshop: things we have learned building and running
          software, explained the same way as the rest of the compendium — from
          first principles, without the filler.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-6 font-sans">
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-paper-300 bg-paper-50 text-xs font-semibold text-ink-secondary hover:text-ink hover:border-paper-400 transition-colors"
          >
            <Rss size={14} />
            RSS feed
          </a>
          <Link
            to="/fundamentals"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-paper-300 bg-paper-50 text-xs font-semibold text-ink-secondary hover:text-ink hover:border-paper-400 transition-colors"
          >
            <BookOpen size={14} />
            Browse the compendium
          </Link>
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-paper-300 bg-paper-50 p-10 text-center">
          <h2 className="text-xl font-bold font-sans text-ink mb-2">
            No posts yet
          </h2>
          <p className="text-sm text-ink-secondary font-serif">
            Drop a markdown file into{" "}
            <code className="font-mono text-accent bg-paper-200 px-1.5 py-0.5 rounded">
              content/blog/
            </code>{" "}
            and it will show up here.
          </p>
        </div>
      ) : (
        <>
          {featured && <BlogPostCard post={featured} featured />}

          {rest.length > 0 && (
            <div className="grid md:grid-cols-2 gap-5">
              {rest.map((post) => (
                <BlogPostCard key={post.slug} post={post} />
              ))}
            </div>
          )}

          {tags.length > 0 && (
            <section className="mt-14 pt-8 border-t border-paper-300">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink-muted mb-4 font-sans">
                <Tag size={14} />
                <span>Browse by topic</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Link
                    key={tag.slug}
                    to={`${BLOG_BASE_PATH}/tag/${tag.slug}`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-paper-300 bg-paper-50 text-xs font-semibold text-ink-secondary hover:text-accent hover:border-paper-400 transition-colors font-sans"
                  >
                    {tag.name}
                    <span className="text-[10px] text-ink-muted font-mono">
                      {tag.count}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default BlogIndexPage;
