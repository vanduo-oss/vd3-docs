import { PRIMARY_COLORS, getStoragePrefix } from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";

export type DocsColorScheme = "light" | "dark";

export type DocsPrimarySwatch = {
  key: string;
  name: string;
  color: string;
};

export type DocsSchemePrimaries = {
  light: string;
  dark: string;
};

/** Light-mode docs first-visit default. */
export const DOCS_DEFAULT_PRIMARY_LIGHT = docsConfig.theme.defaultPrimaryLight;

/** Dark-mode docs first-visit default. */
export const DOCS_DEFAULT_PRIMARY_DARK = docsConfig.theme.defaultPrimaryDark;

/**
 * Optional former shared docs default written to the single `vanduo-primary-color` key.
 */
export const DOCS_LEGACY_SHARED_PRIMARY =
  docsConfig.theme.legacySharedPrimary ?? "";

/**
 * Shared docs default primary. Prefer `docsDefaultPrimary(scheme)` when scheme
 * is known.
 */
export const DOCS_DEFAULT_PRIMARY = DOCS_DEFAULT_PRIMARY_DARK;

export function docsDefaultPrimary(scheme: DocsColorScheme): string {
  return scheme === "light"
    ? DOCS_DEFAULT_PRIMARY_LIGHT
    : DOCS_DEFAULT_PRIMARY_DARK;
}

/**
 * All 23 chromatic primary hues in package rainbow order (excluding `black` / Ink).
 */
export const DOCS_FAN_HUES = PRIMARY_COLORS.filter(
  (c) => c.key !== "black",
).map((c) => c.key);

const ALLOWED_PRIMARY_SET = new Set<string>(PRIMARY_COLORS.map((c) => c.key));

const CHROMATIC_PRIMARY_COLORS = PRIMARY_COLORS.filter(
  (c) => c.key !== "black",
);

const BLACK_PRIMARY = PRIMARY_COLORS.find((c) => c.key === "black");

/** Chromatic primary hues (23) — shared base for swatches / tests. */
export const DOCS_PRIMARY_COLORS = CHROMATIC_PRIMARY_COLORS;

const INK_SWATCH: DocsPrimarySwatch = {
  key: "black",
  name: "Ink",
  color: BLACK_PRIMARY?.color ?? "#000000",
};

export function isDocsAllowedPrimary(
  key: string,
  _scheme: DocsColorScheme,
): boolean {
  return ALLOWED_PRIMARY_SET.has(key);
}

export function coerceDocsPrimary(
  key: string,
  scheme: DocsColorScheme,
): string {
  return isDocsAllowedPrimary(key, scheme) ? key : docsDefaultPrimary(scheme);
}

export function docsPrimaryStorageKeys(prefix: string = getStoragePrefix()): {
  current: string;
  light: string;
  dark: string;
} {
  return {
    current: `${prefix}primary-color`,
    light: `${prefix}primary-color-light`,
    dark: `${prefix}primary-color-dark`,
  };
}

const readStorage = (key: string): string | null => {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(key);
    return value && value.length > 0 ? value : null;
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string): void => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage may be unavailable (private mode, quota) */
  }
};

export function defaultDocsSchemePrimaries(): DocsSchemePrimaries {
  return {
    light: DOCS_DEFAULT_PRIMARY_LIGHT,
    dark: DOCS_DEFAULT_PRIMARY_DARK,
  };
}

/**
 * Resolve per-scheme primaries. Prefers `vanduo-primary-color-light` /
 * `vanduo-primary-color-dark`. A lone legacy `vanduo-primary-color` is the
 * current scheme's pick unless it is still the old shared `blue` default.
 */
export function hydrateDocsSchemePrimaries(
  scheme: DocsColorScheme,
): DocsSchemePrimaries {
  const keys = docsPrimaryStorageKeys();
  const storedLight = readStorage(keys.light);
  const storedDark = readStorage(keys.dark);

  if (storedLight != null || storedDark != null) {
    return {
      light: coerceDocsPrimary(
        storedLight ?? DOCS_DEFAULT_PRIMARY_LIGHT,
        "light",
      ),
      dark: coerceDocsPrimary(storedDark ?? DOCS_DEFAULT_PRIMARY_DARK, "dark"),
    };
  }

  const legacy = readStorage(keys.current);
  if (
    legacy == null ||
    (DOCS_LEGACY_SHARED_PRIMARY.length > 0 &&
      legacy === DOCS_LEGACY_SHARED_PRIMARY)
  ) {
    return defaultDocsSchemePrimaries();
  }

  const defaults = defaultDocsSchemePrimaries();
  defaults[scheme] = coerceDocsPrimary(legacy, scheme);
  return defaults;
}

export function persistDocsSchemePrimaries(pair: DocsSchemePrimaries): void {
  const keys = docsPrimaryStorageKeys();
  writeStorage(keys.light, pair.light);
  writeStorage(keys.dark, pair.dark);
}

/**
 * Keys for the site-dock customizer — all 24 `PRIMARY_COLORS` keys (Ink + 23 chromatic hues).
 */
export const DOCS_PRIMARY_SWATCH_KEYS: readonly string[] = PRIMARY_COLORS.map(
  (c) => c.key,
);

/**
 * Customizer swatches: Ink (black) + 23 chromatic hues in both schemes.
 */
export function docsPrimarySwatches(
  _scheme: DocsColorScheme,
): DocsPrimarySwatch[] {
  const hues = CHROMATIC_PRIMARY_COLORS.map((c) => ({
    key: c.key,
    name: c.name,
    color: c.color,
  }));
  return [INK_SWATCH, ...hues];
}
