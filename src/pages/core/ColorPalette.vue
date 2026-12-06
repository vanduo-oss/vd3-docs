<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useThemeStore } from "@/shell/stores/theme";
import { DOCS_PALETTE_OPTIONS } from "@/shell/styles/palettes";
import { VdIcon } from "@vanduo-oss/vd3";
import vd3Tokens from "@vanduo-oss/vd3/tokens.json";

const theme = useThemeStore();
const tokens = vd3Tokens.cssVariables as Record<string, string>;

interface Swatch {
  name: string;
  varName: string;
  varRef: string;
  hex: string;
  fg: string;
  star?: boolean;
  border?: boolean;
}

interface HueTile {
  label: string;
  varName: string;
  varRef: string;
  hex: string;
  fg: string;
}

type CopyMode = "hex" | "var";
const copyMode = ref<CopyMode>("hex");
const copiedKey = ref<string | null>(null);
const liveAnnouncement = ref("");
let copyTimer: ReturnType<typeof setTimeout> | null = null;

// Signature preview dots shown on each palette choice card.
const paletteSwatches: Record<string, string[]> = {
  fibonacci: ["#00cdd6", "#00d4a0", "#4bb85b", "#f1a600", "#ef4e45"],
  "open-color": ["#5c7cfa", "#20c997", "#40c057", "#fab005", "#fa5252"],
  radix: ["#3e63dd", "#12a594", "#30a46c", "#ffc53d", "#e5484d"],
  catppuccin: ["#1e66f5", "#179299", "#40a02b", "#df8e1d", "#d20f39"],
};

const hexOf = (name: string): string => tokens[name] ?? "#000000";

