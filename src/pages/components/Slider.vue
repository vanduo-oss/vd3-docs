<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { VdSlider, VdIcon } from "@vanduo-oss/vd3";

const volume = ref(60);
const brightness = ref(40);
const priceRange = ref<[number, number]>([80, 360]);
const tickLevel = ref(60);
const sizeSm = ref(70);
const sizeLg = ref(45);
const successLevel = ref(82);
const warningLevel = ref(55);
const dangerLevel = ref(28);
const zoom = ref(2);
const fixed = ref(50);

const formatPrice = (v: number): string => `$${v}`;

const basicVue = `<script setup lang="ts">
import { ref } from "vue";
import { VdSlider } from "@vanduo-oss/vd3";

const volume = ref(60);
const brightness = ref(40);
<\/script>

<template>
  <!-- Live fill + value read-out + hover tooltip -->
  <VdSlider
    v-model="volume"
    label="Volume"
    :min="0"
    :max="100"
    show-value
    tooltip
  />
  <VdSlider
    v-model="brightness"
    label="Brightness"
    :min="0"
    :max="100"
    show-value
    tooltip
  />
</template>`;

const rangeVue = `<script setup lang="ts">
import { ref } from "vue";
import { VdSlider } from "@vanduo-oss/vd3";

// Dual-thumb: v-model is a [min, max] tuple
const priceRange = ref<[number, number]>([80, 360]);
const formatPrice = (v: number) => \`\$\${v}\`;
<\/script>

<template>
  <VdSlider
    v-model="priceRange"
    label="Price range"
    :min="0"
    :max="500"
    :step="10"
    range
    tooltip
    show-value
    :format-value="formatPrice"
  />
</template>`;

const ticksVue = `<template>
  <!-- Tick marks at every step (max 20 auto ticks) -->
  <VdSlider
    v-model="tickLevel"
    label="Storage"
    :min="0"
    :max="100"
    :step="10"
    ticks
    show-value
  />

  <!-- Custom tick positions -->
  <!-- <VdSlider :ticks="[0, 25, 50, 75, 100]" ... /> -->

  <!-- Sizes: sm | md (default) | lg -->
  <VdSlider v-model="sizeSm" label="Small" size="sm" show-value />
  <VdSlider v-model="sizeLg" label="Large" size="lg" show-value />
</template>`;

const variantsHtml = `<!-- Status variants on the raw input -->
<input type="range" class="vd-slider vd-slider-success" value="82" />
<input type="range" class="vd-slider vd-slider-warning" value="55" />
<input type="range" class="vd-slider vd-slider-danger" value="28" />

<!-- Same via the component -->
<!-- <VdSlider v-model="level" variant="success" show-value /> -->`;

const decimalVue = `<script setup lang="ts">
import { ref } from "vue";
import { VdSlider } from "@vanduo-oss/vd3";

const zoom = ref(2);
<\/script>

<template>
  <!-- label doubles as the accessible name; keep ONE readout -->
  <p>Zoom level: <strong>{{ zoom }}&times;</strong></p>
  <VdSlider
    v-model="zoom"
    label="Zoom Level"
    :min="1"
    :max="5"
    :step="0.5"
    :show-value="false"
  />
</template>`;

const disabledHtml = `<input type="range" class="vd-slider" value="50" disabled />`;

const useSliderJs = `import { onMounted, ref } from "vue";
import { useSlider } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);

onMounted(() => {
  // Scans root for input[type="range"].vd-slider and keeps each
  // one's --vd-slider-progress in sync on input/change events.
  const { refresh } = useSlider(root);
  // Call refresh() again after dynamically mounting new sliders.
});

// <template>
//   <div ref="root">
//     <input type="range" class="vd-slider" min="0" max="100" value="60" />
//   </div>
// </template>`;

