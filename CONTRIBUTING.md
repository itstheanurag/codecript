# Contributing to Codecript

Thank you for your interest in contributing to Codecript! This project aims to be a comprehensive resource for software engineering job preparation, and your contributions help make it better for everyone.

## How to Contribute

We welcome contributions in several forms:

### 1. Adding New Content

If you have a document, guide, or tutorial that would be helpful for software engineering interviews:

- Ensure the content is in **Markdown** format.
- Place it in the appropriate category under the `content/` directory.
- Use clear headings and code blocks where applicable.

### 2. Writing a Blog Post

Blog posts live in `content/blog/` as markdown files. They are rendered with the
same components as the curriculum, but sorted by date instead of curriculum
order.

1. Copy `content/blog/_template.md` and rename it to
   `YYYY-MM-DD-your-post-slug.md`. The date prefix is optional, but it keeps the
   directory readable; the public slug drops it.
2. Fill in the frontmatter: `title`, `description`, `date`, `author`, and
   `tags`. Optionally add a 16:9 `image` (for example
   `/blog/your-post-slug.png`) and place the file in `public/blog/`; it is used
   on cards, the post header, social previews, and the RSS feed.
3. Write the post. Do not add an H1 — the title comes from frontmatter.
4. Run `npm run dev` and open `/blog` to preview it.

Example frontmatter:

```yaml
---
title: The Event Loop Is a Scheduler, Not a Queue
description: A practical mental model for how JavaScript runs timers, promises, and I/O on one thread.
date: 2026-10-30
author: Gaurav
tags: [javascript, concurrency, nodejs]
image: /blog/the-event-loop-is-a-scheduler.png
---
```

`date` must be `YYYY-MM-DD`. Tags can be inline (`[a, b]`) or a block list.
Files starting with `_` and `README.md` are ignored, so you can keep notes there.

To add an interactive example, put `run` after the language tag:

````markdown
```js run
console.log("This runs in the reader's browser");
```
````

JavaScript snippets execute in an isolated Web Worker with a five-second
timeout, so they must not touch the DOM. SQL snippets use the same in-browser
PostgreSQL engine as the [SQL playground](/playground).

The blog index, tag pages, sitemap, prerendered HTML, and RSS feed are all
generated from the files in that directory during `npm run build`.

Internal links are added automatically from the curated map in
`src/lib/internal-links.js`. When a post mentions a concept the compendium
covers — write-ahead logging, DNS, TURN, rate limiting, B-trees, and so on — the
first mention links to the relevant guide or section. To add a term, append it
to `INTERNAL_LINKS` with a real route and optional `#anchor`, then run
`npm run check:links`. The check validates the route, the anchor, duplicate term
mappings, and manual links in blog posts. Links inside code, headings, tables,
and existing links are left alone, and each target is linked at most once per
post.

### 3. Improving Existing Content

If you find a typo, outdated information, or a better way to explain a concept:

- Feel free to submit a PR with the improvements.
- Keep the language clear and concise.

### 4. Code Contributions

While the primary focus is content, we also welcome improvements to the project's structure or features:

- Follow the existing project structure (React + TypeScript + Vite).
- Ensure your code is well-commented and follows clean code principles.

## Pull Request Process

1. **Fork the repository** and create your branch from `main`.
2. **Make your changes**.
3. **Ensure your changes follow the documentation style**.
4. **Submit a Pull Request** with a clear description of what you've added or changed.
5. **Wait for review**. We'll get back to you as soon as possible!

## Content Guidelines

- **Accuracy**: Ensure the information provided is technically correct.
- **Clarity**: Write in a way that is easy to understand for developers of all levels.
- **Relevance**: Content should be directly related to software engineering job preparation (algorithms, system design, behavioral, etc.).

By contributing to Codecript, you agree that your contributions will be licensed under the project's LICENSE.