const luminance = (hex: string): number => {
  const n = hex.replace("#", "");
  if (n.length !== 6) return 0;
  const ch = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = ch.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const fgFor = (hex: string): string =>
  contrast(hex, "#ffffff") >= contrast(hex, "#000000") ? "#ffffff" : "#000000";

const wcagLabel = (ratio: number): string =>
  ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail";

const wcagOf = (s: Swatch): string => wcagLabel(contrast(s.hex, s.fg));

const contrastTitle = (s: Swatch): string =>
  `Contrast vs ${s.fg === "#ffffff" ? "white" : "dark"} text — ${contrast(
    s.hex,
    s.fg,
  ).toFixed(2)}:1 (${wcagOf(s)}) · Click to copy`;

const cssColorToHex = (
  color: string,
  ctx?: CanvasRenderingContext2D | null,
): string | null => {
  const match = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  const toHex = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  if (match) {
    return `#${toHex(Number(match[1]))}${toHex(Number(match[2]))}${toHex(Number(match[3]))}`;
  }
  if (!ctx || !color || color === "none" || color === "transparent")
    return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (a === 0) return null;
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

// Reactive resolved hex map so external palettes (Open Color, Radix, Catppuccin)
// update swatch hex readouts, foregrounds, and WCAG badges live in the browser.
const resolvedHexes = ref<Record<string, string>>({});

const liveHex = (varName: string, fallbackVar?: string): string => {
  const resolved = resolvedHexes.value[varName];
  if (resolved) return resolved;
  if (fallbackVar && tokens[fallbackVar]) return tokens[fallbackVar];
  return hexOf(varName);
};

const scale = (family: string, mainStep = 5, lightSteps = 5): Swatch[] =>
  Array.from({ length: 10 }, (_, i) => {
    const varName = `--vd-${family}-${i}`;
    const hex = liveHex(varName, `--vd-fib-${family}-${i}`);
    return {
      name: `${family}-${i}`,
      varName,
      varRef: `var(${varName})`,
      hex,
      fg: fgFor(hex),
      star: i === mainStep,
      border: i < lightSteps,
    };
  });

const families = computed(() => [
  {
    title: "Primary — Brand",
    subtitle: "Active brand scale — primary actions and emphasis",
    scale: scale("primary", 5),
  },
  {
    title: "Secondary",
    subtitle: "Secondary actions, badges, and complementary accents",
    scale: scale("secondary", 5),
  },
  {
    title: "Gray — Neutrals",
    subtitle: "Backgrounds, borders, text, and UI structure",
    scale: scale("gray", 6),
  },
  {
    title: "Danger — Red",
    subtitle: "Error states, destructive actions",
    scale: scale("danger", 6),
  },
  {
    title: "Success — Green",
    subtitle: "Success states, confirmations",
    scale: scale("success", 6),
  },
  {
    title: "Warning — Amber",
    subtitle: "Warnings, cautions, attention",
    scale: scale("warning", 6),
  },
  {
    title: "Info — Blue",
    subtitle: "Information, help, neutral feedback",
    scale: scale("info", 6),
  },
]);

const golden = computed<Swatch[]>(() =>
  Array.from({ length: 8 }, (_, i) => {
    const varName = `--vd-golden-${i + 1}`;
    const hex = liveHex(varName, `--vd-fib-golden-${i + 1}`);
    return {
      name: `golden-${i + 1}`,
      varName,
      varRef: `var(${varName})`,
      hex,
      fg: fgFor(hex),
    };
  }),
);

const hueNames = [
  "crimson",
  "red",
  "vermilion",
  "orange",
  "amber",
  "gold",
  "yellow",
  "lime",
  "green",
  "forest",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "cobalt",
  "indigo",
  "violet",
  "deep-purple",
  "purple",
  "fuchsia",
  "pink",
  "rose",
];

const hues = computed<HueTile[]>(() =>
  hueNames.map((label) => {
    const varName = `--vd-${label}-5`;
    const hex = liveHex(varName, `--vd-fib-${label}-5`);
    return {
      label,
      varName,
      varRef: `var(${varName})`,
      hex,
      fg: fgFor(hex),
    };
  }),
);

const allProbeVars = [
  ...[
    "primary",
    "secondary",
    "gray",
    "danger",
    "success",
    "warning",
    "info",
  ].flatMap((fam) => Array.from({ length: 10 }, (_, i) => `--vd-${fam}-${i}`)),
  ...Array.from({ length: 8 }, (_, i) => `--vd-golden-${i + 1}`),
  ...hueNames.map((h) => `--vd-${h}-5`),
];

const refreshResolvedColors = (): void => {
  if (typeof document === "undefined" || !document.body) return;
  const probe = document.createElement("span");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  document.body.appendChild(probe);

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const next: Record<string, string> = {};
  for (const varName of allProbeVars) {
    probe.style.backgroundColor = "";
    probe.style.backgroundColor = `var(${varName})`;
    const computedBg = getComputedStyle(probe).backgroundColor;
    const hex = cssColorToHex(computedBg, ctx);
    if (hex) next[varName] = hex;
  }
  probe.remove();
  resolvedHexes.value = next;
};

onMounted(() => {
  refreshResolvedColors();
});

watch(
  () => [theme.palette, theme.theme, theme.primary],
  async () => {
    await nextTick();
    if (typeof requestAnimationFrame !== "undefined") {
      requestAnimationFrame(() => refreshResolvedColors());
    } else {
      refreshResolvedColors();
    }
  },
);

const copyToken = async (
  varName: string,
  hex: string,
  event?: MouseEvent,
): Promise<void> => {
  const mode: CopyMode = event?.shiftKey
    ? copyMode.value === "hex"
      ? "var"
      : "hex"
    : copyMode.value;
  const value = mode === "var" ? `var(${varName})` : hex;
  copiedKey.value = varName;
  liveAnnouncement.value = `Copied ${value} to clipboard`;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copiedKey.value = null;
  }, 1400);

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* ignore clipboard permission denial */
    }
  }
};

const swatchStyle = (s: Swatch): Record<string, string> => ({
  background: s.varRef,
  color: s.fg,
  ...(s.border ? { borderBottom: "1px solid var(--vd-border-color)" } : {}),
});

