// Set SITE_URL (or VITE_SITE_URL) at build time when the production host is a
// custom domain. This keeps canonical links, the sitemap, RSS, and Open Graph
// URLs on the same origin as the deployed site.
const configuredSiteUrl = process.env.VITE_SITE_URL || process.env.SITE_URL;
export const SITE_URL = (
  configuredSiteUrl || "https://codecript.pages.dev"
).replace(/\/+$/, "");
export const SITE_NAME = "codecript";
export const SITE_TITLE =
  "codecript - Learn Coding, Algorithms & System Design";
export const SITE_DESCRIPTION =
  "Learn programming languages, data structures, algorithms, and system design. Interview-ready guides for software engineers.";

export const SECTION_DIRS = [
  "languages",
  "ds",
  "algo",
  "sys-design",
  "building",
  "behavioral",
  "lld",
  "fundamentals",
  "databases",
  "api-design",
  "concurrency",
  "devops",
  "testing",
];

export const SECTION_META = {
  languages: {
    title: "Languages",
    description: "Learn programming languages from the ground up.",
  },
  ds: {
    title: "Data Structures",
    description: "Core data structures every developer should know.",
  },
  algo: {
    title: "Algorithms",
    description: "Essential algorithms for problem solving and interviews.",
  },
  "sys-design": {
    title: "System Design",
    description: "Concepts and patterns for designing scalable systems.",
  },
  building: {
    title: "Building Projects",
    description: "Step-by-step guides to building real-world applications.",
  },
  behavioral: {
    title: "Behavioral",
    description: "Master the soft skills needed to ace the interview.",
  },
  lld: {
    title: "Low-Level Design",
    description: "Learn to design scalable and maintainable code bases.",
  },
  fundamentals: {
    title: "Fundamentals",
    description: "Core computer science concepts for senior engineers.",
  },
  databases: {
    title: "Databases & Storage",
    description: "Relational, NoSQL, caching, and data modeling.",
  },
  "api-design": {
    title: "API Design",
    description: "REST, GraphQL, Webhooks, and API Security.",
  },
  concurrency: {
    title: "Concurrency",
    description: "Threads, processes, locks, and modern models.",
  },
  devops: {
    title: "DevOps & Infra",
    description: "Linux, containers, cloud IAM, Terraform, and how to operate production.",
  },
  testing: {
    title: "Testing Methodologies",
    description: "TDD, mocking, load testing, and modern runners.",
  },
};

/**
 * Routes that are part of the SPA but not backed by a markdown file.
 * They still need a prerendered shell for crawlers and the sitemap.
 */
export const STATIC_PAGES = [
  {
    path: "/playground",
    title: "SQL Playground — Practice PostgreSQL Online",
    description:
      "Practice 64 SQL exercises with instant feedback on a real PostgreSQL 17 database running in your browser. No signup, no server, nothing leaves your tab.",
  },
];
