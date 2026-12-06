<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useFlow, VdFlow, VdIcon } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const slide = ref(0);
const auto = ref(0);
useFlow(root);

const vue3ComponentSnippet = `<script setup lang="ts">
import { ref } from 'vue';
import { VdFlow } from '@vanduo-oss/vd3';

const slide = ref(0);
<\/script>

<template>
  <!-- Overlay arrows + dot indicators + loop -->
  <VdFlow
    v-model="slide"
    :total="3"
    controls="overlay"
    :indicators="true"
    loop
    aria-label="Featured stories"
  >
    <template #slide-0><h4>First slide</h4></template>
    <template #slide-1><h4>Second slide</h4></template>
    <template #slide-2><h4>Third slide</h4></template>
  </VdFlow>
</template>`;

const autoplayVue = `<script setup lang="ts">
import { ref } from 'vue';
import { VdFlow } from '@vanduo-oss/vd3';

const slide = ref(0);
<\/script>

<template>
  <!-- Autoplay renders a WCAG 2.2.2 pause/play toggle (.vd-flow-pause),
       pauses on hover/focus, and never runs under prefers-reduced-motion -->
  <VdFlow
    v-model="slide"
    :total="3"
    autoplay
    :interval="4000"
    loop
    indicators
    controls="overlay"
    aria-label="Autoplay carousel"
  >
    <template #slide-0>...</template>
    <template #slide-1>...</template>
    <template #slide-2>...</template>
  </VdFlow>
</template>`;

const vdFlowComponentApi: [string, string][] = [
  ["v-model (modelValue)", "number — zero-based active slide index (default 0)."],
  [":total", "number — total number of slides to render (required)."],
  [
    ":loop",
    "Wrap around at both ends (default false — prev/next disable at the ends).",
  ],
  [
    ":fade",
    "Cross-fade transition (.vd-flow-fade) instead of a horizontal slide. Default false.",
  ],
  [
    ":autoplay",
    "Auto-advance slides; renders a .vd-flow-pause play/pause toggle (WCAG 2.2.2), pauses on hover/focus and under prefers-reduced-motion. Default false.",
  ],
  [":interval", "Autoplay period in milliseconds (default 5000)."],
  [
    ":indicators",
    "Render dot indicators (.vd-flow-indicators > .vd-flow-indicator); the active dot gets .is-active + aria-current=\"true\". Default false.",
  ],
  [
    ":controls",
    '"inline" (prev/next bar with a position counter, default) | "overlay" (floating prev/next arrows on the slide) | "none".',
  ],
  [
    ":size",
    '"compact" | "md" | "lg" — applies .vd-flow-compact / .vd-flow-lg (default "md").',
  ],
  [
    ":aria-label (ariaLabel)",
    'Accessible name for the carousel region, role="region" aria-roledescription="carousel" (default "Carousel").',
  ],
  [
    "#slide-{i}",
    "Named scoped slot for slide i (0 to total - 1); receives { index }.",
  ],
  [
    "Exposed (template ref)",
    "{ go(index), prev(), next(), index: Ref<number> } — imperative slide controls.",
  ],
];

const vue3Wiring = `import { ref } from 'vue';
import { useFlow } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const flow = useFlow(root); // wires every .vd-flow inside root; cleanup on unmount

// programmatic control via returned FlowApi:
// flow.next(el), flow.prev(el), flow.goTo(el, 2), flow.refresh()

// react to slide changes
root.value?.addEventListener('flow:change', (e) => {
  console.log('slide', e.detail.current); // { current, previous, total }
});`;