const palettePluginSnippet = `import { VanduoVue, type PaletteDef } from "@vanduo-oss/vd3";
import "open-color/open-color.css";
import "./palettes/open-color-adapter.css";

const palettes: PaletteDef[] = [
  { key: "fibonacci", name: "Fibonacci", description: "Default OKLCH palette" },
  { key: "open-color", name: "Open Color", description: "External adapter" },
];

app.use(VanduoVue, {
  paletteOptions: palettes,
  themeDefaults: { PALETTE: "fibonacci" },
});`;

const cssUsage = `/* Active scales follow the active palette (Fibonacci by default) */
.my-element {
  background: var(--vd-primary-0);  /* Lightest */
  color: var(--vd-primary-9);       /* Darkest */
}

/* Semantic aliases (recommended) */
.my-button {
  background: var(--vd-color-primary);
  border-color: var(--vd-color-primary-dark);
}

/* Golden accent track */
.badge-accent {
  background: var(--vd-golden-1);
}`;
</script>

<template>
  <section id="color-palette">
    <h5 class="demo-title"><VdIcon name="palette" />Color Palette</h5>
    <p class="vd-mb-8">
      <code class="vd-code">@vanduo-oss/vd3</code> ships with Vanduo&rsquo;s
      first-party <strong>Fibonacci (golden-angle OKLCH)</strong> color system
      out of the box &mdash; zero third-party color licenses bundled. External
      palettes such as <strong>Open Color</strong>, <strong>Radix</strong>, or
      <strong>Catppuccin</strong> can be plugged in via
      <code class="vd-code">paletteOptions</code> and
      <code class="vd-code">[data-palette=&quot;...&quot;]</code> CSS adapters.
    </p>

    <div class="vd-sr-only" aria-live="polite">{{ liveAnnouncement }}</div>

    <!-- Palette Choice Cards -->
    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header cp-card-header-row">
        <div>
          <h6 class="vd-mb-1"><VdIcon name="swatches" /> Active Palette</h6>
          <p class="vd-text-sm vd-text-muted vd-mb-0">
            Select a palette to repaint every scale, semantic surface, and WCAG
            readout live. Click any swatch to copy.
          </p>
        </div>
        <div
          class="vd-d-flex items-center vd-gap-2"
          role="group"
          aria-label="Swatch copy format"
        >
          <span class="vd-text-xs vd-text-muted">Copy:</span>
          <button
            type="button"
            class="vd-btn vd-btn-xs"
            :class="copyMode === 'hex' ? 'vd-btn-primary' : 'vd-btn-outline'"
            @click="copyMode = 'hex'"
          >
            Hex
          </button>
          <button
            type="button"
            class="vd-btn vd-btn-xs"
            :class="copyMode === 'var' ? 'vd-btn-primary' : 'vd-btn-outline'"
            @click="copyMode = 'var'"
          >
            CSS var
          </button>
        </div>
      </div>
      <div class="vd-card-body">
        <fieldset class="cp-palette-fieldset">
          <legend class="vd-sr-only">Choose active color palette</legend>
          <div class="cp-palette-grid">
            <label
              v-for="p in DOCS_PALETTE_OPTIONS"
              :key="p.key"
              class="cp-palette-card"
            >
              <input
                type="radio"
                name="docs-palette"
                class="cp-palette-radio"
                :value="p.key"
                :checked="theme.palette === p.key"
                @change="theme.commitPalette(p.key)"
              />
              <span class="cp-palette-header">
                <strong class="cp-palette-name">{{ p.name }}</strong>
                <span
                  class="vd-badge cp-palette-badge"
                  :class="
                    p.key === 'fibonacci'
                      ? 'vd-badge-primary'
                      : 'vd-badge-secondary'
                  "
                >
                  {{ p.key === "fibonacci" ? "Built-in" : "Adapter" }}
                </span>
              </span>
              <span class="vd-text-muted cp-palette-desc">
                {{ p.description }}
              </span>
              <span class="cp-palette-dots" aria-hidden="true">
                <span
                  v-for="(dot, idx) in paletteSwatches[p.key] ?? []"
                  :key="idx"
                  class="cp-palette-dot"
                  :style="{ background: dot }"
                />
              </span>
            </label>
          </div>
        </fieldset>
      </div>
    </div>

    <!-- Semantic Surfaces: Light & Dark -->
    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6>Semantic surfaces &mdash; light &amp; dark</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-6">
          The scales below react to the active palette (<code>{{
            theme.palette
          }}</code
          >). The <strong>semantic</strong> tokens (<code>--vd-bg-*</code>,
          <code>--vd-text-*</code>, <code>--vd-border-color</code>,
          <code>--vd-color-*</code>) remap automatically per theme:
        </p>
        <div class="cp-surfaces-grid">
          <div
            v-for="mode in ['light', 'dark'] as const"
            :key="mode"
            :data-theme="mode"
            class="cp-surface-sample"
          >
            <p
              class="vd-text-sm vd-text-muted vd-mb-2 vd-d-flex items-center vd-gap-1"
            >
              <VdIcon :name="mode === 'light' ? 'sun' : 'moon'" size="sm" />
              {{ mode === "light" ? "Light" : "Dark" }}
            </p>
            <div class="cp-surface-frame">
              <div class="cp-surface-row cp-surface-sec">
                <code>--vd-bg-secondary</code>
              </div>
              <div class="cp-surface-row cp-surface-tert">
                <code>--vd-bg-tertiary</code>
              </div>
              <div class="cp-surface-row cp-surface-prim">
                <code>--vd-color-primary</code>
              </div>
              <div class="cp-surface-row cp-surface-accent">
                <code>--vd-color-secondary</code>
              </div>
              <p class="vd-text-xs vd-text-muted vd-mb-0 vd-mt-2">
                Body copy &amp; <code>--vd-text-muted</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contrast & Accessibility Callout -->
    <div class="vd-alert vd-alert-info vd-mb-8" role="note">
      <VdIcon name="info" />
      <div>
        <strong>Contrast &amp; accessibility:</strong> The <code>★</code> marks
        each family&rsquo;s canonical main shade. Live <code>AA</code> /
        <code>AAA</code> pills show WCAG text contrast against the auto-selected
        foreground. Hold <kbd>Shift</kbd> while clicking any swatch to flip
        between Hex and CSS variable copy mode.
      </div>
    </div>

    <!-- Core Color Collections -->
    <div class="cp-collections-grid vd-mb-8">
      <article
        v-for="fam in families"
        :key="fam.title"
        class="vd-card demo-card cp-scale-card"
      >
        <header class="vd-card-header">
          <h6>{{ fam.title }}</h6>
        </header>
        <p class="cp-scale-subtitle vd-text-sm vd-text-muted">
          {{ fam.subtitle }}
        </p>
        <div class="color-scale">
          <button
            v-for="s in fam.scale"
            :key="s.name"
            type="button"
            class="color-swatch"
            :style="swatchStyle(s)"
            :title="contrastTitle(s)"
            @click="copyToken(s.varName, s.hex, $event)"
          >
            <span class="color-swatch-name">
              {{ s.name }}{{ s.star ? " ★" : "" }}
            </span>
            <span class="color-swatch-wcag">{{ wcagOf(s) }}</span>
            <span class="color-swatch-hex">
              {{ copiedKey === s.varName ? "Copied ✓" : s.hex }}
            </span>
          </button>
        </div>
      </article>
    </div>

    <!-- Golden Accent Track -->
    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6>Golden-Angle Accent Track (--vd-golden-1..8)</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-4">
          Eight harmonics placed at
          <code class="vd-code">137.508°</code> increments around the OKLCH
          wheel, chroma-scaled by <code class="vd-code">φ = 1.618</code>.
          Available natively via <code class="vd-code">--vd-golden-1..8</code>.
        </p>
        <div class="cp-golden-grid">
          <button
            v-for="g in golden"
            :key="g.name"
            type="button"
            class="cp-tile-btn"
            :style="{ background: g.varRef, color: g.fg }"
            @click="copyToken(g.varName, g.hex, $event)"
          >
            <strong>{{ g.name }}</strong>
            <code>{{ copiedKey === g.varName ? "Copied ✓" : g.hex }}</code>
          </button>
        </div>
      </div>
    </div>

    <!-- Extended 23 Chromatic Hues -->
    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6>Extended 23 Chromatic Hues (Step 5)</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-4">
          Every <code class="vd-code">data-primary</code> hue renders at step 5
          for the active palette (<code>{{ theme.palette }}</code
          >). Click any hue to copy its active value.
        </p>
        <div class="cp-hues-grid">
          <button
            v-for="h in hues"
            :key="h.label"
            type="button"
            class="cp-tile-btn cp-hue-btn"
            :style="{ background: h.varRef, color: h.fg }"
            @click="copyToken(h.varName, h.hex, $event)"
          >
            <strong>{{ h.label }}</strong>
            <code>{{ copiedKey === h.varName ? "Copied ✓" : h.hex }}</code>
          </button>
        </div>
      </div>
    </div>

    <!-- Usage Guide -->
    <div class="cp-usage-grid vd-mb-8">
      <div class="vd-card demo-card">
        <div class="vd-card-header">
          <h6>CSS Variable Usage</h6>
        </div>
        <div class="vd-card-body">
          <DocCodeSnippet :css="cssUsage" />
        </div>
      </div>

      <div class="vd-card demo-card">
        <div class="vd-card-header">
          <h6>Plugging in External Palettes</h6>
        </div>
        <div class="vd-card-body">
          <p class="vd-mb-3">
            Register external CSS adapters via
            <code class="vd-code">paletteOptions</code> in your app bootstrap:
          </p>
          <DocCodeSnippet :js="palettePluginSnippet" />
        </div>
      </div>
    </div>

    <!-- Attribution -->
    <div class="vd-card demo-card">
      <div class="vd-card-body vd-text-center">
        <p class="vd-text-muted vd-mb-0">
          <VdIcon name="palette" style="color: var(--vd-color-primary)" />
          Default palette: first-party <strong>Fibonacci (OKLCH)</strong> by
          <code>@vanduo-oss/vd3</code> &middot; Docs adapters: Open Color (MIT),
          Radix Colors (MIT), Catppuccin (MIT). See
          <RouterLink to="/core/golden-ratio">Golden Ratio</RouterLink> for the
          proportional math.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cp-card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.cp-palette-fieldset {
  border: 0;
  margin: 0;
  padding: 0;
}

