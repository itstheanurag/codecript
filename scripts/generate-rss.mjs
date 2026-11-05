import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { getBlogPosts } from "./blog-routes.mjs";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site.mjs";

const OUTPUT_PATH = join(process.cwd(), "public", "rss.xml");

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? new Date().toUTCString()
    : parsed.toUTCString();
}

const posts = getBlogPosts();

// Use the newest post date rather than the wall clock. A build should not dirty
// the working tree just because it ran a few seconds later.
const latestPostDate = posts.reduce(
  (latest, post) => (post.date > latest ? post.date : latest),
  "1970-01-01",
);

const lastBuildDate = new Date(`${latestPostDate}T00:00:00Z`).toUTCString();

const items = posts
  .map((post) => {
    const link = `${SITE_URL}/blog/${post.slug}`;
    const categories = post.tags
      .map((tag) => `      <category>${escapeXml(tag)}</category>`)
      .join("\n");
    const image = post.image
      ? `\n      <media:content url="${escapeXml(
          `${SITE_URL}${post.image}`,
        )}" medium="image" type="image/png" />`
      : "";

    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${toRfc822(post.date)}</pubDate>
      <dc:creator>${escapeXml(post.author)}</dc:creator>
      <description>${escapeXml(post.description)}</description>${image}${
        categories ? `\n${categories}` : ""
      }
    </item>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(SITE_NAME)} Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>${escapeXml(
      `Engineering notes from ${SITE_NAME}. ${SITE_DESCRIPTION}`,
    )}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

writeFileSync(OUTPUT_PATH, xml, "utf8");
console.log(`Generated RSS feed with ${posts.length} posts at ${OUTPUT_PATH}`);
