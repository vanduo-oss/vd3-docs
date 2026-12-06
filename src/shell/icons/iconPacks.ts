import "@phosphor-icons/web/regular/style.css";
import "@phosphor-icons/web/fill/style.css";
import "@phosphor-icons/web/bold/style.css";
import type { IconPackDef, IconRenderResult } from "@vanduo-oss/vd3";
import { resolveAlias, type PackKey } from "./iconAliases";

interface IconifyJson {
  readonly width?: number;
  readonly height?: number;
  readonly icons: Readonly<Record<string, { readonly body: string }>>;
  readonly aliases?: Readonly<Record<string, { readonly parent: string }>>;
}

const iconifyCache = new Map<string, IconifyJson>();

function lookupIconifyBody(
  data: IconifyJson,
  candidates: readonly string[],
): string | null {
  for (const candidate of candidates) {
    if (data.icons[candidate]) return data.icons[candidate].body;
    let cur = data.aliases?.[candidate]?.parent;
    let depth = 0;
    while (cur && depth < 4) {
      if (data.icons[cur]) return data.icons[cur].body;
      cur = data.aliases?.[cur]?.parent;
      depth += 1;
    }
  }
  return null;
}

function createIconifyPack(options: {
  key: Exclude<PackKey, "phosphor">;
  name: string;
  description: string;
  previewIcon: string;
  loader: () => Promise<{ default: IconifyJson }>;
  candidates: (mapped: string, filled: boolean) => string[];
}): IconPackDef {
  return {
    key: options.key,
    name: options.name,
    description: options.description,
    previewIcon: options.previewIcon,
    async load() {
      if (iconifyCache.has(options.key)) return;
      const mod = await options.loader();
      iconifyCache.set(
        options.key,
        mod.default ?? (mod as unknown as IconifyJson),
      );
    },
    resolve(name, { filled }): IconRenderResult | null {
      const data = iconifyCache.get(options.key);
      if (!data) return null;
      const mapped = resolveAlias(name, options.key);
      const body = lookupIconifyBody(
        data,
        options.candidates(mapped, Boolean(filled)),
      );
      if (!body) return null;
      const w = data.width ?? 24;
      const h = data.height ?? 24;
      return {
        svg: {
          viewBox: `0 0 ${w} ${h}`,
          body,
          fill: "none",
          stroke: "none",
        },
      };
    },
  };
}

export const PHOSPHOR_PACK: IconPackDef = {
  key: "phosphor",
  name: "Phosphor",
  description: "Flexible 6-weight icon family (default).",
  previewIcon: "sparkle",
  resolve(name, { filled, bold }): IconRenderResult {
    const mapped = resolveAlias(name, "phosphor");
    const familyClass = filled ? "ph-fill" : bold ? "ph-bold" : "ph";
    return {
      tag: "i",
      class: [familyClass, `ph-${mapped}`],
    };
  },
};

export const LUCIDE_PACK = createIconifyPack({
  key: "lucide",
  name: "Lucide",
  description: "Crisp 24×24 stroke icons.",
  previewIcon: "sparkles",
  loader: () =>
    import("@iconify-json/lucide/icons.json") as Promise<{
      default: IconifyJson;
    }>,
  candidates: (mapped) => [mapped],
});

export const MATERIAL_SYMBOLS_PACK = createIconifyPack({
  key: "material-symbols",
  name: "Material",
  description: "Google Material Symbols.",
  previewIcon: "sparkles",
  loader: () =>
    import("@iconify-json/material-symbols/icons.json") as Promise<{
      default: IconifyJson;
    }>,
  candidates: (mapped, filled) =>
    filled ? [mapped, `${mapped}-outline`] : [`${mapped}-outline`, mapped],
});

export const HEROICONS_PACK = createIconifyPack({
  key: "heroicons",
  name: "Heroicons",
  description: "Hand-crafted Tailwind UI icons.",
  previewIcon: "sparkles",
  loader: () =>
    import("@iconify-json/heroicons/icons.json") as Promise<{
      default: IconifyJson;
    }>,
  candidates: (mapped, filled) =>
    filled ? [`${mapped}-solid`, mapped] : [mapped, `${mapped}-solid`],
});

export const TABLER_PACK = createIconifyPack({
  key: "tabler",
  name: "Tabler",
  description: "Pixel-perfect 2px stroke icons.",
  previewIcon: "sparkles",
  loader: () =>
    import("@iconify-json/tabler/icons.json") as Promise<{
      default: IconifyJson;
    }>,
  candidates: (mapped, filled) =>
    filled ? [`${mapped}-filled`, mapped] : [mapped],
});

export const DOCS_ICON_PACKS: readonly IconPackDef[] = [
  PHOSPHOR_PACK,
  LUCIDE_PACK,
  MATERIAL_SYMBOLS_PACK,
  HEROICONS_PACK,
  TABLER_PACK,
];