.cp-palette-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 1rem;
}

.cp-palette-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding: 1.15rem 1.25rem;
  border-radius: var(--vd-radius-fib-8, 0.75rem);
  border: 2px solid var(--vd-border-color);
  background: var(--vd-bg-secondary);
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    box-shadow 0.16s ease;
}

.cp-palette-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.cp-palette-name {
  font-size: 1rem;
  font-weight: var(--vd-font-weight-semibold);
  line-height: 1.25;
}

.cp-palette-badge {
  flex-shrink: 0;
  font-size: 0.75rem;
  padding: 0.28rem 0.6rem;
}

.cp-palette-card:hover {
  border-color: var(--vd-border-color-dark);
}

.cp-palette-card:has(> .cp-palette-radio:focus-visible) {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: 2px;
}

.cp-palette-card:has(> .cp-palette-radio:checked) {
  border-color: var(--vd-color-primary);
  background: color-mix(
    in oklab,
    var(--vd-color-primary) 8%,
    var(--vd-bg-primary)
  );
  box-shadow: 0 0 0 1px
    color-mix(in oklab, var(--vd-color-primary) 24%, transparent);
}

.cp-palette-radio {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  opacity: 0;
  pointer-events: none;
}

.cp-palette-desc {
  font-size: 0.875rem;
  line-height: 1.45;
}

