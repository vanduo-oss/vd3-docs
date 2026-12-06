<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useGrid, VdIcon } from "@vanduo-oss/vd3";
import { useActiveBreakpoint } from "@/shell/composables/useActiveBreakpoint";

// Container-scoped grid switcher. `useGrid(containerRef)` flips the
// `.vd-grid-standard` / `.vd-grid-fibonacci` class on this one element, keeps
// `data-layout-mode` + the region `aria-label` in sync, and dispatches a
// `grid:modechange` event. The real VD3 UI grid CSS then lays out each child
// `.vd-row` with Fibonacci proportions — no page-local reimplementation needed.
const gridDemo = ref<HTMLElement | null>(null);
const { mode, toggle } = useGrid(gridDemo);
const breakpoint = useActiveBreakpoint();

const basicsHtml = `<div class="vd-container-responsive">
  <!-- Spans in a row add up to 12 -->
  <div class="vd-row">
    <div class="vd-col-8">Main (8)</div>
    <div class="vd-col-4">Aside (4)</div>
  </div>

  <!-- vd-col-auto shrinks to fit its content -->
  <div class="vd-row">
    <div class="vd-col-auto">Auto</div>
    <div class="vd-col-6">Six</div>
  </div>
</div>`;

const basicsRows: Array<{
  spans: number[];
  tone: "primary" | "info" | "success" | "secondary" | "warning" | "error";
}> = [
  { spans: [12], tone: "primary" },
  { spans: [6, 6], tone: "info" },
  { spans: [4, 4, 4], tone: "success" },
  { spans: [3, 3, 3, 3], tone: "secondary" },
  { spans: [8, 4], tone: "warning" },
  { spans: [2, 8, 2], tone: "error" },
];

const useGridSnippet = `<script setup lang="ts">
import { ref } from "vue";
import { useGrid } from "@vanduo-oss/vd3";

const container = ref<HTMLElement | null>(null);
const { mode, toggle, setMode } = useGrid(container);
<\/script>

<template>
  <button :aria-pressed="mode === 'fibonacci'" @click="toggle">
    {{ mode }} grid
  </button>

  <!-- Rows lay out by column count: 2 → 1:1.618, 3 → 2:3:5, 4 → 1:2:3:5 -->
  <div ref="container">
    <div class="vd-row">
      <div class="vd-col-4">1</div>
      <div class="vd-col-4">2</div>
      <div class="vd-col-4">3</div>
    </div>
  </div>
</template>`;

const setGridSnippet = `import { onUnmounted } from "vue";
import { setGridSystem } from "@vanduo-oss/vd3";

// Bootstrap the whole app in Fibonacci mode — stamps data-grid="fibonacci"
// on <html>. Every .vd-row reflows unless it sits inside .vd-grid-standard.
setGridSystem("fibonacci");

// Back to the 12-column default (removes the attribute).
setGridSystem("standard");

// Not persisted — reset it if the choice is only page-scoped.
onUnmounted(() => setGridSystem("standard"));`;

const breakpointHtml = `<!-- Responsive Grid with 6 Breakpoints -->
<div class="vd-row">
  <div class="vd-col-12 vd-col-sm-6 vd-col-md-4 vd-col-lg-3 vd-col-xl-2 vd-col-2xl-1">
    Column
  </div>
</div>`;

const containersHtml = `<!-- Responsive Containers -->
<div class="vd-container-sm">Fixed from 576px</div>
<div class="vd-container-md">Fixed from 768px</div>
<div class="vd-container-lg">Fixed from 992px</div>
<div class="vd-container-xl">Fixed from 1200px</div>
<div class="vd-container-2xl">Fixed from 1400px</div>`;

const breakpointCols = [
  "primary",
  "primary",
  "primary",
  "primary",
  "secondary",
  "secondary",
  "secondary",
  "secondary",
  "info",
  "info",
  "info",
  "info",
];

