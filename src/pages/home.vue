<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onScopeDispose,
  ref,
  type Ref,
} from "vue";
import { RouterLink } from "vue-router";
import {
  PRIMARY_COLORS,
  VdBadge,
  VdButton,
  VdColorRosette,
  VdGoldenBento,
  VdGoldenSection,
  VdIcon,
  VdSlider,
  VdStepper,
  VdSwitch,
  useToast,
  type ColorRosetteOption,
  type GoldenSurfaceName,
  type StepperStep,
} from "@vanduo-oss/vd3";
import Vd3Mark from "@/components/Vd3Mark.vue";
import {
  VD3_COMPONENT_EXPORTS,
  VD3_COMPOSABLE_MODULES,
} from "@/constants/vd3Catalog";
import SunsetBanner from "@/shell/components/SunsetBanner.vue";
import { DOCS_PRIMARY_SWATCH_KEYS } from "@/shell/constants/docsPrimary";
import { useThemeStore } from "@/shell/stores/theme";
import "@/styles/hero-display-font.css";

const vd3Version = __VD3_VERSION__;
const chartsVersion = __VD3_CHARTS_VERSION__;
const flowchartVersion = __VD3_FLOWCHART_VERSION__;

const CbunPreviewCharts = defineAsyncComponent(
  () => import("@/components/cbun/CbunPreviewCharts.vue"),
);
const CbunPreviewFlowchart = defineAsyncComponent(
  () => import("@/components/cbun/CbunPreviewFlowchart.vue"),
);

const chartsSentinel = ref<HTMLElement | null>(null);
const flowchartSentinel = ref<HTMLElement | null>(null);
const chartsVisible = ref(false);
const flowchartVisible = ref(false);

const cleanups: Array<() => void> = [];

function observeOnce(elRef: Ref<HTMLElement | null>, visibleRef: Ref<boolean>) {
  if (visibleRef.value || typeof IntersectionObserver === "undefined") return;
  const el = elRef.value;
  if (!el) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        visibleRef.value = true;
        observer.disconnect();
      }
    },
    { rootMargin: "240px 0px" },
  );
  observer.observe(el);
  cleanups.push(() => observer.disconnect());
}

onMounted(() => {
  observeOnce(chartsSentinel, chartsVisible);
  observeOnce(flowchartSentinel, flowchartVisible);
});

onScopeDispose(() => {
  cleanups.splice(0).forEach((fn) => fn());
});

const heroPills = [
  `v${vd3Version}`,
  `${VD3_COMPONENT_EXPORTS} Components`,
  `${VD3_COMPOSABLE_MODULES} Composables`,
  "14 Surfaces",
  "Zero 3rd-Party",
];

const durationSteps = [
  { name: "instant", ms: 55, pct: 6 },
  { name: "fast", ms: 89, pct: 9 },
  { name: "snappy", ms: 144, pct: 15 },
  { name: "normal", ms: 233, pct: 24 },
  { name: "moderate", ms: 377, pct: 38 },
  { name: "slow", ms: 610, pct: 62 },
  { name: "gentle", ms: 987, pct: 100 },
];

const spatialSteps = [
  { token: "fib-3", px: "3px" },
  { token: "fib-5", px: "5px" },
  { token: "fib-8", px: "8px" },
  { token: "fib-13", px: "13px" },
  { token: "fib-21", px: "21px" },
  { token: "fib-34", px: "34px" },
  { token: "fib-55", px: "55px" },
  { token: "fib-89", px: "89px" },
];

const fibonacciSwatches = [
  { label: "Red", bg: "var(--vd-fib-red-7)", fg: "#ffffff" },
  { label: "Orange", bg: "var(--vd-fib-orange-7)", fg: "#ffffff" },
  { label: "Amber", bg: "var(--vd-fib-amber-7)", fg: "#ffffff" },
  { label: "Green", bg: "var(--vd-fib-green-7)", fg: "#ffffff" },
  { label: "Teal", bg: "var(--vd-fib-teal-7)", fg: "#ffffff" },
  { label: "Blue", bg: "var(--vd-fib-blue-7)", fg: "#ffffff" },
  { label: "Violet", bg: "var(--vd-fib-violet-7)", fg: "#ffffff" },
  { label: "Pink", bg: "var(--vd-fib-pink-7)", fg: "#ffffff" },
];

const pluggablePaletteSamples = [
  { name: "Open Color", color: "var(--oc-indigo-6, #4c6ef5)" },
  { name: "Radix", color: "#3e63dd" },
  { name: "Catppuccin", color: "#8839ef" },
];

const primaryKeySet = new Set<string>(DOCS_PRIMARY_SWATCH_KEYS);
const primaryRosetteOptions: ColorRosetteOption[] = PRIMARY_COLORS.filter(
  (color) => primaryKeySet.has(color.key),
).map((color) => ({
  value: color.key,
  label: color.name,
  color: color.color,
}));

