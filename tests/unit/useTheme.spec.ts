import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import {
  applyPreference,
  defaultPreference,
  loadPreference,
  setThemeDefaults,
} from "@vanduo-oss/vd3";
import {
  DOCS_DEFAULT_PRIMARY_DARK,
  DOCS_DEFAULT_PRIMARY_LIGHT,
  DOCS_PRIMARY_COLORS,
  docsPrimaryStorageKeys,
  docsPrimarySwatches,
} from "@/shell/constants/docsPrimary";
import { useThemeStore } from "@/shell/stores/theme";

const DOCS_THEME_DEFAULTS = {
  PRIMARY_LIGHT: DOCS_DEFAULT_PRIMARY_LIGHT,
  PRIMARY_DARK: DOCS_DEFAULT_PRIMARY_DARK,
  FONT: "nunito",
} as const;

const primaryKeys = () => docsPrimaryStorageKeys();

const stubColorScheme = (dark: boolean): void => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("prefers-color-scheme: dark") ? dark : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
};

const clearThemeAttrs = (): void => {
  for (const attr of [
    "data-palette",
    "data-theme",
    "data-primary",
    "data-neutral",
    "data-radius",
    "data-font",
  ]) {
    document.documentElement.removeAttribute(attr);
  }
};

describe("useTheme model", () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearThemeAttrs();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not throw and returns defaults without window (SSR)", () => {
    const originalWindow = globalThis.window;
    try {
      delete (globalThis as { window?: unknown }).window;
      const prefs = loadPreference();
      expect(prefs).toEqual(defaultPreference());
    } finally {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  it("applies framework-faithful defaults", () => {
    applyPreference(defaultPreference());
    // theme "system" removes data-theme; primary defaults to black on light OS.
    expect(document.documentElement.getAttribute("data-palette")).toBe(
      "open-color",
    );
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(document.documentElement.getAttribute("data-neutral")).toBe(
      "charcoal",
    );
    expect(document.documentElement.getAttribute("data-radius")).toBe("0.5");
    expect(document.documentElement.getAttribute("data-font")).toBe("ubuntu");
  });

  it("defaults the palette to Open Color", () => {
    expect(defaultPreference().palette).toBe("open-color");
  });

  it("restores a stored preference", () => {
    window.localStorage.setItem("vanduo-palette", "open-color");
    window.localStorage.setItem("vanduo-theme-preference", "dark");
    window.localStorage.setItem("vanduo-primary-color", "blue");
    window.localStorage.setItem("vanduo-neutral-color", "slate");
    window.localStorage.setItem("vanduo-radius", "0.25");
    window.localStorage.setItem("vanduo-font-preference", "lato");
    const prefs = loadPreference();
    applyPreference(prefs);
    expect(document.documentElement.getAttribute("data-palette")).toBe(
      "open-color",
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-primary")).toBe("blue");
    expect(document.documentElement.getAttribute("data-neutral")).toBe("slate");
    expect(document.documentElement.getAttribute("data-radius")).toBe("0.25");
    expect(document.documentElement.getAttribute("data-font")).toBe("lato");
  });

  it("falls back to the default palette for an unknown stored value", () => {
    window.localStorage.setItem("vanduo-palette", "bogus");
    expect(loadPreference().palette).toBe("open-color");
  });
});

describe("useThemeStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    window.localStorage.clear();
    clearThemeAttrs();
    setThemeDefaults({ ...DOCS_THEME_DEFAULTS });
    stubColorScheme(false);
  });

  it("persists setTheme to localStorage and the DOM", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setTheme("dark");
    expect(window.localStorage.getItem("vanduo-theme-preference")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("previews setPalette in the DOM without persisting", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setPalette("open-color");
    expect(theme.palette).toBe("open-color");
    expect(window.localStorage.getItem("vanduo-palette")).toBeNull();
    expect(document.documentElement.getAttribute("data-palette")).toBe(
      "open-color",
    );
  });

  it("reset restores saved dock state after temporary demo mutations", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setPrimary("violet");
    theme.setFont("lato");
    theme.setRadius("0.25");
    theme.setNeutral("slate");
    expect(theme.primary).toBe("violet");
    theme.reset();
    expect(theme.theme).toBe("system");
    expect(theme.radius).toBe("0.5");
    expect(theme.palette).toBe("open-color");
    expect(theme.font).toBe("nunito");
    expect(["stone", "charcoal"]).toContain(theme.neutral);
    expect(theme.primary).toBe("violet");
    expect(window.localStorage.getItem(primaryKeys().light)).toBe("violet");
    expect(window.localStorage.getItem(primaryKeys().dark)).toBe("cyan");
  });

  it("init hydrates saved dock font, radius, explicit neutral, and primary without writing storage", () => {
    window.localStorage.setItem("vanduo-theme-preference", "dark");
    window.localStorage.setItem("vanduo-primary-color", "violet");
    window.localStorage.setItem("vanduo-neutral-color", "obsidian");
    window.localStorage.setItem("vanduo-neutral-explicit", "true");
    window.localStorage.setItem("vanduo-radius", "0.25");
    window.localStorage.setItem("vanduo-font-preference", "lato");
    window.localStorage.setItem("vanduo-palette", "fibonacci");

    const theme = useThemeStore();
    theme.init();

    expect(theme.primary).toBe("violet");
    expect(theme.font).toBe("lato");
    expect(theme.radius).toBe("0.25");
    expect(theme.neutral).toBe("obsidian");
    expect(theme.palette).toBe("fibonacci");
    expect(window.localStorage.getItem(primaryKeys().dark)).toBeNull();
    expect(window.localStorage.getItem(primaryKeys().light)).toBeNull();
  });

  it("remaps a legacy shared blue default to first-visit per-scheme values", () => {
    window.localStorage.setItem("vanduo-theme-preference", "dark");
    window.localStorage.setItem("vanduo-primary-color", "blue");
    const theme = useThemeStore();
    theme.init();
    expect(theme.primary).toBe("cyan");
    expect(document.documentElement.getAttribute("data-primary")).toBe(
      "cyan",
    );
    expect(window.localStorage.getItem(primaryKeys().light)).toBeNull();
    expect(window.localStorage.getItem(primaryKeys().dark)).toBeNull();
  });

  it("migrates a legacy explicit primary onto the current scheme only", () => {
    window.localStorage.setItem("vanduo-theme-preference", "dark");
    window.localStorage.setItem("vanduo-primary-color", "green");
    const darkTheme = useThemeStore();
    darkTheme.init();
    expect(darkTheme.primary).toBe("green");
    expect(window.localStorage.getItem(primaryKeys().dark)).toBeNull();
    expect(window.localStorage.getItem(primaryKeys().light)).toBeNull();

    window.localStorage.clear();
    window.localStorage.setItem("vanduo-theme-preference", "light");
    window.localStorage.setItem("vanduo-primary-color", "black");
    setActivePinia(createPinia());
    const lightTheme = useThemeStore();
    lightTheme.init();
    expect(lightTheme.primary).toBe("black");
    expect(window.localStorage.getItem(primaryKeys().light)).toBeNull();
    expect(window.localStorage.getItem(primaryKeys().dark)).toBeNull();
  });

  it("allows all 24 catalog primaries including Ink, crimson, cobalt, amber, and rose; coerces unknown keys", () => {
    window.localStorage.setItem("vanduo-theme-preference", "light");
    window.localStorage.setItem("vanduo-primary-color", "black");
    const theme = useThemeStore();
    theme.init();
    expect(theme.primary).toBe("black");

    theme.setPrimary("crimson");
    expect(theme.primary).toBe("crimson");
    theme.setPrimary("amber");
    expect(theme.primary).toBe("amber");
    theme.setPrimary("not-a-color");
    expect(theme.primary).toBe("black");
    theme.setPrimary("rose");
    expect(theme.primary).toBe("rose");

    theme.setTheme("dark");
    expect(theme.primary).toBe("cyan");
    theme.setPrimary("deep-purple");
    expect(theme.primary).toBe("deep-purple");
    theme.setPrimary("not-a-color");
    expect(theme.primary).toBe("cyan");
    theme.setPrimary("rose");
    expect(theme.primary).toBe("rose");

    theme.setPrimary("black");
    expect(theme.primary).toBe("black");
    theme.setTheme("light");
    expect(theme.primary).toBe("rose");
  });

  it("defaults first-visit primary to black in light and cyan in dark", () => {
    const theme = useThemeStore();
    theme.init();
    expect(theme.primary).toBe("black");
    expect(window.localStorage.getItem(primaryKeys().light)).toBeNull();
    expect(window.localStorage.getItem(primaryKeys().dark)).toBeNull();
    theme.setTheme("light");
    expect(theme.primary).toBe("black");
    theme.setTheme("dark");
    expect(theme.primary).toBe("cyan");
    expect(window.localStorage.getItem(primaryKeys().light)).toBe("black");
  });

  it("defaults first-visit dark (system) primary to cyan and still persists light black", () => {
    stubColorScheme(true);
    const theme = useThemeStore();
    theme.init();
    expect(theme.primary).toBe("cyan");
    expect(document.documentElement.getAttribute("data-primary")).toBe(
      "cyan",
    );
    expect(window.localStorage.getItem(primaryKeys().light)).toBeNull();
    expect(window.localStorage.getItem(primaryKeys().dark)).toBeNull();
  });

  it("docs primary swatches include Ink + 23 chromatic hues in both schemes", () => {
    expect(DOCS_PRIMARY_COLORS).toHaveLength(23);
    expect(DOCS_PRIMARY_COLORS.map((c) => c.key)).toContain("crimson");
    expect(DOCS_PRIMARY_COLORS.map((c) => c.key)).toContain("vermilion");
    expect(DOCS_PRIMARY_COLORS.map((c) => c.key)).toContain("gold");
    expect(DOCS_PRIMARY_COLORS.map((c) => c.key)).toContain("forest");
    expect(DOCS_PRIMARY_COLORS.map((c) => c.key)).toContain("cobalt");
    expect(DOCS_PRIMARY_COLORS.map((c) => c.key)).toContain("deep-purple");

    const ink = {
      key: "black",
      name: "Ink",
      color: "#000000",
    };

    const light = docsPrimarySwatches("light");
    expect(light).toHaveLength(24);
    expect(light[0]).toEqual(ink);

    const dark = docsPrimarySwatches("dark");
    expect(dark).toHaveLength(24);
    expect(dark[0]).toEqual(ink);
    expect(dark.map((c) => c.key)).toContain("black");
  });

  it("keeps per-scheme primaries independent across theme flips", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setTheme("light");
    theme.setPrimary("violet");
    theme.setTheme("dark");
    expect(theme.primary).toBe("cyan");
    theme.setPrimary("green");
    theme.setTheme("light");
    expect(theme.primary).toBe("violet");
    theme.setTheme("dark");
    expect(theme.primary).toBe("green");
    expect(window.localStorage.getItem(primaryKeys().light)).toBe("violet");
    expect(window.localStorage.getItem(primaryKeys().dark)).toBe("green");
  });

  it("restores per-scheme primaries after reload", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setTheme("light");
    theme.setPrimary("violet");
    theme.setTheme("dark");
    theme.setPrimary("green");

    setActivePinia(createPinia());
    const reloaded = useThemeStore();
    reloaded.init();
    expect(reloaded.theme).toBe("dark");
    expect(reloaded.primary).toBe("green");
    reloaded.setTheme("light");
    expect(reloaded.primary).toBe("violet");
  });

  it("stamps system as the OS scheme, never a third data-theme", async () => {
    stubColorScheme(true);
    const theme = useThemeStore();
    theme.init();
    expect(theme.theme).toBe("system");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");

    theme.setTheme("light");
    theme.setTheme("system");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("stamps system as light when the OS scheme is light", () => {
    const theme = useThemeStore();
    theme.init();
    expect(theme.theme).toBe("system");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.style.colorScheme).toBe("light");
  });

  it("keeps explicit dark when the OS scheme is light", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setTheme("dark");
    expect(theme.theme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("keeps an explicit Ink pick in dark without overwriting light", () => {
    const theme = useThemeStore();
    theme.init();
    theme.setTheme("light");
    theme.setPrimary("violet");
    theme.setTheme("dark");
    theme.setPrimary("black");
    expect(window.localStorage.getItem(primaryKeys().dark)).toBe("black");
    expect(window.localStorage.getItem(primaryKeys().light)).toBe("violet");
    theme.setTheme("light");
    expect(theme.primary).toBe("violet");
    theme.setTheme("dark");
    expect(theme.primary).toBe("black");
  });
});
