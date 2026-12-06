export interface MarkdownMeta {
  title: string;
  url: string;
  section?: string;
  updated?: string;
}

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "SVG",
  "NAV",
  "ASIDE",
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
]);

function escapeYaml(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function resolveOrigin(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function normalizeInline(text: string): string {
  return text.replace(/\s+/g, " ");
}

function wrapInlineCode(raw: string): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (text.includes("`")) {
    return `\`\` ${text} \`\``;
  }
  return `\`${text}\``;
}

function renderInline(node: Node, origin: string): string {
  if (node.nodeType === 3) {
    return normalizeInline(node.textContent ?? "");
  }
  if (node.nodeType !== 1) return "";
  const el = node as Element;
  if (
    SKIP_TAGS.has(el.tagName) ||
    el.hasAttribute("hidden") ||
    el.getAttribute("aria-hidden") === "true" ||
    el.classList.contains("vd-visually-hidden")
  ) {
    return "";
  }

  const tag = el.tagName;
  if (tag === "BR") return "\n";
  if (tag === "CODE" && el.parentElement?.tagName !== "PRE") {
    return wrapInlineCode(el.textContent ?? "");
  }
  if (tag === "STRONG" || tag === "B") {
    const inner = renderInlineChildren(el, origin).trim();
    return inner ? `**${inner}**` : "";
  }
  if (tag === "EM" || tag === "I") {
    const inner = renderInlineChildren(el, origin).trim();
    return inner ? `*${inner}*` : "";
  }
  if (tag === "A") {
    const text = renderInlineChildren(el, origin).trim();
    const rawHref = el.getAttribute("href")?.trim() ?? "";
    if (!text) return "";
    if (!rawHref || rawHref.startsWith("#")) {
      return rawHref ? `[${text}](${rawHref})` : text;
    }
    const href =
      rawHref.startsWith("/") && origin ? `${origin}${rawHref}` : rawHref;
    return `[${text}](${href})`;
  }
  return renderInlineChildren(el, origin);
}

function renderInlineChildren(el: Element, origin: string): string {
  let out = "";
  for (const child of el.childNodes) {
    out += renderInline(child, origin);
  }
  return out;
}

function renderSnippet(el: Element): string[] {
  const blocks: string[] = [];
  const panes = [...el.querySelectorAll("pre")];
  for (const pre of panes) {
    const lang =
      pre.getAttribute("data-lang") ?? pre.getAttribute("data-language") ?? "";
    const code = (pre.textContent ?? "").replace(/\r\n/g, "\n").trimEnd();
    if (!code) continue;
    blocks.push(`\`\`\`${lang}\n${code}\n\`\`\``);
  }
  return blocks;
}

function renderTable(table: Element, origin: string): string {
  const rows = [...table.querySelectorAll("tr")];
  if (!rows.length) return "";
  const parseRow = (tr: Element): string[] =>
    [...tr.querySelectorAll("th, td")].map((cell) =>
      renderInlineChildren(cell, origin)
        .replace(/\|/g, "\\|")
        .replace(/\s+/g, " ")
        .trim(),
    );

  const theadRow = table.querySelector("thead tr");
  const headerCells = theadRow ? parseRow(theadRow) : parseRow(rows[0]);
  if (!headerCells.length) return "";
  const bodyRows = (
    theadRow ? rows.filter((r) => r !== theadRow) : rows.slice(1)
  )
    .map(parseRow)
    .filter((cells) => cells.some(Boolean));

  const pad = (cells: string[]): string[] => {
    const out = cells.slice(0, headerCells.length);
    while (out.length < headerCells.length) out.push("");
    return out;
  };

  const lines = [
    `| ${pad(headerCells).join(" | ")} |`,
    `| ${headerCells.map(() => "---").join(" | ")} |`,
    ...bodyRows.map((cells) => `| ${pad(cells).join(" | ")} |`),
  ];
  return lines.join("\n");
}

function renderList(list: Element, origin: string, ordered: boolean): string {
  const items = [...list.children].filter((c) => c.tagName === "LI");
  const lines: string[] = [];
  items.forEach((li, index) => {
    const nestedLists: Element[] = [];
    let inlineText = "";
    for (const child of li.childNodes) {
      if (
        child.nodeType === 1 &&
        ((child as Element).tagName === "UL" ||
          (child as Element).tagName === "OL")
      ) {
        nestedLists.push(child as Element);
      } else {
        inlineText += renderInline(child, origin);
      }
    }
    const prefix = ordered ? `${index + 1}. ` : "- ";
    const text = inlineText.replace(/\s+/g, " ").trim();
    if (text) lines.push(`${prefix}${text}`);
    for (const sub of nestedLists) {
      const subMd = renderList(sub, origin, sub.tagName === "OL");
      if (subMd) {
        for (const subLine of subMd.split("\n")) {
          lines.push(`  ${subLine}`);
        }
      }
    }
  });
  return lines.join("\n");
}

function renderBlocks(el: Element, origin: string): string[] {
  if (
    SKIP_TAGS.has(el.tagName) ||
    el.hasAttribute("hidden") ||
    el.getAttribute("aria-hidden") === "true" ||
    el.classList.contains("vd-visually-hidden")
  ) {
    return [];
  }

  if (
    el.classList.contains("vd-code-snippet") ||
    el.classList.contains("doc-code-snippet")
  ) {
    return renderSnippet(el);
  }

  const tag = el.tagName;
  if (/^H[1-6]$/.test(tag)) {
    const level = Number(tag.slice(1));
    const text = renderInlineChildren(el, origin).replace(/\s+/g, " ").trim();
    return text ? [`${"#".repeat(level)} ${text}`] : [];
  }

  if (tag === "PRE") {
    const lang =
      el.getAttribute("data-lang") ?? el.getAttribute("data-language") ?? "";
    const code = (el.textContent ?? "").replace(/\r\n/g, "\n").trimEnd();
    return code ? [`\`\`\`${lang}\n${code}\n\`\`\``] : [];
  }

  if (tag === "TABLE") {
    const tableMd = renderTable(el, origin);
    return tableMd ? [tableMd] : [];
  }

  if (tag === "UL" || tag === "OL") {
    const listMd = renderList(el, origin, tag === "OL");
    return listMd ? [listMd] : [];
  }

  if (tag === "BLOCKQUOTE") {
    const inner = [...el.children].flatMap((c) => renderBlocks(c, origin));
    const text =
      inner.join("\n\n") ||
      renderInlineChildren(el, origin).replace(/\s+/g, " ").trim();
    if (!text) return [];
    return [
      text
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n"),
    ];
  }

  if (tag === "HR") {
    return ["---"];
  }

  if (tag === "P") {
    const text = renderInlineChildren(el, origin).replace(/\s+/g, " ").trim();
    return text ? [text] : [];
  }

  // Generic container: recurse into element children, or emit inline text if leaf
  const hasBlockDescendant = [...el.children].some(
    (child) =>
      /^(H[1-6]|P|UL|OL|TABLE|PRE|BLOCKQUOTE|HR|SECTION|ARTICLE|DIV|HEADER|FOOTER|MAIN|FIGURE)$/i.test(
        child.tagName,
      ) ||
      child.classList.contains("vd-code-snippet") ||
      child.classList.contains("doc-code-snippet"),
  );

  if (!hasBlockDescendant && el.children.length === 0) {
    const text = renderInlineChildren(el, origin).replace(/\s+/g, " ").trim();
    return text ? [text] : [];
  }

  const out: string[] = [];
  let inlineBuffer = "";
  const flushInline = () => {
    const text = inlineBuffer.replace(/\s+/g, " ").trim();
    if (text) out.push(text);
    inlineBuffer = "";
  };

  for (const child of el.childNodes) {
    if (child.nodeType === 3) {
      inlineBuffer += normalizeInline(child.textContent ?? "");
    } else if (child.nodeType === 1) {
      const childEl = child as Element;
      const isInlineTag =
        /^(A|CODE|STRONG|B|EM|I|SPAN|SMALL|KBD|MARK|ABBR|TIME)$/i.test(
          childEl.tagName,
        );
      if (
        isInlineTag &&
        !childEl.classList.contains("vd-code-snippet") &&
        !childEl.classList.contains("doc-code-snippet")
      ) {
        inlineBuffer += renderInline(childEl, origin);
      } else {
        flushInline();
        out.push(...renderBlocks(childEl, origin));
      }
    }
  }
  flushInline();
  return out;
}

export function domToMarkdown(root: Element, meta: MarkdownMeta): string {
  const clone = root.cloneNode(true) as Element;
  clone
    .querySelectorAll(
      ".doc-page-actions, .doc-child-header, .agentation-toolbar, script, style, svg, nav, aside, button, [hidden]",
    )
    .forEach((node) => node.remove());

  const origin = resolveOrigin(meta.url);
  const blocks = renderBlocks(clone, origin);
  const body = blocks
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const updated = meta.updated ?? new Date().toISOString().slice(0, 10);
  const frontmatter = [
    "---",
    `title: "${escapeYaml(meta.title)}"`,
    `url: "${escapeYaml(meta.url)}"`,
    ...(meta.section ? [`section: "${escapeYaml(meta.section)}"`] : []),
    `updated: "${escapeYaml(updated)}"`,
    "---",
  ].join("\n");

  return body ? `${frontmatter}\n\n${body}\n` : `${frontmatter}\n`;
}
