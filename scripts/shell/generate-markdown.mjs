// Post-build: emit clean Markdown (`dist/<route>.md`), `/llms.txt`, and
// `/llms-full.txt` straight from the prerendered HTML files humans read.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { JSDOM } from "jsdom";
import { nav } from "../../src/nav.ts";
import { docsConfig } from "../../src/docs.config.ts";
import { domToMarkdown } from "../../src/shell/lib/html-to-markdown.ts";

const baseUrl = docsConfig.site.baseUrl.replace(/\/+$/, "");
const distDir = resolve("dist");
const checkOnly = process.argv.includes("--check");
const today = new Date().toISOString().slice(0, 10);

function toHtmlPath(route) {
  return route === "/"
    ? resolve(distDir, "index.html")
    : resolve(distDir, `${route.replace(/^\/+/, "")}.html`);
}

function toMdRoute(route) {
  return route === "/" ? "/index.md" : `${route}.md`;
}

function toMdFile(route) {
  return resolve(distDir, toMdRoute(route).replace(/^\/+/, ""));
}

function collectGroupedEntries() {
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

function firstSentence(mdBody) {
  const lines = mdBody
    .replace(/^---[\s\S]*?---\s*/, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("```") && !l.startsWith("|"));
  const line = lines[0] ?? "";
  return line.length > 160 ? `${line.slice(0, 157)}...` : line;
}

const groups = collectGroupedEntries();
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
  const dom = new JSDOM(readFileSync(htmlPath, "utf8"));
  const root =
    dom.window.document.querySelector(".doc-content") ??
    dom.window.document.querySelector("main");
  if (!root) {
    dom.window.close();
    throw new Error(`No .doc-content or <main> found in ${htmlPath}`);
  }
  const md = domToMarkdown(root, {
    title: entry.title,
    url: `${baseUrl}${entry.route}`,
    section: entry.section,
    updated: today,
  });
  dom.window.close();

  const mdFile = toMdFile(entry.route);
  mkdirSync(dirname(mdFile), { recursive: true });
  writeFileSync(mdFile, md, "utf8");
  summaries.set(entry.route, firstSentence(md));
  fullDocs.push(md.trimEnd());
}

const llmsLines = [
  `# ${docsConfig.site.name}`,
  "",
  `> ${docsConfig.site.defaultDescription}`,
  "",
];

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

writeFileSync(resolve(distDir, "llms.txt"), `${llmsLines.join("\n").trimEnd()}\n`, "utf8");
writeFileSync(resolve(distDir, "llms-full.txt"), `${fullDocs.join("\n\n---\n\n")}\n`, "utf8");

// eslint-disable-next-line no-console -- build script status output
console.log(
  `Markdown: ${allEntries.length} .md routes + llms.txt + llms-full.txt written.`,
);
