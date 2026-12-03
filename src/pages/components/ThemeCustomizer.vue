<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { RouterLink } from "vue-router";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import {
  NEUTRAL_COLORS,
  PRIMARY_COLORS,
  VdColorRosette,
  VdThemeCustomizer,
  type StudioGlass,
  type StudioMotion,
  type StudioMotionSpeed,
} from "@vanduo-oss/vd3";

// Live demo drives the real VdThemeCustomizer. It renders its own paint-roller
// trigger + a teleported panel, and every control writes through the shared
// useThemePreference() singleton — so changes apply to <html> immediately and
// stay in sync with VdThemeSwitcher.
const studioRef = ref<InstanceType<typeof VdThemeCustomizer> | null>(null);
const customizerRef = ref<InstanceType<typeof VdThemeCustomizer> | null>(null);

// Controlled-mode demo: this ref is the source of truth, so the fan never
// touches the site theme — nothing below writes <html data-primary>.
const DEMO_SWATCHES = [
  "black",
  "red",
  "orange",
  "green",
  "blue",
  "violet",
] as const;
const openColorPrimary = ref("violet");
const fibonacciPrimary = ref("violet");
const swatchHex = (key: string): string =>
  PRIMARY_COLORS.find((c) => c.key === key)?.color ?? "#000000";
const openColorSwatch = computed(() => swatchHex(openColorPrimary.value));
// Black is the same ink in both palettes; chromatic hues use the raw Fibonacci
// scale so the chip matches the blades, not the Open Color hex in PRIMARY_COLORS.
const fibonacciSwatch = computed(() =>
  fibonacciPrimary.value === "black"
    ? swatchHex("black")
    : `var(--vd-fib-${fibonacciPrimary.value}-6)`,
);

// variant="swatches" teleports .vd-theme-customizer-fan to <body>, so a
// data-palette wrapper around the trigger is not an ancestor of the blades.
// Pin the attribute on the fan root (the blades' ancestor). That uses the
// package's [data-palette] rules without writing <html> or the theme singleton.
const openColorDemo = ref<HTMLElement | null>(null);
const fibonacciDemo = ref<HTMLElement | null>(null);
const DEMO_PALETTE_ATTR = "data-docs-swatch-palette";

const triggerOf = (root: HTMLElement | null): HTMLElement | null =>
  root?.querySelector<HTMLElement>("[data-theme-customizer-trigger]") ?? null;

const fanAtTrigger = (trigger: HTMLElement): HTMLElement | null => {
  const rect = trigger.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let match: HTMLElement | null = null;
  for (const fan of document.querySelectorAll<HTMLElement>(
    ".vd-theme-customizer-fan",
  )) {
    const left = Number.parseFloat(fan.style.left);
    const top = Number.parseFloat(fan.style.top);
    if (!Number.isFinite(left) || !Number.isFinite(top)) continue;
    // Hinge is the trigger center. A few px of layout lag still pairs the
    // right fan; the two triggers sit much farther apart than this.
    if (Math.abs(left - cx) > 12 || Math.abs(top - cy) > 12) continue;
    match = fan;
  }
  return match;
};

const stampDemoFan = (
  root: HTMLElement | null,
  palette: "open-color" | "fibonacci",
): boolean => {
  const trigger = triggerOf(root);
  if (!trigger) return false;
  const fan = fanAtTrigger(trigger);
  if (!fan) return false;
  fan.setAttribute("data-palette", palette);
  fan.setAttribute(DEMO_PALETTE_ATTR, palette);
  return true;
};

const stampPaletteDemos = (): void => {
  stampDemoFan(openColorDemo.value, "open-color");
  stampDemoFan(fibonacciDemo.value, "fibonacci");
};

let fanObserver: MutationObserver | null = null;
let demoResizeObserver: ResizeObserver | null = null;

onMounted(() => {
  void nextTick(stampPaletteDemos);
  fanObserver = new MutationObserver(stampPaletteDemos);
  fanObserver.observe(document.body, { childList: true });
  demoResizeObserver = new ResizeObserver(stampPaletteDemos);
  if (openColorDemo.value) demoResizeObserver.observe(openColorDemo.value);
  if (fibonacciDemo.value) demoResizeObserver.observe(fibonacciDemo.value);
});

onUnmounted(() => {
  fanObserver?.disconnect();
  fanObserver = null;
  demoResizeObserver?.disconnect();
  demoResizeObserver = null;
});

const shapeOpen = ref("cyan");
const shapeFib = ref("violet");

const STUDIO_MOTION_CHOICES: readonly {
  key: StudioMotion;
  label: string;
}[] = [
  { key: "spring", label: "Spring" },
  { key: "scale", label: "Scale" },
  { key: "hinge", label: "Dock hinge" },
  { key: "wipe", label: "Curtain wipe" },
  { key: "rise", label: "Soft drift" },
];

const STUDIO_SPEED_CHOICES: readonly StudioMotionSpeed[] = [1, 2, 3, 5];