const theme = useThemeStore();
const hoveredPrimary = ref<string | null>(null);

function committedPrimary(): string {
  const mode = theme.theme;
  const dark =
    mode === "dark" ||
    (mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  return dark ? theme.primaryDark : theme.primaryLight;
}

function previewHomePrimary(key: string): void {
  hoveredPrimary.value = key;
  theme.previewPrimary(key);
}

function restoreHomePrimary(): void {
  hoveredPrimary.value = null;
  theme.previewPrimary(committedPrimary());
}

function commitHomePrimary(key: string): void {
  hoveredPrimary.value = null;
  theme.setPrimary(key);
}

const bentoSurfaces: {
  eyebrow: string;
  title: string;
  surface: GoldenSurfaceName;
}[] = [
  { eyebrow: "8×8", title: "spiral", surface: "spiral" },
  { eyebrow: "5×5", title: "golden-wave", surface: "golden-wave" },
  { eyebrow: "3×3", title: "caustic", surface: "caustic" },
  { eyebrow: "2×2", title: "fib-lattice", surface: "fib-lattice" },
];

const allFourteenSurfaces: Exclude<GoldenSurfaceName, "none">[] = [
  "mesh",
  "stripe",
  "noise",
  "aurora",
  "dots",
  "grid",
  "phi-radial",
  "golden-wave",
  "fib-lattice",
  "golden-prism",
  "phyllotaxis",
  "spiral",
  "vortex",
  "caustic",
];

const GLASS_STEPS = [
  {
    step: 1,
    blur: "2px",
    saturate: "1.2",
    opacity: "0.08",
    border: "0.12",
    highlight: "0.12",
    noise: "0.015",
    shadow: "0 2px 10px rgba(0, 0, 0, 0.06)",
  },
  {
    step: 2,
    blur: "3px",
    saturate: "1.3",
    opacity: "0.12",
    border: "0.16",
    highlight: "0.14",
    noise: "0.02",
    shadow: "0 3px 14px rgba(0, 0, 0, 0.08)",
  },
  {
    step: 3,
    blur: "5px",
    saturate: "1.45",
    opacity: "0.16",
    border: "0.2",
    highlight: "0.18",
    noise: "0.025",
    shadow: "0 5px 18px rgba(0, 0, 0, 0.1)",
  },
  {
    step: 5,
    blur: "8px",
    saturate: "1.7",
    opacity: "0.2",
    border: "0.24",
    highlight: "0.22",
    noise: "0.035",
    shadow: "0 8px 28px rgba(0, 0, 0, 0.14)",
  },
  {
    step: 8,
    blur: "13px",
    saturate: "1.9",
    opacity: "0.28",
    border: "0.3",
    highlight: "0.26",
    noise: "0.04",
    shadow: "0 12px 36px rgba(0, 0, 0, 0.16)",
  },
  {
    step: 13,
    blur: "16px",
    saturate: "2.05",
    opacity: "0.32",
    border: "0.34",
    highlight: "0.28",
    noise: "0.045",
    shadow: "0 14px 40px rgba(0, 0, 0, 0.18)",
  },
  {
    step: 21,
    blur: "20px",
    saturate: "2.2",
    opacity: "0.38",
    border: "0.38",
    highlight: "0.3",
    noise: "0.05",
    shadow: "0 16px 48px rgba(0, 0, 0, 0.2)",
  },
  {
    step: 34,
    blur: "22px",
    saturate: "2.35",
    opacity: "0.46",
    border: "0.44",
    highlight: "0.34",
    noise: "0.06",
    shadow: "0 20px 56px rgba(0, 0, 0, 0.24)",
  },
  {
    step: 55,
    blur: "24px",
    saturate: "2.5",
    opacity: "0.55",
    border: "0.5",
    highlight: "0.38",
    noise: "0.07",
    shadow: "0 24px 64px rgba(0, 0, 0, 0.28)",
  },
  {
    step: 89,
    blur: "26px",
    saturate: "2.7",
    opacity: "0.66",
    border: "0.58",
    highlight: "0.42",
    noise: "0.085",
    shadow: "0 28px 72px rgba(0, 0, 0, 0.32)",
  },
] as const;

const DEFAULT_GLASS_INDEX = GLASS_STEPS.findIndex((item) => item.step === 3);

const demoEnabled = ref(true);
const demoGlassIndex = ref(DEFAULT_GLASS_INDEX);
const demoGlass = computed(
  () => GLASS_STEPS[demoGlassIndex.value] ?? GLASS_STEPS[DEFAULT_GLASS_INDEX],
);
const playgroundGlassStyle = computed(() => {
  const glass = demoGlass.value;
  return {
    "--home-glass-blur": glass.blur,
    "--home-glass-saturate": glass.saturate,
    "--home-glass-bg-opacity": glass.opacity,
    "--home-glass-border-alpha": glass.border,
    "--home-glass-highlight-alpha": glass.highlight,
    "--home-glass-noise-opacity": glass.noise,
    "--home-glass-shadow": glass.shadow,
  };
});

function formatGlassIndex(index: number): string {
  return String(GLASS_STEPS[index]?.step ?? demoGlass.value.step);
}

const demoStep = ref(1);
const demoSteps: StepperStep[] = [
  { id: "tokens", label: "Tokens" },
  { id: "components", label: "Components" },
  { id: "publish", label: "Publish" },
];

const toast = useToast();

function advanceDemoStep(): void {
  demoStep.value = (demoStep.value + 1) % demoSteps.length;
}

function showHomeToast(kind: "success" | "info" | "warning"): void {
  const message = {
    success: "Theme choice saved.",
    info: "Toast, modal, and tooltip share this feedback set.",
    warning: "Check the message before it dismisses.",
  }[kind];
  toast[kind](message);
}

const packBadges = [
  "Phosphor",
  "Lucide",
  "Material Symbols",
  "Heroicons",
  "Tabler",
];

const sampleIcons = [
  "cube",
  "palette",
  "sparkle",
  "layers",
  "shield-check",
  "rocket-launch",
];

const ecosystemLedger = [
  {
    name: "@vanduo-oss/vd3",
    version: `v${vd3Version}`,
    summary: `${VD3_COMPONENT_EXPORTS} components · ${VD3_COMPOSABLE_MODULES} composables · Fibonacci tokens`,
    to: "/components/button",
    icon: "cube",
  },
  {
    name: "@vanduo-oss/vd3-charts",
    version: `v${chartsVersion}`,
    summary:
      "16 chart types · SVG + canvas · zoom · i18n/RTL · keyboard nav · data table",
    to: "/canvas/charts",
    icon: "chart-donut",
  },
  {
    name: "@vanduo-oss/vd3-flowchart",
    version: `v${flowchartVersion}`,
    summary:
      "Plugin API · ports v2 · containers · mermaid/BPMN · collab · undo/redo",
    to: "/canvas/flowchart",
    icon: "flow-arrow",
  },
];
</script>

<template>
  <div id="home">
    <div class="hero-zone">
      <section id="hero" class="hero home-hero-stage">
        <div class="hero-content">
          <h1
            class="hero-title"
            style="display: flex; align-items: center; justify-content: center"
          >
            <span class="hero-title-logo-wrap">
              <span class="hero-title-logo-stage">
                <Vd3Mark size="100%" />
              </span>
            </span>
            <span class="hero-title-copy">
              <span class="hero-title-text">
                <span class="hero-title-brand">VD3</span>
                <span class="hero-title-ui">UI</span>
              </span>
              <span class="hero-tagline">
                A Vue 3 design system and component library
              </span>
            </span>
          </h1>

          <div class="hero-proof-strip">
            <p class="hero-proof-lead">
              {{ VD3_COMPONENT_EXPORTS }} components,
              {{ VD3_COMPOSABLE_MODULES }} composables, one install.
            </p>
            <ul class="hero-proof-pills" aria-label="Release highlights">
              <li v-for="pill in heroPills" :key="pill" class="hero-proof-pill">
                {{ pill }}
              </li>
            </ul>
          </div>

          <div class="hero-cta-buttons vd-mt-6">
            <RouterLink
              to="/docs-landing"
              class="vd-btn vd-btn-outline-primary vd-btn-ring"
            >
              <VdIcon name="rocket-launch" /> Get Started
            </RouterLink>
            <RouterLink to="/core/golden-sections" class="vd-btn vd-btn-ink">
              <VdIcon name="grid-four" /> Golden Recipes
            </RouterLink>
            <RouterLink
              to="/components/button"
              class="vd-btn vd-btn-outline-primary"
            >
              <VdIcon name="cube" /> Components
            </RouterLink>
          </div>
        </div>
        <SunsetBanner class="home-sunset-banner" />
      </section>
    </div>

    <div class="vd-container-responsive">
      <!-- 01 · Proportion & Motion -->
      <VdGoldenSection
        id="home-chapter-01"
        data-home-chapter="01"
        class="home-chapter"
        eyebrow="01 · PROPORTION & MOTION"
        title="Built on the Fibonacci Spine"
        surface="spiral"
        :surface-step="5"
        :glass-step="3"
        :parallax="true"
      >
        <template #lead>
          Every spacing step, container width (987px and 1597px), elevation
          shadow, and transition duration follows the Fibonacci sequence and the
          1 : 1.618 golden ratio.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Motion System (55–987ms)</strong> — Seven Fibonacci duration
            tokens, golden cubic-bezier easing, and height-adaptive
            <code>&lt;VdExpandTransition&gt;</code>.
          </li>
          <li>
            <strong>Golden Ratio Recipes</strong> — First-party
            <code>&lt;VdGoldenSection&gt;</code> rows, golden tiles, and 13×8
            <code>&lt;VdGoldenBento&gt;</code> spiral grids.
          </li>
          <li>
            <strong>Motion-Preference Aware</strong> — Collapses transitions
            under <code>prefers-reduced-motion: reduce</code> or
            <code>data-motion="reduce|off"</code>.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/core/motion"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="sliders" /> Motion System
          </RouterLink>
          <RouterLink to="/core/golden-sections" class="vd-btn vd-btn-outline">
            <VdIcon name="grid-four" /> Golden Recipes
          </RouterLink>
          <RouterLink to="/core/golden-ratio" class="vd-btn vd-btn-outline">
            <VdIcon name="arrow-right" /> Golden Ratio
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="sliders" /> Fibonacci Duration Ladder
                </h4>
                <code class="home-spec-badge">--vd-duration-*</code>
              </div>
              <div class="home-fib-bars">
                <div
                  v-for="step in durationSteps"
                  :key="step.name"
                  class="home-fib-row"
                >
                  <code class="home-fib-name">{{ step.name }}</code>
                  <span class="home-fib-track">
                    <span
                      class="home-fib-fill"
                      :style="{ width: `${step.pct}%` }"
                    />
                  </span>
                  <code class="home-fib-ms">{{ step.ms }}ms</code>
                </div>
              </div>
            </div>

            <hr class="home-spec-divider" />

            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="grid-four" /> Fibonacci Spatial Scale
                </h4>
                <RouterLink to="/core/grid-system" class="home-spec-link">
                  Grid system →
                </RouterLink>
              </div>
              <div class="home-spatial-grid">
                <div
                  v-for="sp in spatialSteps"
                  :key="sp.token"
                  class="home-spatial-chip"
                >
                  <code class="home-spatial-token">{{ sp.token }}</code>
                  <span class="home-spatial-px">{{ sp.px }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 02 · Color & Palettes -->
      <VdGoldenSection
        id="home-chapter-02"
        data-home-chapter="02"
        class="home-chapter"
        eyebrow="02 · COLOR"
        title="Fibonacci Palette"
        surface="vortex"
        :surface-step="5"
        :glass-step="3"
        :reversed="true"
        :parallax="true"
      >
        <template #lead>
          Fibonacci OKLCH hues ship natively in <code>@vanduo-oss/vd3</code>,
          while external palettes like Open Color, Radix, and Catppuccin plug in
          cleanly via <code>setPaletteOptions()</code>.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Built-in Fibonacci Hues</strong> — Zero third-party color
            dependencies; semantic tokens map directly to
            <code>--vd-fib-*</code>.
          </li>
          <li>
            <strong>SSR-Safe Root Attributes</strong> — Live theme state lives
            on <code>&lt;html data-*&gt;</code> with zero flicker.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/core/color-palette"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="palette" /> Color Palette
          </RouterLink>
          <RouterLink
            to="/components/theme-customizer"
            class="vd-btn vd-btn-outline"
          >
            <VdIcon name="sliders" /> Theme Customizer
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="palette" /> Native Fibonacci Hues
                </h4>
                <code class="home-spec-badge">--vd-fib-*</code>
              </div>
              <div
                class="home-swatch-strip"
                role="group"
                aria-label="Fibonacci palette hues"
              >
                <span
                  v-for="swatch in fibonacciSwatches"
                  :key="swatch.label"
                  class="home-swatch-pill"
                  :style="{
                    backgroundColor: swatch.bg,
                    color: swatch.fg,
                  }"
                >
                  {{ swatch.label }}
                </span>
              </div>
              <div class="home-pluggable-row">
                <span class="vd-text-xs vd-text-muted"
                  >Pluggable adapters:</span
                >
                <span
                  v-for="adapter in pluggablePaletteSamples"
                  :key="adapter.name"
                  class="home-adapter-pill"
                >
                  <span
                    class="home-adapter-dot"
                    :style="{ backgroundColor: adapter.color }"
                  />
                  {{ adapter.name }}
                </span>
              </div>
            </div>

            <div class="home-primary-rosette">
              <VdColorRosette
                shape="blade"
                ariaLabel="Primary color"
                :legend="`Primary · ${primaryRosetteOptions.length}`"
                :options="primaryRosetteOptions"
                :model-value="theme.primary"
                :hovered="hoveredPrimary"
                @update:model-value="commitHomePrimary"
                @hover="previewHomePrimary"
                @leave="restoreHomePrimary"
              />
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 03 · All 14 Surfaces, Live -->
      <VdGoldenSection
        id="home-chapter-03"
        data-home-chapter="03"
        class="home-chapter"
        eyebrow="03 · 14 SURFACES, LIVE"
        title="Geometric & Organic Backdrop Shaders"
        surface="golden-wave"
        :surface-step="8"
        :glass-step="3"
        :parallax="true"
      >
        <template #lead>
          All 14 first-party CSS surfaces read your active primary token via
          <code>color-mix(in oklab, ...)</code> — zero external assets, paired
          with <code>useSurface</code> focal drift and parallax.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>6 Core Backdrops</strong> — <code>mesh</code>,
            <code>stripe</code>, <code>noise</code>, <code>aurora</code>,
            <code>dots</code>, and <code>grid</code>.
          </li>
          <li>
            <strong>8 Fibonacci Surfaces</strong> — <code>phi-radial</code>,
            <code>golden-wave</code>, <code>fib-lattice</code>,
            <code>golden-prism</code>, <code>phyllotaxis</code>,
            <code>spiral</code>, <code>vortex</code>, and <code>caustic</code>.
          </li>
          <li>
            <strong>Composer-Ready</strong> — Drop straight into
            <code>&lt;VdGoldenSection :surface="..."&gt;</code> or
            <code>&lt;VdGoldenBento&gt;</code>.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/effects/surfaces"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="layers" /> Explore 14 Surfaces
          </RouterLink>
          <RouterLink to="/core/golden-sections" class="vd-btn vd-btn-outline">
            <VdIcon name="grid-four" /> Bento Recipes
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <VdGoldenBento
              direction="cw"
              :count="4"
              as="div"
              label="Signature surfaces bento"
            >
              <VdGoldenSection
                v-for="item in bentoSurfaces"
                :key="item.title"
                variant="tile"
                :surface="item.surface"
                :surface-step="8"
                :eyebrow="item.eyebrow"
                :title="item.title"
                as="div"
              />
            </VdGoldenBento>

            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="layers" /> Complete 14-Surface Catalog
                </h4>
                <code class="home-spec-badge">.vd-surface-*</code>
              </div>
              <div class="home-surfaces-grid">
                <div
                  v-for="name in allFourteenSurfaces"
                  :key="name"
                  :data-surface-tile="name"
                  :class="[
                    'home-surface-tile',
                    'vd-surface',
                    `vd-surface-${name}`,
                    'vd-surface-8',
                  ]"
                >
                  <code>{{ name }}</code>
                </div>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 04 · Seemore Glass -->
      <VdGoldenSection
        id="home-chapter-04"
        data-home-chapter="04"
        class="home-chapter"
        eyebrow="04 · SEEMORE GLASS"
        title="Strength from 1 to 89"
        surface="caustic"
        :surface-step="5"
        :glass-step="3"
        :reversed="true"
        :parallax="true"
        :style="playgroundGlassStyle"
      >
        <template #lead>
          The slider walks that panel through the ten Seemore Glass steps. Each
          step bundles blur, tint, edge, and shadow.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Fibonacci steps</strong> — <code>.vd-glass-1</code> through
            <code>.vd-glass-89</code>: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89.
          </li>
          <li>
            <strong>Adaptive wash</strong> —
            <code>.vd-glass-adaptive</code> follows the active primary.
            <code>prefers-reduced-transparency</code> falls back to a solid
            panel.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/effects/glass"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="sparkle" /> Seemore Glass
          </RouterLink>
          <RouterLink to="/core/golden-sections" class="vd-btn vd-btn-outline">
            <VdIcon name="grid-four" /> Golden Sections
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="drop-half-bottom" /> Glass strength
                </h4>
                <VdBadge :variant="demoEnabled ? 'primary' : 'secondary'">
                  {{ demoEnabled ? "Interactive" : "Paused" }}
                </VdBadge>
              </div>
              <div class="home-playground-row">
                <VdSlider
                  v-model="demoGlassIndex"
                  :min="0"
                  :max="GLASS_STEPS.length - 1"
                  :step="1"
                  :ticks="true"
                  :format-value="formatGlassIndex"
                  :disabled="!demoEnabled"
                  :aria-label="`Glass strength, step ${demoGlass.step}`"
                />
                <div class="home-playground-controls">
                  <div class="vd-d-flex items-center vd-gap-5">
                    <VdSwitch
                      v-model="demoEnabled"
                      aria-label="Toggle glass strength"
                    />
                    <span class="vd-text-sm">Glass {{ demoGlass.step }}</span>
                  </div>
                  <VdButton
                    size="sm"
                    variant="primary"
                    :disabled="!demoEnabled"
                    @click="demoGlassIndex = DEFAULT_GLASS_INDEX"
                  >
                    Reset
                  </VdButton>
                </div>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 05 · Stepper -->
      <VdGoldenSection
        id="home-chapter-05"
        data-home-chapter="05"
        class="home-chapter"
        eyebrow="05 · STEPPER"
        title="A Step You Can Click"
        surface="fib-lattice"
        :surface-step="5"
        :glass-step="3"
        :parallax="true"
      >
        <template #lead>
          <code>&lt;VdStepper&gt;</code> keeps a short sequence in view. Click a
          step, or advance with Next.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Clickable steps</strong> — Each circle is a button when
            <code>clickable</code> is set, and completed steps show a check.
          </li>
          <li>
            <strong>v-model</strong> — The active index is yours. Next wraps
            this demo back to Tokens.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/components/stepper"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="check-circle" /> Stepper
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="check-circle" /> Release steps
                </h4>
              </div>
              <VdStepper v-model="demoStep" :steps="demoSteps" clickable />
              <div class="demo-control-row vd-mt-6">
                <VdButton size="sm" variant="primary" @click="advanceDemoStep">
                  Next
                </VdButton>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 06 · Timeline -->
      <VdGoldenSection
        id="home-chapter-06"
        data-home-chapter="06"
        class="home-chapter"
        eyebrow="06 · TIMELINE"
        title="Dated Events on a Spine"
        surface="grid"
        :surface-step="5"
        :glass-step="3"
        :reversed="true"
        :parallax="true"
      >
        <template #lead>
          <code>.vd-timeline</code> stacks dated entries on a vertical spine.
          Markers and cards style independently.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Markers</strong> — Success, warning, and danger classes
            color the dot without changing the layout.
          </li>
          <li>
            <strong>Static or played</strong> — Leave it as markup, or add
            <code>.vd-timeline-playback</code> and drive it with buttons.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/components/timeline"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="list-numbers" /> Timeline
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="vd-timeline">
              <div class="vd-timeline-item vd-timeline-success">
                <div class="vd-timeline-marker"></div>
                <div class="vd-timeline-content">
                  <span class="vd-timeline-date">2026</span>
                  <h4 class="vd-timeline-title">Charts and flowchart</h4>
                  <p class="vd-timeline-text">
                    Canvas packages ship beside the core.
                  </p>
                </div>
              </div>
              <div class="vd-timeline-item">
                <div class="vd-timeline-marker"></div>
                <div class="vd-timeline-content">
                  <span class="vd-timeline-date">v2</span>
                  <h4 class="vd-timeline-title">Stepper, toast, timeline</h4>
                  <p class="vd-timeline-text">
                    Feedback and sequence components join the set.
                  </p>
                </div>
              </div>
              <div class="vd-timeline-item vd-timeline-warning">
                <div class="vd-timeline-marker"></div>
                <div class="vd-timeline-content">
                  <span class="vd-timeline-date">Tokens</span>
                  <h4 class="vd-timeline-title">Fibonacci spine</h4>
                  <p class="vd-timeline-text">
                    Spacing, type, and glass share one scale.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 07 · Toast -->
      <VdGoldenSection
        id="home-chapter-07"
        data-home-chapter="07"
        class="home-chapter"
        eyebrow="07 · TOAST"
        title="A Message That Leaves on Its Own"
        surface="vortex"
        :surface-step="5"
        :glass-step="3"
        :parallax="true"
      >
        <template #lead>
          <code>useToast()</code> queues a short message. Modal and tooltip
          cover the longer conversation and the hover hint.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Four tones</strong> — Success, info, warning, and error,
            each with its own icon and color.
          </li>
          <li>
            <strong>One container</strong> —
            <code>&lt;VdToastContainer&gt;</code> renders the queue. These
            buttons only enqueue.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/components/toast"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="bell" /> Toast
          </RouterLink>
          <RouterLink to="/components/modal" class="vd-btn vd-btn-outline">
            <VdIcon name="frame-corners" /> Modal
          </RouterLink>
          <RouterLink to="/components/tooltip" class="vd-btn vd-btn-outline">
            <VdIcon name="chat-centered" /> Tooltip
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="bell" /> Send a toast
                </h4>
              </div>
              <div class="demo-control-row">
                <VdButton
                  size="sm"
                  variant="success"
                  @click="showHomeToast('success')"
                >
                  Success
                </VdButton>
                <VdButton size="sm" outline @click="showHomeToast('info')">
                  Info
                </VdButton>
                <VdButton
                  size="sm"
                  variant="warning"
                  @click="showHomeToast('warning')"
                >
                  Warning
                </VdButton>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 08 · Clean-Room Core & Pluggable Icon Packs -->
      <VdGoldenSection
        id="home-chapter-08"
        data-home-chapter="08"
        class="home-chapter"
        eyebrow="08 · CLEAN-ROOM MIT CORE"
        title="Zero Third-Party Code & Pluggable Icons"
        surface="grid"
        :surface-step="5"
        :glass-step="3"
        :parallax="true"
      >
        <template #lead>
          Built-in component chrome renders crisp inline Vanduo SVGs
          (<code>BUILTIN_ICON_PACK</code>), while hosts plug in Phosphor,
          Lucide, Material Symbols, Heroicons, or Tabler without font bundles.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Zero Runtime Deps</strong> — Only <code>vue &gt;= 3.3</code>
            peer dependency; zero vendored icon fonts or external licenses.
          </li>
          <li>
            <strong>Live Icon Pack Switching</strong> — Call
            <code>setIconPack()</code> / <code>setIconPackOptions()</code> or
            toggle directly in <code>&lt;VdThemeCustomizer&gt;</code>.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/core/icons"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="sparkle" /> Icon System
          </RouterLink>
          <RouterLink to="/guides/security" class="vd-btn vd-btn-outline">
            <VdIcon name="shield-check" /> Security Guide
          </RouterLink>
          <RouterLink to="/guides/production" class="vd-btn vd-btn-outline">
            <VdIcon name="rocket-launch" /> Production Guide
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="shield-check" /> Active Pack via
                  <code>&lt;VdIcon&gt;</code>
                </h4>
                <code class="home-spec-badge">setIconPack()</code>
              </div>
              <div class="home-icon-weights">
                <div
                  v-for="iconName in sampleIcons"
                  :key="iconName"
                  class="home-icon-weight-pill"
                >
                  <VdIcon :name="iconName" />
                  <span>{{ iconName }}</span>
                </div>
              </div>
              <div class="home-attr-pills">
                <code
                  v-for="pack in packBadges"
                  :key="pack"
                  class="home-attr-pill"
                >
                  {{ pack }}
                </code>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 09 · @vanduo-oss/vd3-charts -->
      <VdGoldenSection
        id="home-chapter-09"
        data-home-chapter="09"
        class="home-chapter"
        eyebrow="09 · @VANDUO-OSS/VD3-CHARTS"
        title="SVG Data Visualization on the Same Token Spine"
        surface="golden-wave"
        :surface-step="5"
        :glass-step="3"
        :reversed="true"
        :parallax="true"
      >
        <template #lead>
          Six dependency-free SVG chart types with keyboard navigation, hover
          callouts, and an accessible companion data table — reading
          <code>--vd-*</code> tokens automatically.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>SVG-First Rendering</strong> — Zero D3 or Canvas lock-in;
            scales cleanly across DPR and SSR.
          </li>
          <li>
            <strong>Standalone Install</strong> — Add
            <code>@vanduo-oss/vd3-charts</code>
            only in views that visualize data.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/canvas/charts"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="chart-donut" /> Explore Charts
          </RouterLink>
          <RouterLink to="/cbun" class="vd-btn vd-btn-outline">
            <VdIcon name="tree-structure" /> Canvas Bundle
          </RouterLink>
        </template>
        <template #aside>
          <div ref="chartsSentinel" class="home-lazy-host">
            <CbunPreviewCharts v-if="chartsVisible" />
            <div v-else class="home-lazy-placeholder">
              <VdIcon name="chart-donut" />
              <p class="vd-text-sm vd-text-muted">
                Lazy preview of <code>@vanduo-oss/vd3-charts</code>
              </p>
              <VdButton size="sm" outline @click="chartsVisible = true">
                Load Charts Preview
              </VdButton>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 10 · @vanduo-oss/vd3-flowchart -->
      <VdGoldenSection
        id="home-chapter-10"
        data-home-chapter="10"
        class="home-chapter"
        eyebrow="10 · @VANDUO-OSS/VD3-FLOWCHART"
        title="Interactive Flowchart & Architecture Editor"
        surface="caustic"
        :surface-step="5"
        :glass-step="3"
        :parallax="true"
      >
        <template #lead>
          Connected node-and-edge canvas with orthogonal/curved routing,
          auto-layout, minimap, keyboard shortcuts, and undo/redo history.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Auto-Fit Viewport &amp; Minimap</strong> — Designed for
            workflow builders, system architecture maps, and interactive docs.
          </li>
          <li>
            <strong>Zero Heavy Initial Weight</strong> — Loaded lazily by routes
            or sections that mount <code>&lt;VdFlowchart&gt;</code>.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/canvas/flowchart"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="flow-arrow" /> Explore Flowchart
          </RouterLink>
          <RouterLink to="/cbun" class="vd-btn vd-btn-outline">
            <VdIcon name="tree-structure" /> Canvas Bundle
          </RouterLink>
        </template>
        <template #aside>
          <div ref="flowchartSentinel" class="home-lazy-host">
            <CbunPreviewFlowchart v-if="flowchartVisible" />
            <div v-else class="home-lazy-placeholder">
              <VdIcon name="flow-arrow" />
              <p class="vd-text-sm vd-text-muted">
                Lazy preview of <code>@vanduo-oss/vd3-flowchart</code>
              </p>
              <VdButton size="sm" outline @click="flowchartVisible = true">
                Load Flowchart Preview
              </VdButton>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 11 · Docs for Humans & Agents -->
      <VdGoldenSection
        id="home-chapter-11"
        data-home-chapter="11"
        class="home-chapter home-chapter-last"
        eyebrow="11 · HUMANS & AGENTS"
        title="One Corpus for Browsers and Coding Agents"
        surface="spiral"
        :surface-step="5"
        :glass-step="3"
        :reversed="true"
        :parallax="true"
      >
        <template #lead>
          Every reference route ships a clean sibling <code>.md</code> document,
          a site-wide <code>/llms.txt</code> index, and compiler-extracted
          per-export skills inside <code>@vanduo-oss/vd3/skills/</code>.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>Copy-as-Markdown Toolbar</strong> — Grab clean plain-text
            reference specs directly from any docs page.
          </li>
          <li>
            <strong>Granular Package Skills</strong> — Lean
            <code>SKILL.md</code>
            index linking {{ VD3_COMPONENT_EXPORTS }} component skills,
            {{ VD3_COMPOSABLE_MODULES }} composable skills, and verified
            recipes.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/docs-landing"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="book-open-text" /> Docs Index
          </RouterLink>
          <a href="/llms.txt" class="vd-btn vd-btn-outline">
            <VdIcon name="terminal" /> /llms.txt
          </a>
          <a href="/components/button.md" class="vd-btn vd-btn-outline">
            <VdIcon name="file-text" /> button.md
          </a>
          <RouterLink to="/changelog" class="vd-btn vd-btn-outline">
            <VdIcon name="clock" /> Changelog
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-header">
              <h4 class="home-spec-title">
                <VdIcon name="book-open-text" /> Live Package Ledger
              </h4>
              <code class="home-spec-badge">/llms-full.txt</code>
            </div>
            <div class="home-pkg-list">
              <RouterLink
                v-for="pkg in ecosystemLedger"
                :key="pkg.name"
                :to="pkg.to"
                class="home-pkg-item"
              >
                <span class="home-pkg-icon">
                  <VdIcon :name="pkg.icon" />
                </span>
                <div class="home-pkg-body">
                  <div class="home-pkg-top">
                    <code class="home-pkg-name">{{ pkg.name }}</code>
                    <span class="home-pkg-version">{{ pkg.version }}</span>
                  </div>
                  <div class="home-pkg-summary">{{ pkg.summary }}</div>
                </div>
                <span class="home-pkg-arrow" aria-hidden="true">
                  <VdIcon name="arrow-right" />
                </span>
              </RouterLink>
            </div>
          </div>
        </template>
      </VdGoldenSection>
    </div>
  </div>
