<script setup lang="ts">
import { computed, ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { DOCS_ICON_PACKS } from "@/shell/icons/iconPacks";
import { useIconPack, useTooltips, VdIcon } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useTooltips(root);

const { activePackKey, setIconPack } = useIconPack();

type PreviewSize = "sm" | "md" | "lg";
type PreviewWeight = "regular" | "filled" | "bold";

const query = ref("");
const previewSize = ref<PreviewSize>("lg");
const previewWeight = ref<PreviewWeight>("regular");
const copiedName = ref<string | null>(null);
const liveAnnouncement = ref("");
let copyTimer: ReturnType<typeof setTimeout> | null = null;

const packSources: Record<string, { badge: string; pkg: string }> = {
  phosphor: { badge: "Default", pkg: "@phosphor-icons/web" },
  lucide: { badge: "Iconify", pkg: "@iconify-json/lucide" },
  "material-symbols": {
    badge: "Iconify",
    pkg: "@iconify-json/material-symbols",
  },
  heroicons: { badge: "Iconify", pkg: "@iconify-json/heroicons" },
  tabler: { badge: "Iconify", pkg: "@iconify-json/tabler" },
};

const previewGlyphs = ["home", "search", "sparkles", "sun", "heart", "rocket"];

interface SampleIcon {
  name: string;
  tags: string;
  color?: string;
}

const sampleIcons: SampleIcon[] = [
  { name: "home", tags: "house navigation main" },
  { name: "user", tags: "account profile person" },
  { name: "gear", tags: "settings preferences cog" },
  { name: "bell", tags: "notifications alerts alarm" },
  { name: "envelope", tags: "mail message inbox" },
  { name: "search", tags: "find magnifying glass" },
  { name: "download", tags: "save export arrow" },
  { name: "upload", tags: "import share arrow" },
  { name: "trash", tags: "delete remove bin" },
  { name: "pencil", tags: "edit write compose" },
  { name: "heart", tags: "like favorite love", color: "var(--vd-color-error)" },
  {
    name: "star",
    tags: "bookmark rating favorite",
    color: "var(--vd-color-warning)",
  },
  {
    name: "check-circle",
    tags: "success done ok",
    color: "var(--vd-color-success)",
  },
  {
    name: "warning",
    tags: "caution alert triangle",
    color: "var(--vd-color-warning)",
  },
  {
    name: "error",
    tags: "danger close cancel",
    color: "var(--vd-color-error)",
  },
  { name: "info", tags: "help details notice", color: "var(--vd-color-info)" },
  { name: "palette", tags: "color theme paint" },
  { name: "swatches", tags: "colors customizer theme" },
  { name: "sparkles", tags: "magic ai effects" },
  { name: "sun", tags: "light mode theme day" },
  { name: "moon", tags: "dark mode theme night" },
  { name: "rocket", tags: "launch deploy start" },
  { name: "code", tags: "developer snippet html" },
  { name: "copy", tags: "clipboard duplicate" },
];

const filteredIcons = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return sampleIcons;
  return sampleIcons.filter(
    (item) => item.name.includes(q) || item.tags.toLowerCase().includes(q),
  );
});

const snippetFor = (name: string): string => {
  const attrs = [`name="${name}"`];
  if (previewWeight.value === "filled") attrs.push("filled");
  if (previewWeight.value === "bold") attrs.push("bold");
  if (previewSize.value !== "md") attrs.push(`size="${previewSize.value}"`);
  return `<VdIcon ${attrs.join(" ")} />`;
};

const copyIconSnippet = async (name: string): Promise<void> => {
  const code = snippetFor(name);
  copiedName.value = name;
  liveAnnouncement.value = `Copied ${code} to clipboard`;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copiedName.value = null;
  }, 1400);

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* ignore clipboard permission denial */
    }
  }
};

const vue3Usage = `<script setup lang="ts">
import { VdIcon } from "@vanduo-oss/vd3";
<\/script>

<template>
  <!-- Renders built-in Vanduo SVG by default, or active iconPackOptions adapter -->
  <VdIcon name="rocket" />
  <VdIcon name="heart" filled size="lg" />
</template>`;

const adapterUsage = `import { createApp } from "vue";
import { VanduoVue, BUILTIN_ICON_PACK, type IconPackDef } from "@vanduo-oss/vd3";

const lucidePack: IconPackDef = {
  key: "lucide",
  name: "Lucide",
  resolve: (name) => ({
    svg: { viewBox: "0 0 24 24", body: lookupLucide(name), fill: "none", stroke: "none" },
  }),
};

app.use(VanduoVue, {
  iconPackOptions: [BUILTIN_ICON_PACK, lucidePack],
  defaultIconPack: "lucide",
});`;