// Each named cap sits on the Fibonacci/Lucas sequence, scaled here against
// the 2xl tier (1597px) so the bars below stay visually proportional at any
// viewport width. The live container classes themselves step every smaller
// tier up to the next cap at each breakpoint (at >=1400px all reach 1597px),
// so the bars show each tier's own named cap instead of the live width.
const CONTAINER_2XL = 1597;

const containers = [
  {
    cls: "vd-container-sm",
    bg: "vd-bg-primary",
    px: 521,
    seq: "Lucas",
    from: "576px",
    desc: "fluid below 576px, capped at 521px from 576px, then steps up at each wider breakpoint",
  },
  {
    cls: "vd-container-md",
    bg: "vd-bg-secondary",
    px: 610,
    seq: "Fib",
    from: "768px",
    desc: "fluid below 768px, capped at 610px from 768px, then steps up",
  },
  {
    cls: "vd-container-lg",
    bg: "vd-bg-info",
    px: 987,
    seq: "Fib",
    from: "992px",
    desc: "fluid below 992px, capped at 987px from 992px, then steps up",
  },
  {
    cls: "vd-container-xl",
    bg: "vd-bg-success",
    px: 1364,
    seq: "Lucas",
    from: "1200px",
    desc: "fluid below 1200px, capped at 1364px from 1200px, then steps up",
  },
  {
    cls: "vd-container-2xl",
    bg: "vd-bg-warning",
    px: 1597,
    seq: "Fib",
    from: "1400px",
    desc: "fluid below 1400px, capped at 1597px from 1400px",
  },
].map((c) => ({
  ...c,
  ratio: c.px / CONTAINER_2XL,
}));
</script>