</template>

<style scoped>
.home-sunset-banner {
  position: relative;
  z-index: 2;
  width: calc(100% - 4rem);
  max-width: 1100px;
  margin-top: 1.25rem;
  box-sizing: border-box;
}

.hero-title {
  /* Wordmark 1.2em + tagline margin + tagline line box — logo wrap keys off this. */
  --hero-copy-height: calc(1.2em + 0.5rem + 0.9375rem * 1.4);
}

.hero-title-ui {
  color: var(--docs-brand-ui-text);
  font-size: 1.2em;
  line-height: 1;
  text-transform: uppercase;
}

.hero-title-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 100%;
  text-align: left;
}

.hero-tagline {
  margin-top: 0.5rem;
  font-family: var(--vd-font-family-sans);
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.4;
  text-transform: none;
  color: var(--vd-text-secondary);
}

@media (max-width: 600px) {
  .hero-title-copy {
    align-items: center;
    text-align: center;
  }
}

.home-primary-rosette {
  width: min(23.75rem, 100%);
  margin-inline: auto;
  margin-top: var(--docs-space-md, 1.3125rem);
}

.home-primary-rosette :deep(.vd-color-rosette) {
  --vd-rosette-size: 100%;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
}

/* The golden-section panel paints a fixed frost over .vd-glass-3.
   Restate the material here so the slider's step variables show. */
