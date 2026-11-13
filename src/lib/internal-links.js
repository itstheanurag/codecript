/**
 * Curated internal-link map for blog posts.
 *
 * Terms are matched case-insensitively for normal words, but all-uppercase
 * acronyms (TURN, ICE, REST, HTTP/2, ...) are matched case-sensitively so
 * ordinary words such as "turn" and "ice" are not turned into links.
 *
 * Keep hrefs pointing at real routes. `scripts/check-internal-links.mjs`
 * validates every path and anchor before a production build.
 */
export const INTERNAL_LINKS = [
  {
    terms: ["write-ahead log", "write ahead log", "write-ahead logging", "WAL"],
    href: "/fundamentals/009-file-systems-and-io#4-page-cache-and-fsync",
  },
  {
    terms: ["fsync", "page cache"],
    href: "/fundamentals/009-file-systems-and-io#4-page-cache-and-fsync",
  },
  {
    terms: ["file system", "filesystem"],
    href: "/fundamentals/009-file-systems-and-io",
  },
  {
    terms: [
      "DNS",
      "name server",
      "nameserver",
      "recursive resolver",
      "authoritative name server",
    ],
    href: "/fundamentals/003-dns-and-bgp#1-dns-name-record",
  },
  {
    terms: ["BGP"],
    href: "/fundamentals/003-dns-and-bgp#2-bgp-how-packets-leave-your-isp",
  },
  {
    terms: ["TCP/IP", "TCP handshake", "TCP"],
    href: "/fundamentals/002-tcp-vs-udp#1-tcp-connection-order-receipts",
  },
  {
    terms: ["UDP"],
    href: "/fundamentals/002-tcp-vs-udp#2-udp-no-session-no-apology",
  },
  {
    terms: ["TLS handshake", "TLS", "HTTPS"],
    href: "/fundamentals/004-http-vs-https#2-the-tls-handshake",
  },
  {
    terms: ["HTTP/1.1", "HTTP/2", "HTTP/3", "HTTP"],
    href: "/api-design/001-http-fundamentals",
  },
  {
    terms: ["REST API", "REST"],
    href: "/api-design/002-rest-fundamentals",
  },
  {
    terms: ["GraphQL"],
    href: "/api-design/003-graphql",
  },
  {
    terms: ["gRPC", "tRPC"],
    href: "/api-design/005-grpc-and-trpc",
  },
  {
    terms: ["webhook", "webhooks"],
    href: "/api-design/008-webhooks-and-events",
  },
  {
    terms: ["OAuth 2.0", "OAuth", "JWT"],
    href: "/api-design/009-api-security-and-oauth",
  },
  {
    terms: ["WebSocket", "WebSockets"],
    href: "/api-design/007-websockets-and-scaling",
  },
  {
    terms: ["Server-Sent Events", "SSE"],
    href: "/api-design/006-real-time-polling-sse",
  },
  {
    terms: ["rate limiting", "rate limiter", "token bucket", "sliding window"],
    href: "/sys-design/028-rate-limiting",
  },
  {
    terms: ["load balancer", "load balancing", "consistent hashing"],
    href: "/sys-design/009-load-balancing",
  },
  {
    terms: ["content delivery network", "CDN"],
    href: "/sys-design/008-cdn",
  },
  {
    terms: ["message queue", "message broker", "dead-letter queue", "DLQ"],
    href: "/sys-design/020-message-queues",
  },
  {
    terms: ["pub/sub", "publish-subscribe"],
    href: "/sys-design/019-pub-sub-systems",
  },
  {
    terms: ["event-driven architecture"],
    href: "/sys-design/018-event-driven-architecture",
  },
  {
    terms: ["API gateway"],
    href: "/sys-design/021-api-gateway",
  },
  {
    terms: ["idempotency key", "idempotency", "idempotent"],
    href: "/sys-design/027-idempotency",
  },
  {
    terms: ["distributed locking", "distributed lock", "Redlock"],
    href: "/sys-design/029-distributed-locking",
  },
  {
    terms: ["leader election", "heartbeat"],
    href: "/sys-design/030-leader-election-heartbeats",
  },
  {
    terms: ["consensus", "Raft", "Paxos"],
    href: "/sys-design/031-consensus-algorithms",
  },
  {
    terms: ["data partitioning", "sharding", "partitioning"],
    href: "/sys-design/032-data-partitioning",
  },
  {
    terms: ["CAP theorem", "CAP"],
    href: "/sys-design/003-cap-theorem",
  },
  {
    terms: ["consistency model", "linearizability", "eventual consistency"],
    href: "/sys-design/004-consistency-models",
  },
  {
    terms: ["fault tolerance", "fault-tolerant"],
    href: "/sys-design/006-fault-tolerance",
  },
  {
    terms: ["autoscaling", "auto-scaling"],
    href: "/sys-design/034-auto-scaling",
  },
  {
    terms: ["denormalization"],
    href: "/sys-design/035-denormalization",
  },
  {
    terms: ["authentication", "authorization", "authn", "authz"],
    href: "/sys-design/036-authn-vs-authz",
  },
  {
    terms: ["observability"],
    href: "/devops/009-monitoring-and-observability",
  },
  {
    terms: ["Docker", "containerization"],
    href: "/devops/003-containerization-docker",
  },
  {
    terms: ["Kubernetes", "K8s"],
    href: "/devops/004-orchestration-kubernetes",
  },
  {
    terms: ["serverless", "cold start"],
    href: "/devops/006-serverless-architecture",
  },
  {
    terms: ["Infrastructure as Code", "IaC", "Terraform"],
    href: "/devops/007-infrastructure-as-code",
  },
  {
    terms: ["CI/CD", "continuous integration", "GitOps"],
    href: "/devops/008-ci-cd-and-gitops",
  },
  {
    terms: ["reverse proxy", "forward proxy"],
    href: "/devops/002-web-servers-and-proxies#1-forward-proxy-vs-reverse-proxy",
  },
  {
    terms: ["web server", "Nginx", "HAProxy", "Envoy"],
    href: "/devops/002-web-servers-and-proxies",
  },
  {
    terms: ["PostgreSQL", "Postgres"],
    href: "/databases/002-relational-databases",
  },
  {
    terms: [
      "isolation level",
      "repeatable read",
      "serializable",
    ],
    href: "/databases/sql/009-transactions-and-isolation#3-isolation-levels",
  },
  {
    terms: [
      "B-tree",
      "B tree",
      "database index",
      "composite index",
      "covering index",
    ],
    href: "/databases/sql/010-indexes-and-query-plans",
  },
  {
    terms: ["query plan", "EXPLAIN ANALYZE", "sargability"],
    href: "/databases/sql/010-indexes-and-query-plans",
  },
  {
    terms: ["cache-aside", "cache aside"],
    href: "/databases/007-in-memory-and-caching#cache-aside-the-most-common",
  },
  {
    terms: ["Redis", "Memcached", "in-memory cache"],
    href: "/databases/007-in-memory-and-caching",
  },
  {
    terms: ["NoSQL", "document database", "key-value store", "graph database"],
    href: "/databases/005-nosql-document-and-key-value",
  },
  {
    terms: ["inverted index", "search engine", "Elasticsearch"],
    href: "/databases/008-search-and-time-series",
  },
  {
    terms: ["deadlock", "race condition", "TOCTOU", "lost update"],
    href: "/concurrency/003-deadlocks-and-race-conditions",
  },
  {
    terms: ["mutex", "read-write lock", "synchronization"],
    href: "/concurrency/002-synchronization-and-locks",
  },
  {
    terms: ["thread pool", "processes vs threads"],
    href: "/concurrency/001-processes-vs-threads",
  },
  {
    terms: [
      "garbage collection",
      "memory management",
      "memory leak",
      "page table",
    ],
    href: "/fundamentals/007-memory-management",
  },
  {
    terms: ["event loop"],
    href: "/blog/the-event-loop-is-a-scheduler",
  },
  {
    terms: ["closure", "closures", "lexical scope"],
    href: "/blog/closures-are-about-lifetime",
  },
  {
    terms: ["HTTP caching", "ETag", "Cache-Control", "stale-while-revalidate"],
    href: "/blog/http-caching-freshness-and-validation",
  },
  {
    terms: ["MVCC", "multi-version concurrency control"],
    href: "/blog/mvcc-is-a-time-machine",
  },
  {
    terms: ["TURN server", "TURN relay", "TURN", "STUN", "ICE"],
    href: "/blog/servers-and-their-types",
  },
  {
    terms: [
      "retry storm",
      "retry budget",
      "thundering herd",
      "circuit breaker",
      "backpressure",
      "full jitter",
      "exponential backoff",
    ],
    href: "/blog/the-retry-is-the-outage",
  },
];