const vue3Api: [string, string][] = [
  [
    "useFlow(root)",
    "Composable — wires every .vd-flow / .vd-carousel inside the root ref (prev/next, indicators, keyboard, touch swipe, autoplay) and returns a FlowApi controller.",
  ],
  [
    "goTo(el, index)",
    "FlowApi method — jump the given .vd-flow element to zero-based slide index (wraps when data-vd-loop is enabled, clamps otherwise).",
  ],
  [
    "next(el) / prev(el)",
    "FlowApi methods — step the given .vd-flow element forward or backward one slide.",
  ],
  [
    "refresh()",
    "FlowApi method — re-scans root for newly added .vd-flow elements and syncs slide/indicator ARIA.",
  ],
  [
    "(automatic cleanup)",
    "Listeners, live regions, and autoplay timers are cleared on component unmount.",
  ],
];

const basicHtml = `<div class="vd-flow" data-vd-loop="true"
     role="region" aria-roledescription="carousel" aria-label="Basic carousel">
  <div class="vd-flow-track">
    <div class="vd-flow-slide">Slide One</div>
    <div class="vd-flow-slide">Slide Two</div>
    <div class="vd-flow-slide">Slide Three</div>
  </div>
  <button class="vd-flow-prev" aria-label="Previous slide">&lsaquo;</button>
  <button class="vd-flow-next" aria-label="Next slide">&rsaquo;</button>
</div>`;

const fadeHtml = `<!-- Add .vd-flow-fade for a crossfade -->
<div class="vd-flow vd-flow-fade" data-vd-loop="true"
     role="region" aria-roledescription="carousel" aria-label="Fade carousel">
  <div class="vd-flow-track">
    <div class="vd-flow-slide">...</div>
    <div class="vd-flow-slide">...</div>
  </div>
  <button class="vd-flow-prev" aria-label="Previous slide">&lsaquo;</button>
  <button class="vd-flow-next" aria-label="Next slide">&rsaquo;</button>
</div>`;

const autoplayHtml = `<!-- Autoplay with indicators.
     useFlow injects the WCAG pause/play toggle (.vd-flow-pause) automatically. -->
<div class="vd-flow"
     data-vd-autoplay="true"
     data-vd-interval="4000"
     data-vd-loop="true"
     role="region" aria-roledescription="carousel" aria-label="Autoplay carousel">
  <div class="vd-flow-track">
    <div class="vd-flow-slide">...</div>
    <div class="vd-flow-slide">...</div>
  </div>
  <button class="vd-flow-prev" aria-label="Previous slide">...</button>
  <button class="vd-flow-next" aria-label="Next slide">...</button>
  <div class="vd-flow-indicators">
    <button aria-label="Go to slide 1"></button>
    <button aria-label="Go to slide 2"></button>
  </div>
</div>`;

const compactHtml = `<!-- Compact size: reduced height (min 8rem) and smaller controls -->
<div class="vd-flow vd-flow-compact" data-vd-loop="true"
     role="region" aria-roledescription="carousel" aria-label="Compact carousel">
  <div class="vd-flow-track">
    <div class="vd-flow-slide">Compact slide A</div>
    <div class="vd-flow-slide">Compact slide B</div>
  </div>
  <button class="vd-flow-prev" aria-label="Previous slide">&lsaquo;</button>
  <button class="vd-flow-next" aria-label="Next slide">&rsaquo;</button>
</div>`;

const largeHtml = `<!-- Large size: hero height (min 21rem) and bigger controls -->
<div class="vd-flow vd-flow-lg" data-vd-loop="true"
     role="region" aria-roledescription="carousel" aria-label="Large Carousel">
  <div class="vd-flow-track">
    <div class="vd-flow-slide">Hero slide one</div>
    <div class="vd-flow-slide">Hero slide two</div>
  </div>
  <button class="vd-flow-prev" aria-label="Previous slide">&lsaquo;</button>
  <button class="vd-flow-next" aria-label="Next slide">&rsaquo;</button>
</div>`;