const cssClasses: [string, string][] = [
  [
    ".vd-slider",
    'Base class on <input type="range"> — track, fill (driven by <code>--vd-slider-progress</code>) and thumb',
  ],
  [
    ".vd-slider-field (+ .vd-slider-field-sm / -lg)",
    "Wrapper grouping the label above the slider row",
  ],
  [".vd-slider-row", "Flex row that aligns the slider with its value read-out"],
  [".vd-slider-value", "Live numeric read-out beside the track"],
  [
    ".vd-slider-control",
    "Thumb wrapper that hosts the tooltip bubble (hover / focus)",
  ],
  [
    ".vd-slider-tooltip (+ .is-visible)",
    'Floating value bubble; <code>:tooltip="always"</code> pins it visible',
  ],
  [
    ".vd-slider-ticks / .vd-slider-tick / .vd-slider-tick-label",
    "Tick marks and labels rendered under the track (max 20 auto ticks)",
  ],
  [
    ".vd-slider-range / .vd-slider-range-track / .vd-slider-range-input",
    "Dual-thumb range slider — fill spans <code>--vd-slider-start</code> to <code>--vd-slider-end</code>",
  ],
  [".vd-slider-sm / .vd-slider-lg", "Size variants (md is the default)"],
  [
    ".vd-slider-{variant}",
    "Color variants: primary (default), secondary, success, warning, danger, info",
  ],
];

const vue3Usage = `<script setup lang="ts">
import { ref } from "vue";
import { VdSlider } from "@vanduo-oss/vd3";

const volume = ref(60);
const priceRange = ref<[number, number]>([80, 360]);
<\/script>

<template>
  <VdSlider v-model="volume" label="Volume" :min="0" :max="100" show-value tooltip />

  <!-- Dual-thumb range -->
  <VdSlider
    v-model="priceRange"
    label="Price range"
    :min="0"
    :max="500"
    :step="10"
    range
    tooltip
    :format-value="(v) => '$' + v"
  />
</template>`;

const vue3Api: [string, string][] = [
  [
    "v-model (modelValue)",
    "Two-way bound value — a <code>number</code>, or a <code>[number, number]</code> tuple when <code>:range</code> is set.",
  ],
  [":min / :max", "Range bounds (defaults 0 / 100)."],
  [":step", "Increment between stops (default 1; accepts decimals like 0.5)."],
  [":range", "Enables the dual-thumb range slider."],
  [":size", "'sm' | 'md' | 'lg' (default 'md')."],
  [
    ":variant",
    "'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' (default 'primary').",
  ],
  [
    ":label",
    "Visible label above the slider; also used as the accessible name.",
  ],
  [
    ":aria-label",
    'Accessible-name override. On range sliders the thumbs are announced as "label low" / "label high".',
  ],
  [":show-value", "Renders the live formatted value beside the track."],
  [
    ":tooltip",
    'Value bubble on the thumb while dragging/hovering; <code>"always"</code> pins it visible.',
  ],
  [
    ":ticks",
    "<code>true</code> draws a tick per step (up to 20), or pass an explicit <code>number[]</code> of positions.",
  ],
  [
    ":format-value",
    "(value: number) => string — formats read-out and tooltip.",
  ],
  [":disabled", "Greys out and blocks interaction when true."],
  [":name / :id", "Forwarded to the underlying input for forms / labels."],
  [
    "@update:modelValue",
    "Fired with the new number (or tuple) as the user drags.",
  ],
];
</script>

