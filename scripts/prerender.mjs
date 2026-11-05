import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { marked } from "marked";
import { getContentRoutes } from "./content-routes.mjs";
import { getBlogRoutes } from "./blog-routes.mjs";
import {
  SECTION_META,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  STATIC_PAGES,
} from "./site.mjs";

const DIST_DIR = join(process.cwd(), "dist");
const INDEX_PATH = join(DIST_DIR, "index.html");

marked.setOptions({ gfm: true });

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();

const decodeEntities = (text) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");

/**
 * Marked does not add heading IDs. The client renderer does, so add the same
 * anchors to the prerendered HTML or internal links to sections break before
 * hydration (and for crawlers).
 */
function renderMarkdown(markdown) {
  const html = marked.parse(markdown, { async: false });
  if (typeof html !== "string") return "";

  const seen = new Map();

  return html.replace(
    /<h([1-4])>([\s\S]*?)<\/h\1>/g,
    (_match, level, inner) => {
      const plainText = decodeEntities(inner.replace(/<[^>]+>/g, "")).trim();
      const base = slugify(plainText) || "section";
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;
      return `<h${level} id="${id}">${inner}</h${level}>`;
    },
  );
}

function escapeAttr(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function absoluteUrl(path) {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}

function replaceTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html;
}

function applyHead(html, { title, description, canonical, ogType, ogImage, jsonLd }) {
  const escTitle = escapeHtml(title);
  const escDescription = escapeAttr(description);
  const escCanonical = escapeAttr(canonical);
  const escImage = escapeAttr(absoluteUrl(ogImage || "/og-image.png"));

  let next = replaceTag(
    html,
    /<title\b[^>]*>[\s\S]*?<\/title>/i,
    `<title data-rh="true">${escTitle}</title>`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bname="description"[^>]*>/i,
    `<meta data-rh="true" name="description" content="${escDescription}" />`,
  );
  next = replaceTag(
    next,
    /<link\b[^>]*\brel="canonical"[^>]*>/i,
    `<link data-rh="true" rel="canonical" href="${escCanonical}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bproperty="og:type"[^>]*>/i,
    `<meta data-rh="true" property="og:type" content="${ogType}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bproperty="og:title"[^>]*>/i,
    `<meta data-rh="true" property="og:title" content="${escTitle}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bproperty="og:description"[^>]*>/i,
    `<meta data-rh="true" property="og:description" content="${escDescription}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bproperty="og:url"[^>]*>/i,
    `<meta data-rh="true" property="og:url" content="${escCanonical}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bname="twitter:title"[^>]*>/i,
    `<meta data-rh="true" name="twitter:title" content="${escTitle}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bname="twitter:description"[^>]*>/i,
    `<meta data-rh="true" name="twitter:description" content="${escDescription}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bproperty="og:image"[^>]*>/i,
    `<meta data-rh="true" property="og:image" content="${escImage}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bname="twitter:image"[^>]*>/i,
    `<meta data-rh="true" name="twitter:image" content="${escImage}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bproperty="og:image:alt"[^>]*>/i,
    `<meta data-rh="true" property="og:image:alt" content="${escTitle}" />`,
  );
  next = replaceTag(
    next,
    /<meta\b[^>]*\bname="twitter:image:alt"[^>]*>/i,
    `<meta data-rh="true" name="twitter:image:alt" content="${escTitle}" />`,
  );

  next = next.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g,
    "",
  );
  next = next.replace(
    "</head>",
    `    <script data-rh="true" type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`,
  );

  return next;
}

function injectRoot(html, inner) {
  // Keep the static content in the HTML for crawlers and no-JS clients, but
  // mark it so the inline CSS in index.html can hide it as soon as JS is
  // available. React replaces the whole container on mount, so this markup
  // must never be visible to JS-enabled visitors (it would flash the raw,
  // unstyled SEO text until the SPA bundle finishes loading).
  return html.replace(
    /<div id="root"><\/div>/,
    `<div id="root"><div data-prerender>${inner}</div></div>`,
  );
}

function breadcrumbHtml(crumbs) {
  const parts = crumbs
    .map((crumb, index) => {
      const last = index === crumbs.length - 1;
      const name = escapeHtml(crumb.name);
      if (last) return `<span>${name}</span>`;
      return `<a href="${crumb.path}">${name}</a>`;
    })
    .join(" / ");
  return `<nav aria-label="Breadcrumb">${parts}</nav>`;
}

function pageTitle(title) {
  return `${title} | ${SITE_NAME}`;
}

function writeRouteHtml(routePath, html) {
  const outputPath =
    routePath === "/"
      ? INDEX_PATH
      : join(DIST_DIR, routePath.replace(/^\//, ""), "index.html");
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, html, "utf8");
}

const template = readFileSync(INDEX_PATH, "utf8");
const routes = getContentRoutes();

const homeCrumbs = [{ name: "Home", path: "/" }];
const homeLinks = [
  ...Object.entries(SECTION_META).map(
    ([dir, meta]) =>
      `<li><a href="/${dir}">${escapeHtml(meta.title)}</a> — ${escapeHtml(meta.description)}</li>`,
  ),
  `<li><a href="/blog">Blog</a> — long-form engineering notes, newest first.</li>`,
  `<li><a href="/playground">SQL Playground</a> — practice SQL in your browser with instant feedback.</li>`,
].join("");

const homeHtml = applyHead(template, {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  canonical: absoluteUrl("/"),
  ogType: "website",
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
  },
});

writeRouteHtml(
  "/",
  injectRoot(
    homeHtml,
    `<main>
      <h1>Master Software Engineering</h1>
      <p>${escapeHtml(SITE_DESCRIPTION)}</p>
      <nav aria-label="Curriculum">
        <ul>${homeLinks}</ul>
      </nav>
    </main>`,
  ),
);

for (const route of routes) {
  const canonical = absoluteUrl(route.path);
  const title = pageTitle(route.title);
  const crumbs = [
    ...homeCrumbs,
    { name: route.sectionTitle, path: `/${route.section}` },
  ];
  if (route.path !== `/${route.section}`) {
    crumbs.push({ name: route.title, path: route.path });
  }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: route.title,
      description: route.description,
      articleSection: route.sectionTitle,
      url: canonical,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/og-image.png"),
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })),
    },
  ];

  const body = route.content
    ? renderMarkdown(route.content)
    : `<p>${escapeHtml(route.description)}</p>`;

  const pageHtml = applyHead(template, {
    title,
    description: route.description,
    canonical,
    ogType: "article",
    jsonLd,
  });

  writeRouteHtml(
    route.path,
    injectRoot(
      pageHtml,
      `<article>
        ${breadcrumbHtml(crumbs)}
        <h1>${escapeHtml(route.title)}</h1>
        ${body}
      </article>`,
    ),
  );
}

const blogRoutes = getBlogRoutes();

function blogPostListHtml(posts) {
  if (posts.length === 0) return "<p>No posts yet.</p>";
  return `<ul>${posts
    .map(
      (post) =>
        `<li><a href="/blog/${post.slug}">${escapeHtml(post.title)}</a> — ${escapeHtml(
          post.description,
        )} <small>${escapeHtml(post.date)} · ${post.readingTime} min read</small></li>`,
    )
    .join("")}</ul>`;
}

for (const route of blogRoutes) {
  const canonical = absoluteUrl(route.path);
  const description = route.description;

  let title;
  let ogType = "website";
  let body;
  let jsonLd;

  if (route.kind === "post") {
    const post = route.post;
    title = pageTitle(post.title);
    ogType = "article";
    const tagList = post.tags
      .map((tag) => `<li>${escapeHtml(tag)}</li>`)
      .join("");
    body = `<article>
      <p>By ${escapeHtml(post.author)} · <time datetime="${post.date}">${escapeHtml(
        post.date,
      )}</time> · ${post.readingTime} min read</p>
      ${tagList ? `<ul aria-label="Tags">${tagList}</ul>` : ""}
      ${post.image ? `<img src="${escapeAttr(post.image)}" alt="Cover illustration for ${escapeAttr(post.title)}" width="1600" height="900">` : ""}
      ${renderMarkdown(post.content)}
    </article>`;
    jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description,
        image: absoluteUrl(post.image || "/og-image.png"),
        datePublished: post.date,
        dateModified: post.date,
        keywords: post.tags.join(", "),
        author: { "@type": "Person", name: post.author },
        url: canonical,
        mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          logo: {
            "@type": "ImageObject",
            url: absoluteUrl("/og-image.png"),
          },
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
          { "@type": "ListItem", position: 3, name: post.title, item: canonical },
        ],
      },
    ];
  } else if (route.kind === "tag") {
    title = pageTitle(`Posts tagged ${route.tag}`);
    body = `<main>
      <p><a href="/blog">Blog</a> / ${escapeHtml(route.tag)}</p>
      <h1>Posts tagged ${escapeHtml(route.tag)}</h1>
      <p>${route.posts.length} ${
        route.posts.length === 1 ? "post" : "posts"
      } filed under this topic.</p>
      ${blogPostListHtml(route.posts)}
    </main>`;
    jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `Posts tagged ${route.tag}`,
        url: canonical,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
          { "@type": "ListItem", position: 3, name: route.tag, item: canonical },
        ],
      },
    ];
  } else {
    title = pageTitle("Blog — Engineering Notes");
    body = `<main>
      <h1>The Codecript Blog</h1>
      <p>${escapeHtml(description)}</p>
      <p><a href="/rss.xml">RSS feed</a></p>
      ${blogPostListHtml(route.posts)}
    </main>`;
    jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: `${SITE_NAME} Blog`,
        description,
        url: canonical,
        blogPost: route.posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: absoluteUrl(`/blog/${post.slug}`),
          datePublished: post.date,
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: canonical },
        ],
      },
    ];
  }

  const pageHtml = applyHead(template, {
    title,
    description,
    canonical,
    ogType,
    ogImage: route.kind === "post" ? route.post.image : undefined,
    jsonLd,
  });

  writeRouteHtml(route.path, injectRoot(pageHtml, body));
}

for (const page of STATIC_PAGES) {
  const canonical = absoluteUrl(page.path);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "SQL Playground",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      url: canonical,
      description: page.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "In-browser PostgreSQL 17 (WebAssembly)",
        "64 graded SQL practice questions",
        "Instant result comparison",
        "No signup or server",
      ],
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        {
          "@type": "ListItem",
          position: 2,
          name: "SQL Playground",
          item: canonical,
        },
      ],
    },
  ];

  const pageHtml = applyHead(template, {
    title: pageTitle(page.title),
    description: page.description,
    canonical,
    ogType: "website",
    jsonLd,
  });

  writeRouteHtml(
    page.path,
    injectRoot(
      pageHtml,
      `<main>
        <h1>SQL Playground</h1>
        <p>${escapeHtml(page.description)}</p>
        <h2>What you can practise</h2>
        <ul>
          <li>64 exercises on the Northwind dataset, grouped by topic.</li>
          <li>Filtering, joins, aggregation, subqueries, window functions, CTEs, set operations, and date/string functions.</li>
          <li>Instant row-level comparison with the reference answer.</li>
          <li>A real PostgreSQL 17 database compiled to WebAssembly, running entirely in the browser.</li>
        </ul>
        <p><a href="/databases/sql">Read the SQL deep dive</a> or <a href="/playground">open the practice sheet</a>.</p>
      </main>`,
    ),
  );
}

console.log(
  `Prerendered ${routes.length + 1 + STATIC_PAGES.length + blogRoutes.length} HTML routes in ${DIST_DIR}`,
);