const STUDIO_GLASS_CHOICES: readonly {
  key: StudioGlass;
  label: string;
}[] = [
  { key: "oola-frost", label: "Oola frost" },
  { key: "oola-sheer", label: "Oola sheer" },
  { key: "oola-smoke", label: "Oola smoke" },
  { key: "tinted-frost", label: "Tinted frost" },
  { key: "solid", label: "Solid" },
];

const demoStudioMotion = ref<StudioMotion>("spring");
const demoStudioSpeed = ref<StudioMotionSpeed>(1);
const demoStudioGlass = ref<StudioGlass>("oola-frost");

const openStudio = (): void => studioRef.value?.open();
const shapeOptions = (fibonacci: boolean) =>
  PRIMARY_COLORS.map((color) => ({
    value: color.key,
    label: color.name,
    color:
      fibonacci && color.key !== "black"
        ? `var(--vd-fib-${color.key}-6)`
        : color.color,
  }));
const openShapeOptions = computed(() => shapeOptions(false));
const fibShapeOptions = computed(() => shapeOptions(true));
const openPanel = (): void => customizerRef.value?.open();
const closePanel = (): void => customizerRef.value?.close();

// The color chips below are sourced from the real exported token data, so they
// can never drift from what the customizer actually offers.
const primaryColors = PRIMARY_COLORS;
const neutralColors = NEUTRAL_COLORS;

