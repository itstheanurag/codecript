import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Tag } from "lucide-react";
import SEO from "../components/SEO";
import BlogPostCard from "../components/BlogPostCard";
import {
  BLOG_BASE_PATH,
  getBlogPostsByTag,
  getBlogTagName,
  getBlogTags,
  tagToSlug,
} from "../lib/blog";
import { absoluteUrl, buildBreadcrumbJsonLd } from "../lib/seo";

const BlogTagPage = () => {
  const { tag = "" } = useParams();
  const posts = getBlogPostsByTag(tag);
  const tagName = getBlogTagName(tag) ?? tag;
  const allTags = getBlogTags();

  const canonical = `${BLOG_BASE_PATH}/tag/${tag}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `Posts tagged ${tagName}`,
      url: absoluteUrl(canonical),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: posts.map((post, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`${BLOG_BASE_PATH}/${post.slug}`),
          name: post.title,
        })),
      },
    },
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: BLOG_BASE_PATH },
      { name: tagName, path: canonical },
    ]),
  ];

  return (
    <div className="max-w-5xl mx-auto py-2">
      <SEO
        title={`Posts tagged ${tagName}`}
        description={`Engineering notes tagged ${tagName} on the Codecript blog.`}
        canonical={canonical}
        jsonLd={jsonLd}
      />

      <nav className="flex items-center gap-1.5 text-xs font-medium text-ink-muted mb-6 font-sans">
        <Link to="/" className="hover:text-ink transition-colors">
          Home
        </Link>
        <span className="text-paper-400">/</span>
        <Link to={BLOG_BASE_PATH} className="hover:text-ink transition-colors">
          Blog
        </Link>
        <span className="text-paper-400">/</span>
        <span className="text-ink font-semibold">{tagName}</span>
      </nav>

      <header className="border-b border-paper-300 pb-8 mb-8">
        <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase tracking-[0.18em] mb-3 font-sans">
          <Tag size={14} />
          <span>Topic</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-sans text-ink tracking-[-0.03em] leading-tight mb-3">
          {tagName}
        </h1>
        <p className="text-sm text-ink-secondary font-serif">
          {posts.length} {posts.length === 1 ? "post" : "posts"} filed under this
          topic.
        </p>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-paper-300 bg-paper-50 p-10 text-center mb-10">
          <p className="text-sm text-ink-secondary font-serif mb-4">
            No posts are tagged &ldquo;{tagName}&rdquo; yet.
          </p>
          <Link
            to={BLOG_BASE_PATH}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent hover:underline font-sans"
          >
            <ArrowLeft size={13} />
            All posts
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {posts.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      {allTags.length > 0 && (
        <section className="mt-14 pt-8 border-t border-paper-300">
          <div className="text-xs font-bold uppercase tracking-widest text-ink-muted mb-4 font-sans">
            Other topics
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags
              .filter((item) => item.slug !== tagToSlug(tag))
              .map((item) => (
                <Link
                  key={item.slug}
                  to={`${BLOG_BASE_PATH}/tag/${item.slug}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-paper-300 bg-paper-50 text-xs font-semibold text-ink-secondary hover:text-accent hover:border-paper-400 transition-colors font-sans"
                >
                  {item.name}
                  <span className="text-[10px] text-ink-muted font-mono">
                    {item.count}
                  </span>
                </Link>
              ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogTagPage;