const cssClasses: [string, string, string][] = [
  [".vd-flow", "Base carousel container — required", "Base"],
  [".vd-carousel", "Alias for .vd-flow", "Base"],
  [
    ".vd-flow-track",
    "Inner wrapper holding all slides; handles translation",
    "Structure",
  ],
  [".vd-flow-slide", "Individual slide element within the track", "Structure"],
  [
    ".vd-flow-prev / .vd-flow-next",
    "Previous / next slide navigation buttons (overlay arrows)",
    "Control",
  ],
  [
    ".vd-flow-controls",
    "Inline control bar with position counter (.vd-flow-position), used by VdFlow controls=\"inline\"",
    "Control",
  ],
  [
    ".vd-flow-pause",
    "Autoplay play/pause toggle (WCAG 2.2.2) — injected by useFlow / rendered by VdFlow :autoplay",
    "Control",
  ],
  [
    ".vd-flow-indicators",
    "Container for dot indicators; one .vd-flow-indicator button per slide",
    "Control",
  ],
  [
    ".vd-flow-fade",
    "Crossfade transition instead of horizontal slide",
    "Modifier",
  ],
  [
    ".vd-flow-compact",
    "Reduced padding and height for compact layouts",
    "Size",
  ],
  [
    ".vd-flow-lg",
    "Increased padding and height for hero-style carousels",
    "Size",
  ],
];

const dataAttrs: [string, string, string][] = [
  [
    "data-vd-autoplay",
    'Enable automatic slide advancement when set to "true" (adds a .vd-flow-pause toggle)',
    "false",
  ],
  ["data-vd-interval", "Time in milliseconds between auto-advances", "5000"],
  [
    "data-vd-loop",
    'Loops back to the first slide after the last; set to "false" to disable',
    "true",
  ],
];
</script>

