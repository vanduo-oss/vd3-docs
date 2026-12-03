<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import {
  NEUTRAL_COLORS,
  PRIMARY_COLORS,
  VdColorRosette,
} from "@vanduo-oss/vd3";

const openPrimary = ref("cyan");
const fibPrimary = ref("cyan");
const dotNeutral = ref("charcoal");

const openOptions = computed(() =>
  PRIMARY_COLORS.map((color) => ({
    value: color.key,
    label: color.name,
    color: color.color,
  })),
);

const fibOptions = computed(() =>
  PRIMARY_COLORS.map((color) => ({
    value: color.key,
    label: color.name,
    color: color.key === "black" ? color.color : `var(--vd-fib-${color.key}-6)`,
  })),
);

const dotOptions = computed(() =>
  NEUTRAL_COLORS.map((color) => ({
    value: color.key,
    label: color.name,
    color: color.color,
  })),
);

const vueSnippet = `<script setup lang="ts">
import { ref } from "vue";
import { VdColorRosette } from "@vanduo-oss/vd3";

const hue = ref("cyan");
const options = [
  { value: "crimson", label: "Crimson", color: "#e03131" },
  { value: "cyan", label: "Cyan", color: "#15aabf" },
  { value: "cobalt", label: "Cobalt", color: "#3b5bdb" },
  { value: "gold", label: "Gold", color: "#f59f00" },
];
<\/script>

<template>
  <VdColorRosette
    v-model="hue"
    ariaLabel="Brand color"
    legend="Brand · 4"
    :options="options"
  />
</template>`;

const propsRows: [string, string, string][] = [
  [
    "options",
    "{ value: string; label: string; color: string }[]",
    "Choices. color is any CSS color, written to --vd-swatch-color.",
  ],
  ["modelValue", "string", "Checked option value. Use v-model."],
  [
    "shape",
    '"blade" | "dot"',
    'Default "blade". Blade is the flared Fibonacci paddle. Dot is the compact ring.',
  ],
  ["legend", "string", 'Optional hub caption, for example "Primary · 24".'],
  ["ariaLabel", "string", "Required accessible name of the radiogroup."],
  [
    "hovered",
    "string | null",
    "Optional hovered value owned by the parent. The hub follows it.",
  ],
];

const eventRows: [string, string, string][] = [
  ["update:modelValue", "value: string", "The option was chosen."],
  ["hover", "value: string", "The pointer entered an option. Does not commit."],
  ["leave", "—", "The pointer left the wheel."],
];

const classRows: [string, string][] = [
  [".vd-color-rosette", "The wheel. role=radiogroup."],
  [".vd-color-rosette.is-blade", "Flared-paddle shape."],
  [".vd-color-rosette.is-dot", "Compact dot ring."],
  [
    ".vd-color-rosette-item",
    "One option. role=radio. is-active, is-hovered, is-left.",
  ],
  [".vd-color-rosette-shape", "Inline SVG of the golden-ratio paddle."],
  [".vd-color-rosette-swatch", "Solid color circle."],
  [".vd-color-rosette-hub", "Center readout: swatch, label, legend."],
];
</script>

<template>
  <section id="color-rosette">
    <h5 class="demo-title"><i class="ph ph-palette"></i>Color rosette</h5>
    <p class="vd-mb-8">
      <strong>VdColorRosette</strong> is the Fibonacci-shape color picker used
      inside
      <RouterLink to="/components/theme-customizer">Theme Customizer</RouterLink
      >. <code>shape="blade"</code> is a 360-degree ring of flared paddles
      (stem, concave waist, circular bulb at about <code>φ²</code>).
      <code>shape="dot"</code> is the compact ring of solid circles. The
      component is a controlled radiogroup: pass <code>options</code> and
      <code>v-model</code>. It does not read or write the theme.
    </p>

    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-swatches"></i>Open Color blades</h6>
      </div>
      <div class="vd-card-body color-rosette-stage">
        <VdColorRosette
          v-model="openPrimary"
          ariaLabel="Open Color primaries"
          :legend="`Open Color · ${openOptions.length}`"
          :options="openOptions"
        />
        <p class="vd-text-sm vd-text-muted vd-mb-0">
          Selected <code>{{ openPrimary }}</code>
        </p>
      </div>
    </div>

    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-spiral"></i>Fibonacci blades</h6>
      </div>
      <div class="vd-card-body color-rosette-stage">
        <p class="vd-mb-5">
          Same keys and the same paddle. Each <code>color</code> is the
          Fibonacci step 6 (<code>var(--vd-fib-*-6)</code>), so the page palette
          stays Open Color.
        </p>
        <VdColorRosette
          v-model="fibPrimary"
          ariaLabel="Fibonacci primaries"
          :legend="`Fibonacci · ${fibOptions.length}`"
          :options="fibOptions"
        />
        <p class="vd-text-sm vd-text-muted vd-mb-0">
          Selected <code>{{ fibPrimary }}</code>
        </p>
      </div>
    </div>

    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-circle"></i>Compact dot ring</h6>
      </div>
      <div class="vd-card-body color-rosette-stage">
        <VdColorRosette
          v-model="dotNeutral"
          shape="dot"
          ariaLabel="Neutral scales"
          legend="Neutral"
          :options="dotOptions"
        />
      </div>
    </div>

    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-code"></i>Usage</h6>
      </div>
      <div class="vd-card-body">
        <DocCodeSnippet :vue="vueSnippet" :default-open="true" />
      </div>
    </div>

    <div class="vd-card vd-card-glow demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><i class="ph ph-list-dashes"></i>API</h6>
      </div>
      <div class="vd-card-body">
        <h4>Props</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 18%">Prop</th>
                <th style="width: 32%">Type</th>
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
        <h4 class="vd-mt-6">Events</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 22%">Event</th>
                <th style="width: 22%">Payload</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in eventRows" :key="row[0]">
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
        <h4 class="vd-mt-6">Classes</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 32%">Class</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in classRows" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.color-rosette-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
</style>
