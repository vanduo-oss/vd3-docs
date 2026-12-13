export function toMdRoute(route: string): string;

export function routeFromMdPath(pathname: string): string | null;

export function allowlistedEntry<T extends { route: string }>(
  entries: readonly T[],
  pathname: string,
): T | null;

export function classifyMarkdownRequest(
  pathname: string,
): "llms" | "llms-full" | "md" | null;

export function normalizeRequestPath(
  url: string,
  base?: string,
): string | null;

export function markdownFromHtml(
  html: string,
  meta: { title: string; url: string; section: string },
): string;

export function buildLlmsIndex(input: {
  siteName: string;
  description: string;
  baseUrl: string;
  groups: ReadonlyArray<{
    heading: string;
    items: ReadonlyArray<{ title: string; route: string; section: string }>;
  }>;
  summaries: ReadonlyMap<string, string>;
}): string;
