<script setup lang="ts">
import {
  defineAsyncComponent,
  onMounted,
  onScopeDispose,
  ref,
  type Ref,
} from "vue";
import { RouterLink } from "vue-router";
import {
  VdBadge,
  VdButton,
  VdGoldenBento,
  VdGoldenSection,
  VdIcon,
  VdSlider,
  VdStepper,
  VdSwitch,
  type GoldenSurfaceName,
  type StepperStep,
} from "@vanduo-oss/vd3";
import Vd3Mark from "@/components/Vd3Mark.vue";
import {
  VD3_COMPONENT_EXPORTS,
  VD3_COMPOSABLE_MODULES,
} from "@/constants/vd3Catalog";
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

const glassTiers = [
  {
    label: "Subtle · Step 2",
    codes: [".vd-glass", ".vd-glass-2"],
    detail: "Lightweight chrome wash for dense panels.",
  },
  {
    label: "Adaptive · Step 3",
    codes: [".vd-glass-3", ".vd-glass-caustic"],
    detail: "Golden-angle 137.508° specular rim refraction.",
  },
  {
    label: "Obsidian · Step 5",
    codes: [".vd-glass-5", ".vd-glass-obsidian"],
    detail: "Deep dark frost with contrast-safe fallback.",
  },
];

const rootAttrs = [
  "data-theme",
  "data-palette",
  "data-primary",
  "data-neutral",
  "data-radius",
  "data-font",
  "data-motion",
];

