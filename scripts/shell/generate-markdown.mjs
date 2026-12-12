// Post-build: emit clean Markdown (`dist/<route>.md`), `/llms.txt`, and
// `/llms-full.txt` straight from the prerendered HTML files humans read.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { nav } from "../../src/nav.ts";
import { docsConfig } from "../../src/docs.config.ts";
import {
  buildLlmsFull,
  buildLlmsIndex,
  collectGroupedEntries,
  firstSentence,
  markdownFromHtml,
  toMdRoute,
} from "./markdown-corpus.mjs";

const baseUrl = docsConfig.site.baseUrl.replace(/\/+$/, "");
const distDir = resolve("dist");
const checkOnly = process.argv.includes("--check");
const today = new Date().toISOString().slice(0, 10);

function toHtmlPath(route) {
  return route === "/"
    ? resolve(distDir, "index.html")
    : resolve(distDir, `${route.replace(/^\/+/, "")}.html`);
}

function toMdFile(route) {
  return resolve(distDir, toMdRoute(route).replace(/^\/+/, ""));
}

const groups = collectGroupedEntries(nav);
const allEntries = groups.flatMap((g) => g.items);

if (checkOnly) {
  const missing = [];
  for (const entry of allEntries) {
    const mdFile = toMdFile(entry.route);
    if (!existsSync(mdFile)) {
      missing.push(`${toMdRoute(entry.route)} (missing)`);
      continue;
    }
    const content = readFileSync(mdFile, "utf8");
    if (!content.startsWith("---\n") || content.trim().length < 20) {
      missing.push(`${toMdRoute(entry.route)} (empty or missing frontmatter)`);
    }
  }
  const llmsTxtPath = resolve(distDir, "llms.txt");
  const llmsFullPath = resolve(distDir, "llms-full.txt");
  if (!existsSync(llmsTxtPath)) {
    missing.push("/llms.txt (missing)");
  } else {
    const llms = readFileSync(llmsTxtPath, "utf8");
    for (const entry of allEntries) {
      if (!llms.includes(toMdRoute(entry.route))) {
        missing.push(`/llms.txt missing ${toMdRoute(entry.route)}`);
      }
    }
  }
  if (!existsSync(llmsFullPath) || readFileSync(llmsFullPath, "utf8").trim().length < 50) {
    missing.push("/llms-full.txt (missing or empty)");
  }
  if (missing.length) {
    throw new Error(
      `Markdown check failed (${missing.length} issue(s)):\n  ${missing.join("\n  ")}`,
    );
  }
  // eslint-disable-next-line no-console -- build script status output
  console.log(
    `Markdown check: ${allEntries.length} .md routes + llms.txt + llms-full.txt verified.`,
  );
  process.exit(0);
}

const summaries = new Map();
const fullDocs = [];

for (const entry of allEntries) {
  const htmlPath = toHtmlPath(entry.route);
  if (!existsSync(htmlPath)) {
    throw new Error(`Missing prerendered HTML for ${entry.route}: ${htmlPath}`);
  }
  const md = markdownFromHtml(readFileSync(htmlPath, "utf8"), {
    title: entry.title,
    url: `${baseUrl}${entry.route}`,
    section: entry.section,
    updated: today,
  });

  const mdFile = toMdFile(entry.route);
  mkdirSync(dirname(mdFile), { recursive: true });
  writeFileSync(mdFile, md, "utf8");
  summaries.set(entry.route, firstSentence(md));
  fullDocs.push(md.trimEnd());
}

writeFileSync(
  resolve(distDir, "llms.txt"),
  buildLlmsIndex({
    siteName: docsConfig.site.name,
    description: docsConfig.site.defaultDescription,
    baseUrl,
    groups,
    summaries,
  }),
  "utf8",
);
writeFileSync(resolve(distDir, "llms-full.txt"), buildLlmsFull(fullDocs), "utf8");

// eslint-disable-next-line no-console -- build script status output
console.log(
  `Markdown: ${allEntries.length} .md routes + llms.txt + llms-full.txt written.`,
);
