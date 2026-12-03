import type { SidebarModeConfig } from "./types";

export function resolveSidebarMode(
  path: string,
  modes?: SidebarModeConfig[],
): SidebarModeConfig | undefined {
  if (!modes || modes.length === 0) return undefined;
  const matched = modes.find((mode) =>
    mode.routePrefixes?.some((prefix) =>
      prefix.endsWith("/")
        ? path.startsWith(prefix) || path === prefix.slice(0, -1)
        : path === prefix || path.startsWith(`${prefix}/`),
    ),
  );
  return matched ?? modes[0];
}

export function filterCategoriesForMode<T extends { id: string }>(
  categories: T[],
  mode?: SidebarModeConfig,
): T[] {
  if (!mode) return categories;
  if (mode.includeCategoryIds) {
    const allowed = new Set(mode.includeCategoryIds);
    return categories.filter((c) => allowed.has(c.id));
  }
  if (mode.excludeCategoryIds && mode.excludeCategoryIds.length > 0) {
    const excluded = new Set(mode.excludeCategoryIds);
    return categories.filter((c) => !excluded.has(c.id));
  }
  return categories;
}
