export interface InternalLinkEntry {
  terms: string[];
  href: string;
}

export const INTERNAL_LINKS: InternalLinkEntry[];

export function addInternalLinks(
  markdown: string,
  options?: { maxLinks?: number; path?: string },
): string;
