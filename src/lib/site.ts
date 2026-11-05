// Override with VITE_SITE_URL when deploying to a custom domain.
const configuredSiteUrl = import.meta.env.VITE_SITE_URL as string | undefined;

export const SITE_URL = (
  configuredSiteUrl || "https://codecript.pages.dev"
).replace(/\/+$/, "");
export const SITE_NAME = "codecript";
export const SITE_TITLE =
  "codecript - Learn Coding, Algorithms & System Design";
export const SITE_DESCRIPTION =
  "Learn programming languages, data structures, algorithms, and system design. Interview-ready guides for software engineers.";
export const OG_IMAGE = "/og-image.png";
export const TWITTER_HANDLE = "@codecript";
export const GITHUB_URL = "https://github.com/itstheanurag/codecript";
export const GITHUB_ISSUES_URL = `${GITHUB_URL}/issues`;
