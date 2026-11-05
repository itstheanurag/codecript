/**
 * Parses YAML frontmatter from a markdown string.
 * Returns the parsed metadata and the remaining content body.
 *
 * This is intentionally a small, dependency-free subset of YAML:
 *   - `key: value` pairs
 *   - quoted strings
 *   - numbers and booleans
 *   - inline arrays: `key: [a, b, c]`
 *   - block arrays:
 *       key:
 *         - a
 *         - b
 *
 * That is everything the content pipeline needs, without pulling a full YAML
 * parser into the client bundle.
 */
export interface FrontmatterResult<T = Record<string, unknown>> {
  data: T;
  content: string;
}

function stripQuotes(value: string): { value: string; quoted: boolean } {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return { value: trimmed.slice(1, -1), quoted: true };
  }
  return { value: trimmed, quoted: false };
}

function parseScalar(raw: string): unknown {
  const { value, quoted } = stripQuotes(raw);

  if (quoted) return value;
  if (/^-?\d+$/.test(value)) return Number.parseInt(value, 10);
  if (/^-?\d+\.\d+$/.test(value)) return Number.parseFloat(value);
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null" || value === "~") return null;

  return value;
}

function parseValue(raw: string): unknown {
  const trimmed = raw.trim();

  // Inline array: [a, b, "c"]
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => parseScalar(part));
  }

  return parseScalar(trimmed);
}

export function parseFrontmatter<T = Record<string, unknown>>(
  raw: string,
): FrontmatterResult<T> {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);

  if (!match) {
    return { data: {} as T, content: raw };
  }

  const yamlBlock = match[1];
  const content = match[2];
  const data: Record<string, unknown> = {};

  // Tracks a `key:` with an empty value so following `- item` lines are
  // collected into a block array.
  let pendingArrayKey: string | null = null;

  for (const rawLine of yamlBlock.split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const listItem = line.match(/^\s*-\s+(.*)$/);
    if (listItem && pendingArrayKey) {
      const bucket = data[pendingArrayKey];
      if (Array.isArray(bucket)) bucket.push(parseScalar(listItem[1]));
      continue;
    }

    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;

    const key = line.slice(0, colonIndex).trim();
    const rawValue = line.slice(colonIndex + 1).trim();
    if (!key) continue;

    if (rawValue === "") {
      data[key] = [];
      pendingArrayKey = key;
      continue;
    }

    pendingArrayKey = null;
    data[key] = parseValue(rawValue);
  }

  return { data: data as T, content };
}
