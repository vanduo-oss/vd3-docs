// Shared by the post-build emitter and the Vite dev server so `/<route>.md`,
// `/llms.txt`, and `/llms-full.txt` cannot drift between the two.
import { JSDOM } from "jsdom";
import { domToMarkdown } from "../../src/shell/lib/html-to-markdown.ts";

export const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";
export const PLAIN_CONTENT_TYPE = "text/plain; charset=utf-8";

export function toMdRoute(route) {
  return route === "/" ? "/index.md" : `${route}.md`;
}

const SAFE_ROUTE = /^\/[A-Za-z0-9][A-Za-z0-9/_-]*$/;

export function isSafeDocRoute(route) {
  return route === "/" || SAFE_ROUTE.test(route);
}

export function routeFromMdPath(pathname) {
  if (pathname === "/index.md") return "/";
  if (!pathname.endsWith(".md") || pathname.includes("//")) return null;
  const route = pathname.slice(0, -".md".length);
  if (!isSafeDocRoute(route) || route.endsWith("/")) return null;
  return route;
}

/** Catalog entry whose route equals the request, or null. Never returns a raw URL. */
export function allowlistedEntry(entries, pathname) {
  const wanted = routeFromMdPath(pathname);
  if (!wanted) return null;
  for (const entry of entries) {
    if (entry.route === wanted && isSafeDocRoute(entry.route)) return entry;
  }
  return null;
}

/**
 * Pathname only, with the Vite `base` removed. Returns null for traversal,
 * bad escapes, and non-path request targets.
 */
export function normalizeRequestPath(url, base = "/") {
  if (!url || typeof url !== "string") return null;
  const raw = url.split("?")[0].split("#")[0];
  if (!raw) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (decoded.includes("\0") || decoded.includes("\\")) return null;
  if (decoded.split("/").includes("..")) return null;

  const prefix =
    !base || base === "/"
      ? ""
      : base.endsWith("/")
        ? base.slice(0, -1)
        : base;
  let path = decoded;
  if (prefix && (path === prefix || path.startsWith(`${prefix}/`))) {
    path = path.slice(prefix.length) || "/";
  }
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path;
}

export function classifyMarkdownRequest(pathname) {
  if (pathname === "/llms.txt") return "llms";
  if (pathname === "/llms-full.txt") return "llms-full";
  if (pathname.endsWith(".md")) return "md";
  return null;
}

export function collectGroupedEntries(nav) {
  const groups = [];
  const overviewItems = [];
  for (const page of nav.pages) {
    overviewItems.push({ ...page, section: "Overview" });
    for (const child of page.children ?? []) {
      overviewItems.push({ ...child, section: page.title, isChild: true });
    }
  }
  groups.push({ heading: "Overview", items: overviewItems });

  for (const tab of nav.tabs) {
    for (const category of tab.categories) {
      groups.push({
        heading: category.title,
        items: category.sections.map((section) => ({
          ...section,
          section: category.title,
        })),
      });
    }
  }
  return groups;
}

export function indexByRoute(groups) {
  const byRoute = new Map();
  for (const group of groups) {
    for (const item of group.items) {
      byRoute.set(item.route, item);
    }
  }
  return byRoute;
}

export function firstSentence(mdBody) {
  const lines = mdBody
    .replace(/^---[\s\S]*?---\s*/, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(
      (l) => l && !l.startsWith("#") && !l.startsWith("```") && !l.startsWith("|"),
    );
  const line = lines[0] ?? "";
  return line.length > 160 ? `${line.slice(0, 157)}...` : line;
}

export function markdownFromHtml(html, meta) {
  const dom = new JSDOM(html);
  try {
    const root =
      dom.window.document.querySelector(".doc-content") ??
      dom.window.document.querySelector("main");
    if (!root) {
      throw new Error("No .doc-content or <main> found");
    }
    return domToMarkdown(root, meta);
  } finally {
    dom.window.close();
  }
}

export function buildLlmsIndex({
  siteName,
  description,
  baseUrl,
  groups,
  summaries,
}) {
  const llmsLines = [`# ${siteName}`, "", `> ${description}`, ""];

  for (const group of groups) {
    if (!group.items.length) continue;
    llmsLines.push(`## ${group.heading}`, "");
    for (const item of group.items) {
      const mdHref = `${baseUrl}${toMdRoute(item.route)}`;
      const blurb = summaries.get(item.route);
      const indent = item.isChild ? "  " : "";
      llmsLines.push(
        blurb
          ? `${indent}- [${item.title}](${mdHref}): ${blurb}`
          : `${indent}- [${item.title}](${mdHref})`,
      );
    }
    llmsLines.push("");
  }

  return `${llmsLines.join("\n").trimEnd()}\n`;
}

export function buildLlmsFull(docs) {
  return `${docs.join("\n\n---\n\n")}\n`;
}
