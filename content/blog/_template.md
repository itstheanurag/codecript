---
title: Post title goes here
description: One or two sentences shown on post cards, search results, and social previews. Keep it under 160 characters.
date: 2026-01-01
author: Your Name
tags: [topic, another-topic]
image: /blog/your-post-slug.png
---

`image` is optional: add a 1600×900 (16:9) cover under `public/blog/` and point
to it from frontmatter. It is used on the post page, on the blog index cards,
and as the Open Graph/Twitter preview image. If you omit it, the site-wide
default image is used.

Open with the problem or the observation that made you want to write this. No need for a heading before the first paragraph.

## First section

Use normal markdown. The blog renders with the same components as the rest of
the site, so fenced code blocks, tables, Mermaid diagrams, and GitHub-style
callouts all work.

```ts
const answer = 42;
```

Add `run` after the language tag to make a snippet interactive. JavaScript runs in
an isolated Web Worker with a five-second timeout; SQL uses the in-browser
PostgreSQL engine.

````markdown
```js run
console.log("Runs in the reader's browser");
```
````

> [!NOTE]
> Callouts use the same `> [!NOTE]` syntax as the curriculum pages.

## Second section

Link to related curriculum pages with absolute paths, for example
[System Design](/sys-design) or [SQL](/databases/sql).

---

_Distributed systems, databases, and the craft of shipping software._
