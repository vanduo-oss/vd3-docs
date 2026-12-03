import { docsConfig } from "@/docs.config";

/** Browser tab title. Home matches `docsConfig.site.name`. */
export function docsDocumentTitle(path: string, routeTitle?: string): string {
  if (path === "/") return docsConfig.site.name;
  const legacyTitles = docsConfig.site.legacyRootTitles ?? [];
  if (!routeTitle || legacyTitles.includes(routeTitle)) {
    return docsConfig.site.taglineTitle;
  }
  return `${routeTitle} — ${docsConfig.site.titleSuffix}`;
}