const a11yHtml = `<!-- Decorative: visible label names the button; VdIcon sets aria-hidden="true" -->
<button type="button" class="vd-btn vd-btn-primary">
  <VdIcon name="download" /> Download
</button>

<!-- Icon-only: always provide an accessible name on the control -->
<button type="button" class="vd-btn" aria-label="Close dialog">
  <VdIcon name="close" />
</button>`;

const vue3Api: [string, string][] = [
  [
    ":name",
    'Semantic icon key (e.g. "rocket", "search", "close") or pack-native name.',
  ],
  [":filled", "Request filled variant when supported by the active pack."],
  [":bold", "Request bold stroke/weight variant when supported."],
  [":size", "sm | md | lg (default md)."],
  [":pack", "Optional pack key override for side-by-side previews."],
];
</script>

<template>
  <section id="icons" ref="root">
    <h5 class="demo-title"><VdIcon name="images" />Icons</h5>
    <p class="vd-mb-8">
      <code class="vd-code">@vanduo-oss/vd3</code> bundles
      <strong>zero third-party icon fonts</strong>. Component chrome ships with
      minimal, first-party Vanduo inline SVGs out of the box, while
      <code class="vd-code">&lt;VdIcon&gt;</code> and
      <code class="vd-code">useIconPack()</code> let apps plug in any icon
      library (<code class="vd-code">Phosphor</code>,
      <code class="vd-code">Lucide</code>,
      <code class="vd-code">Material Symbols</code>,
      <code class="vd-code">Heroicons</code>,
      <code class="vd-code">Tabler</code>) and switch packs live.
    </p>

    <div class="vd-sr-only" aria-live="polite">{{ liveAnnouncement }}</div>

    <!-- Interactive Pack Choice Cards -->
    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6>Live Icon Packs</h6>
        <p class="vd-text-sm vd-text-muted vd-mb-0">
          Select a pack to switch every
          <code class="vd-code">&lt;VdIcon&gt;</code>
          across the docs shell, components, and explorer below.
        </p>
      </div>
      <div class="vd-card-body">
        <fieldset class="icons-pack-fieldset">
          <legend class="vd-sr-only">Choose active icon pack</legend>
          <div class="icons-packs-grid">
            <label
              v-for="pack in DOCS_ICON_PACKS"
              :key="pack.key"
              class="icons-pack-card"
            >
              <input
                type="radio"
                name="docs-icon-pack"
                class="icons-pack-radio"
                :value="pack.key"
                :checked="activePackKey === pack.key"
                @change="setIconPack(pack.key)"
              />
              <span class="icons-pack-header">
                <strong class="icons-pack-name">{{ pack.name }}</strong>
                <span
                  class="vd-badge icons-pack-badge"
                  :class="
                    pack.key === 'phosphor'
                      ? 'vd-badge-primary'
                      : 'vd-badge-secondary'
                  "
                >
                  {{ packSources[pack.key]?.badge ?? pack.key }}
                </span>
              </span>
              <span class="icons-pack-specimens" aria-hidden="true">
                <VdIcon
                  v-for="g in previewGlyphs"
                  :key="g"
                  :name="g"
                  :pack="pack.key"
                />
              </span>
              <span class="vd-text-xs vd-text-muted icons-pack-pkg">
                {{ packSources[pack.key]?.pkg ?? pack.key }}
              </span>
            </label>
          </div>
        </fieldset>
      </div>
    </div>

    <!-- Interactive Icon Explorer -->
    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header icons-explorer-header">
        <div>
          <h6 class="vd-mb-1">Semantic Icon Explorer</h6>
          <p class="vd-text-sm vd-text-muted vd-mb-0">
            Click any icon to copy its
            <code class="vd-code">&lt;VdIcon /&gt;</code> markup. Active pack:
            <strong>{{ activePackKey }}</strong>.
          </p>
        </div>
        <div class="icons-explorer-controls">
          <input
            v-model="query"
            type="search"
            class="vd-input vd-input-sm icons-search-input"
            placeholder="Filter icons..."
            aria-label="Filter semantic icons"
          />
          <div
            class="vd-d-flex items-center vd-gap-1"
            role="group"
            aria-label="Icon size"
          >
            <button
              v-for="sz in ['sm', 'md', 'lg'] as const"
              :key="sz"
              type="button"
              class="vd-btn vd-btn-xs"
              :class="previewSize === sz ? 'vd-btn-primary' : 'vd-btn-outline'"
              @click="previewSize = sz"
            >
              {{ sz.toUpperCase() }}
            </button>
          </div>
          <div
            class="vd-d-flex items-center vd-gap-1"
            role="group"
            aria-label="Icon weight"
          >
            <button
              v-for="w in ['regular', 'filled', 'bold'] as const"
              :key="w"
              type="button"
              class="vd-btn vd-btn-xs"
              :class="previewWeight === w ? 'vd-btn-primary' : 'vd-btn-outline'"
              @click="previewWeight = w"
            >
              {{ w[0].toUpperCase() + w.slice(1) }}
            </button>
          </div>
        </div>
      </div>
      <div class="vd-card-body">
        <div v-if="filteredIcons.length" class="icons-sample-grid">
          <button
            v-for="item in filteredIcons"
            :key="item.name"
            type="button"
            class="icons-sample-tile"
            :title="`Copy ${snippetFor(item.name)}`"
            @click="copyIconSnippet(item.name)"
          >
            <span class="icons-sample-glyph">
              <VdIcon
                :name="item.name"
                :filled="previewWeight === 'filled'"
                :bold="previewWeight === 'bold'"
                :size="previewSize"
                :style="item.color ? { color: item.color } : undefined"
              />
            </span>
            <span class="icons-sample-label">
              {{ copiedName === item.name ? "Copied ✓" : item.name }}
            </span>
          </button>
        </div>
        <p v-else class="vd-text-sm vd-text-muted vd-mb-0">
          No semantic icons match <code>{{ query }}</code>.
        </p>
      </div>
    </div>

    <!-- Usage, Adapter API & Accessibility -->
    <div class="vd-card demo-card">
      <div class="vd-card-header">
        <h6>Usage, Adapter API &amp; Accessibility</h6>
      </div>
      <div class="vd-card-body">
        <DocCodeSnippet :vue="vue3Usage" :js="adapterUsage" :html="a11yHtml" />
        <div class="vd-table-responsive vd-mt-6">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Prop</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="[prop, desc] in vue3Api" :key="prop">
                <td>
                  <code class="vd-code">{{ prop }}</code>
                </td>
                <td>{{ desc }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.icons-pack-fieldset {
  border: 0;
  margin: 0;
  padding: 0;
}

.icons-packs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 1rem;
}