<template>
  <section id="slider">
    <h5 class="demo-title"><VdIcon name="sliders-horizontal" />Slider</h5>
    <p class="vd-mb-8">
      <strong>VdSlider</strong> styles a native
      <code>&lt;input type="range"&gt;</code> with a themed track, live fill and
      thumb. It renders from pure CSS and binds with <code>v-model</code> —
      single value, dual-thumb <code>[min, max]</code> ranges, tick marks,
      sizes, status variants and tooltips included.
    </p>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-slider-basic"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>
              <VdIcon name="sliders-horizontal" /> Basic — Live Fill &amp;
              Tooltip
            </h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdSlider
              v-model="volume"
              label="Volume"
              :min="0"
              :max="100"
              show-value
              tooltip
            />
            <VdSlider
              v-model="brightness"
              label="Brightness"
              :min="0"
              :max="100"
              show-value
              tooltip
              class="vd-mt-4"
            />
            <DocCodeSnippet :vue="basicVue" style="margin-top: auto" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-slider-range"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="arrows-left-right" /> Dual-Thumb Range Slider</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-3">
              Selected:
              <strong
                >{{ formatPrice(priceRange[0]) }} –
                {{ formatPrice(priceRange[1]) }}</strong
              >
            </p>
            <VdSlider
              v-model="priceRange"
              label="Price range"
              :min="0"
              :max="500"
              :step="10"
              range
              tooltip
              show-value
              :format-value="formatPrice"
            />
            <DocCodeSnippet :vue="rangeVue" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-slider-ticks"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="ruler" /> Step Ticks &amp; Sizes</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdSlider
              v-model="tickLevel"
              label="Storage"
              :min="0"
              :max="100"
              :step="10"
              ticks
              show-value
            />
            <VdSlider
              v-model="sizeSm"
              label="Small"
              size="sm"
              show-value
              class="vd-mt-4"
            />
            <VdSlider
              v-model="sizeLg"
              label="Large"
              size="lg"
              show-value
              class="vd-mt-4"
            />
            <DocCodeSnippet :vue="ticksVue" style="margin-top: auto" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-slider-variants"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="palette" /> Status Variants</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdSlider
              v-model="successLevel"
              label="Success"
              variant="success"
              show-value
            />
            <VdSlider
              v-model="warningLevel"
              label="Warning"
              variant="warning"
              show-value
              class="vd-mt-4"
            />
            <VdSlider
              v-model="dangerLevel"
              label="Danger"
              variant="danger"
              show-value
              class="vd-mt-4"
            />
            <DocCodeSnippet :html="variantsHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-slider-decimal"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="text-aa" /> Decimal Steps</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-3">
              Zoom level: <strong>{{ zoom }}&times;</strong>
            </p>
            <VdSlider
              v-model="zoom"
              label="Zoom Level"
              :min="1"
              :max="5"
              :step="0.5"
              :show-value="false"
            />
            <DocCodeSnippet :vue="decimalVue" style="margin-top: auto" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-slider-disabled"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="prohibit" /> Disabled &amp; useSlider Wiring</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdSlider v-model="fixed" label="Read-only level" disabled />
            <p class="vd-text-sm vd-text-muted vd-mt-3 vd-mb-3">
              Plain HTML sliders get the same live fill from
              <code>useSlider(root)</code> — no component needed.
            </p>
            <DocCodeSnippet
              :html="disabledHtml"
              :js="useSliderJs"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-card demo-card">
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
        <h4>Usage</h4>
        <DocCodeSnippet :vue="vue3Usage" :default-open="true" />

        <h4 class="vd-mt-6">CSS Classes</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Class</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in cssClasses" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Component API</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Prop / event</th>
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
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>input</code></td>
                <td>
                  Native event fired continuously as the thumb moves. In Vue,
                  prefer <code>@update:modelValue</code> (via
                  <code>v-model</code>), which emits a <code>number</code> (or a
                  tuple for range sliders).
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Composable</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Export</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>useSlider(root)</code></td>
                <td>
                  Wires every <code>input[type="range"].vd-slider</code> under
                  <code>root</code>: keeps <code>--vd-slider-progress</code> in
                  sync on <code>input</code>/<code>change</code>. Returns
                  <code>{ refresh }</code> to re-scan after dynamic mounts.
                  Listeners are removed on unmount.
                </td>
              </tr>
              <tr>
                <td><code>syncSliderElement(el)</code></td>
                <td>
                  Syncs <code>--vd-slider-progress</code> on a single range
                  input from its current value; idempotent.
                </td>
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
            Built on a native range input, so it's fully keyboard operable:
            <kbd>←</kbd> / <kbd>→</kbd> step by <code>step</code>;
            <kbd>Home</kbd> / <kbd>End</kbd> jump to min / max.
          </li>
          <li>
            The component mirrors <code>min</code>/<code>max</code>/value into
            <code>aria-valuemin</code> / <code>aria-valuemax</code> /
            <code>aria-valuenow</code>.
          </li>
          <li>
            Always give the slider an accessible name: pass
            <code>label</code> (rendered and announced) or
            <code>aria-label</code>. Range thumbs are announced as
            <code>"&lt;name&gt; low"</code> / <code>"&lt;name&gt; high"</code>.
          </li>
          <li>
            Avoid duplicate read-outs: with <code>:show-value="false"</code>,
            keep exactly one external readout (as in the Decimal Steps demo) so
            screen readers don't hear the value twice.
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
