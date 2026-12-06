// Canonical search content comes from the same HTML users read, not a second copy.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { JSDOM } from "jsdom";
import { nav } from "../../src/nav.ts";
import { docsConfig } from "../../src/docs.config.ts";

const clean = (text) => (text ?? "").replace(/\s+/g, " ").trim();
const entries = [];
for (const page of nav.pages) {
  entries.push({
    ...page,
    category: "Overview",
    tab: "pages",
    tabTitle: "Overview",
  });
  for (const child of page.children ?? []) {
    entries.push({
      ...child,
      category: page.title,
      tab: "pages",
      tabTitle: page.title,
    });
  }
}
for (const tab of nav.tabs) {
  for (const category of tab.categories) {
    for (const section of category.sections) {
      entries.push({
        ...section,
        category: category.title,
        tab: tab.id,
        tabTitle: tab.title,
      });
    }
  }
}

const overrides = docsConfig.search?.routeOverrides ?? {};

const documents = entries
  .map((entry) => {
    const path =
      entry.route === "/" ? "dist/index.html" : `dist${entry.route}.html`;
    const dom = new JSDOM(readFileSync(path, "utf8"));
    const root =
      dom.window.document.querySelector(".doc-content") ??
      dom.window.document.querySelector("main");
    if (!root) throw new Error(`No canonical content for ${entry.route}`);
    root
      .querySelectorAll(
        "script, style, svg, nav, aside, button, .vd-code-snippet, .doc-code-snippet",
      )
      .forEach((el) => el.remove());
    const extractedHeadings = [
      ...root.querySelectorAll("h1,h2,h3,h4,h5,h6"),
    ]
      .map((el) => clean(el.textContent))
      .filter(Boolean);
    const override = overrides[entry.route];
    const headings = override?.headings ?? extractedHeadings;
    const bodyText = override?.bodyText ?? clean(root.textContent);
    const result = { ...entry, headings, bodyText };
    dom.window.close();
    return result;
  })
  .sort((a, b) => a.id.localeCompare(b.id, "en"));

const output = `${JSON.stringify({ documents }, null, 2)}\n`;
const publicPath = resolve("public/search/search-index.json");
if (process.argv.includes("--check")) {
  if (readFileSync(publicPath, "utf8") !== output) {
    throw new Error(
      "Search source is stale. Build, then run pnpm search:refresh.",
    );
  }
} else {
  mkdirSync("dist/search", { recursive: true });
  writeFileSync("dist/search/search-index.json", output);
  if (process.argv.includes("--refresh")) {
    mkdirSync(resolve("public/search"), { recursive: true });
    writeFileSync(publicPath, output);
  }
}
// eslint-disable-next-line no-console -- build output
console.log(
  `Search: ${documents.length} canonical routes, ${Buffer.byteLength(output)} bytes.`,
);
