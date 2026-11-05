# Codecript: The Ultimate Software Engineering Guide

Codecript is a comprehensive, community-driven collection of technical documents designed to take you from a junior developer to a senior software architect. 

Whether you are preparing for rigorous technical interviews at top-tier companies or just looking to deeply understand backend systems, Codecript provides structured, ELI5-friendly, and highly actionable content.

---

## ️ Guided Learning Paths

The repository contains 14 dense technical directories. If you are not sure where to start, follow the track that best matches your current skill level:

###  Track 1: The Junior Foundation
*Goal: Master the fundamentals of code execution, data organization, and basic system interactions.*
1.  **[Languages (`content/languages/`)](content/languages/)**: Deep dives into Python and JavaScript internals.
2.  **[Data Structures (`content/ds/`)](content/ds/)**: The building blocks of software.
3.  **[Algorithms (`content/algo/`)](content/algo/)**: Sorting, searching, and complexity analysis (Big-O).
4.  **[Web Fundamentals (`content/fundamentals/`)](content/fundamentals/)**: How the internet actually works.
5.  **[Databases (`content/databases/`)](content/databases/)**: Relational (SQL) vs. NoSQL, Indexing, and Caching.

###  Track 2: The Mid-Level Engineer
*Goal: Move from writing code that "works" to writing code that is testable, maintainable, and deployable.*
1.  **[API Design (`content/api-design/`)](content/api-design/)**: REST, GraphQL, Webhooks, and OAuth 2.0 Security.
2.  **[Low-Level Design (`content/lld/`)](content/lld/)**: SOLID Principles and Design Patterns (OOP).
3.  **[Testing Methodologies (`content/testing/`)](content/testing/)**: TDD, Mocking, and Load Testing.
4.  **[DevOps & Infrastructure (`content/devops/`)](content/devops/)**: Docker, Kubernetes, and CI/CD pipelines.

###  Track 3: The Senior Architect
*Goal: Design fault-tolerant, highly concurrent, distributed systems operating at massive scale.*
1.  **[Concurrency (`content/concurrency/`)](content/concurrency/)**: Mutexes, Deadlocks, Event Loops, and Goroutines.
2.  **[System Design (`content/sys-design/`)](content/sys-design/)**: Core distributed concepts (CAP Theorem, CDNs, Rate Limiting, Consensus Algorithms).
3.  **[Building / Case Studies (`content/building/`)](content/building/)**: Putting it all together (e.g., Designing a URL Shortener or Chat System).
4.  **[Behavioral Prep (`content/behavioral/`)](content/behavioral/)**: Leadership principles and soft-skill assessments.

---

## Blog

Long-form engineering notes live in `content/blog/` and are published at `/blog`. Posts are sorted newest-first, support tags and per-tag pages, and are included in the sitemap, prerendered HTML, and the RSS feed at `/rss.xml`.

To add a post, copy `content/blog/_template.md` to `content/blog/YYYY-MM-DD-your-slug.md` and fill in the frontmatter (`title`, `description`, `date`, `author`, `tags`, and optionally `image`). Add `run` after a `js` or `sql` fence to embed an interactive code runner. Blog posts also get automatic internal links from the curated map in `src/lib/internal-links.js`; run `npm run check:links` after adding a term. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## SEO and Crawlability

`npm run build` prerenders every route to static HTML, generates `sitemap.xml` and `rss.xml`, writes `robots.txt`, and then runs `npm run check:seo`. That check fails the build if a sitemap URL has no prerendered HTML, a canonical is wrong, a cover image is missing, or the SPA catch-all redirect is still present.

Deploy to a custom domain by setting the site origin at build time:

```bash
VITE_SITE_URL=https://your-domain.com SITE_URL=https://your-domain.com npm run build
```

This updates canonicals, Open Graph URLs, the sitemap, and `robots.txt` together. Unknown URLs return the static `404.html` with a real `404` status, so crawlers do not treat them as duplicate home pages. Submit `https://your-domain.com/sitemap.xml` in Google Search Console after deploying the current build.

## Getting Started

To explore the content locally and view the interactive Mermaid.js diagrams:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/itstheanurag/codecript.git
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173` to browse the interactive versions of the documents.

## Contributing
We believe in the power of shared knowledge. If you have resources that helped you in your journey, please consider contributing! Check out our [Contributing Guidelines](CONTRIBUTING.md) to get started.

## License
This project is licensed under the Apache-2.0 License - see the [LICENSE](LICENSE) file for details.

---
_Made with by the community for future engineers._