#home-chapter-04 :deep(.vd-golden-section-aside) {
  --vd-glass-blur: var(--home-glass-blur);
  --vd-glass-saturate: var(--home-glass-saturate);
  --vd-glass-bg-opacity: var(--home-glass-bg-opacity);
  --vd-glass-border-alpha: var(--home-glass-border-alpha);
  --vd-glass-highlight-alpha: var(--home-glass-highlight-alpha);
  --vd-glass-noise-opacity: var(--home-glass-noise-opacity);
  --vd-glass-shadow: var(--home-glass-shadow);
  background: linear-gradient(
    var(--vd-golden-angle, 137.508deg),
    color-mix(in oklab, var(--vd-color-primary) 22%, var(--vd-glass-bg-light))
      0%,
    color-mix(in oklab, var(--vd-bg-primary) 36%, var(--vd-glass-bg-light)) 100%
  );
  border-color: color-mix(
    in oklab,
    var(--vd-color-primary) 22%,
    var(--vd-glass-border-light)
  );
  box-shadow: var(--vd-glass-shadow);
  backdrop-filter: blur(var(--vd-glass-blur)) saturate(var(--vd-glass-saturate));
  -webkit-backdrop-filter: blur(var(--vd-glass-blur))
    saturate(var(--vd-glass-saturate));
}

@media (prefers-reduced-transparency: reduce) {
  #home-chapter-04 :deep(.vd-golden-section-aside) {
    background: var(--vd-bg-primary);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
</style>
