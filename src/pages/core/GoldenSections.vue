<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import {
  VdButton,
  VdGoldenBento,
  VdGoldenSection,
  VdIcon,
  VdSwitch,
  type GoldenBentoDirection,
  type GoldenSurfaceName,
} from "@vanduo-oss/vd3";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";

const reversed = ref(false);
const parallax = ref(true);
const surface = ref<GoldenSurfaceName>("phi-radial");
const surfaceStep = ref<3 | 5 | 8>(5);
const glassStep = ref<3 | 5 | 8>(3);

const surfaceOptions: { id: GoldenSurfaceName; label: string }[] = [
  { id: "grid", label: "grid" },
  { id: "dots", label: "dots" },
  { id: "mesh", label: "mesh" },
  { id: "noise", label: "noise" },
  { id: "phi-radial", label: "phi-radial" },
  { id: "golden-wave", label: "golden-wave" },
  { id: "fib-lattice", label: "fib-lattice" },
  { id: "spiral", label: "spiral" },
  { id: "caustic", label: "caustic" },
  { id: "none", label: "none" },
];

const steps: (3 | 5 | 8)[] = [3, 5, 8];

const tileCount = ref(5);
const bentoDirection = ref<GoldenBentoDirection>("cw");

const bentoCatalog: {
  eyebrow: string;
  title: string;
  surface: GoldenSurfaceName;
  summary: string;
}[] = [
  {
    eyebrow: "01 · 8×8 anchor",
    title: "Fibonacci Spine",
    surface: "phi-radial",
    summary: "Major 8×8 anchor block on the 13×8 Fibonacci spiral grid.",
  },
  {
    eyebrow: "02 · 5×5 minor",
    title: "Golden Wave",
    surface: "golden-wave",
    summary: "Adjacent 5×5 block paired along the golden turn.",
  },
  {
    eyebrow: "03 · 3×3 block",
    title: "Fib Lattice",
    surface: "fib-lattice",
    summary: "Nested 3×3 subdivision holding density and rhythm.",
  },
  {
    eyebrow: "04 · 2×2 accent",
    title: "Spiral Turn",
    surface: "spiral",
    summary: "Compact 2×2 accent tile.",
  },
  {
    eyebrow: "05 · 1×2 detail",
    title: "Phyllotaxis",
    surface: "phyllotaxis",
    summary: "Inner eye tile of the Fibonacci spiral composition.",
  },
  {
    eyebrow: "06 · 1×1 spark",
    title: "Caustic",
    surface: "caustic",
    summary: "Smallest unit tile anchored at the spiral center.",
  },
];

const visibleBentoTiles = computed(() =>
  bentoCatalog.slice(0, tileCount.value),
);

const rowRecipeVue = `<script setup lang="ts">
import { VdButton, VdGoldenSection } from "@vanduo-oss/vd3";
<\/script>

<template>
  <VdGoldenSection
    eyebrow="01 · ARCHITECTURE"
    title="Built on the Fibonacci Spine"
    surface="phi-radial"
    :surface-step="5"
    :glass-step="3"
    :parallax="true"
  >
    <template #lead>
      Responsive 1 : 1.618 split pairing narrative copy with a live surface panel.
    </template>
    <p>Every padding, shadow, and column ratio steps cleanly along Fibonacci numbers.</p>
    <template #actions>
      <VdButton>Explore Tokens</VdButton>
    </template>
    <template #aside>
      <div class="vd-p-6">Live preview panel content goes here.</div>
    </template>
  </VdGoldenSection>
</template>`;

const tileRecipeVue = `<script setup lang="ts">
import { VdGoldenSection } from "@vanduo-oss/vd3";
<\/script>

<template>
  <div class="vd-row vd-g-4">
    <div class="vd-col-md-4">
      <VdGoldenSection
        variant="tile"
        orientation="landscape"
        surface="golden-wave"
        eyebrow="1.618 : 1"
        title="Landscape Tile"
      >
        <p>Default golden rectangle for widescreen feature summaries.</p>
      </VdGoldenSection>
    </div>
    <div class="vd-col-md-4">
      <VdGoldenSection
        variant="tile"
        orientation="portrait"
        surface="spiral"
        eyebrow="1 : 1.618"
        title="Portrait Tile"
      >
        <p>Vertical golden card tuned for tall visuals and mobile stacks.</p>
      </VdGoldenSection>
    </div>
    <div class="vd-col-md-4">
      <VdGoldenSection
        variant="tile"
        aspect="square"
        surface="caustic"
        eyebrow="1 : 1"
        title="Square Tile"
      >
        <p>Equal aspect tile that overrides orientation to hold 1:1 symmetry.</p>
      </VdGoldenSection>
    </div>
  </div>
</template>`;