.cp-palette-dots {
  display: flex;
  gap: 0.45rem;
  margin-top: auto;
  padding-top: 0.35rem;
}

.cp-palette-dot {
  inline-size: 1.1rem;
  block-size: 1.1rem;
  border-radius: 999px;
  border: 1px solid rgb(0 0 0 / 15%);
}

.cp-surfaces-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 1.25rem;
}

.cp-surface-frame {
  background: var(--vd-bg-primary);
  color: var(--vd-text-primary);
  border: 1px solid var(--vd-border-color);
  border-radius: var(--vd-radius-fib-5, 0.5rem);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.cp-surface-row {
  padding: 0.55rem 0.75rem;
  border-radius: var(--vd-radius-fib-3, 0.375rem);
  font-size: var(--vd-font-size-xs);
}

.cp-surface-sec {
  background: var(--vd-bg-secondary);
  color: var(--vd-text-primary);
}

.cp-surface-tert {
  background: var(--vd-bg-tertiary);
  color: var(--vd-text-primary);
}

.cp-surface-prim {
  background: var(--vd-color-primary);
  color: var(--vd-text-on-primary);
}

.cp-surface-accent {
  background: var(--vd-color-secondary);
  color: var(--vd-text-on-status);
}

.cp-collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 1.5rem;
}

