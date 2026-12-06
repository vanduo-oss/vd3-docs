<script setup lang="ts">
import { computed, ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useWaterField, VdIcon } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useWaterField(root);

const intensity = ref(1.2);
const speed = ref(1.0);
const grain = ref(0.04);
const distort = ref(0.42);

const demoStyle = computed(() => ({
  "--vd-water-intensity": String(intensity.value),
  "--vd-water-speed": String(speed.value),
  "--vd-water-grain": String(grain.value),
  "--vd-water-distort": String(distort.value),
}));

const vue3Wiring = `import { ref } from "vue";
import { useWaterField } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useWaterField(root);
// Scans .vd-water-field hosts; starts when .vd-water-field-active
// (or data-vd-water-active) is present. Theme + --vd-water-* sync automatically.`;

const markupHtml = `<!-- Contained demo -->
<div class="vd-water-field vd-water-field-active" aria-hidden="true"
     style="--vd-water-intensity: 1.2; min-height: 16rem;">
  <canvas class="vd-water-field-canvas"></canvas>
</div>

<!-- Full-viewport atmosphere -->
<div class="vd-water-field vd-water-field-fixed vd-water-field-active"
     aria-hidden="true">
  <canvas class="vd-water-field-canvas"></canvas>
</div>`;

const factoryHtml = `import { createWaterField } from "@vanduo-oss/vd3";

const canvas = document.querySelector("canvas");
const engine = createWaterField(canvas, { reducedMotion: false });
engine?.start();
// engine.syncThemeColors() / engine.syncKnobs() / engine.destroy()`;

const classRows: [string, string, string][] = [
  [
    ".vd-water-field",
    "host",
    "Required host. Holds --vd-water-* knobs; decorative (pointer-events: none).",
  ],
  [
    ".vd-water-field-canvas",
    "child",
    "WebGL canvas. Auto-created by useWaterField if missing.",
  ],
  [
    ".vd-water-field-active",
    "host",
    "Visible + running. Without it the engine stays stopped.",
  ],
  [
    "data-vd-water-active",
    "host",
    'Alternate active flag (any value except "false").',
  ],
  [
    ".vd-water-field-fixed",
    "host",
    "position: fixed; inset: 0 — full-viewport atmosphere.",
  ],
  [
    ".vd-water-field-fill",
    "host",
    "position: absolute; inset: 0 — fill a positioned parent.",
  ],
];

const tokenRows: [string, string, string][] = [
  ["--vd-water-speed", "1.0", "Harmonic flow speed multiplier"],
  ["--vd-water-intensity", "1.2", "Overall fluid color intensity"],
  ["--vd-water-grain", "0.04", "Subtle surface grain strength"],
  ["--vd-water-distort", "0.42", "GPU ripple wave displacement strength"],
  ["--vd-water-scale", "1.0", "Domain-warp spatial frequency scale"],
  ["--vd-water-primary-weight", "0.9", "Primary color contribution"],
  ["--vd-water-neutral-weight", "1.05", "Neutral color contribution"],
  ["--vd-water-alpha", "1", "Fragment output alpha"],
];
</script>

<template>
  <section id="water-field" ref="root">
    <h5 class="demo-title"><VdIcon name="wave-sine" />Water Field</h5>
    <p class="vd-mb-8">
      Zero-dependency WebGL fluid surface driven by golden-angle harmonic domain
      warping and a GPU-native concentric ripple ring buffer. Colors bind live
      to
      <code class="vd-code">--vd-color-primary</code>,
      <code class="vd-code">--vd-neutral-*</code>, and
      <code class="vd-code">--vd-bg-primary</code>.
    </p>

    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6>Interactive Field &amp; Knobs</h6>
          </div>
          <div class="vd-card-body">
            <p class="vd-mb-4">
              Move your pointer across the field to emit concentric water
              ripples, or adjust the <code class="vd-code">--vd-water-*</code>
              variables live.
            </p>
            <div
              class="vd-water-field vd-water-field-active vd-rounded-lg vd-mb-6"
              style="min-height: 20rem"
              :style="demoStyle"
              aria-hidden="true"
            >
              <canvas class="vd-water-field-canvas" />
            </div>

            <div class="vd-row">
              <div class="vd-col-md-3 vd-col-sm-6">
                <label class="vd-form-label"
                  >Intensity ({{ intensity.toFixed(2) }})</label
                >
                <input
                  v-model.number="intensity"
                  type="range"
                  class="vd-range"
                  min="0.5"
                  max="2"
                  step="0.05"
                />
              </div>
              <div class="vd-col-md-3 vd-col-sm-6">
                <label class="vd-form-label"
                  >Speed ({{ speed.toFixed(2) }})</label
                >
                <input
                  v-model.number="speed"
                  type="range"
                  class="vd-range"
                  min="0.2"
                  max="2.5"
                  step="0.05"
                />
              </div>
              <div class="vd-col-md-3 vd-col-sm-6">
                <label class="vd-form-label"
                  >Distort ({{ distort.toFixed(2) }})</label
                >
                <input
                  v-model.number="distort"
                  type="range"
                  class="vd-range"
                  min="0"
                  max="1"
                  step="0.02"
                />
              </div>
              <div class="vd-col-md-3 vd-col-sm-6">
                <label class="vd-form-label"
                  >Grain ({{ grain.toFixed(2) }})</label
                >
                <input
                  v-model.number="grain"
                  type="range"
                  class="vd-range"
                  min="0"
                  max="0.12"
                  step="0.01"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Usage</h6></div>
          <div class="vd-card-body">
            <DocCodeSnippet :html="markupHtml" />
            <DocCodeSnippet class="vd-mt-4" :js="vue3Wiring" />
            <DocCodeSnippet class="vd-mt-4" :js="factoryHtml" />
          </div>
        </div>
      </div>

      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Classes &amp; Variables</h6></div>
          <div class="vd-card-body">
            <div class="vd-table-responsive vd-mb-6">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Selector</th>
                    <th>Role</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="[sel, role, desc] in classRows" :key="sel">
                    <td>
                      <code class="vd-code">{{ sel }}</code>
                    </td>
                    <td>{{ role }}</td>
                    <td>{{ desc }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Variable</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="[v, def, desc] in tokenRows" :key="v">
                    <td>
                      <code class="vd-code">{{ v }}</code>
                    </td>
                    <td>
                      <code class="vd-code">{{ def }}</code>
                    </td>
                    <td>{{ desc }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