<template>
  <section id="grid-system">
    <h5 class="demo-title"><VdIcon name="grid-four" />Grid System</h5>
    <p class="vd-mb-8">
      A comprehensive 12-column flexbox grid with Fibonacci/Golden Ratio
      proportional layouts, responsive containers, order utilities, and an
      interactive toggle between standard and Fibonacci modes.
    </p>

    <!-- 12-column basics -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>12-column basics</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-5 vd-text-sm vd-text-muted">
              Put a <code>.vd-row</code> inside a container and give each child
              a <code>.vd-col-{1-12}</code> span. Spans in a row add up to 12;
              anything beyond wraps to the next line. Columns carry the
              <code>--vd-grid-gutter</code> (13px) as padding, so style an inner
              element rather than the column itself.
            </p>
            <div class="grid-basics-stack">
              <div v-for="(row, r) in basicsRows" :key="r" class="vd-row">
                <div
                  v-for="(span, c) in row.spans"
                  :key="c"
                  :class="`vd-col-${span}`"
                >
                  <div
                    class="grid-basics-cell"
                    :class="`grid-basics-cell-${row.tone}`"
                  >
                    <code>.vd-col-{{ span }}</code>
                  </div>
                </div>
              </div>
              <div class="vd-row">
                <div class="vd-col-auto">
                  <div class="grid-basics-cell grid-basics-cell-secondary">
                    <code>.vd-col-auto</code>
                  </div>
                </div>
                <div class="vd-col-6">
                  <div class="grid-basics-cell grid-basics-cell-info">
                    <code>.vd-col-6</code>
                  </div>
                </div>
              </div>
            </div>
            <DocCodeSnippet class="vd-mt-5" :html="basicsHtml" />
          </div>
        </div>
      </div>
    </div>

    <!-- Standard vs Fibonacci -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header">
            <h6>Standard vs Fibonacci — when to choose</h6>
          </div>
          <div class="vd-card-body">
            <p class="vd-mb-5">
              Both share the same 12-column flexbox engine — reach for whichever
              fits the content. You can flip the live toggle in the demos below
              to feel the difference.
            </p>
            <div class="vd-row">
              <div class="vd-col-12 vd-col-md-6 vd-mb-4">
                <div
                  class="vd-box compare-box"
                  data-pad="fib-13"
                  data-bg="secondary"
                  data-round="md"
                  style="height: 100%"
                >
                  <p class="vd-mb-2">
                    <strong
                      ><VdIcon name="grid-four" /> Standard 12-column</strong
                    >
                  </p>
                  <ul class="vd-mb-0 vd-text-sm">
                    <li>Forms, dashboards, and data tables</li>
                    <li>
                      Equal or simple fractions (halves, thirds, quarters)
                    </li>
                    <li>Familiar, predictable responsive control</li>
                  </ul>
                </div>
              </div>
              <div class="vd-col-12 vd-col-md-6 vd-mb-4">
                <div
                  class="vd-box compare-box"
                  data-pad="fib-13"
                  data-bg="secondary"
                  data-round="md"
                  style="height: 100%"
                >
                  <p class="vd-mb-2">
                    <strong><VdIcon name="spiral" /> Golden / Fibonacci</strong>
                  </p>
                  <ul class="vd-mb-0 vd-text-sm">
                    <li>Editorial, hero, and marketing layouts</li>
                    <li>Content + sidebar at a natural ≈1.618:1 split</li>
                    <li>Galleries and asymmetric, organic emphasis</li>
                  </ul>
                </div>
              </div>
            </div>
            <p class="vd-text-sm vd-text-muted vd-mb-0">
              New to the proportion system? See
              <RouterLink to="/core/golden-ratio">Golden Ratio</RouterLink>
              and
              <RouterLink to="/guides/fibonacci"
                >Fibonacci vs Standard</RouterLink
              >.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 2XL Breakpoint -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>2XL Breakpoint (1400px)</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-3 vd-text-sm vd-text-muted">
              The grid supports 6 breakpoints: base, sm (576px), md (768px), lg
              (992px), xl (1200px), and 2xl (1400px). These twelve columns go 1
              → 2 → 3 → 4 → 6 → 12 per row as the viewport widens — resize the
              window to watch them reflow.
            </p>
            <p class="vd-mb-5 vd-text-sm">
              Current breakpoint:
              <span class="vd-badge vd-badge-primary">{{ breakpoint }}</span>
            </p>
            <div class="vd-row">
              <div
                v-for="(bg, i) in breakpointCols"
                :key="i"
                class="vd-col-12 vd-col-sm-6 vd-col-md-4 vd-col-lg-3 vd-col-xl-2 vd-col-2xl-1"
              >
                <div
                  :class="`vd-bg-${bg} vd-p-3 vd-mb-3 vd-rounded-md vd-text-center vd-text-sm`"
                >
                  {{ i + 1 }}
                </div>
              </div>
            </div>
            <DocCodeSnippet class="vd-mt-5" :html="breakpointHtml" />
          </div>
        </div>
      </div>
    </div>

    <!-- Responsive Containers -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>Responsive Containers</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-3 vd-text-sm vd-text-muted">
              Responsive containers are
              <strong>fluid (100% wide) below their own breakpoint</strong>,
              then <strong>capped at a named max-width</strong> — a
              Fibonacci/Lucas number — from that breakpoint up. At every wider
              breakpoint the cap steps up to the next tier, so at ≥1400px every
              tier spans the full 1597px.
            </p>
            <p class="vd-mb-5 vd-text-sm">
              Active viewport tier:
              <span class="vd-badge vd-badge-primary container-live-badge">{{
                breakpoint
              }}</span>
              <span class="vd-text-muted">
                — the bars below always show each tier's own named cap, scaled
                proportionally to 1597px.</span
              >
            </p>
            <div class="vd-d-flex vd-flex-col vd-gap-4">
              <div v-for="c in containers" :key="c.cls" class="container-track">
                <div
                  class="container-bar"
                  :class="c.bg"
                  :style="{
                    '--container-ratio': c.ratio,
                    '--container-px': `${c.px}px`,
                  }"
                >
                  <code>.{{ c.cls }}</code>
                  <span class="container-badge"
                    >{{ c.px }}px · {{ c.seq }}</span
                  >
                </div>
                <p class="container-desc">{{ c.desc }}</p>
              </div>
            </div>
            <DocCodeSnippet class="vd-mt-5" :html="containersHtml" />
          </div>
        </div>
      </div>
    </div>

    <!-- Order Utilities -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>Order Utilities</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-5 vd-text-sm vd-text-muted">
              Reorder columns visually without changing HTML source order.
              Responsive variants available at all breakpoints.
            </p>
            <div class="order-demo">
              <div class="vd-row">
                <div class="vd-col-4 vd-order-3">
                  <div
                    class="order-cell vd-bg-primary vd-p-5 vd-rounded-md vd-text-center vd-mb-3"
                  >
                    <strong>1st in HTML</strong><br /><code>.vd-order-3</code>
                  </div>
                </div>
                <div class="vd-col-4 vd-order-1">
                  <div
                    class="order-cell vd-bg-success vd-p-5 vd-rounded-md vd-text-center vd-mb-3"
                  >
                    <strong>2nd in HTML</strong><br /><code>.vd-order-1</code>
                  </div>
                </div>
                <div class="vd-col-4 vd-order-2">
                  <div
                    class="order-cell vd-bg-info vd-p-5 vd-rounded-md vd-text-center vd-mb-3"
                  >
                    <strong>3rd in HTML</strong><br /><code>.vd-order-2</code>
                  </div>
                </div>
              </div>
              <div class="vd-row vd-mt-5">
                <div class="vd-col-6 vd-order-last">
                  <div
                    class="order-cell vd-bg-warning vd-p-5 vd-rounded-md vd-text-center vd-mb-3"
                  >
                    <strong>1st in HTML</strong><br /><code
                      >.vd-order-last</code
                    >
                  </div>
                </div>
                <div class="vd-col-6 vd-order-first">
                  <div
                    class="order-cell vd-bg-secondary vd-p-5 vd-rounded-md vd-text-center vd-mb-3"
                  >
                    <strong>2nd in HTML</strong><br /><code
                      >.vd-order-first</code
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fibonacci flex layouts -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header">
            <h6>Fibonacci 4-Column (1:2:3:5)</h6>
          </div>
          <div class="vd-card-body">
            <div class="vd-row-fib-4">
              <div class="vd-col-fib-1">
                <div
                  class="vd-bg-error vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  1
                </div>
              </div>
              <div class="vd-col-fib-2">
                <div
                  class="vd-bg-info vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  2
                </div>
              </div>
              <div class="vd-col-fib-3">
                <div
                  class="vd-bg-success vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  3
                </div>
              </div>
              <div class="vd-col-fib-5">
                <div
                  class="vd-bg-primary vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  5
                </div>
              </div>
            </div>
            <p class="vd-mt-3 vd-text-sm vd-text-muted">
              Ratio 1:2:3:5 (total 11 parts). Use
              <code>.vd-row-fib-4</code> with <code>.vd-col-fib-1</code>,
              <code>.vd-col-fib-2</code>, <code>.vd-col-fib-3</code>,
              <code>.vd-col-fib-5</code>.
            </p>
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header">
            <h6>Fibonacci 3-Column (3:5:8)</h6>
          </div>
          <div class="vd-card-body">
            <div class="vd-row-fib-3-alt">
              <div class="vd-col-fib-3">
                <div
                  class="vd-bg-info vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  3
                </div>
              </div>
              <div class="vd-col-fib-5">
                <div
                  class="vd-bg-success vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  5
                </div>
              </div>
              <div class="vd-col-fib-8">
                <div
                  class="vd-bg-primary vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
                >
                  8
                </div>
              </div>
            </div>
            <p class="vd-mt-3 vd-text-sm vd-text-muted">
              Ratio 3:5:8 (total 16 parts). Use
              <code>.vd-row-fib-3-alt</code> with <code>.vd-col-fib-3</code>,
              <code>.vd-col-fib-5</code>, <code>.vd-col-fib-8</code>.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- CSS Grid Fibonacci variants -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header">
            <h6>CSS Grid: 4-Column Fibonacci</h6>
          </div>
          <div class="vd-card-body">
            <div class="vd-grid-fib-4">
              <div
                class="vd-bg-error vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                1fr
              </div>
              <div
                class="vd-bg-info vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                2fr
              </div>
              <div
                class="vd-bg-success vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                3fr
              </div>
              <div
                class="vd-bg-primary vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                5fr
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>CSS Grid: 3:5:8 Fibonacci</h6></div>
          <div class="vd-card-body">
            <div class="vd-grid-fib-3-alt">
              <div
                class="vd-bg-info vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                3fr
              </div>
              <div
                class="vd-bg-success vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                5fr
              </div>
              <div
                class="vd-bg-primary vd-p-5 vd-rounded-md vd-text-center vd-text-sm"
              >
                8fr
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fibonacci Gap Utilities -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>Fibonacci Gap Utilities</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-5 vd-text-sm vd-text-muted">
              Gap utilities using Fibonacci values. Works with CSS Grid and flex
              containers using the <code>gap</code> property.
            </p>
            <div class="vd-d-flex vd-flex-col vd-gap-5">
              <div>
                <code class="vd-text-sm">.vd-gap-fib-3</code> (3px)
                <div class="vd-grid-fib-3 vd-gap-fib-3 vd-mt-2">
                  <div
                    class="vd-bg-primary vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    A
                  </div>
                  <div
                    class="vd-bg-primary vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    B
                  </div>
                  <div
                    class="vd-bg-primary vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    C
                  </div>
                </div>
              </div>
              <div>
                <code class="vd-text-sm">.vd-gap-fib-8</code> (8px)
                <div class="vd-grid-fib-3 vd-gap-fib-8 vd-mt-2">
                  <div
                    class="vd-bg-success vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    A
                  </div>
                  <div
                    class="vd-bg-success vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    B
                  </div>
                  <div
                    class="vd-bg-success vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    C
                  </div>
                </div>
              </div>
              <div>
                <code class="vd-text-sm">.vd-gap-fib-21</code> (21px)
                <div class="vd-grid-fib-3 vd-gap-fib-21 vd-mt-2">
                  <div
                    class="vd-bg-info vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    A
                  </div>
                  <div
                    class="vd-bg-info vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    B
                  </div>
                  <div
                    class="vd-bg-info vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                  >
                    C
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Live Grid Toggle (useGrid) -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>Live Grid Toggle (useGrid)</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-5 vd-text-sm vd-text-muted">
              <code>useGrid(containerRef)</code> manages one element: it flips
              the <code>.vd-grid-standard</code> /
              <code>.vd-grid-fibonacci</code> class, keeps
              <code>data-layout-mode</code> plus the region
              <code>aria-label</code> in sync, and dispatches a
              <code>grid:modechange</code> event. The real VD3 UI grid CSS then
              lays out each child <code>.vd-row</code> by its column count —
              golden ratio (2&nbsp;cols), 2:3:5 (3&nbsp;cols), or 1:2:3:5
              (4&nbsp;cols).
            </p>

            <div
              class="vd-d-flex vd-gap-4 vd-mb-5"
              style="align-items: center; flex-wrap: wrap"
            >
              <button
                class="vd-btn vd-btn-primary"
                :aria-pressed="mode === 'fibonacci'"
                @click="toggle"
              >
                <VdIcon name="spiral" /> Toggle Fibonacci / Standard
              </button>
              <span class="vd-text-sm">
                Current mode:
                <span
                  class="vd-badge mode-badge"
                  :class="
                    mode === 'fibonacci'
                      ? 'vd-badge-primary'
                      : 'vd-badge-secondary'
                  "
                  >{{ mode }}</span
                >
              </span>
            </div>

            <div ref="gridDemo" class="grid-toggle-demo">
              <p class="vd-mb-3 vd-text-sm"><strong>3-column row:</strong></p>
              <div class="vd-row vd-mb-5">
                <div class="vd-col-4">
                  <div class="vd-bg-info vd-p-5 vd-rounded-md vd-text-center">
                    Col 1
                  </div>
                </div>
                <div class="vd-col-4">
                  <div
                    class="vd-bg-success vd-p-5 vd-rounded-md vd-text-center"
                  >
                    Col 2
                  </div>
                </div>
                <div class="vd-col-4">
                  <div
                    class="vd-bg-primary vd-p-5 vd-rounded-md vd-text-center"
                  >
                    Col 3
                  </div>
                </div>
              </div>

              <p class="vd-mb-3 vd-text-sm">
                <strong>2-column row → golden ratio (1 : 1.618):</strong>
              </p>
              <div class="vd-row vd-mb-5">
                <div class="vd-col-6">
                  <div
                    class="vd-bg-warning vd-p-5 vd-rounded-md vd-text-center"
                  >
                    Col 1
                  </div>
                </div>
                <div class="vd-col-6">
                  <div
                    class="vd-bg-secondary vd-p-5 vd-rounded-md vd-text-center"
                  >
                    Col 2
                  </div>
                </div>
              </div>

              <p class="vd-mb-3 vd-text-sm">
                <strong>4-column row → 1 : 2 : 3 : 5:</strong>
              </p>
              <div class="vd-row">
                <div class="vd-col-3">
                  <div class="vd-bg-error vd-p-5 vd-rounded-md vd-text-center">
                    1
                  </div>
                </div>
                <div class="vd-col-3">
                  <div class="vd-bg-info vd-p-5 vd-rounded-md vd-text-center">
                    2
                  </div>
                </div>
                <div class="vd-col-3">
                  <div
                    class="vd-bg-success vd-p-5 vd-rounded-md vd-text-center"
                  >
                    3
                  </div>
                </div>
                <div class="vd-col-3">
                  <div
                    class="vd-bg-primary vd-p-5 vd-rounded-md vd-text-center"
                  >
                    5
                  </div>
                </div>
              </div>
            </div>

            <DocCodeSnippet class="vd-mt-5" :html="useGridSnippet" />
          </div>
        </div>
      </div>
    </div>

    <!-- Document-Level Default (setGridSystem) -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header">
            <h6>Document-Level Default (setGridSystem)</h6>
          </div>
          <div class="vd-card-body">
            <p class="vd-mb-5 vd-text-sm vd-text-muted">
              Call <code>setGridSystem</code> once at app bootstrap to make
              Fibonacci the default everywhere, mirroring how the theme layer
              stamps <code>data-theme</code>. It sets
              <code>data-grid="fibonacci"</code> on <code>&lt;html&gt;</code>,
              so <strong>every</strong> <code>.vd-row</code> — including your
              app shell — reflows into Fibonacci proportions. Wrap any subtree
              that must stay 12-column in a
              <code>.vd-grid-standard</code> container; the closest explicit
              container wins. For a single section, prefer the scoped
              <code>useGrid</code> toggle above.
            </p>
            <DocCodeSnippet :js="setGridSnippet" />
          </div>
        </div>
      </div>
    </div>

    <!-- Offsets -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card vd-mb-8">
          <div class="vd-card-header"><h6>Offset Utilities</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-5 vd-text-sm vd-text-muted">
              Complete offset utilities from 0-11 at all breakpoints. Use
              <code>.vd-offset-0</code> to reset an offset at a specific
              breakpoint.
            </p>
            <div class="vd-row vd-mb-2">
              <div class="vd-col-4 vd-offset-0">
                <div
                  class="vd-bg-primary vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                >
                  .vd-offset-0 .vd-col-4
                </div>
              </div>
            </div>
            <div class="vd-row vd-mb-2">
              <div class="vd-col-4 vd-offset-2">
                <div
                  class="vd-bg-success vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                >
                  .vd-offset-2 .vd-col-4
                </div>
              </div>
            </div>
            <div class="vd-row vd-mb-2">
              <div class="vd-col-3 vd-offset-4">
                <div
                  class="vd-bg-info vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                >
                  .vd-offset-4 .vd-col-3
                </div>
              </div>
            </div>
            <div class="vd-row vd-mb-2">
              <div class="vd-col-2 vd-offset-8">
                <div
                  class="vd-bg-warning vd-p-3 vd-rounded-md vd-text-center vd-text-sm"
                >
                  .vd-offset-8 .vd-col-2
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid-basics-stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* Flex columns must be allowed to shrink below their content so the compact
   cell can ellipsize instead of breaking a class token mid-string on mobile. */
