import { gzipSync } from "node:zlib";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import ts from "typescript";
import { JSDOM } from "jsdom";

// Covers local initial JS/CSS, including static imports and modulepreloads.
// Lazy imports, font binaries, images and third-party requests are reported separately.
const ROOT = resolve("dist");
// v1.9.3 Theme Studio dock variant + 24 primary / 12 neutral scales in @vanduo-oss/vd3
// (mounted in App.vue's VdSiteDock on every route): homepage measured 403.0 KiB gzip.
// v1.9.4 Fibonacci surface CSS is on every route; homepage measured 406.5 KiB gzip.
// Docs-page budget raised from 424 to 540 after flowchart measured 425.4 KiB
// gzip. 424 * 1.25 = 530; 540 leaves room for a 1 KiB bump.
// Fibonacci surfaces and Seemore Glass phi copy measured 351688 search bytes
// against the previous 350000 ceiling. 356000 leaves about 4 KiB.
// v1.9.5 published Theme Studio CSS measured homepage 408.5 KiB gzip (418255 bytes).
// v2.0.0 8-chapter home story + /core/golden-sections measured 377855 search bytes
// across 95 routes against 356000; 390000 leaves ~12 KB headroom (homepage dropped to 377.7 KiB).
// v2.0.0 97-route search index measured ~405 KB after adding /components/chat,
// /interactive/chat, and v2 showcase content; 420000 leaves ~15 KB headroom.
const MAX_INITIAL_GZIP_KIB = 540;
const MAX_HOME_GZIP_KIB = 408.5;
const MAX_SEARCH_BYTES = 420_000;
const ROUTES = [
  "index.html",
  "components/button.html",
  "canvas/charts.html",
  "canvas/flowchart.html",
];
const fmt = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
function routeAssets(route) {
  const dom = new JSDOM(readFileSync(resolve(ROOT, route), "utf8"));
  const urls = [
    ...dom.window.document.querySelectorAll(
      'script[type="module"][src], link[rel="stylesheet"][href], link[rel="modulepreload"][href]',
    ),
  ].map((el) => el.getAttribute("src") || el.getAttribute("href"));
  const external = urls.filter((url) => /^https?:\/\//.test(url));
  const seen = new Set();
  function visit(url, importer = resolve(ROOT, route)) {
    if (!url || /^(https?:|data:)/.test(url)) return;
    const clean = url.split(/[?#]/)[0];
    const file = clean.startsWith("/")
      ? resolve(ROOT, `.${clean}`)
      : resolve(dirname(importer), clean);
    if (
      !file.startsWith(`${ROOT}/`) ||
      !/\.(js|css)$/.test(file) ||
      seen.has(file)
    )
      return;
    if (!existsSync(file)) throw new Error(`Missing initial asset: ${file}`);
    seen.add(file);
    const source = readFileSync(file, "utf8");
    if (file.endsWith(".js")) {
      const ast = ts.createSourceFile(
        file,
        source,
        ts.ScriptTarget.Latest,
        false,
        ts.ScriptKind.JS,
      );
      for (const node of ast.statements) {
        if (
          (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
          node.moduleSpecifier &&
          ts.isStringLiteral(node.moduleSpecifier)
        )
          visit(node.moduleSpecifier.text, file);
      }
    } else {
      for (const match of source.matchAll(
        /@import\s+(?:url\()?['"]([^'"]+)['"]/g,
      ))
        visit(match[1], file);
    }
  }
  urls.forEach((url) => visit(url));
  const assets = [...seen].sort().map((file) => ({
    file: file.slice(ROOT.length),
    gzip: gzipSync(readFileSync(file)).length,
  }));
  const js = assets
    .filter((x) => x.file.endsWith(".js"))
    .reduce((n, x) => n + x.gzip, 0);
  const css = assets
    .filter((x) => x.file.endsWith(".css"))
    .reduce((n, x) => n + x.gzip, 0);
  return { route, js, css, total: js + css, external, assets };
}
let failed = false;
for (const route of ROUTES) {
  const result = routeAssets(route);
  process.stdout.write(
    `${route}: JS ${fmt(result.js)}, CSS ${fmt(result.css)}, total ${fmt(result.total)} gzip (${result.assets.length} files)\n`,
  );
  if (process.argv.includes("--json"))
    process.stdout.write(`${JSON.stringify(result)}\n`);
  if (result.external.length)
    process.stdout.write(
      `  External styles/scripts excluded: ${result.external.join(", ")}\n`,
    );
  const budget =
    route === "index.html" ? MAX_HOME_GZIP_KIB : MAX_INITIAL_GZIP_KIB;
  if (result.total > budget * 1024) failed = true;
}
const searchBytes = readFileSync(
  resolve(ROOT, "search/search-index.json"),
).length;
process.stdout.write(
  `Search index: ${searchBytes} bytes (budget ${MAX_SEARCH_BYTES}); homepage ${MAX_HOME_GZIP_KIB}, docs ${MAX_INITIAL_GZIP_KIB} KiB gzip budgets.\n`,
);
if (searchBytes > MAX_SEARCH_BYTES) failed = true;
if (failed) {
  process.stderr.write(
    "Loading budget exceeded. Inspect initial dependencies or search content.\n",
  );
  process.exitCode = 1;
}
