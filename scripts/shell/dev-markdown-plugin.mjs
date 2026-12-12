// Dev-only: serve the same agent markdown routes the post-build step writes
// into dist/. Production preview keeps reading those files from disk.
import {
  MARKDOWN_CONTENT_TYPE,
  PLAIN_CONTENT_TYPE,
  buildLlmsFull,
  buildLlmsIndex,
  allowlistedEntry,
  classifyMarkdownRequest,
  collectGroupedEntries,
  firstSentence,
  indexByRoute,
  markdownFromHtml,
  normalizeRequestPath,
} from "./markdown-corpus.mjs";

const CONCURRENCY = 4;

async function mapPool(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await fn(items[index], index);
      }
    },
  );
  await Promise.all(workers);
  return results;
}

function notFound(req, res) {
  res.statusCode = 404;
  res.setHeader("Content-Type", PLAIN_CONTENT_TYPE);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end("Not found");
}

function send(req, res, type, body) {
  res.statusCode = 200;
  res.setHeader("Content-Type", type);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
}

export function devMarkdownPlugin() {
  return {
    name: "docs-dev-markdown",
    apply: "serve",
    configureServer(server) {
      const pages = new Map();
      const inflight = new Map();
      let generation = 0;
      let catalog = null;
      let catalogInflight = null;
      let corpus = null;
      let corpusInflight = null;

      const invalidate = () => {
        generation += 1;
        pages.clear();
        inflight.clear();
        catalog = null;
        catalogInflight = null;
        corpus = null;
        corpusInflight = null;
      };

      const onWatch = (file) => {
        if (typeof file === "string" && file.includes("node_modules")) return;
        invalidate();
      };
      server.watcher.on("change", onWatch);
      server.watcher.on("add", onWatch);
      server.watcher.on("unlink", onWatch);

      const loadCatalog = () => {
        if (catalog) return Promise.resolve(catalog);
        if (catalogInflight) return catalogInflight;
        const gen = generation;
        const pending = (async () => {
          const navMod = await server.ssrLoadModule("/src/nav.ts");
          const configMod = await server.ssrLoadModule("/src/docs.config.ts");
          if (gen !== generation) return loadCatalog();
          const site = configMod.docsConfig.site;
          const groups = collectGroupedEntries(navMod.nav);
          const next = {
            groups,
            byRoute: indexByRoute(groups),
            baseUrl: site.baseUrl.replace(/\/+$/, ""),
            siteName: site.name,
            description: site.defaultDescription,
          };
          if (gen === generation) catalog = next;
          return next;
        })();
        catalogInflight = pending;
        pending.finally(() => {
          if (catalogInflight === pending) catalogInflight = null;
        });
        return pending;
      };

      const renderEntry = (entry, current) => {
        const cached = pages.get(entry.route);
        if (cached) return Promise.resolve(cached);
        const pending = inflight.get(entry.route);
        if (pending) return pending;
        const gen = generation;
        const task = (async () => {
          const mod = await server.ssrLoadModule("/src/main.ts");
          if (typeof mod.createApp !== "function") {
            throw new Error("src/main.ts must export createApp");
          }
          const ctx = await mod.createApp(entry.route);
          const { renderToString } = await import("vue/server-renderer");
          const appHTML = await renderToString(ctx.app);
          const md = markdownFromHtml(appHTML, {
              title: entry.title,
              url: `${current.baseUrl}${entry.route}`,
              section: entry.section,
              updated: new Date().toISOString().slice(0, 10),
            },
          );
          if (gen === generation) pages.set(entry.route, md);
          return md;
        })();
        inflight.set(entry.route, task);
        task.finally(() => {
          if (inflight.get(entry.route) === task) inflight.delete(entry.route);
        });
        return task;
      };

      const renderCorpus = () => {
        if (corpus) return Promise.resolve(corpus);
        if (corpusInflight) return corpusInflight;
        const gen = generation;
        const pending = (async () => {
          const current = await loadCatalog();
          if (gen !== generation) return renderCorpus();
          server.config.logger.info(
            "[docs-dev-markdown] rendering llms corpus from nav routes",
          );
          const entries = current.groups.flatMap((group) => group.items);
          const summaries = new Map();
          const docs = await mapPool(entries, CONCURRENCY, async (entry) => {
            const md = await renderEntry(entry, current);
            summaries.set(entry.route, firstSentence(md));
            return md.trimEnd();
          });
          if (gen !== generation) return renderCorpus();
          const built = {
            llms: buildLlmsIndex({
              siteName: current.siteName,
              description: current.description,
              baseUrl: current.baseUrl,
              groups: current.groups,
              summaries,
            }),
            full: buildLlmsFull(docs),
          };
          if (gen === generation) corpus = built;
          return built;
        })();
        corpusInflight = pending;
        pending.finally(() => {
          if (corpusInflight === pending) corpusInflight = null;
        });
        return pending;
      };

      // Register before Vite's file handler so dotted paths are not 404s.
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") return next();
        const pathname = normalizeRequestPath(req.url, server.config.base);
        if (!pathname) return next();
        const kind = classifyMarkdownRequest(pathname);
        if (!kind) return next();

        try {
          if (kind === "llms" || kind === "llms-full") {
            const built = await renderCorpus();
            send(
              req,
              res,
              PLAIN_CONTENT_TYPE,
              kind === "llms" ? built.llms : built.full,
            );
            return;
          }

          const current = await loadCatalog();
          const entry = allowlistedEntry(
            [...current.byRoute.values()],
            pathname,
          );
          if (!entry) {
            notFound(req, res);
            return;
          }
          const md = await renderEntry(entry, current);
          send(req, res, MARKDOWN_CONTENT_TYPE, md);
        } catch (err) {
          const detail = err instanceof Error ? (err.stack ?? err.message) : String(err);
          server.config.logger.error(`[docs-dev-markdown] ${pathname}\n${detail}`);
          if (res.headersSent || res.writableEnded) return;
          res.statusCode = 500;
          res.setHeader("Content-Type", PLAIN_CONTENT_TYPE);
          res.end("Markdown render failed");
        }
      });
    },
  };
}