const chipText = (hex: string): string => {
  const channels = hex
    .replace("#", "")
    .match(/.{2}/g)!
    .map((part) => {
      const value = parseInt(part, 16) / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
  const lum =
    channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return lum > 0.179 ? "#000000" : "#ffffff";
};

const usageVue = `<script setup lang="ts">
import { VdThemeCustomizer } from "@vanduo-oss/vd3";
<\/script>

<template>
  <!-- Renders its own trigger button + teleported panel -->
  <VdThemeCustomizer />
<\/template>`;

const controlVue = `import { ref } from "vue";
import { VdThemeCustomizer } from "@vanduo-oss/vd3";

const customizer = ref<InstanceType<typeof VdThemeCustomizer>>();

// Drive a specific instance via its exposed methods:
customizer.value?.open();
customizer.value?.close();
customizer.value?.toggle();

// …or open any mounted instance from anywhere via the window event
// (e.g. a navbar button):
window.dispatchEvent(new CustomEvent("vd:open-customizer"));`;

const singletonVue = `import { useThemePreference } from "@vanduo-oss/vd3";
const theme = useThemePreference();

// Reactive current state (six fields):
theme.state.palette; theme.state.primary; theme.state.neutral;
theme.state.radius;  theme.state.font;    theme.state.theme;

// Setters apply to <html>; automatic storage is enabled by default.
// With themePersistence: false, these remain temporary previews:
theme.setPalette("fibonacci");
theme.setPrimary("violet");
theme.setNeutral("slate");
theme.setRadius("0.375");
theme.setFont("open-sans");
theme.setTheme("dark");

// Reset every field to the defaults:
theme.reset();`;

const studioVue = computed(() => {
  const lines = [
    "<template>",
    "  <!-- Works in Oola docks, navbars, or standalone toolbars (Full XL default + Compact toggle) -->",
    "  <VdThemeCustomizer",
    '    variant="studio"',
    '    studio-size="full"',
    "    persist-studio-size",
  ];
  if (demoStudioMotion.value !== "spring") {
    lines.push(`    studio-motion="${demoStudioMotion.value}"`);
  }
  if (demoStudioSpeed.value !== 1) {
    lines.push(`    :studio-motion-speed="${demoStudioSpeed.value}"`);
  }
  if (demoStudioGlass.value !== "oola-frost") {
    lines.push(`    studio-glass="${demoStudioGlass.value}"`);
  }
  lines.push("    favicon", "  />", "<\/template>");
  return lines.join("\n");
});

const swatchesVue = `<template>
  <!-- Primary-only fan, hinged at the trigger.
       Blade colors follow data-palette on an ancestor of the fan.
       The fan teleports to <body>, so set the attribute on <html>
       (a wrapper around the trigger does not reach the blades):
       <html data-palette="open-color"> or data-palette="fibonacci" -->
  <VdThemeCustomizer
    variant="swatches"
    :swatches="['black', 'red', 'orange', 'green', 'blue', 'violet']"
    direction="up"
  />
<\/template>`;

const controlledVue = `<script setup lang="ts">
import { ref } from "vue";
import { VdThemeCustomizer } from "@vanduo-oss/vd3";

// Your store owns the value — the fan only reports intent.
const primary = ref("violet");
const onPrimary = (next: string) => {
  primary.value = clampToBrandHues(next);
};
<\/script>

<template>
  <VdThemeCustomizer
    variant="swatches"
    :primary="primary"
    @update:primary="onPrimary"
  />
<\/template>`;

const propsRows: [string, string, string][] = [
  [
    "variant",
    '"panel" | "swatches" | "studio"',
    'Legacy "panel" (prop default for backwards compatibility) — 320px sidebar editor. "swatches" renders a hinged primary-only radial fan. "studio" opens the frosted glass Theme Customizer modal (Full XL layout or Compact twin-ring card).',
  ],
  [
    "title",
    "string",
    'Default "Theme Customizer". Sets the header heading and accessible dialog aria-label when variant="studio".',
  ],
  [
    "studioSize",
    '"full" | "compact"',
    'Default "full" — extra-large modal with twin 360° golden-ratio flared-bulb SVG swatch rosettes, ~2× larger homogenous color circles, and visual mini-demos; "compact" renders a 28rem twin-ring card.',
  ],
  [
    "persistStudioSize / studioSizeStorageKey",
    "boolean / string",
    'persistStudioSize defaults to false. When true, saves Full / Compact switches in localStorage under studioSizeStorageKey (defaults to "${prefix}studio-size", i.e. "vanduo-studio-size") and restores on mount.',
  ],
  [
    "studioMotion / studioMotionSpeed",
    '"spring" | "scale" | "hinge" | "wipe" | "rise" / 1 | 2 | 3 | 5',
    'Compositor WAAPI open/close motion sequence (default "spring") and Fibonacci duration multiplier (default 1; 2, 3, and 5 stretch duration for slower motion).',
  ],
  [
    "studioGlass",
    '"oola-frost" | "oola-sheer" | "oola-smoke" | "tinted-frost" | "solid"',
    'Frosted glass surface treatment for variant="studio" (default "oola-frost", matching Oola neutral frost in Light and Dark themes).',
  ],
  [
    "studioAlign",
    '"dock-end" | "center" | "trigger"',
    'Default "dock-end" — aligns the Studio edge flush with the host dock/navbar ending line on the trigger\'s half; "center" centers on the host bar; "trigger" aligns flush with the trigger button.',
  ],
  [
    "showScheme / theme",
    'boolean / "light" | "dark" | "system"',
    "showScheme defaults to true and renders the Light | Dark | System header switcher in studio mode. Optionally bind :theme for controlled scheme state.",
  ],
  [
    "copyable",
    "boolean",
    "Default true. Renders a header Copy button in studio mode that writes a live setThemeDefaults({ ... }) snippet to the clipboard and emits copy.",
  ],
  [
    "showPrimaryMode",
    "boolean",
    "Default true. Renders the Unified | Split primary color scope toggle (shared hue across Light/Dark vs independent Light & Dark primaries) in studio and panel variants.",
  ],
  [
    "primaryMode",
    '"unified" | "split"',
    "Optional controlled binding for the Unified | Split primary scope. Unbound reads and writes useThemePreference().primaryScope.",
  ],
  [
    "favicon",
    "boolean | ThemeFaviconOptions",
    'Default false. When true (or given options), dynamically updates <link rel="icon"> with a sanitized SVG data URI matching live --vd-brand-* / primary tokens.',
  ],
  [
    "showPalette",
    "boolean",
    "Render the palette-selection switch (Open Color / Fibonacci). Default true. studio and panel variants.",
  ],
  [
    "showFont",
    "boolean",
    "Render the font-family selector. Default true. studio and panel variants.",
  ],
  [
    "showMotion",
    "boolean",
    "Render the motion mode control (auto / full / reduce / off). Default true. studio and panel variants.",
  ],
  [
    "swatches",
    "readonly string[]",
    "Restrict primary options in swatches and studio variants to these PRIMARY_COLORS keys. Unknown keys are ignored; unset or empty offers all 24 hues in PRIMARY_COLORS order.",
  ],
  [
    "direction",
    '"auto" | "up" | "down" | "left" | "right"',
    'Unfold axis for swatches and studio variants, default "auto". Auto points away from the nearest viewport edge.',
  ],
  [
    "preview",
    "boolean",
    "Default true. Applies a primary hue, and a studio neutral scale, on hover and restores the previous value if uncommitted.",
  ],
  [
    "primary",
    "string",
    "Bind to take control: the component renders from this value and reports changes through update:primary instead of writing the useThemePreference() singleton.",
  ],
  [
    "neutral",
    "string",
    "Optional controlled neutral scale. Hover previews emit update:neutral; a click still emits select:neutral. Unbound reads and writes useThemePreference().",
  ],
];

const emitsRows: [string, string, string][] = [
  [
    "update:primary / update:neutral / update:primaryMode / update:studioSize / update:theme",
    "(value: string)",
    "Emitted for hover previews and controlled changes of primary or neutral, and when primaryMode, studioSize ('full' | 'compact'), or theme ('light' | 'dark' | 'system') changes. Leaving a swatch emits the committed value again.",
  ],
  [
    "select:primary / select:primaryMode / select:theme",
    "(value: string)",
    "Emitted when a primary swatch, Unified | Split scope switch, or Light | Dark | System scheme button is explicitly selected.",
  ],
  [
    "select:neutral / select:font / select:radius / select:motion / select:palette",
    "(value: string)",
    "Emitted when the user explicitly commits a neutral scale, font family, border radius, motion mode, or palette option.",
  ],
  [
    "copy",
    "(snippet: string)",
    "Emitted with the generated setThemeDefaults({ ... }) snippet when the Studio Copy button is clicked.",
  ],
  ["reset", "()", "Emitted when the user triggers Reset to Defaults."],
];

const exposedRows: [string, string][] = [
  ["open()", "Open the customizer panel."],
  ["close()", "Close the customizer panel."],
  ["toggle()", "Toggle the customizer panel."],
];

const cssApi: [string, string, string][] = [
  [
    ".vd-theme-customizer",
    "Root wrapper; gains .is-open while the panel is open.",
    "Class",
  ],
  [
    ".vd-theme-customizer-trigger",
    "The built-in paint-roller trigger button (also carries data-theme-customizer-trigger).",
    "Class",
  ],
  [
    ".vd-theme-customizer-overlay",
    "Teleported backdrop; .is-active while open.",
    "Class",
  ],
  [
    ".vd-theme-customizer-panel",
    'Teleported panel <aside role="dialog">; .is-open while open.',
    "Class",
  ],
  [
    ".vd-theme-customizer-fan",
    'Teleported swatches fan <div role="listbox">; .is-open while open, plus a fan-up / fan-down / fan-left / fan-right direction class.',
    "Class",
  ],
  [
    ".tc-fan-item",
    'One blade <button role="option">; .is-active for the current hue, .is-hovered while previewing. Carries data-color with the hue key.',
    "Class",
  ],
  [
    ".vd-theme-customizer-studio",
    'Teleported Studio wrapper <div role="dialog">; .is-open while open, plus size-full / size-compact, motion-*, glass-*, and phase-unfolding / phase-morphed / phase-closing.',
    "Class",
  ],
  [
    ".vd-tc-studio-surface",
    "Frosted glass Theme Customizer surface driven on compositor WAAPI tracks (transform / opacity / clip-path) synchronized with the backdrop dim.",
    "Class",
  ],
  [
    ".vd-tc-studio-wheel / .vd-tc-studio-card / .vd-tc-studio-slider",
    "Twin 360° swatch-blade rosettes (Full) or dot rings (Compact), Typography & Border Radius specimen cards, and stepped Fibonacci motion slider.",
    "Class",
  ],
  [
    "--vd-brand-lobe-light / -mid / -dark / --vd-brand-ring",
    "Semantic primary-derived SVG brand mark tokens consumed by theme-reactive logos and useThemeFavicon().",
    "CSS Variable",
  ],
  [
    "--vd-customizer-fan-blade-width / -dot-size / -label-size",
    "Blade geometry: 6.25rem, 1.2rem, 0.68rem by default.",
    "CSS Variable",
  ],
  [
    "--vd-customizer-fan-stagger / -z-index / -blade-radius",
    "Per-blade transition delay (30ms), stacking context (1100), and blade rounding (999px).",
    "CSS Variable",
  ],
  [
    "data-primary / data-neutral",
    "Applied to <html>. Remap the --vd-primary-* / --vd-gray-* CSS variables.",
    "State Attribute",
  ],
  [
    "data-radius / data-font",
    "Applied to <html>. Set --vd-radius-scale and the font stack (data-font removed for system).",
    "State Attribute",
  ],
  [
    "data-palette",
    "Applied to <html> (open-color or fibonacci). Swatch blades read it from any ancestor. The fan teleports to <body>, so a wrapper around the trigger does not reach them.",
    "State Attribute",
  ],
];

const storageRows: [string, string, string][] = [
  ["vanduo-palette", "open-color", "Active palette (Open Color / Fibonacci)"],
  [
    "vanduo-primary-color",
    "black / amber",
    "Primary brand color (auto default per scheme)",
  ],
  [
    "vanduo-neutral-color",
    "stone / charcoal",
    "Neutral / gray scale (docs: stone light, charcoal dark)",
  ],
  ["vanduo-radius", "0.5", "Border radius scale"],
  ["vanduo-font-preference", "nunito", "Font family"],
  [
    "vanduo-theme-preference",
    "system",
    "Color mode (shared with VdThemeSwitcher)",
  ],
  [
    "vanduo-primary-mode / -primary-color-light / -primary-color-dark",
    "unified (docs: split)",
    "Unified vs Split Light/Dark primary scope and per-scheme primary slots",
  ],
  [
    "vanduo-motion",
    "auto (absent)",
    "Motion tempo preference (full / reduce / off; removed when auto)",
  ],
  [
    "vanduo-studio-size",
    "full",
    'Persisted Studio layout density ("full" | "compact") when persistStudioSize is enabled',
  ],
];
</script>

<template>
  <section id="theme-customizer">
    <h5 class="demo-title">
      <i class="ph ph-paint-roller"></i>Theme Customizer
    </h5>
    <p class="vd-mb-8">
      <strong>VdThemeCustomizer</strong> changes the palette, primary color
      (<code>Unified | Split</code> across Light &amp; Dark), neutral scale,
      border radius, font, and Fibonacci motion tempo — and can dynamically tint
      your SVG favicon and brand marks. Choose <code>studio</code> (<strong
        >Studio Unfold</strong
      >, used in this site's Oola dock and great for navbars too),
      <code>panel</code> for the legacy 320px sidebar, or
      <code>swatches</code> for a compact primary-only radial fan.
    </p>

    <!-- Studio Mode (Primary Showcase at Top) -->
    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-swatches"></i>Studio Mode</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-5">
          <code>variant="studio"</code> works in <code>VdDock</code>,
          <code>VdNavbar</code>, or standalone toolbars: clicking the swatches
          trigger morphs the outline glyph into its filled state and opens the
          frosted glass <strong>Theme Customizer</strong> on a compositor WAAPI
          timeline (default <code>spring</code>, with Fibonacci
          <code>1× | 2× | 3× | 5×</code> tempo scaling). It defaults to
          <code>Full</code> mode — 24 vivid primary and 12 temperature neutral
          swatch-blade rosettes alongside Typography, Border Radius, and
          animated Motion demos, plus a header switch to
          <code>Compact</code> mode (persisted with
          <code>persist-studio-size</code>) and a
          <code>Unified | Split</code> primary scope toggle:
        </p>

        <div class="studio-demo-controls vd-mb-4">
          <div class="studio-demo-control-row">
            <span class="studio-demo-control-label">Sequence</span>
            <div
              class="studio-demo-pills"
              role="radiogroup"
              aria-label="Studio motion sequence"
            >
              <button
                v-for="m in STUDIO_MOTION_CHOICES"
                :key="m.key"
                type="button"
                role="radio"
                class="studio-demo-pill"
                :class="{ 'is-active': demoStudioMotion === m.key }"
                :aria-checked="demoStudioMotion === m.key"
                :data-demo-studio-motion="m.key"
                @click="demoStudioMotion = m.key"
              >
                {{ m.label }}
              </button>
            </div>
          </div>

          <div class="studio-demo-control-row">
            <span class="studio-demo-control-label">Fibonacci speed</span>
            <div
              class="studio-demo-pills"
              role="radiogroup"
              aria-label="Studio motion speed"
            >
              <button
                v-for="s in STUDIO_SPEED_CHOICES"
                :key="s"
                type="button"
                role="radio"
                class="studio-demo-pill"
                :class="{ 'is-active': demoStudioSpeed === s }"
                :aria-checked="demoStudioSpeed === s"
                :data-demo-studio-speed="s"
                @click="demoStudioSpeed = s"
              >
                {{ s }}×
              </button>
            </div>
          </div>

          <div class="studio-demo-control-row">
            <span class="studio-demo-control-label">Glass</span>
            <div
              class="studio-demo-pills"
              role="radiogroup"
              aria-label="Studio glass preset"
            >
              <button
                v-for="g in STUDIO_GLASS_CHOICES"
                :key="g.key"
                type="button"
                role="radio"
                class="studio-demo-pill"
                :class="{ 'is-active': demoStudioGlass === g.key }"
                :aria-checked="demoStudioGlass === g.key"
                :data-demo-studio-glass="g.key"
                @click="demoStudioGlass = g.key"
              >
                {{ g.label }}
              </button>
            </div>
          </div>
        </div>

        <div
          class="vd-d-flex vd-flex-wrap vd-gap-3 vd-align-items-center theme-customizer-demo-row"
        >
          <VdThemeCustomizer
            ref="studioRef"
            variant="studio"
            studio-size="full"
            direction="down"
            :studio-motion="demoStudioMotion"
            :studio-motion-speed="demoStudioSpeed"
            :studio-glass="demoStudioGlass"
          />
          <div
            class="theme-customizer-demo-actions vd-d-flex vd-flex-wrap vd-gap-3 vd-align-items-center"
          >
            <button
              type="button"
              class="vd-btn vd-btn-sm vd-btn-primary"
              @click="openStudio"
            >
              Open Theme Customizer (Studio)
            </button>
          </div>
          <span class="vd-text-sm vd-text-muted">
            Or click the swatches icon in the Oola site dock above to persist
            your choices across reloads.
          </span>
        </div>
        <DocCodeSnippet class="vd-mt-5" :vue="studioVue" :default-open="true" />
      </div>
    </div>

    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-palette"></i>Fibonacci-shape swatches</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-5">
          The flared paddles inside Full Studio are
          <RouterLink to="/components/color-rosette"
            ><code>VdColorRosette</code></RouterLink
          >
          with <code>shape="blade"</code>. Same component, two palettes: Open
          Color hex on the left, Fibonacci step 6 on the right. Neither wheel
          writes the page theme.
        </p>
        <div
          class="vd-d-flex vd-flex-wrap vd-gap-8 vd-align-items-start vd-justify-content-center"
        >
          <div class="shape-swatch-demo">
            <p class="swatch-palette-label">Open Color</p>
            <VdColorRosette
              v-model="shapeOpen"
              ariaLabel="Open Color shape"
              legend="Open Color"
              :options="openShapeOptions"
            />
          </div>
          <div class="shape-swatch-demo">
            <p class="swatch-palette-label">Fibonacci</p>
            <VdColorRosette
              v-model="shapeFib"
              ariaLabel="Fibonacci shape"
              legend="Fibonacci"
              :options="fibShapeOptions"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Panel variant (Legacy 320px Live Demo) -->
    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-play-circle"></i>Panel variant (Legacy Sidebar)</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-5">
          The legacy <code>&lt;VdThemeCustomizer&gt;</code>
          (<code>variant="panel"</code>) renders a paint-roller trigger and
          teleports a 320px sidebar panel under it — every change applies to
          this page immediately:
        </p>
        <div
          class="vd-d-flex vd-flex-wrap vd-gap-3 vd-align-items-center theme-customizer-demo-row"
        >
          <VdThemeCustomizer ref="customizerRef" />
          <div
            class="theme-customizer-demo-actions vd-d-flex vd-flex-wrap vd-gap-3 vd-align-items-center"
          >
            <button
              type="button"
              class="vd-btn vd-btn-sm vd-btn-primary"
              @click="openPanel"
            >
              open()
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-sm vd-btn-outline-secondary"
              @click="closePanel"
            >
              close()
            </button>
          </div>
        </div>
        <p class="vd-text-sm vd-text-muted vd-mt-4">
          The buttons demonstrate <code>open()</code> and <code>close()</code>.
          The built-in trigger toggles the panel.
        </p>
        <p class="vd-text-sm vd-text-muted vd-mt-2">
          Demo changes are temporary and reset on page reload. Only choices made
          in the site dock are saved.
        </p>
      </div>
    </div>

    <!-- Swatches variant -->
    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-swatches"></i>Swatches variant</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-5">
          <code>variant="swatches"</code> drops the 320px panel for a
          primary-only fan hinged at the trigger — ideal for compact toolbars.
          <code>swatches</code> curates which hues appear,
          <code>direction</code> sets the axis, and <code>preview</code> (on by
          default) applies a hue on hover and puts the old one back if you leave
          without picking.
        </p>
        <p class="vd-text-sm vd-text-muted vd-mb-5">
          Blades always render in <code>PRIMARY_COLORS</code> order rather than
          the order you list them, and that order is not alphabetical —
          <code>teal</code> comes before <code>blue</code>.
          <code>direction="auto"</code> aims the fan away from the
          <em>nearest viewport edge</em>, which is not the same as aiming it
          where there is the most room; chrome that migrates between edges (a
          dock, say) should pass an explicit direction.
        </p>
        <div
          class="vd-d-flex vd-flex-wrap vd-gap-8 vd-align-items-start theme-customizer-demo-row"
        >
          <div
            ref="openColorDemo"
            class="swatch-palette-demo"
            role="group"
            aria-labelledby="swatch-palette-oc"
            @pointerdown="stampPaletteDemos"
          >
            <p id="swatch-palette-oc" class="swatch-palette-label">
              Open Color
            </p>
            <div class="vd-d-flex vd-gap-3 vd-align-items-center">
              <VdThemeCustomizer
                variant="swatches"
                :swatches="DEMO_SWATCHES"
                direction="up"
                :primary="openColorPrimary"
                @update:primary="openColorPrimary = $event"
              />
              <span
                aria-hidden="true"
                class="swatch-palette-chip"
                :style="{ background: openColorSwatch }"
              ></span>
              <code>primary = "{{ openColorPrimary }}"</code>
            </div>
          </div>
          <div
            ref="fibonacciDemo"
            class="swatch-palette-demo"
            role="group"
            aria-labelledby="swatch-palette-fib"
            @pointerdown="stampPaletteDemos"
          >
            <p id="swatch-palette-fib" class="swatch-palette-label">
              Fibonacci
            </p>
            <div class="vd-d-flex vd-gap-3 vd-align-items-center">
              <VdThemeCustomizer
                variant="swatches"
                :swatches="DEMO_SWATCHES"
                direction="up"
                :primary="fibonacciPrimary"
                @update:primary="fibonacciPrimary = $event"
              />
              <span
                aria-hidden="true"
                class="swatch-palette-chip"
                :style="{ background: fibonacciSwatch }"
              ></span>
              <code>primary = "{{ fibonacciPrimary }}"</code>
            </div>
          </div>
        </div>
        <p class="vd-text-sm vd-text-muted vd-mt-4">
          Open Color vs Fibonacci, same component, <code>data-palette</code>.
        </p>
        <p class="vd-text-sm vd-text-muted vd-mt-2">
          These fans run <strong>controlled</strong>, so each writes the local
          ref beside it and leaves the site theme alone. The fan teleports to
          <code>body</code>, so this demo pins <code>data-palette</code> on each
          fan. A wrapper around the trigger is not an ancestor of the blades.
        </p>
        <DocCodeSnippet class="vd-mt-5" :vue="swatchesVue" />
      </div>
    </div>

    <!-- Controlled mode -->
    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-arrows-left-right"></i>Controlled primary</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-5">
          Unbound, the component both reads and writes
          <code>useThemePreference()</code>. Bind <code>:primary</code> and it
          switches to controlled mode: it renders from your value and reports
          every change — hover previews included — through
          <code>@update:primary</code>, touching the singleton never.
        </p>
        <p class="vd-text-sm vd-text-muted vd-mb-5">
          Reach for this when the app already owns the hue and needs to clamp or
          transform it. This site does exactly that: its store narrows primary
          to Ink plus the twelve accretion fan hues. Hover previews use
          <code>@update:primary</code>; committed selections use
          <code>@select:primary</code>. Only the latter are saved by the site
          dock. Full-panel demo changes reset to the docs defaults on reload.
        </p>
        <DocCodeSnippet :vue="controlledVue" />
      </div>
    </div>

    <!-- Usage + Features -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Usage</h6></div>
          <div class="vd-card-body">
            <p>
              Drop the component anywhere — it brings its own trigger and panel:
            </p>
            <DocCodeSnippet :vue="usageVue" :default-open="true" />
            <p class="vd-mt-5 vd-text-sm vd-text-muted">
              Mount it once (typically in your navbar). Any other button can
              open it by dispatching the <code>vd:open-customizer</code> window
              event.
            </p>
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Panel Sections</h6></div>
          <div class="vd-card-body">
            <ul>
              <li>
                <strong>Palette:</strong> Open Color (default) or Fibonacci
                (golden-angle) — shown when <code>show-palette</code> is true
              </li>
              <li>
                <strong>Primary Color:</strong> 24 color options (including
                vivid Crimson, Vermilion, Gold, Forest, Cobalt, Deep Purple)
              </li>
              <li>
                <strong>Neutral Color:</strong> 12 temperature-graded scales
                (Obsidian, Charcoal, Graphite, Slate, Mist, Gray, Zinc, Neutral,
                Ash, Stone, Taupe, Sand)
              </li>
              <li>
                <strong>Border Radius:</strong> 5 presets (0, 0.125, 0.25,
                0.375, 0.5)
              </li>
              <li>
                <strong>Font Family:</strong> 6 options (Nunito, JetBrains Mono,
                System Default, Ubuntu, Lato, Open Sans)
              </li>
              <li>
                <strong>Motion:</strong> 4 Fibonacci tempo stops (Off, Reduce,
                Auto, Full)
              </li>
              <li><strong>Reset:</strong> restore every field to defaults</li>
            </ul>
            <p class="vd-mt-4 vd-text-sm vd-text-muted">
              Color mode (light / dark / system) is owned by
              <RouterLink to="/components/theme-switcher"
                >VdThemeSwitcher</RouterLink
              >; both share the same singleton.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Available colors (from real token data) -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Available Primary Colors</h6></div>
          <div class="vd-card-body">
            <div class="vd-d-flex vd-flex-wrap vd-gap-3">
              <span
                v-for="c in primaryColors"
                :key="c.key"
                class="vd-chip"
                :style="`background: ${c.color}; color: ${chipText(c.color)};`"
                >{{ c.name }}</span
              >
            </div>
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Available Neutral Colors</h6></div>
          <div class="vd-card-body">
            <div class="vd-d-flex vd-flex-wrap vd-gap-3 vd-mb-5">
              <span
                v-for="c in neutralColors"
                :key="c.key"
                class="vd-chip"
                :style="`background: ${c.color}; color: ${chipText(c.color)};`"
                >{{ c.name
                }}{{
                  c.key === "stone"
                    ? " (light default)"
                    : c.key === "charcoal"
                      ? " (dark default)"
                      : ""
                }}</span
              >
            </div>
            <p class="vd-text-sm vd-text-muted">
              Neutral colors affect backgrounds, borders, and text throughout
              the framework.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Programmatic control + singleton -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Programmatic Control</h6></div>
          <div class="vd-card-body">
            <p>Open/close a specific instance, or any mounted one:</p>
            <DocCodeSnippet :js="controlVue" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Theme Singleton API</h6></div>
          <div class="vd-card-body">
            <p>
              The customizer is a thin UI over <code>useThemePreference()</code>
              — you can read or drive the same state directly:
            </p>
            <DocCodeSnippet :js="singletonVue" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-card vd-card-glow demo-card">
      <div class="vd-card-header">
        <h6>
          <i
            class="ph ph-list-dashes"
            style="color: var(--vd-color-primary)"
          ></i
          >API Reference
        </h6>
      </div>
      <div class="vd-card-body">
        <h4>Props</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 22%">Prop</th>
                <th style="width: 20%">Type</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in propsRows" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>
                  <code>{{ row[1] }}</code>
                </td>
                <td>{{ row[2] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Emits</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 22%">Event</th>
                <th style="width: 20%">Payload</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in emitsRows" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>
                  <code>{{ row[1] }}</code>
                </td>
                <td>{{ row[2] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Exposed (template ref)</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 22%">Member</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in exposedRows" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Window Event</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 30%">Event</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>vd:open-customizer</code></td>
                <td>
                  A mounted VdThemeCustomizer opens its panel when this
                  <code>window</code> event is dispatched — wire it to a navbar
                  trigger.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">CSS API</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-hover">
            <thead>
              <tr>
                <th style="width: 30%">Class / Attribute</th>
                <th style="width: 50%">Description</th>
                <th style="width: 20%">Type</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in cssApi" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
                <td>{{ row[2] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">localStorage Keys</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Key</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in storageRows" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>
                  <code>{{ row[1] }}</code>
                </td>
                <td>{{ row[2] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Coordination -->
    <h4 class="docs-heading">Coordination with VdThemeSwitcher</h4>
    <div class="vd-row vd-mb-8">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-body">
            <p>
              Both components read and write the same
              <code>useThemePreference()</code> singleton, so they never clobber
              each other:
            </p>
            <ul class="vd-mt-4">
              <li>
                Picking a color/neutral/radius/font in the
                <strong>customizer</strong> leaves the switcher's mode untouched
              </li>
              <li>
                Switching mode in the <strong>switcher</strong> re-derives the
                auto-default primary but never overwrites a color you chose
              </li>
              <li>
                Every field is shared through reactive state. Automatic storage
                is enabled by default; these docs disable it for temporary
                demos.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.theme-customizer-demo-actions {
  margin-left: 0.25rem;
  padding-left: 0.85rem;
  border-left: 1px solid var(--vd-border-color);
}

.studio-demo-controls {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 0.75rem 0.9rem;
  border-radius: calc(var(--vd-radius-scale, 0.5) * 1.25rem + 0.25rem);
  border: 1px solid var(--vd-border-color);
  background: color-mix(in srgb, var(--vd-bg-secondary) 55%, transparent);
}

.studio-demo-control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}

.studio-demo-control-label {
  min-width: 7.5rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--vd-text-secondary);
}

.studio-demo-pills {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.studio-demo-pill {
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--vd-border-color);
  background: var(--vd-bg-primary);
  color: var(--vd-text-secondary);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    color 0.14s ease,
    border-color 0.14s ease,
    background-color 0.14s ease;
}

.studio-demo-pill:hover {
  color: var(--vd-text-primary);
  border-color: var(--vd-color-primary);
}

.studio-demo-pill.is-active {
  color: var(--vd-color-primary);
  border-color: var(--vd-color-primary);
  background: color-mix(
    in srgb,
    var(--vd-color-primary) 12%,
    var(--vd-bg-primary)
  );
}

.studio-demo-pill:focus-visible {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: 2px;
}

.swatch-palette-demo {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: min(100%, 17rem);
}

.swatch-palette-label {
  margin: 0;
  font-size: var(--vd-font-size-sm);
  font-weight: var(--vd-font-weight-semibold);
}

.swatch-palette-chip {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 999px;
  border: 1px solid var(--vd-border-color);
  flex-shrink: 0;
}
</style>

<style>
/* Unlayered: beats the @layer vd3 Fibonacci blade rule when <html> is
   Fibonacci but this demo fan is pinned to Open Color. */
.vd-theme-customizer-fan[data-docs-swatch-palette="open-color"] .tc-fan-swatch {
  background-color: var(--vd-swatch-color);
}
</style>

<style>
.theme-customizer-demo-trigger-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.theme-customizer-inline-footer {
  display: flex;
  justify-content: flex-end;
}

.theme-customizer-inline {
  padding: 1rem;
  background: var(--vd-bg-secondary);
  border-radius: var(--vd-btn-border-radius-lg);
}

.theme-customizer-inline .color-swatch {
  width: 2rem;
  height: 2rem;
  border-radius: var(--vd-radius-fib-3);
  border: 2px solid transparent;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
  padding: 0;
  font-size: inherit;
  font-family: inherit;
  display: inline-block;
}

.theme-customizer-inline .color-swatch:hover {
  transform: scale(1.1);
}

.theme-customizer-inline .color-swatch.active {
  border-color: var(--vd-color-primary);
  box-shadow:
    0 0 0 2px var(--vd-bg-primary),
    0 0 0 4px var(--vd-color-primary);
}

.theme-mode-btn.active,
.neutral-btn.active,
.radius-btn.active {
  background: var(--vd-color-primary);
  color: var(--vd-text-on-primary);
  border-color: var(--vd-color-primary);
}
</style>
