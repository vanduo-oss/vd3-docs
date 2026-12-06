import { defineStore } from "pinia";
import { computed, onScopeDispose, reactive, ref, watch } from "vue";
import {
  applyPreference,
  defaultPreference,
  getStoragePrefix,
  loadPreference,
  motionMode,
  persistPreference,
  setIconPack,
  setMotion,
  useIconPack,
  useThemePreference,
  type MotionMode,
  type Palette,
  type PrimaryColorMode,
  type RadiusOption,
  type ThemeMode,
  type ThemePreference,
} from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import {
  coerceDocsPrimary,
  defaultDocsSchemePrimaries,
  hydrateDocsSchemePrimaries,
  persistDocsSchemePrimaries,
  type DocsColorScheme,
  type DocsSchemePrimaries,
} from "../constants/docsPrimary";

const VALID_MOTION_MODES: readonly MotionMode[] = [
  "auto",
  "full",
  "reduce",
  "off",
];

/**
 * Saved site-dock choices and temporary component previews have separate owners.
 * `main.ts` disables the package singleton's automatic persistence so inline
 * demos on documentation pages act as temporary session previews; only explicit
 * Oola site-dock commits write saved preferences to localStorage.
 */
export const useThemeStore = defineStore("theme", () => {
  const engine = useThemePreference();
  const prefs = engine.state;
  const ready = ref(false);

  const savedMode = ref<ThemeMode>("system");
  /** Docs defaults to `split` (`Light = Black`, `Dark = Cyan`) so both schemes stay legible on first visit. */
  const savedPrimaryMode = ref<PrimaryColorMode>("split");
  const savedPalette = ref<Palette>("fibonacci");
  const savedFont = ref<string>(docsConfig.theme.defaultFont);
  const savedIconPack = ref<string>("phosphor");
  const savedRadius = ref<RadiusOption>("0.5");
  const savedNeutral = ref<string | null>(null);
  const savedMotion = ref<MotionMode>("auto");
  const schemePrimaries = reactive<DocsSchemePrimaries>(
    defaultDocsSchemePrimaries(),
  );

  const DOCS_NEUTRAL = {
    light: docsConfig.theme.neutralLight ?? "stone",
    dark: docsConfig.theme.neutralDark ?? "charcoal",
  } as const;

  const neutralExplicitKey = (): string =>
    `${getStoragePrefix()}neutral-explicit`;
  const primaryModeStorageKey = (): string =>
    `${getStoragePrefix()}primary-mode`;
  const motionStorageKey = (): string => `${getStoragePrefix()}motion`;
  const iconPackStorageKey = (): string => `${getStoragePrefix()}icon-pack`;
  const iconPackApi = useIconPack();

  const readLocal = (key: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const writeLocal = (key: string, value: string | null): void => {
    if (typeof window === "undefined") return;
    try {
      if (value === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
      }
    } catch {
      /* storage unavailable */
    }
  };

  const resolveScheme = (mode: ThemeMode): DocsColorScheme =>
    mode === "system"
      ? typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : mode;

  const docsDefaultNeutral = (mode: ThemeMode): string =>
    DOCS_NEUTRAL[resolveScheme(mode)];

  const effectiveSavedNeutral = (mode: ThemeMode): string =>
    savedNeutral.value ?? docsDefaultNeutral(mode);

  const brandPreference = (mode: ThemeMode): ThemePreference => ({
    ...defaultPreference(),
    theme: mode,
    palette: savedPalette.value,
    font: savedFont.value,
    radius: savedRadius.value,
    neutral: effectiveSavedNeutral(mode),
    primary: schemePrimaries[resolveScheme(mode)],
  });

  const stampResolvedScheme = (): void => {
    if (typeof document === "undefined") return;
    const scheme = resolveScheme(prefs.theme);
    const root = document.documentElement;
    if (root.getAttribute("data-theme") !== scheme)
      root.setAttribute("data-theme", scheme);
    root.style.colorScheme = scheme;
  };

  const applyPreview = (): void => {
    const primary = prefs.primary;
    applyPreference(prefs);
    prefs.primary = primary;
    if (typeof document !== "undefined")
      document.documentElement.setAttribute("data-primary", primary);
    stampResolvedScheme();
  };

  const saveDock = (): void => {
    persistPreference(brandPreference(savedMode.value));
    persistDocsSchemePrimaries(schemePrimaries);
    writeLocal(primaryModeStorageKey(), savedPrimaryMode.value);
    writeLocal(
      neutralExplicitKey(),
      savedNeutral.value !== null ? "true" : "false",
    );
    writeLocal(
      motionStorageKey(),
      savedMotion.value === "auto" ? null : savedMotion.value,
    );
    writeLocal(iconPackStorageKey(), savedIconPack.value);
  };

  watch(
    () => prefs.theme,
    (mode) => {
      if (!ready.value) return;
      if (
        savedNeutral.value === null &&
        (prefs.neutral === "stone" || prefs.neutral === "charcoal")
      ) {
        prefs.neutral = docsDefaultNeutral(mode);
      }
      applyPreview();
    },
  );

  let mq: MediaQueryList | null = null;
  const onSchemeChange = (): void => {
    if (prefs.theme !== "system") return;
    if (
      savedNeutral.value === null &&
      (prefs.neutral === "stone" || prefs.neutral === "charcoal")
    ) {
      prefs.neutral = docsDefaultNeutral("system");
    }
    prefs.primary = schemePrimaries[resolveScheme("system")];
    applyPreview();
  };

  const init = (): void => {
    if (ready.value) return;
    const stored = loadPreference();
    savedMode.value = stored.theme;
    const rawPrimaryMode = readLocal(primaryModeStorageKey());
    savedPrimaryMode.value = rawPrimaryMode === "unified" ? "unified" : "split";
    savedPalette.value =
      readLocal(`${getStoragePrefix()}palette`) !== null
        ? stored.palette
        : "fibonacci";
    savedFont.value =
      readLocal(`${getStoragePrefix()}font-preference`) !== null
        ? stored.font
        : "nunito";
    savedIconPack.value = readLocal(iconPackStorageKey()) || "phosphor";
    savedRadius.value =
      readLocal(`${getStoragePrefix()}radius`) !== null ? stored.radius : "0.5";
    savedNeutral.value =
      readLocal(neutralExplicitKey()) === "true" ? stored.neutral : null;

    const rawMotion = readLocal(motionStorageKey());
    savedMotion.value =
      rawMotion && (VALID_MOTION_MODES as readonly string[]).includes(rawMotion)
        ? (rawMotion as MotionMode)
        : "auto";

    Object.assign(
      schemePrimaries,
      hydrateDocsSchemePrimaries(resolveScheme(savedMode.value)),
    );
    if (savedPrimaryMode.value === "unified") {
      const activeHue = schemePrimaries[resolveScheme(savedMode.value)];
      schemePrimaries.light = activeHue;
      schemePrimaries.dark = activeHue;
    }

    Object.assign(prefs, brandPreference(savedMode.value));
    applyPreview();
    setMotion(savedMotion.value, { persist: false });
    setIconPack(savedIconPack.value, { persist: false });
    ready.value = true;

    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function"
    ) {
      mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener?.("change", onSchemeChange);
    }
  };
  onScopeDispose(() => mq?.removeEventListener?.("change", onSchemeChange));

  const setTheme = (mode: ThemeMode): void => {
    savedMode.value = mode;
    prefs.theme = mode;
    prefs.primary = schemePrimaries[resolveScheme(mode)];
    if (savedNeutral.value !== null) {
      prefs.neutral = savedNeutral.value;
    } else if (prefs.neutral === "stone" || prefs.neutral === "charcoal") {
      prefs.neutral = docsDefaultNeutral(mode);
    }
    applyPreview();
    saveDock();
  };

  const previewPrimary = (primary: string): void => {
    prefs.primary = coerceDocsPrimary(primary, resolveScheme(prefs.theme));
    applyPreview();
  };

  const previewNeutral = (neutral: string): void => {
    prefs.neutral = neutral;
    applyPreview();
  };

  const setPrimary = (primary: string): void => {
    previewPrimary(primary);
    if (savedPrimaryMode.value === "unified") {
      schemePrimaries.light = prefs.primary;
      schemePrimaries.dark = prefs.primary;
    } else {
      schemePrimaries[resolveScheme(prefs.theme)] = prefs.primary;
    }
    saveDock();
  };

  const commitPrimaryMode = (mode: PrimaryColorMode): void => {
    savedPrimaryMode.value = mode;
    if (mode === "unified") {
      schemePrimaries.light = prefs.primary;
      schemePrimaries.dark = prefs.primary;
    }
    saveDock();
  };

  const commitNeutral = (neutral: string): void => {
    savedNeutral.value = neutral;
    engine.setNeutral(neutral);
    saveDock();
  };

  const commitFont = (font: string): void => {
    savedFont.value = font;
    engine.setFont(font);
    saveDock();
  };

  const commitRadius = (radius: RadiusOption): void => {
    savedRadius.value = radius;
    engine.setRadius(radius);
    saveDock();
  };

  const commitPalette = (palette: Palette): void => {
    savedPalette.value = palette;
    engine.setPalette(palette);
    saveDock();
  };

  const commitMotion = (mode: MotionMode): void => {
    savedMotion.value = mode;
    setMotion(mode, { persist: false });
    saveDock();
  };

  const commitIconPack = (packKey: string): void => {
    savedIconPack.value = packKey;
    setIconPack(packKey, { persist: false });
    saveDock();
  };

  const reset = (): void => {
    Object.assign(prefs, brandPreference(savedMode.value));
    applyPreview();
    setMotion(savedMotion.value, { persist: false });
    setIconPack(savedIconPack.value, { persist: false });
  };

  const commitReset = (): void => {
    savedPrimaryMode.value = "split";
    savedPalette.value = "fibonacci";
    savedFont.value = "nunito";
    savedIconPack.value = "phosphor";
    savedRadius.value = "0.5";
    savedNeutral.value = null;
    savedMotion.value = "auto";
    Object.assign(schemePrimaries, defaultDocsSchemePrimaries());
    Object.assign(prefs, brandPreference(savedMode.value));
    applyPreview();
    setMotion("auto", { persist: false });
    setIconPack("phosphor", { persist: false });
    saveDock();
  };

  return {
    prefs,
    ready,
    palette: computed(() => prefs.palette),
    theme: computed(() => prefs.theme),
    primary: computed(() => prefs.primary),
    primaryMode: computed(() => savedPrimaryMode.value),
    primaryLight: computed(() => schemePrimaries.light),
    primaryDark: computed(() => schemePrimaries.dark),
    neutral: computed(() => prefs.neutral),
    radius: computed(() => prefs.radius),
    font: computed(() => prefs.font),
    iconPack: computed(() => iconPackApi.activePackKey.value),
    motion: computed(() => motionMode.value),
    init,
    setTheme,
    setPrimary,
    previewPrimary,
    previewNeutral,
    commitPrimaryMode,
    commitNeutral,
    commitFont,
    commitIconPack,
    commitRadius,
    commitPalette,
    commitMotion,
    commitReset,
    reset,
    setPalette: (value: Palette): void => engine.setPalette(value),
    setNeutral: (value: string): void => engine.setNeutral(value),
    setRadius: (value: RadiusOption): void => engine.setRadius(value),
    setFont: (value: string): void => engine.setFont(value),
  };
});