.grid-basics-stack [class*="vd-col-"] {
  min-width: 0;
}

.grid-basics-cell {
  --cell-accent: var(--vd-color-primary);

  padding: 0.6rem 0.75rem;
  border-radius: var(--vd-btn-border-radius, 0.375rem);
  background: color-mix(
    in srgb,
    var(--cell-accent) 22%,
    var(--vd-bg-secondary)
  );
  border: 1px solid color-mix(in srgb, var(--cell-accent) 62%, transparent);
  color: var(--vd-text-primary);
  text-align: center;
  font-size: clamp(0.65rem, 2.2vw, 0.8125rem);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.grid-basics-cell code {
  background: transparent;
  padding: 0;
  color: inherit;
  font-size: 0.95em;
  white-space: nowrap;
}

@media (max-width: 575.98px) {
  .grid-basics-cell {
    padding: 0.5rem 0.25rem;
  }
}

/* --- Responsive containers: proportional scale bars -------------------------
   Each bar's width is its named cap ÷ 1597 (the 2xl tier), so the five tiers
   stay visually proportional at any viewport; max-width additionally pins
   the exact pixel cap when the track is at least 1597px wide. */
.container-track {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.container-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  width: calc(var(--container-ratio, 1) * 100%);
  max-width: min(100%, var(--container-px, 100%));
  min-width: fit-content;
  padding: 0.5rem 0.75rem;
  border-radius: var(--vd-radius-fib-5, 5px);
  color: var(--vd-text-on-status);
}

.container-bar.vd-bg-primary {
  color: var(--vd-text-on-primary);
}

.container-bar code {
  background: transparent;
  padding: 0;
  color: inherit;
  white-space: nowrap;
}

.container-badge {
  flex: none;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.1em 0.5em;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 18%, transparent);
  color: inherit;
  white-space: nowrap;
}

