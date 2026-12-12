import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const lockPath = path.join(rootDir, "src/shell/.shell-sync.json");
const SYNC_DIRS = ["src/shell", "scripts/shell"];
const FORBIDDEN =
  /@vanduo-oss\/vd3-(?:charts|flowchart)|vd3\.vanduo\.dev|Vd3Mark|Vd3BrandMark|vd3Catalog|\bcbun\b/;

function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function collectHashes(baseDir) {
  const entries = {};
  for (const relDir of SYNC_DIRS) {
    const absDir = path.join(baseDir, relDir);
    for (const file of walkFiles(absDir)) {
      const rel = path.relative(baseDir, file).split(path.sep).join("/");
      if (rel === "src/shell/.shell-sync.json") continue;
      entries[rel] = sha256(file);
    }
  }
  return Object.fromEntries(
    Object.entries(entries).sort(([a], [b]) => a.localeCompare(b, "en")),
  );
}

function checkPurity(baseDir) {
  const leaks = [];
  for (const relDir of SYNC_DIRS) {
    for (const file of walkFiles(path.join(baseDir, relDir))) {
      const rel = path.relative(baseDir, file).split(path.sep).join("/");
      if (rel === "src/shell/.shell-sync.json") continue;
      if (FORBIDDEN.test(readFileSync(file, "utf8"))) leaks.push(rel);
    }
  }
  if (leaks.length > 0) {
    throw new Error(
      `Shell purity violation in: ${leaks.join(", ")}`,
    );
  }
}

function resolveTemplateDir() {
  const sourceIdx = process.argv.indexOf("--source");
  if (sourceIdx !== -1 && process.argv[sourceIdx + 1]) {
    return path.resolve(rootDir, process.argv[sourceIdx + 1]);
  }
  if (process.env.VD3_TEMPLATE_DIR) {
    return path.resolve(rootDir, process.env.VD3_TEMPLATE_DIR);
  }
  return path.resolve(rootDir, "../vd3-docs-template");
}

if (process.argv.includes("--check")) {
  if (!existsSync(lockPath)) {
    throw new Error("Missing src/shell/.shell-sync.json. Run pnpm sync:shell.");
  }
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  const current = collectHashes(rootDir);
  if (JSON.stringify(lock.files) !== JSON.stringify(current)) {
    throw new Error(
      "Local shell drift detected against src/shell/.shell-sync.json. Edit vd3-docs-template and run pnpm sync:shell.",
    );
  }
  checkPurity(rootDir);

  if (process.argv.includes("--verify-upstream")) {
    const templateDir = resolveTemplateDir();
    const upstream = collectHashes(templateDir);
    if (JSON.stringify(upstream) !== JSON.stringify(current)) {
      throw new Error(
        `Shell differs from upstream template at ${templateDir}. Run pnpm sync:shell.`,
      );
    }
  }
  process.stdout.write(
    `✓ Shell sync check passed (${Object.keys(current).length} files, upstream ${lock.sourceCommit.slice(0, 7)})\n`,
  );
} else {
  const templateDir = resolveTemplateDir();
  if (!existsSync(path.join(templateDir, "src/shell"))) {
    throw new Error(`Template shell not found at ${templateDir}`);
  }
  checkPurity(templateDir);

  for (const relDir of SYNC_DIRS) {
    const src = path.join(templateDir, relDir);
    const dest = path.join(rootDir, relDir);
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(path.dirname(dest), { recursive: true });
    cpSync(src, dest, { recursive: true });
  }

  let sourceCommit = "unknown";
  try {
    sourceCommit = execFileSync(
      "git",
      ["-C", templateDir, "rev-parse", "HEAD"],
      { encoding: "utf8" },
    ).trim();
  } catch {
    /* non-git directory */
  }

  let sourceVersion = "unknown";
  try {
    sourceVersion = JSON.parse(
      readFileSync(path.join(templateDir, "package.json"), "utf8"),
    ).version;
  } catch {
    /* template manifest unreadable */
  }

  const files = collectHashes(rootDir);
  const lock = {
    sourceRepo: "vanduo-oss/vd3-docs-template",
    sourceVersion,
    sourceCommit,
    files,
  };
  writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
  process.stdout.write(
    `✓ Synced ${Object.keys(files).length} shell files from ${templateDir} (${sourceCommit.slice(0, 7)})\n`,
  );
}
