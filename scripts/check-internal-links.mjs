import { getBlogRoutes } from "./blog-routes.mjs";
import { getContentRoutes } from "./content-routes.mjs";
import { INTERNAL_LINKS } from "../src/lib/internal-links.js";

const routes = [...getContentRoutes(), ...getBlogRoutes()];
const routesByPath = new Map(routes.map((route) => [route.path, route]));

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();

const headingSlugs = (markdown) => {
  const slugs = new Set();
  const regex = /^#{2,4}\s+(.+)$/gm;
  let match;

  while ((match = regex.exec(markdown)) !== null) {
    slugs.add(slugify(match[1].trim()));
  }

  return slugs;
};

const errors = [];
const warnings = [];
const seenTerms = new Map();

for (const link of INTERNAL_LINKS) {
  if (!link.terms?.length) {
    errors.push(`link has no terms: ${link.href}`);
    continue;
  }

  const [path, anchor] = link.href.split("#");
  const route = routesByPath.get(path);

  if (!route) {
    errors.push(`target route does not exist: ${link.href}`);
  } else if (anchor) {
    const slugs = headingSlugs(route.content);
    if (!slugs.has(anchor)) {
      errors.push(`target anchor does not exist: ${link.href}`);
    }
  }

  for (const term of link.terms) {
    const normalized = term.toLowerCase().replace(/[\s-]+/g, " ").trim();
    const previous = seenTerms.get(normalized);

    if (previous && previous !== link.href) {
      errors.push(
        `term "${term}" maps to both ${previous} and ${link.href}`,
      );
    } else {
      seenTerms.set(normalized, link.href);
    }
  }
}

const blogPosts = routes.filter((route) => route.kind === "post");
let linkedPosts = 0;

for (const post of blogPosts) {
  const internalLinks = [
    ...post.content.matchAll(/(?<!!)\[[^\]]+\]\((\/[^)\s]+)\)/g),
  ].map((match) => match[1]);

  if (internalLinks.length === 0) {
    warnings.push(`blog post has no internal links: ${post.path}`);
  } else {
    linkedPosts += 1;
  }

  // Catch broken manual links as well as links injected by the linker.
  for (const href of internalLinks) {
    const [path, anchor] = href.split("#");
    const target = routesByPath.get(path);

    if (!target) {
      errors.push(`broken blog link in ${post.path}: ${href}`);
      continue;
    }

    if (anchor) {
      const slugs = headingSlugs(target.content);
      if (!slugs.has(decodeURIComponent(anchor))) {
        errors.push(`broken blog anchor in ${post.path}: ${href}`);
      }
    }
  }
}

for (const warning of warnings) console.warn(`[warn] ${warning}`);

if (errors.length > 0) {
  console.error(`[fail] ${errors.length} internal-link issue(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `[ok] Internal links valid: ${INTERNAL_LINKS.length} targets, ${seenTerms.size} terms, ${linkedPosts}/${blogPosts.length} blog posts linked`,
);
