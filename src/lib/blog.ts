import { parseFrontmatter } from "./frontmatter";
import { addInternalLinks } from "./internal-links.js";
import { excerptFromMarkdown } from "./seo";

/**
 * Blog posts are plain markdown files in `content/blog/`.
 *
 * Filenames can optionally carry a date prefix, which is stripped from the
 * public slug:
 *
 *   2026-11-04-the-index-is-not-a-magic-wand.md  ->  /blog/the-index-is-not-a-magic-wand
 *
 * The date is read from frontmatter first, then from the filename prefix.
 * Files starting with `_` and `README.md` are ignored, so `_template.md` can
 * live alongside real posts.
 */

export interface BlogFrontmatter {
  title?: string;
  description?: string;
  date?: string;
  author?: string;
  tags?: string[] | string;
  image?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  /** ISO date, `YYYY-MM-DD`. */
  date: string;
  author: string;
  tags: string[];
  /** Social/cover image path, or null when the post has no image. */
  image: string | null;
  content: string;
  /** Estimated reading time in minutes. */
  readingTime: number;
}

export interface BlogTag {
  name: string;
  slug: string;
  count: number;
}

export const BLOG_BASE_PATH = "/blog";
export const BLOG_DEFAULT_AUTHOR = "Codecript";
export const BLOG_FALLBACK_DATE = "1970-01-01";

const DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})-(.+)$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const blogModules = import.meta.glob<string>("/content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function isBlogDocument(filename: string): boolean {
  const name = filename.split("/").pop() ?? filename;
  return (
    name.endsWith(".md") &&
    !name.startsWith("_") &&
    name.toLowerCase() !== "readme.md"
  );
}

export function tagToSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (ISO_DATE.test(trimmed)) return trimmed;

  // Accept common `YYYY/MM/DD` and full timestamps, but store the date part.
  const slash = trimmed.match(/^(\d{4})\/(\d{2})\/(\d{2})$/);
  if (slash) return `${slash[1]}-${slash[2]}-${slash[3]}`;

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

function normalizeTags(value: BlogFrontmatter["tags"]): string[] {
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  const seen = new Set<string>();
  const tags: string[] = [];

  for (const item of list) {
    const tag = String(item).trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }

  return tags;
}

export function estimateReadingTime(markdown: string): number {
  // Ignore fenced code blocks when counting prose words so a long snippet does
  // not inflate the estimate.
  const prose = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~\-|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const words = prose ? prose.split(" ").length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

function toPost(path: string, raw: string): BlogPost | null {
  const filename = path.split("/").pop() ?? "";
  if (!isBlogDocument(filename)) return null;

  const base = filename.replace(/\.md$/, "");
  const prefixMatch = base.match(DATE_PREFIX);
  const slug = prefixMatch ? prefixMatch[2] : base;
  const prefixDate = prefixMatch ? prefixMatch[1] : null;

  const { data, content } = parseFrontmatter<BlogFrontmatter>(raw);
  const date =
    normalizeDate(data.date) ?? normalizeDate(prefixDate) ?? BLOG_FALLBACK_DATE;
  const title = (data.title ?? slug).toString().trim();
  const author = (data.author ?? BLOG_DEFAULT_AUTHOR).toString().trim();
  const description =
    data.description?.toString().trim() ||
    excerptFromMarkdown(content) ||
    `A post by ${author} on ${title}.`;
  const image =
    typeof data.image === "string" && data.image.trim()
      ? data.image.trim()
      : null;

  return {
    slug,
    title,
    description,
    date,
    author: author || BLOG_DEFAULT_AUTHOR,
    tags: normalizeTags(data.tags),
    image,
    content: addInternalLinks(content, {
      path: `${BLOG_BASE_PATH}/${slug}`,
    }),
    readingTime: estimateReadingTime(content),
  };
}

let cachedPosts: BlogPost[] | null = null;

export function getBlogPosts(): BlogPost[] {
  if (cachedPosts) return cachedPosts;

  cachedPosts = Object.entries(blogModules)
    .map(([path, raw]) => toPost(path, raw))
    .filter((post): post is BlogPost => post !== null)
    .sort((a, b) => {
      const byDate = b.date.localeCompare(a.date);
      return byDate !== 0 ? byDate : a.title.localeCompare(b.title);
    });

  return cachedPosts;
}

export function getBlogPost(slug: string): BlogPost | null {
  return getBlogPosts().find((post) => post.slug === slug) ?? null;
}

export function getBlogTags(): BlogTag[] {
  const counts = new Map<string, { name: string; count: number }>();

  for (const post of getBlogPosts()) {
    for (const tag of post.tags) {
      const slug = tagToSlug(tag);
      const existing = counts.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(slug, { name: tag, count: 1 });
      }
    }
  }

  return [...counts.entries()]
    .map(([slug, value]) => ({ slug, name: value.name, count: value.count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getBlogPostsByTag(tagSlug: string): BlogPost[] {
  return getBlogPosts().filter((post) =>
    post.tags.some((tag) => tagToSlug(tag) === tagSlug),
  );
}

export function getBlogTagName(tagSlug: string): string | null {
  return getBlogTags().find((tag) => tag.slug === tagSlug)?.name ?? null;
}

export interface AdjacentBlogPosts {
  /** The post published after this one (closer to today). */
  newer: BlogPost | null;
  /** The post published before this one. */
  older: BlogPost | null;
}

export function getAdjacentBlogPosts(slug: string): AdjacentBlogPosts {
  const posts = getBlogPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return { newer: null, older: null };

  return {
    newer: index > 0 ? posts[index - 1] : null,
    older: index < posts.length - 1 ? posts[index + 1] : null,
  };
}

export function formatBlogDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