const MAX_LINKS = 8;

const normalizeTerm = (term) =>
  term.toLowerCase().replace(/[\s-]+/g, " ").trim();

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const termPattern = (term) =>
  term
    .split(/[\s-]+/)
    .map(escapeRegex)
    .join("[\\s-]+");

const buildMatcher = () => {
  const seen = new Map();
  const entries = [];

  for (const link of INTERNAL_LINKS) {
    for (const term of link.terms) {
      const normalized = normalizeTerm(term);
      if (!normalized || seen.has(normalized)) continue;

      const entry = {
        term,
        normalized,
        href: link.href,
        // Single-token all-caps terms are acronyms. They must match with their
        // original casing, otherwise "turn" and "ice" become false positives.
        caseSensitive: /^[A-Z0-9/.-]+$/.test(term),
      };

      seen.set(normalized, entry);
      entries.push(entry);
    }
  }

  entries.sort((a, b) => b.term.length - a.term.length);

  const pattern = new RegExp(
    `(?<![\\w-])(${entries.map((entry) => termPattern(entry.term)).join("|")})(?![\\w/-])`,
    "gi",
  );

  return { seen, pattern };
};

const { seen: TERM_INDEX, pattern: TERM_PATTERN } = buildMatcher();

const UNSAFE_PATTERNS = [
  /(`+)([\s\S]*?)\1/g,
  /!?\[[^\]]*\]\([^)]*\)/g,
  /!?\[[^\]]*\]\[[^\]]*\]/g,
  /<[^>]+>/g,
  /\bhttps?:\/\/[^\s<>)\]]+/g,
];

const splitSafeSegments = (line) => {
  const spans = [];

  for (const pattern of UNSAFE_PATTERNS) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(line)) !== null) {
      if (!match[0]) continue;
      spans.push([match.index, match.index + match[0].length]);
    }
  }

  spans.sort((a, b) => a[0] - b[0]);

  const merged = [];
  for (const [start, end] of spans) {
    const previous = merged[merged.length - 1];
    if (previous && start <= previous[1]) {
      previous[1] = Math.max(previous[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const segments = [];
  let cursor = 0;

  for (const [start, end] of merged) {
    if (start > cursor) segments.push({ text: line.slice(cursor, start), safe: true });
    segments.push({ text: line.slice(start, end), safe: false });
    cursor = end;
  }

  if (cursor < line.length) {
    segments.push({ text: line.slice(cursor), safe: true });
  }

  return segments;
};

const linkSegments = (text, state, options) => {
  let output = "";
  let lastIndex = 0;
  let match;

  TERM_PATTERN.lastIndex = 0;

  while ((match = TERM_PATTERN.exec(text)) !== null) {
    if (state.count >= options.maxLinks) break;

    const normalized = normalizeTerm(match[0]);
    const entry = TERM_INDEX.get(normalized);
    if (!entry) continue;

    if (entry.caseSensitive && match[0] !== match[0].toUpperCase()) {
      continue;
    }

    const targetPath = entry.href.split("#")[0];
    if (targetPath === options.excludePath) continue;
    if (state.targets.has(targetPath)) continue;

    output += text.slice(lastIndex, match.index);
    output += `[${match[0]}](${entry.href})`;
    lastIndex = match.index + match[0].length;
    state.count += 1;
    state.targets.add(targetPath);
  }

  output += text.slice(lastIndex);
  return output;
};

const shouldSkipLine = (line) =>
  /^\s{0,3}#{1,6}\s/.test(line) ||
  /^\s*\|/.test(line) ||
  /^\s*\[[^\]]+\]:\s/.test(line) ||
  /^\s*</.test(line);

/**
 * Adds the first link for each target to prose in a markdown document.
 * Headings, tables, code, existing links, and raw HTML are left untouched.
 */
export function addInternalLinks(markdown, options = {}) {
  if (!markdown) return markdown;

  const settings = {
    maxLinks: options.maxLinks ?? MAX_LINKS,
    excludePath: options.path,
  };
  const state = { count: 0, targets: new Set() };
  const lines = markdown.split("\n");
  let fence = null;

  const output = lines.map((line) => {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (fenceMatch) {
      const marker = fenceMatch[1].slice(0, 3);
      if (!fence) {
        fence = marker;
      } else if (line.trim().startsWith(fence)) {
        fence = null;
      }
      return line;
    }

    if (fence || shouldSkipLine(line)) return line;

    return splitSafeSegments(line)
      .map((segment) =>
        segment.safe ? linkSegments(segment.text, state, settings) : segment.text,
      )
      .join("");
  });

  return output.join("\n");
}
