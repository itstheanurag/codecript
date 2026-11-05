import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { getContentRoutes } from "./content-routes.mjs";
import { getBlogRoutes } from "./blog-routes.mjs";
import { SITE_URL, STATIC_PAGES } from "./site.mjs";

const OUTPUT_PATH = join(process.cwd(), "public", "sitemap.xml");
const ROBOTS_PATH = join(process.cwd(), "public", "robots.txt");

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const routes = getContentRoutes();
const blogRoutes = getBlogRoutes();
const latestContentDate = [...routes, ...blogRoutes].reduce(
  (latest, route) => (route.lastmod > latest ? route.lastmod : latest),
  "1970-01-01",
);

const urls = [
  { loc: `${SITE_URL}/`, lastmod: latestContentDate },
  // The playground is code, not a dated document; a fabricated lastmod would
  // train crawlers to ignore the field.
  ...STATIC_PAGES.map((page) => ({ loc: `${SITE_URL}${page.path}` })),
  ...routes.map((route) => ({
    loc: `${SITE_URL}${route.path}`,
    lastmod: route.lastmod,
  })),
  ...blogRoutes.map((route) => {
    const post = route.kind === "post" ? route.post : null;
    return {
      loc: `${SITE_URL}${route.path}`,
      lastmod: route.lastmod,
      images:
        post?.image
          ? [
              {
                loc: new URL(post.image, SITE_URL).toString(),
                title: post.title,
                caption: post.description,
              },
            ]
          : [],
    };
  }),
];

const seen = new Set();
const uniqueUrls = urls.filter((url) => {
  if (seen.has(url.loc)) return false;
  seen.add(url.loc);
  return true;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${uniqueUrls
  .map((url) => {
    const imageEntries =
      url.images?.length > 0
        ? `\n${url.images
            .map(
              (image) => `    <image:image>
      <image:loc>${escapeXml(image.loc)}</image:loc>
      <image:title>${escapeXml(image.title)}</image:title>
      <image:caption>${escapeXml(image.caption)}</image:caption>
    </image:image>`,
            )
            .join("\n")}`
        : "";

    return `  <url>
    <loc>${escapeXml(url.loc)}</loc>${
      url.lastmod ? `\n    <lastmod>${escapeXml(url.lastmod)}</lastmod>` : ""
    }${imageEntries}
  </url>`;
  })
  .join("\n")}
</urlset>
`;

writeFileSync(OUTPUT_PATH, xml, "utf8");

// Keep robots.txt on the same origin as the sitemap so a custom-domain deploy
// does not advertise the pages.dev host.
writeFileSync(
  ROBOTS_PATH,
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  "utf8",
);

console.log(
  `Generated sitemap with ${uniqueUrls.length} routes at ${OUTPUT_PATH}`,
);
