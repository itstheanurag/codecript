import { Link } from "react-router-dom";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { formatBlogDate, tagToSlug, type BlogPost } from "../lib/blog";

interface BlogPostCardProps {
  post: BlogPost;
  featured?: boolean;
}

export const BlogPostTags = ({
  tags,
  limit,
}: {
  tags: string[];
  limit?: number;
}) => {
  if (tags.length === 0) return null;
  const visible = limit ? tags.slice(0, limit) : tags;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((tag) => (
        <Link
          key={tag}
          to={`/blog/tag/${tagToSlug(tag)}`}
          className="px-2 py-0.5 rounded-md bg-paper-200 border border-paper-300 text-[11px] font-semibold uppercase tracking-wide text-ink-secondary hover:text-accent hover:border-paper-400 transition-colors font-sans"
        >
          {tag}
        </Link>
      ))}
      {limit && tags.length > limit && (
        <span className="text-[11px] text-ink-muted font-sans">
          +{tags.length - limit}
        </span>
      )}
    </div>
  );
};

const PostMeta = ({ post }: { post: BlogPost }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-ink-muted font-sans">
    <span className="inline-flex items-center gap-1.5">
      <Calendar size={12} />
      <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <Clock size={12} />
      {post.readingTime} min read
    </span>
    <span>{post.author}</span>
  </div>
);

const BlogPostCard = ({ post, featured = false }: BlogPostCardProps) => {
  if (featured) {
    return (
      <Link
        to={`/blog/${post.slug}`}
        className="group block rounded-3xl border border-paper-300 bg-paper-50 hover:border-paper-400 hover:shadow-md transition-all overflow-hidden mb-10"
      >
        {post.image && (
          <div className="border-b border-paper-300 bg-paper-200">
            <img
              src={post.image}
              alt=""
              className="w-full aspect-[16/9] object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="p-7 sm:p-9">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-accent mb-4 font-sans">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Latest post
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-sans text-ink tracking-tight leading-[1.2] mb-3 group-hover:text-accent transition-colors">
            {post.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-ink-secondary font-serif leading-relaxed max-w-2xl mb-6">
            {post.description}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-paper-300">
            <PostMeta post={post} />
            <div className="flex items-center gap-3">
              <BlogPostTags tags={post.tags} limit={3} />
              <span className="inline-flex items-center gap-1 text-xs font-bold text-accent font-sans">
                Read
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex flex-col rounded-2xl border border-paper-300 bg-paper-50 hover:border-paper-400 hover:shadow-xs transition-all overflow-hidden h-full"
    >
      {post.image && (
        <div className="border-b border-paper-300 bg-paper-200">
          <img
            src={post.image}
            alt=""
            className="w-full aspect-[16/9] object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <PostMeta post={post} />
          <h3 className="mt-3 text-lg font-bold font-sans text-ink tracking-tight leading-snug group-hover:text-accent transition-colors">
            {post.title}
          </h3>
          <p className="mt-2 text-[13px] text-ink-secondary font-serif leading-relaxed line-clamp-3">
            {post.description}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-paper-300 flex items-center justify-between gap-3">
          <BlogPostTags tags={post.tags} limit={2} />
          <ArrowRight
            size={15}
            className="shrink-0 text-ink-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all"
          />
        </div>
      </div>
    </Link>
  );
};

export default BlogPostCard;