.container-desc {
  margin: 0;
  font-size: 0.75rem;
  color: var(--vd-text-muted);
}

.container-live-badge {
  font-size: 0.875rem;
  padding: 0.35em 0.7em;
}

/* --- Standard vs Fibonacci comparison boxes: explicit surface in both themes */
.compare-box {
  background: var(--vd-bg-tertiary);
  border: 1px solid var(--vd-border-color);
}

/* --- Contrast-compliant ink on solid status cells (incl. dark mode) -------- */
.vd-bg-primary {
  color: var(--vd-text-on-primary);
}

.vd-bg-secondary,
.vd-bg-info,
.vd-bg-success,
.vd-bg-warning,
.vd-bg-error {
  color: var(--vd-text-on-status);
}

.vd-bg-primary code,
.vd-bg-secondary code,
.vd-bg-info code,
.vd-bg-success code,
.vd-bg-warning code,
.vd-bg-error code {
  background: transparent;
  color: inherit;
}

/* --- Live Grid Toggle: slightly larger current-mode badge ------------------ */
.mode-badge {
  font-size: 0.875rem;
  padding: 0.35em 0.7em;
}

/* --- Order utilities: keep reordered columns readable on 390px ------------- */
.order-demo [class*="vd-col-"] {
  min-width: 0;
}

.order-cell code {
  font-size: clamp(0.68rem, 2.4vw, 0.875rem);
  white-space: nowrap;
}

@media (max-width: 575.98px) {
  .order-cell {
    padding: 0.625rem 0.25rem;
  }
}

.grid-basics-cell-primary {
  --cell-accent: var(--vd-color-primary);
}

.grid-basics-cell-info {
  --cell-accent: var(--vd-color-info);
}

.grid-basics-cell-success {
  --cell-accent: var(--vd-color-success);
}

.grid-basics-cell-secondary {
  --cell-accent: var(--vd-color-secondary);
}

.grid-basics-cell-warning {
  --cell-accent: var(--vd-color-warning);
}

.grid-basics-cell-error {
  --cell-accent: var(--vd-color-error);
}
</style>