<template>
  <section id="carousel" ref="root">
    <h5 class="demo-title"><VdIcon name="slideshow" />Flow / Carousel</h5>
    <p class="vd-mb-8">
      A carousel for stepping through a sequence of slides, with previous and
      next controls, dot indicators, optional looping, fade, and autoplay.
    </p>

    <!-- VdFlow component -->
    <div
      class="vd-card demo-card vd-mb-6"
      style="display: flex; flex-direction: column"
    >
      <div class="vd-card-header"><h6>VdFlow Component</h6></div>
      <div
        class="vd-card-body"
        style="display: flex; flex: 1; flex-direction: column"
      >
        <VdFlow
              v-model="slide"
              :total="3"
              controls="overlay"
              :indicators="true"
              :loop="true"
              aria-label="Featured stories"
            >
              <template #slide-0>
                <div
                  style="
                    background: linear-gradient(135deg, #1e1b4b, #4f46e5);
                    color: #fff;
                    padding: 2.5rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.35rem">First Slide</h4>
                  <p style="margin: 0; opacity: 0.9">
                    v-model slide {{ slide + 1 }} of 3 — overlay arrows + dots
                  </p>
                </div>
              </template>
              <template #slide-1>
                <div
                  style="
                    background: linear-gradient(135deg, #052e16, #15803d);
                    color: #fff;
                    padding: 2.5rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.35rem">Second Slide</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Rendered in named slot #slide-1
                  </p>
                </div>
              </template>
              <template #slide-2>
                <div
                  style="
                    background: linear-gradient(135deg, #4a044e, #a21caf);
                    color: #fff;
                    padding: 2.5rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.35rem">Third Slide</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Loop wraps — exposed go, prev, next, index on a template
                    ref
                  </p>
                </div>
              </template>
            </VdFlow>
            <p class="vd-text-sm vd-text-muted vd-mt-3">
              <code>v-model</code> is the slide index. Slots are
              <code>#slide-0</code> through <code>#slide-n</code>. The exposed
              controller is <code>go</code>, <code>prev</code>,
              <code>next</code>, and <code>index</code>.
            </p>
            <DocCodeSnippet
              :vue="vue3ComponentSnippet"
              style="margin-top: auto"
            />
      </div>
    </div>

    <!-- Basic -->
    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          id="demo-flow-basic"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Basic Carousel</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div
              class="vd-flow"
              data-vd-loop="true"
              role="region"
              aria-roledescription="carousel"
              aria-label="Basic carousel"
            >
              <div class="vd-flow-track">
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #1e1b4b, #4f46e5);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.5rem">Slide One</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Horizontal slide transition
                  </p>
                </div>
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #052e16, #15803d);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.5rem">Slide Two</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Swipe or use controls to navigate
                  </p>
                </div>
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #4a044e, #a21caf);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.5rem">Slide Three</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Fully responsive and accessible
                  </p>
                </div>
              </div>
              <button class="vd-flow-prev" aria-label="Previous slide">
                <VdIcon name="caret-left" />
              </button>
              <button class="vd-flow-next" aria-label="Next slide">
                <VdIcon name="caret-right" />
              </button>
            </div>
            <DocCodeSnippet :html="basicHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <!-- Fade + Autoplay -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-flow-fade"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Fade Variant</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div
              class="vd-flow vd-flow-fade"
              data-vd-loop="true"
              role="region"
              aria-roledescription="carousel"
              aria-label="Fade carousel"
            >
              <div class="vd-flow-track">
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #312e81, #6d28d9);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0">Cross-fade transition</h4>
                </div>
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #831843, #be185d);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0">Smooth opacity blend</h4>
                </div>
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #0c4a6e, #0369a1);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0">Elegant transitions</h4>
                </div>
              </div>
              <button class="vd-flow-prev" aria-label="Previous slide">
                <VdIcon name="caret-left" />
              </button>
              <button class="vd-flow-next" aria-label="Next slide">
                <VdIcon name="caret-right" />
              </button>
            </div>
            <DocCodeSnippet :html="fadeHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-flow-autoplay"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Autoplay with Indicators</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdFlow
              v-model="auto"
              :total="3"
              autoplay
              :interval="4000"
              :loop="true"
              indicators
              controls="overlay"
              aria-label="Autoplay carousel"
            >
              <template #slide-0>
                <div
                  style="
                    background: linear-gradient(135deg, #0c3483, #1e40af);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0">Auto-advances every 4s</h4>
                </div>
              </template>
              <template #slide-1>
                <div
                  style="
                    background: linear-gradient(135deg, #7f1d1d, #b91c1c);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0">Pauses on hover</h4>
                </div>
              </template>
              <template #slide-2>
                <div
                  style="
                    background: linear-gradient(135deg, #134e4a, #115e59);
                    color: #fff;
                    padding: 3rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0">WCAG pause button, top right</h4>
                </div>
              </template>
            </VdFlow>
            <DocCodeSnippet
              :vue="autoplayVue"
              :html="autoplayHtml"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Compact + Large -->
    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-flow-compact"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Compact Size</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div
              style="
                flex: 1;
                display: flex;
                flex-direction: column;
                justify-content: center;
              "
            >
              <div
                class="vd-flow vd-flow-compact"
                data-vd-loop="true"
                role="region"
                aria-roledescription="carousel"
                aria-label="Compact carousel"
              >
                <div class="vd-flow-track">
                  <div
                    class="vd-flow-slide"
                    style="
                      background: var(--vd-bg-secondary);
                      color: var(--vd-text-primary);
                      padding: 1.5rem;
                      text-align: center;
                      border-radius: var(--vd-radius-fib-5);
                    "
                  >
                    <h4 style="margin: 0">Compact slide A</h4>
                  </div>
                  <div
                    class="vd-flow-slide"
                    style="
                      background: var(--vd-bg-secondary);
                      color: var(--vd-text-primary);
                      padding: 1.5rem;
                      text-align: center;
                      border-radius: var(--vd-radius-fib-5);
                    "
                  >
                    <h4 style="margin: 0">Compact slide B</h4>
                  </div>
                </div>
                <button class="vd-flow-prev" aria-label="Previous slide">
                  <VdIcon name="caret-left" />
                </button>
                <button class="vd-flow-next" aria-label="Next slide">
                  <VdIcon name="caret-right" />
                </button>
              </div>
            </div>
            <DocCodeSnippet :html="compactHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-flow-lg"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Large Size</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div
              class="vd-flow vd-flow-lg"
              data-vd-loop="true"
              role="region"
              aria-roledescription="carousel"
              aria-label="Large Carousel"
            >
              <div class="vd-flow-track">
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #232526, #414345);
                    color: #fff;
                    padding: 4rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.5rem">Hero-size Carousel</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Great for feature showcases and landing pages
                  </p>
                </div>
                <div
                  class="vd-flow-slide"
                  style="
                    background: linear-gradient(135deg, #1a2a6c, #b21f1f);
                    color: #fff;
                    padding: 4rem;
                    text-align: center;
                    border-radius: var(--vd-radius-fib-5);
                  "
                >
                  <h4 style="margin: 0 0 0.5rem">Full-width Content</h4>
                  <p style="margin: 0; opacity: 0.9">
                    Increased padding and height for impact
                  </p>
                </div>
              </div>
              <button class="vd-flow-prev" aria-label="Previous slide">
                <VdIcon name="caret-left" />
              </button>
              <button class="vd-flow-next" aria-label="Next slide">
                <VdIcon name="caret-right" />
              </button>
            </div>
            <DocCodeSnippet :html="largeHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div id="demo-flow-api" class="vd-card demo-card">
      <div class="vd-card-header">
        <h6>
          <VdIcon
            name="list-dashes"
            class="mr-2"
            style="color: var(--vd-color-primary)"
          />API Reference
        </h6>
      </div>
      <div class="vd-card-body">
            <h4>Wiring</h4>
            <DocCodeSnippet :js="vue3Wiring" :default-open="true" />

            <h4 class="vd-mt-6">CSS Classes</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Description</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in cssClasses" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                    <td>{{ row[2] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">Data Attributes</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    <th>Description</th>
                    <th>Default</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in dataAttrs" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                    <td>
                      <code>{{ row[2] }}</code>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">VdFlow Component API</h4>
            <div class="vd-table-responsive vd-mb-6">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Prop / Slot / Exposed</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in vdFlowComponentApi" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">Composable API (useFlow)</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in vue3Api" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">Events</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Description</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>flow:change</code></td>
                    <td>
                      Fired on the <code>.vd-flow</code> element after a slide
                      transition completes
                    </td>
                    <td><code>{ current, previous, total }</code></td>
                  </tr>
                </tbody>
              </table>
            </div>
      </div>
    </div>

    <!-- Accessibility -->
    <div class="vd-card demo-card">
      <div class="vd-card-header">
        <h6>
          <VdIcon
            name="wheelchair"
            class="mr-2"
            style="color: var(--vd-color-primary)"
          />Accessibility
        </h6>
      </div>
      <div class="vd-card-body">
            <ul>
              <li>
                Every <code>.vd-flow</code> region carries an
                <code>aria-label</code> (name the carousel, e.g.
                <code>aria-label="Large Carousel"</code>) with
                <code>role="region"</code> and
                <code>aria-roledescription="carousel"</code>
              </li>
              <li>
                Navigation buttons include <code>aria-label</code> attributes
                for screen readers
              </li>
              <li>
                Indicator buttons use <code>aria-label="Go to slide N"</code>
                for identification
              </li>
              <li>
                Active indicator receives <code>aria-current="true"</code> and
                <code>.is-active</code> class
              </li>
              <li>
                Autoplay pauses on <code>:hover</code> and
                <code>:focus-within</code>, renders a
                <code>.vd-flow-pause</code> play/pause toggle (WCAG 2.2.2), and
                never runs under <code>prefers-reduced-motion</code>
              </li>
              <li>
                Keyboard navigation: <kbd>ArrowLeft</kbd> /
                <kbd>ArrowRight</kbd> move between slides when focused
              </li>
              <li>
                Each slide uses <code>role="group"</code> and
                <code>aria-roledescription="slide"</code> with
                <code>aria-label="Slide N of M"</code>
              </li>
            </ul>
      </div>
    </div>
  </section>
</template>