const bentoRecipeVue = `<script setup lang="ts">
import { VdGoldenBento, VdGoldenSection } from "@vanduo-oss/vd3";
<\/script>

<template>
  <VdGoldenBento direction="cw" as="section" label="Feature spiral">
    <VdGoldenSection variant="tile" surface="phi-radial" title="8×8 Anchor">
      <p>Lead capability block.</p>
    </VdGoldenSection>
    <VdGoldenSection variant="tile" surface="golden-wave" title="5×5 Companion">
      <p>Secondary surface block.</p>
    </VdGoldenSection>
    <VdGoldenSection variant="tile" surface="fib-lattice" title="3×3 Detail">
      <p>Focused token breakdown.</p>
    </VdGoldenSection>
    <VdGoldenSection variant="tile" surface="caustic" title="2×2 Signal">
      <p>Compact KPI or live status.</p>
    </VdGoldenSection>
  </VdGoldenBento>
</template>`;
</script>

<template>
  <div id="golden-sections-docs" class="vd-container">
    <header class="docs-page-header">
      <h1><VdIcon name="grid-four" /> Golden Sections &amp; Bento</h1>
      <p class="vd-lead vd-text-muted">
        First-party Vue recipes for <code>1 : 1.618</code> narrative rows,
        landscape/portrait/square golden tiles, and 13×8 Fibonacci spiral bento
        mosaics over Seemore Glass and surface shaders.
      </p>
      <div class="vd-d-flex vd-flex-wrap vd-gap-2 vd-mt-3">
        <RouterLink
          to="/core/golden-ratio"
          class="vd-btn vd-btn-sm vd-btn-outline"
        >
          <VdIcon name="shapes" /> Golden Ratio Spine
        </RouterLink>
        <RouterLink
          to="/effects/surfaces"
          class="vd-btn vd-btn-sm vd-btn-outline"
        >
          <VdIcon name="layers" /> Surface Effects
        </RouterLink>
        <RouterLink to="/effects/glass" class="vd-btn vd-btn-sm vd-btn-outline">
          <VdIcon name="sparkle" /> Seemore Glass
        </RouterLink>
      </div>
    </header>

    <section class="vd-mt-6">
      <h2>
        <VdIcon name="rows" /> Interactive Row Recipe
        (<code>variant="row"</code>)
      </h2>
      <p class="vd-text-muted">
        Pair an editorial column and an interactive <code>#aside</code> panel in
        a <code>1 : 1.618</code> split. Toggle column reversal, backdrop
        surface, glass step, and scroll parallax live below.
      </p>

      <div class="vd-card vd-p-4 vd-mt-3 vd-mb-4">
        <div class="vd-d-flex vd-flex-wrap vd-align-items-center vd-gap-4">
          <div class="vd-d-flex vd-align-items-center vd-gap-2">
            <VdSwitch v-model="reversed" aria-label="Reverse row columns" />
            <span
              ><code>:reversed="{{ reversed }}"</code></span
            >
          </div>
          <div class="vd-d-flex vd-align-items-center vd-gap-2">
            <VdSwitch v-model="parallax" aria-label="Toggle surface parallax" />
            <span
              ><code>:parallax="{{ parallax }}"</code></span
            >
          </div>
          <div class="vd-d-flex vd-flex-wrap vd-align-items-center vd-gap-2">
            <span class="vd-text-sm vd-text-muted">Surface step:</span>
            <VdButton
              v-for="step in steps"
              :key="`s-${step}`"
              size="sm"
              variant="primary"
              :outline="surfaceStep !== step"
              @click="surfaceStep = step"
            >
              {{ step }}
            </VdButton>
          </div>
          <div class="vd-d-flex vd-flex-wrap vd-align-items-center vd-gap-2">
            <span class="vd-text-sm vd-text-muted">Glass step:</span>
            <VdButton
              v-for="step in steps"
              :key="`g-${step}`"
              size="sm"
              variant="primary"
              :outline="glassStep !== step"
              @click="glassStep = step"
            >
              {{ step }}
            </VdButton>
          </div>
        </div>

        <div
          class="vd-d-flex vd-flex-wrap vd-align-items-center vd-gap-2 vd-mt-3"
        >
          <span class="vd-text-sm vd-text-muted">Backdrop surface:</span>
          <VdButton
            v-for="opt in surfaceOptions"
            :key="opt.id"
            size="sm"
            variant="primary"
            :outline="surface !== opt.id"
            @click="surface = opt.id"
          >
            {{ opt.label }}
          </VdButton>
        </div>
      </div>

      <VdGoldenSection
        eyebrow="01 · RECIPE PREVIEW"
        title="Configurable Golden Stage"
        :variant="'row'"
        :reversed="reversed"
        :surface="surface"
        :surface-step="surfaceStep"
        :glass-step="glassStep"
        :parallax="parallax"
        as="div"
      >
        <template #lead>
          Built-in <code>1 : 1.618</code> container splitting copy on the minor
          track and visuals in <code>#aside</code>.
        </template>
        <p>
          Collapses cleanly to a single column below <code>992px</code> and
          drops glass backdrop overhead gracefully under
          <code>prefers-reduced-motion: reduce</code>.
        </p>
        <template #actions>
          <RouterLink to="/core/golden-ratio" class="vd-btn vd-btn-primary">
            Read Tokens <VdIcon name="arrow-right" />
          </RouterLink>
        </template>
        <template #aside>
          <div class="gs-aside-preview">
            <div class="gs-aside-header">
              <strong>Live Configuration</strong>
              <code class="gs-surface-badge">{{ surface }}</code>
            </div>
            <div class="gs-aside-grid">
              <div class="gs-stat-card">
                <div class="gs-stat-label">Split Ratio</div>
                <div class="gs-stat-value">1 : 1.618 (φ)</div>
              </div>
              <div class="gs-stat-card">
                <div class="gs-stat-label">Glass / Surface</div>
                <div class="gs-stat-value">
                  step {{ glassStep }} / step {{ surfaceStep }}
                </div>
              </div>
            </div>
          </div>
        </template>
      </VdGoldenSection>

      <DocCodeSnippet
        class="vd-mt-4"
        :vue="rowRecipeVue"
        toggle-label="Show Row Recipe"
        expanded-label="Hide Row Recipe"
      />
    </section>

    <section class="vd-mt-8">
      <h2>
        <VdIcon name="squares-four" /> Golden Tiles
        (<code>variant="tile"</code>)
      </h2>
      <p class="vd-text-muted">
        Choose <code>orientation="landscape"</code> (<code>1.618 : 1</code>),
        <code>orientation="portrait"</code> (<code>1 : 1.618</code>), or
        <code>aspect="square"</code> (<code>1 : 1</code>).
      </p>

      <div class="vd-row vd-g-4 vd-mt-3">
        <div class="vd-col-md-4">
          <VdGoldenSection
            variant="tile"
            orientation="landscape"
            surface="golden-wave"
            eyebrow="aspect: golden · landscape"
            title="1.618 : 1 Landscape"
            as="article"
          >
            <p>Wide golden card for horizontal summaries.</p>
          </VdGoldenSection>
        </div>
        <div class="vd-col-md-4">
          <VdGoldenSection
            variant="tile"
            orientation="portrait"
            surface="spiral"
            eyebrow="aspect: golden · portrait"
            title="1 : 1.618 Portrait"
            as="article"
          >
            <p>
              Tall golden card proportion suited for feature cards or stacked
              mobile rails.
            </p>
          </VdGoldenSection>
        </div>
        <div class="vd-col-md-4">
          <VdGoldenSection
            variant="tile"
            aspect="square"
            surface="caustic"
            eyebrow="aspect: square"
            title="1 : 1 Square"
            as="article"
          >
            <p>
              Locks to <code>1 / 1</code> aspect ratio regardless of
              <code>orientation</code>.
            </p>
          </VdGoldenSection>
        </div>
      </div>

      <DocCodeSnippet
        class="vd-mt-4"
        :vue="tileRecipeVue"
        toggle-label="Show Tile Recipe"
        expanded-label="Hide Tile Recipe"
      />
    </section>

    <section class="vd-mt-8">
      <h2>
        <VdIcon name="layers" /> Fibonacci Spiral Bento
        (<code>VdGoldenBento</code>)
      </h2>
      <p class="vd-text-muted">
        Places 1 to 6 tiles on a <code>13 × 8</code> Fibonacci spiral mosaic.
        Flip between clockwise (<code>cw</code>) and counter-clockwise
        (<code>ccw</code>) turns without touching grid markup.
      </p>

      <div
        class="vd-d-flex vd-flex-wrap vd-align-items-center vd-gap-4 vd-mt-3 vd-mb-4"
      >
        <div class="vd-d-flex vd-align-items-center vd-gap-2">
          <span class="vd-text-sm vd-text-muted">Tiles:</span>
          <VdButton
            v-for="n in [2, 3, 4, 5, 6]"
            :key="n"
            size="sm"
            variant="primary"
            :outline="tileCount !== n"
            @click="tileCount = n"
          >
            {{ n }}
          </VdButton>
        </div>
        <div class="vd-d-flex vd-align-items-center vd-gap-2">
          <span class="vd-text-sm vd-text-muted">Direction:</span>
          <VdButton
            size="sm"
            variant="primary"
            :outline="bentoDirection !== 'cw'"
            @click="bentoDirection = 'cw'"
          >
            cw
          </VdButton>
          <VdButton
            size="sm"
            variant="primary"
            :outline="bentoDirection !== 'ccw'"
            @click="bentoDirection = 'ccw'"
          >
            ccw
          </VdButton>
        </div>
      </div>

      <VdGoldenBento
        :direction="bentoDirection"
        :count="tileCount"
        as="div"
        label="Interactive Fibonacci spiral bento demo"
      >
        <VdGoldenSection
          v-for="tile in visibleBentoTiles"
          :key="tile.title"
          variant="tile"
          :surface="tile.surface"
          :eyebrow="tile.eyebrow"
          :title="tile.title"
          as="article"
        >
          <p>{{ tile.summary }}</p>
        </VdGoldenSection>
      </VdGoldenBento>

      <DocCodeSnippet
        class="vd-mt-4"
        :vue="bentoRecipeVue"
        toggle-label="Show Bento Recipe"
        expanded-label="Hide Bento Recipe"
      />
    </section>

    <section class="vd-mt-8 vd-mb-8">
      <h2><VdIcon name="code" /> API Reference</h2>

      <h3 class="vd-mt-4"><code>VdGoldenSection</code> Props</h3>
      <div class="vd-table-responsive">
        <table class="vd-table vd-table-bordered">
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Default</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>variant</code></td>
              <td><code>"row" | "tile"</code></td>
              <td><code>"row"</code></td>
              <td>Editorial 1:1.618 split vs standalone card tile.</td>
            </tr>
            <tr>
              <td><code>reversed</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>
                Places <code>#aside</code> first in <code>row</code> mode.
              </td>
            </tr>
            <tr>
              <td><code>orientation</code></td>
              <td><code>"landscape" | "portrait"</code></td>
              <td><code>"landscape"</code></td>
              <td>Golden orientation in <code>tile</code> mode.</td>
            </tr>
            <tr>
              <td><code>aspect</code></td>
              <td><code>"golden" | "square"</code></td>
              <td><code>"golden"</code></td>
              <td>Square forces 1:1 aspect ratio.</td>
            </tr>
            <tr>
              <td><code>surface</code></td>
              <td><code>GoldenSurfaceName</code></td>
              <td><code>"grid"</code></td>
              <td>Any of the 14 surface effects or <code>"none"</code>.</td>
            </tr>
            <tr>
              <td><code>surfaceStep</code></td>
              <td><code>3 | 5 | 8</code></td>
              <td><code>5</code></td>
              <td>Surface intensity step class.</td>
            </tr>
            <tr>
              <td><code>glassStep</code></td>
              <td><code>3 | 5 | 8</code></td>
              <td><code>3</code></td>
              <td>Seemore Glass frost elevation on inner panels.</td>
            </tr>
            <tr>
              <td><code>parallax</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>
                Enables <code>useParallax</code> (skipped under reduced motion).
              </td>
            </tr>
            <tr>
              <td>
                <code>eyebrow</code>, <code>title</code>, <code>tag</code>,
                <code>as</code>
              </td>
              <td><code>string</code> / tag name</td>
              <td><code>"section"</code></td>
              <td>
                Semantic wrapper &amp; accessible
                <code>aria-labelledby</code> hook.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="vd-mt-6"><code>VdGoldenBento</code> Props</h3>
      <div class="vd-table-responsive">
        <table class="vd-table vd-table-bordered">
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Default</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>direction</code></td>
              <td><code>"cw" | "ccw"</code></td>
              <td><code>"cw"</code></td>
              <td>Clockwise or counter-clockwise 13×8 Fibonacci spiral.</td>
            </tr>
            <tr>
              <td><code>count</code></td>
              <td><code>number</code></td>
              <td>Auto (1..6)</td>
              <td>Optional override for direct child tile count.</td>
            </tr>
            <tr>
              <td><code>as</code></td>
              <td>Tag name</td>
              <td><code>"div"</code></td>
              <td>Wrapper element tag.</td>
            </tr>
            <tr>
              <td><code>label</code></td>
              <td><code>string</code></td>
              <td>—</td>
              <td>Sets <code>aria-label</code> on the bento grid.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.gs-aside-preview {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.gs-aside-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.gs-surface-badge {
  font-family: var(--vd-font-family-mono);
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.18rem 0.55rem;
  border-radius: var(--vd-radius-fib-3, 4px);
  border: 1px solid var(--vd-border-color);
  background-color: var(--vd-bg-secondary);
  color: var(--vd-color-primary);
}

.gs-aside-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.gs-stat-card {
  padding: 0.85rem 1rem;
  border-radius: var(--vd-radius-fib-5, 0.5rem);
  border: 1px solid var(--vd-border-color);
  background-color: var(--vd-bg-secondary);
}

.gs-stat-label {
  font-size: 0.75rem;
  color: var(--vd-text-secondary);
  margin-bottom: 0.25rem;
}

.gs-stat-value {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--vd-text-primary);
}

@media (max-width: 600px) {
  .gs-aside-grid {
    grid-template-columns: 1fr;
  }
}
</style>