.cp-scale-card {
  grid-row: span 3;
  display: grid;
  /* Same-cascade fallback before subgrid */
  grid-template-rows: auto auto 1fr;
  grid-template-rows: subgrid;
  gap: 0;
  overflow: hidden;
  margin-bottom: 0;
}

.cp-scale-subtitle {
  margin: 0;
  padding: 0.75rem 1.25rem 0.85rem;
}

.color-scale {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 1px solid var(--vd-border-color);
}

.color-swatch {
  appearance: none;
  width: 100%;
  border: 0;
  padding: 0.9rem 1rem;
  font-size: var(--vd-font-size-sm);
  font-family: var(--vd-font-family-mono);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  text-align: left;
  forced-color-adjust: none;
  transition: filter 0.14s ease;
}

.color-swatch:hover {
  filter: brightness(0.97);
}

.color-swatch:focus-visible {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: -2px;
}

.color-swatch-name {
  font-weight: var(--vd-font-weight-medium);
  min-width: 0;
}

.color-swatch-wcag {
  font-size: var(--vd-font-size-xs);
  font-weight: var(--vd-font-weight-semibold);
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  border: 1px solid currentColor;
  letter-spacing: 0.02em;
  margin-inline-start: auto;
  flex-shrink: 0;
}

.color-swatch-hex {
  min-width: 5.5ch;
  text-align: right;
  flex-shrink: 0;
}

.cp-golden-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr));
  gap: 0.75rem;
}

.cp-hues-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
  gap: 0.75rem;
}

.cp-tile-btn {
  appearance: none;
  border: 1px solid rgb(0 0 0 / 12%);
  border-radius: var(--vd-radius-fib-5, 0.5rem);
  padding: 0.85rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--vd-font-size-xs);
  cursor: pointer;
  forced-color-adjust: none;
  text-align: left;
  transition:
    transform 0.14s ease,
    filter 0.14s ease;
}

.cp-hue-btn {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.2rem;
}

.cp-tile-btn:hover {
  transform: translateY(-1px);
  filter: brightness(0.97);
}

.cp-tile-btn:focus-visible {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: 2px;
}

.cp-tile-btn code,
.cp-surface-row code {
  color: inherit;
  background: transparent;
  padding: 0;
}

.cp-usage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 1.5rem;
}
</style>
