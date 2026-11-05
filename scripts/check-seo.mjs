import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE_URL } from "./site.mjs";

/**
 * Post-build SEO gate. The build is only deployable when every URL advertised
 * in the sitemap exists as a prerendered HTML file with a matching canonical,
 * and every social/blog image is present in dist.
 */

const DIST_DIR = join(process.cwd(), "dist");
const errors = [];
const warnings = [];

const read = (relativePath) => readFileSync(join(DIST_DIR, relativePath), "utf8");
const hasFile = (relativePath) => existsSync(join(DIST_DIR, relativePath));

for (const file of [
  "index.html",
  "404.html",
  "robots.txt",
  "sitemap.xml",
  "rss.xml",
  "_redirects",
  "_headers",
]) {
  if (!hasFile(file)) errors.push(`missing dist/${file}`);
}

let sitemap = "";
if (hasFile("sitemap.xml")) {
  sitemap = read("sitemap.xml");
  if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
    errors.push("sitemap.xml is missing the XML declaration");
  }
  if (!sitemap.includes("http://www.sitemaps.org/schemas/sitemap/0.9")) {
    errors.push("sitemap.xml is missing the sitemap namespace");
  }
}

const urlBlocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
  (match) => match[1],
);
const urls = urlBlocks
  .map((block) => ({
    loc: block.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "",
    images: [...block.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(
      (match) => match[1],
    ),
  }))
  .filter((url) => url.loc);

if (urls.length === 0) errors.push("sitemap.xml contains no URLs");

const seen = new Set();
for (const url of urls) {
  if (seen.has(url.loc)) errors.push(`duplicate sitemap URL: ${url.loc}`);
  seen.add(url.loc);

  if (url.loc !== SITE_URL && !url.loc.startsWith(`${SITE_URL}/`)) {
    errors.push(
      `sitemap URL is outside SITE_URL (${SITE_URL}): ${url.loc}`,
    );
    continue;
  }

  const path = url.loc.slice(SITE_URL.length).replace(/^\/+|\/+$/g, "");
  const htmlPath = path ? join(path, "index.html") : "index.html";

  if (!hasFile(htmlPath)) {
    errors.push(`sitemap URL has no prerendered HTML: ${url.loc}`);
    continue;
  }

  const html = read(htmlPath);
  if (!html.includes(`rel="canonical" href="${url.loc}"`)) {
    errors.push(`canonical mismatch for ${url.loc}`);
  }
  if (!/<meta[^>]+property="og:image"/.test(html)) {
    errors.push(`missing og:image for ${url.loc}`);
  }
  if (!html.includes("max-image-preview:large")) {
    errors.push(`missing max-image-preview:large robots meta for ${url.loc}`);
  }

  for (const image of url.images) {
    if (!image.startsWith(`${SITE_URL}/`)) {
      errors.push(`image URL is outside SITE_URL: ${image}`);
      continue;
    }
    const imagePath = image.slice(SITE_URL.length).replace(/^\/+/, "");
    if (!hasFile(imagePath)) {
      errors.push(`missing sitemap image: ${image}`);
    }
    if (!html.includes(image)) {
      errors.push(`image ${image} is not used by ${url.loc}`);
    }
  }
}

const blogImageUrls = urls.flatMap((url) => url.images);
if (blogImageUrls.length === 0) {
  warnings.push("no blog cover images present in the sitemap");
}

if (hasFile("robots.txt")) {
  const robots = read("robots.txt");
  if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
    errors.push("robots.txt does not point at the generated sitemap");
  }
  if (/Disallow:\s*\/\s*$/m.test(robots)) {
    errors.push("robots.txt disallows the whole site");
  }
}

if (hasFile("_redirects")) {
  const redirects = read("_redirects");
  if (/^\s*\/\*\s+\/index\.html\s+200/m.test(redirects)) {
    errors.push(
      "_redirects still has an SPA catch-all; unknown URLs would return 200 instead of 404",
    );
  }
}

if (hasFile("404.html") && !read("404.html").includes('content="noindex')) {
  errors.push("404.html is missing a noindex robots meta tag");
}

if (hasFile("rss.xml")) {
  const rss = read("rss.xml");
  if (!rss.includes("<item>")) errors.push("rss.xml has no items");
  if (!rss.includes("<media:content")) {
    warnings.push("rss.xml has no post images");
  }
}

if (warnings.length > 0) {
  for (const warning of warnings) console.warn(`[warn] ${warning}`);
}

if (errors.length > 0) {
  console.error(`[fail] ${errors.length} SEO issue(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `[ok] SEO checks passed: ${urls.length} sitemap URLs, ${blogImageUrls.length} sitemap images`,
);
