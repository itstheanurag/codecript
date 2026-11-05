import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, ChevronRight, Clock, Home } from "lucide-react";
import SEO from "../components/SEO";
import MarkdownRenderer from "../components/MarkdownRenderer";
import { BlogPostTags } from "../components/BlogPostCard";
import {
  BLOG_BASE_PATH,
  formatBlogDate,
  getAdjacentBlogPosts,
  getBlogPost,
} from "../lib/blog";
import {
  absoluteUrl,
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
} from "../lib/seo";

const BlogPostPage = () => {
  const { slug = "" } = useParams();
  const post = getBlogPost(slug);

  if (!post) {
    return (
      <div className="px-4 py-16 text-center">
        <h1 className="text-xl sm:text-2xl font-bold font-sans text-ink mb-4">
          Post not found
        </h1>
        <Link
          to={BLOG_BASE_PATH}
          className="text-xs font-semibold text-accent hover:underline transition-colors font-sans"
        >
          ← Back to the blog
        </Link>
      </div>
    );
  }

  const canonical = `${BLOG_BASE_PATH}/${post.slug}`;
  const { newer, older } = getAdjacentBlogPosts(post.slug);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: BLOG_BASE_PATH },
    { name: post.title, path: canonical },
  ];

  const jsonLd = [
    buildBlogPostingJsonLd({
      title: post.title,
      description: post.description,
      canonical: absoluteUrl(canonical),
      datePublished: post.date,
      author: post.author,
      tags: post.tags,
      image: post.image,
    }),
    buildBreadcrumbJsonLd(crumbs),
  ];

  return (
    <article className="w-full max-w-[740px] mx-auto py-2">
      <SEO
        title={post.title}
        description={post.description}
        canonical={canonical}
        ogType="article"
        ogImage={post.image ?? undefined}
        jsonLd={jsonLd}
      />

      <nav className="flex items-center gap-1.5 text-xs font-medium text-ink-muted mb-6 overflow-x-auto whitespace-nowrap no-scrollbar font-sans">
        <Link
          to="/"
          className="flex items-center gap-1 hover:text-ink transition-colors"
          aria-label="Home"
        >
          <Home size={14} />
        </Link>
        <ChevronRight size={12} className="shrink-0 text-paper-400" />
        <Link
          to={BLOG_BASE_PATH}
          className="hover:text-ink transition-colors"
        >
          Blog
        </Link>
        <ChevronRight size={12} className="shrink-0 text-paper-400" />
        <span className="text-ink font-semibold truncate max-w-[240px] sm:max-w-none">
          {post.title}
        </span>
      </nav>

      <header className="mb-8">
        {post.tags.length > 0 && (
          <div className="mb-4">
            <BlogPostTags tags={post.tags} />
          </div>
        )}

        <h1 className="text-3xl sm:text-[42px] font-bold font-sans text-ink tracking-[-0.03em] leading-[1.15] mb-4">
          {post.title}
        </h1>

        <p className="text-base sm:text-[17px] text-ink-secondary font-serif leading-[1.7] mb-6">
          {post.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-5 border-t border-paper-300 text-xs text-ink-muted font-sans">
          <span className="font-semibold text-ink">{post.author}</span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} />
            <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={13} />
            {post.readingTime} min read
          </span>
        </div>
      </header>

      {post.image && (
        <figure className="mb-10">
          <img
            src={post.image}
            alt={`Cover illustration for ${post.title}`}
            width={1600}
            height={900}
            className="w-full aspect-[16/9] object-cover rounded-2xl border border-paper-300 bg-paper-200"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </figure>
      )}

      <MarkdownRenderer content={post.content} />

      <footer className="mt-14 pt-8 border-t border-paper-300">
        {post.tags.length > 0 && (
          <div className="mb-8">
            <div className="text-[11px] font-bold uppercase tracking-widest text-ink-muted mb-3 font-sans">
              Filed under
            </div>
            <BlogPostTags tags={post.tags} />
          </div>
        )}

        <nav
          aria-label="More posts"
          className="flex flex-col sm:flex-row items-stretch justify-between gap-4 font-sans"
        >
          {older ? (
            <Link
              to={`${BLOG_BASE_PATH}/${older.slug}`}
              className="group flex items-center gap-3 px-5 py-4 rounded-xl border border-paper-300 bg-paper-50 hover:border-paper-400 hover:shadow-xs transition-all duration-200 flex-1 min-w-0"
            >
              <ArrowLeft
                size={18}
                className="shrink-0 text-ink-muted group-hover:text-accent transition-colors group-hover:-translate-x-1 duration-200"
              />
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
                  Older post
                </span>
                <span className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate w-full">
                  {older.title}
                </span>
              </div>
            </Link>
          ) : (
            <span className="hidden sm:block flex-1" />
          )}

          {newer ? (
            <Link
              to={`${BLOG_BASE_PATH}/${newer.slug}`}
              className="group flex items-center gap-3 px-5 py-4 rounded-xl border border-paper-300 bg-paper-50 hover:border-paper-400 hover:shadow-xs transition-all duration-200 flex-1 min-w-0"
            >
              <div className="flex flex-col items-end min-w-0 flex-1">
                <span className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
                  Newer post
                </span>
                <span className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate w-full text-right">
                  {newer.title}
                </span>
              </div>
              <ArrowRight
                size={18}
                className="shrink-0 text-ink-muted group-hover:text-accent transition-colors group-hover:translate-x-1 duration-200"
              />
            </Link>
          ) : (
            <span className="hidden sm:block flex-1" />
          )}
        </nav>

        <div className="mt-8 text-center">
          <Link
            to={BLOG_BASE_PATH}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent hover:underline font-sans"
          >
            <ArrowLeft size={13} />
            All posts
          </Link>
        </div>
      </footer>
    </article>
  );
};

export default BlogPostPage;
