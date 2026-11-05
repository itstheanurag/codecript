import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { addInternalLinks } from "../src/lib/internal-links.js";
import { excerptFromMarkdown, parseFrontmatter } from "./content-routes.mjs";
import { SITE_NAME } from "./site.mjs";

const BLOG_DIR = join(process.cwd(), "content", "blog");
const DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})-(.+)$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const BLOG_DEFAULT_AUTHOR = "Codecript";
export const BLOG_FALLBACK_DATE = "1970-01-01";

export function tagToSlug(tag) {
  return tag
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function estimateReadingTime(markdown) {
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

function normalizeDate(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (ISO_DATE.test(trimmed)) return trimmed;

  const slash = trimmed.match(/^(\d{4})\/(\d{2})\/(\d{2})$/);
  if (slash) return `${slash[1]}-${slash[2]}-${slash[3]}`;

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime())
    ? null
    : parsed.toISOString().slice(0, 10);
}

function normalizeTags(value) {
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  const seen = new Set();
  const tags = [];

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

export function getBlogPosts() {
  let files = [];
  try {
    files = readdirSync(BLOG_DIR);
  } catch {
    return [];
  }

  return files
    .filter(
      (name) =>
        name.endsWith(".md") &&
        !name.startsWith("_") &&
        name.toLowerCase() !== "readme.md",
    )
    .map((name) => {
      const fullPath = join(BLOG_DIR, name);
      const raw = readFileSync(fullPath, "utf8");
      const base = name.replace(/\.md$/, "");
      const prefix = base.match(DATE_PREFIX);
      const slug = prefix ? prefix[2] : base;
      const { data, content } = parseFrontmatter(raw);

      const date =
        normalizeDate(data.date) ??
        normalizeDate(prefix ? prefix[1] : null) ??
        BLOG_FALLBACK_DATE;
      const title = String(data.title || slug).trim();
      const author = String(data.author || BLOG_DEFAULT_AUTHOR).trim();
      const description =
        (typeof data.description === "string" && data.description.trim()) ||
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
        author,
        tags: normalizeTags(data.tags),
        image,
        content: addInternalLinks(content, { path: `/blog/${slug}` }),
        readingTime: estimateReadingTime(content),
        lastmod: date,
        filePath: fullPath,
      };
    })
    .sort((a, b) => {
      const byDate = b.date.localeCompare(a.date);
      return byDate !== 0 ? byDate : a.title.localeCompare(b.title);
    });
}

export function getBlogTags(posts = getBlogPosts()) {
  const counts = new Map();

  for (const post of posts) {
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

export function getBlogRoutes() {
  const posts = getBlogPosts();
  const latest = posts[0]?.date ?? new Date().toISOString().slice(0, 10);

  const routes = [
    {
      path: "/blog",
      kind: "index",
      title: "Blog",
      description:
        "Long-form notes on software engineering, distributed systems, databases, and the craft of building software.",
      content: "",
      lastmod: latest,
      posts,
    },
  ];

  for (const post of posts) {
    routes.push({
      path: `/blog/${post.slug}`,
      kind: "post",
      title: post.title,
      description: post.description,
      content: post.content,
      lastmod: post.lastmod,
      post,
      posts: [post],
    });
  }

  for (const tag of getBlogTags(posts)) {
    const tagged = posts.filter((post) =>
      post.tags.some((name) => tagToSlug(name) === tag.slug),
    );
    routes.push({
      path: `/blog/tag/${tag.slug}`,
      kind: "tag",
      title: `Posts tagged ${tag.name}`,
      description: `Engineering notes tagged ${tag.name} on ${SITE_NAME}.`,
      content: "",
      lastmod: tagged[0]?.date ?? latest,
      tag: tag.name,
      tagSlug: tag.slug,
      posts: tagged,
    });
  }

  return routes;
}