.icons-pack-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.1rem 1.25rem;
  border-radius: var(--vd-radius-fib-8, 0.75rem);
  border: 2px solid var(--vd-border-color);
  background: var(--vd-bg-secondary);
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    box-shadow 0.16s ease;
}

.icons-pack-card:hover {
  border-color: var(--vd-border-color-dark);
}

.icons-pack-card:has(> .icons-pack-radio:focus-visible) {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: 2px;
}

.icons-pack-card:has(> .icons-pack-radio:checked) {
  border-color: var(--vd-color-primary);
  background: color-mix(
    in oklab,
    var(--vd-color-primary) 8%,
    var(--vd-bg-primary)
  );
  box-shadow: 0 0 0 1px
    color-mix(in oklab, var(--vd-color-primary) 24%, transparent);
}

.icons-pack-radio {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  opacity: 0;
  pointer-events: none;
}

.icons-pack-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.icons-pack-name {
  font-size: 1rem;
  font-weight: var(--vd-font-weight-semibold);
  line-height: 1.25;
}

.icons-pack-badge {
  flex-shrink: 0;
  font-size: 0.75rem;
  padding: 0.28rem 0.6rem;
}

.icons-pack-specimens {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--vd-text-primary);
}

.icons-pack-pkg {
  font-family: var(--vd-font-family-mono);
  margin-top: auto;
}

.icons-explorer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.icons-explorer-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.icons-search-input {
  inline-size: 12rem;
}

.icons-sample-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(116px, 1fr));
  gap: 0.75rem;
}

.icons-sample-tile {
  appearance: none;
  border: 1px solid var(--vd-border-color);
  border-radius: var(--vd-radius-fib-5, 0.5rem);
  background: var(--vd-bg-primary);
  color: var(--vd-text-primary);
  padding: 1rem 0.65rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  cursor: pointer;
  transition:
    border-color 0.14s ease,
    background-color 0.14s ease,
    transform 0.14s ease;
}

.icons-sample-tile:hover {
  border-color: var(--vd-color-primary);
  background: color-mix(
    in oklab,
    var(--vd-color-primary) 5%,
    var(--vd-bg-primary)
  );
  transform: translateY(-1px);
}

.icons-sample-tile:focus-visible {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: 2px;
}

.icons-sample-glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: 2rem;
  font-size: 1.35rem;
}

.icons-sample-label {
  font-size: var(--vd-font-size-xs);
  font-family: var(--vd-font-family-mono);
  color: var(--vd-text-muted);
  text-align: center;
  word-break: break-word;
}
</style>