const bentoSurfaces: {
  eyebrow: string;
  title: string;
  surface: GoldenSurfaceName;
}[] = [
  { eyebrow: "8×8", title: "phi-radial", surface: "phi-radial" },
  { eyebrow: "5×5", title: "golden-wave", surface: "golden-wave" },
  { eyebrow: "3×3", title: "caustic", surface: "caustic" },
  { eyebrow: "2×2", title: "grid", surface: "grid" },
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

const demoEnabled = ref(true);
const demoSlider = ref(62);
const demoStep = ref(1);
const demoSteps: StepperStep[] = [
  { id: "tokens", label: "Tokens" },
  { id: "components", label: "Components" },
  { id: "publish", label: "Publish" },
];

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
        surface="grid"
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

      <!-- 02 · Color, Palettes & Seemore Glass -->
      <VdGoldenSection
        id="home-chapter-02"
        data-home-chapter="02"
        class="home-chapter"
        eyebrow="02 · COLOR & GLASS"
        title="Fibonacci Palette & Seemore Glass"
        surface="dots"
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
            <strong>Seemore Glass Tiers</strong> — <code>.vd-glass-2</code>,
            <code>.vd-glass-3</code>, <code>.vd-glass-caustic</code>, and
            <code>.vd-glass-obsidian</code> with reduced-transparency fallbacks.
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
          <RouterLink to="/effects/glass" class="vd-btn vd-btn-outline">
            <VdIcon name="sparkle" /> Seemore Glass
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

            <hr class="home-spec-divider" />

            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="sparkle" /> Seemore Glass &amp; Root Contract
                </h4>
                <code class="home-spec-badge">137.508°</code>
              </div>
              <div class="home-glass-tiers">
                <div
                  v-for="tier in glassTiers"
                  :key="tier.label"
                  class="home-glass-tier-card"
                >
                  <div class="home-glass-tier-label">{{ tier.label }}</div>
                  <div class="home-glass-tier-codes">
                    <code v-for="code in tier.codes" :key="code">{{
                      code
                    }}</code>
                  </div>
                  <div class="home-glass-tier-detail">{{ tier.detail }}</div>
                </div>
              </div>
              <div class="home-attr-pills">
                <code
                  v-for="attr in rootAttrs"
                  :key="attr"
                  class="home-attr-pill"
                >
                  {{ attr }}
                </code>
              </div>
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
        surface="phi-radial"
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

      <!-- 04 · Components Built for Vue 3 -->
      <VdGoldenSection
        id="home-chapter-04"
        data-home-chapter="04"
        class="home-chapter"
        eyebrow="04 · VUE 3 COMPONENTS"
        :title="`${VD3_COMPONENT_EXPORTS} Components Built for Production`"
        surface="mesh"
        :surface-step="5"
        :glass-step="3"
        :reversed="true"
        :parallax="true"
      >
        <template #lead>
          Accessible, keyboard-first Vue 3 components powered by
          {{ VD3_COMPOSABLE_MODULES }} SSR-safe composables — zero Pinia
          requirement and zero legacy DOM-scan globals.
        </template>
        <ul class="home-chapter-list">
          <li>
            <strong>v2.0 Additions</strong> — <code>&lt;VdStepper&gt;</code>,
            <code>&lt;VdDatepicker&gt;</code>,
            <code>&lt;VdTimepicker&gt;</code>, <code>&lt;VdFlexDeck&gt;</code>,
            <code>&lt;VdGoldenSection&gt;</code>, and
            <code>&lt;VdGoldenBento&gt;</code>.
          </li>
          <li>
            <strong>Clean-Room Polish</strong> — Progress-synced sliders,
            dual-thumb range support, roving toolbars, and module-scoped
            singletons.
          </li>
        </ul>
        <template #actions>
          <RouterLink
            to="/components/button"
            class="vd-btn vd-btn-outline vd-btn-ring"
          >
            <VdIcon name="cube" /> Components Reference
          </RouterLink>
          <RouterLink to="/components/stepper" class="vd-btn vd-btn-outline">
            <VdIcon name="check-circle" /> Stepper
          </RouterLink>
          <RouterLink to="/components/flex-deck" class="vd-btn vd-btn-outline">
            <VdIcon name="layers" /> Flex Deck
          </RouterLink>
        </template>
        <template #aside>
          <div class="home-spec-panel">
            <div class="home-spec-block">
              <div class="home-spec-header">
                <h4 class="home-spec-title">
                  <VdIcon name="puzzle-piece" /> Live Component Playground
                </h4>
                <VdBadge :variant="demoEnabled ? 'primary' : 'secondary'">
                  {{ demoEnabled ? "Interactive" : "Paused" }}
                </VdBadge>
              </div>
              <VdStepper v-model="demoStep" :steps="demoSteps" />
              <div class="home-playground-row">
                <VdSlider
                  v-model="demoSlider"
                  :disabled="!demoEnabled"
                  aria-label="Live component demo slider"
                />
                <div class="home-playground-controls">
                  <div class="vd-d-flex items-center vd-gap-5">
                    <VdSwitch
                      v-model="demoEnabled"
                      aria-label="Toggle live controls"
                    />
                    <span class="vd-text-sm">Controls ({{ demoSlider }}%)</span>
                  </div>
                  <div class="docs-actions-row">
                    <VdButton
                      size="sm"
                      outline
                      :disabled="!demoEnabled"
                      @click="demoStep = (demoStep + 1) % demoSteps.length"
                    >
                      Next Step
                    </VdButton>
                    <VdButton
                      size="sm"
                      variant="primary"
                      :disabled="!demoEnabled"
                      @click="
                        demoSlider = 62;
                        demoStep = 1;
                      "
                    >
                      Reset
                    </VdButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <!-- 05 · Clean-Room Core & Pluggable Icon Packs -->
      <VdGoldenSection
        id="home-chapter-05"
        data-home-chapter="05"
        class="home-chapter"
        eyebrow="05 · CLEAN-ROOM MIT CORE"
        title="Zero Third-Party Code & Pluggable Icons"
        surface="noise"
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

      <!-- 06 · @vanduo-oss/vd3-charts -->
      <VdGoldenSection
        id="home-chapter-06"
        data-home-chapter="06"
        class="home-chapter"
        eyebrow="06 · @VANDUO-OSS/VD3-CHARTS"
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

      <!-- 07 · @vanduo-oss/vd3-flowchart -->
      <VdGoldenSection
        id="home-chapter-07"
        data-home-chapter="07"
        class="home-chapter"
        eyebrow="07 · @VANDUO-OSS/VD3-FLOWCHART"
        title="Interactive Flowchart & Architecture Editor"
        surface="phyllotaxis"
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

      <!-- 08 · Docs for Humans & Agents -->
      <VdGoldenSection
        id="home-chapter-08"
        data-home-chapter="08"
        class="home-chapter home-chapter-last"
        eyebrow="08 · HUMANS & AGENTS"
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
</style>
