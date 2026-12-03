<script setup lang="ts">
import { ref } from "vue";
import { useSurface } from "@vanduo-oss/vd3";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";

const driftRoot = ref<HTMLElement | null>(null);
useSurface(driftRoot, { amplitude: 16, speed: 1 });

const variants = [
  {
    id: "mesh",
    title: "Mesh",
    blurb:
      "Soft radials + micro-stripes over a warm spectrum — classic glass stage.",
  },
  {
    id: "stripe",
    title: "Stripe",
    blurb:
      "Bold diagonal bands on blue → purple → orange. High-energy hero fill.",
  },
  {
    id: "noise",
    title: "Noise",
    blurb: "Grainy stipple over slate / indigo / magenta for editorial depth.",
  },
  {
    id: "aurora",
    title: "Aurora",
    blurb: "Overlapping color ribbons — calm atmosphere for marketing bands.",
  },
  {
    id: "dots",
    title: "Dots",
    blurb: "Polka lattice on a cool field — playful without fighting frost.",
  },
  {
    id: "grid",
    title: "Grid",
    blurb: "Fine technical lattice for dashboards and product chrome.",
  },
  {
    id: "phi-radial",
    title: "Golden horizon",
    blurb:
      "Dual elliptical blooms at (61.8%, 38.2%) and (38.2%, 61.8%) over a 137.508° base.",
  },
  {
    id: "golden-wave",
    title: "Golden wave",
    blurb: "Crossed 137.508° and 222.492° bands at 13px, 21px, 34px, and 55px.",
  },
  {
    id: "fib-lattice",
    title: "Fibonacci lattice",
    blurb: "Nested grids at 13px, 34px, and 89px.",
  },
  {
    id: "golden-prism",
    title: "Golden prism",
    blurb:
      "Conic sectors anchored at (61.8%, 38.2%) with stops at 137.508° and 222.492°.",
  },
  {
    id: "phyllotaxis",
    title: "Phyllotaxis",
    blurb: "Vogel 137.508° seed field on a 233px tile, plus Fibonacci rings.",
  },
  {
    id: "spiral",
    title: "Golden spiral",
    blurb:
      "610×377 rectangle subdivision with an inscribed quarter-turn spiral.",
  },
  {
    id: "vortex",
    title: "Vortex",
    blurb: "Four-arm 16.18° inflow curves and Fibonacci isobars.",
  },
  {
    id: "caustic",
    title: "Caustic",
    blurb: "144×89 tile of phase-shifted golden-ratio light filaments.",
  },
] as const;

const intensities = [
  { step: 2, label: "Whisper", power: "φ⁻²" },
  { step: 3, label: "Soft", power: "φ⁻¹" },
  { step: 5, label: "Default", power: "φ⁰" },
  { step: 8, label: "Bold", power: "φ^0.5" },
  { step: 13, label: "Vivid", power: "φ¹" },
] as const;

const pairings = [
  [".vd-surface-phi-radial", ".vd-glass-5 or .vd-glass-8 + .vd-glass-caustic"],
  [
    ".vd-surface-golden-wave",
    ".vd-glass-8 or .vd-glass-13 + .vd-glass-adaptive",
  ],
  [".vd-surface-fib-lattice", ".vd-glass-5 + .vd-glass-obsidian"],
  [
    ".vd-surface-golden-prism",
    ".vd-glass-13 or .vd-glass-21 + .vd-glass-caustic",
  ],
  [".vd-surface-phyllotaxis", ".vd-glass-8 + .vd-glass-caustic"],
  [".vd-surface-spiral", ".vd-glass-8 or .vd-glass-13 + .vd-glass-obsidian"],
  [".vd-surface-vortex", ".vd-glass-8 + .vd-glass-caustic"],
  [".vd-surface-caustic", ".vd-glass-5 or .vd-glass-8 + .vd-glass-caustic"],
] as const;

const intensityHtml = `<div class="vd-surface vd-surface-stripe vd-surface-2">…</div>
<div class="vd-surface vd-surface-stripe vd-surface-3">…</div>
<div class="vd-surface vd-surface-stripe vd-surface-5">…</div>
<div class="vd-surface vd-surface-stripe vd-surface-8">…</div>
<div class="vd-surface vd-surface-stripe vd-surface-13">…</div>`;

const baseHtml = `<!-- Decorative Surface + Seemore Glass -->
<section class="vd-surface vd-surface-aurora vd-surface-5">
  <div class="vd-glass vd-glass-8 vd-glass-adaptive vd-glass-floating">
    Frosted content
  </div>
</section>

<section class="vd-surface vd-surface-phi-radial vd-surface-8">
  <div class="vd-glass vd-glass-8 vd-glass-caustic">
    Caustic frost on the golden horizon
  </div>
</section>`;

const motionHtml = `<script setup>
import { ref } from 'vue';
import { useSurface } from '@vanduo-oss/vd3';

const driftRoot = ref(null);
useSurface(driftRoot, { amplitude: 16, speed: 1 });
<\/script>

<template>
  <section
    ref="driftRoot"
    class="vd-surface vd-surface-phi-radial vd-surface-5"
    data-surface-drift
    data-surface-parallax
  >
    <div class="vd-glass vd-glass-3 vd-glass-caustic">…</div>
  </section>
</template>`;

const tokens: [string, string, string][] = [
  ["--vd-surface-intensity", "Pattern layer strength", "1 (step 5, φ⁰)"],
  ["--vd-surface-contrast", "Dark-layer punch", "1 (step 5)"],
  ["--vd-surface-min-height", "Default min-height", "12rem"],
  ["--vd-surface-base", "Variant base gradient", "set per variant"],
  ["--vd-golden-angle", "Surface light vector", "137.508deg"],
  ["--vd-golden-angle-conj", "Conjugate wave angle", "222.492deg"],
  ["--vd-surface-focal-x", "Primary focal x", "61.8%"],
  ["--vd-surface-focal-y", "Primary focal y", "38.2%"],
  ["--vd-surface-focal-x-alt", "Secondary focal x", "38.2%"],
  ["--vd-surface-focal-y-alt", "Secondary focal y", "61.8%"],
];
</script>

<template>
  <section id="surfaces">
    <h5 class="demo-title">
      <i class="ph ph-checkerboard"></i>Decorative Surfaces
    </h5>
    <p class="vd-mb-6">
      Surfaces are reusable backdrop fills for heroes, marketing bands, and
      <RouterLink to="/effects/glass">Seemore Glass</RouterLink> demos. Ship
      <code>.vd-surface</code> plus a variant, then tune Fibonacci intensity
      with <code>.vd-surface-2|3|5|8|13</code> (powers of φ). Primary mixes use
      <code>color-mix(in oklab, …)</code>.
    </p>

    <div class="vd-row vd-mb-6">
      <div
        v-for="v in variants"
        :key="v.id"
        class="vd-col-12 vd-col-md-6 vd-col-lg-4 vd-mb-4"
      >
        <div class="vd-card vd-card-glow demo-card surface-card">
          <div
            class="vd-surface vd-surface-5 surface-preview"
            :class="`vd-surface-${v.id}`"
          >
            <div class="vd-glass vd-glass-5 surface-glass">
              <strong>{{ v.title }}</strong>
              <code>.vd-surface-{{ v.id }}</code>
            </div>
          </div>
          <div class="vd-card-body">
            <p class="vd-text-muted" style="margin: 0; font-size: 0.9rem">
              {{ v.blurb }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Intensity modifiers</h6></div>
          <div class="vd-card-body">
            <p class="vd-text-muted vd-mb-4">
              Intensity adjusts pattern opacity/contrast — not blur — so
              Surfaces stay cheap under glass.
            </p>
            <div class="vd-row">
              <div
                v-for="i in intensities"
                :key="i.step"
                class="vd-col-12 vd-col-md-4 vd-mb-4"
              >
                <div
                  class="vd-surface vd-surface-stripe surface-preview"
                  :class="`vd-surface-${i.step}`"
                >
                  <div class="vd-glass vd-glass-5 surface-glass">
                    <strong>{{ i.label }}</strong>
                    <code>.vd-surface-{{ i.step }}</code>
                    <span>{{ i.power }}</span>
                  </div>
                </div>
              </div>
            </div>
            <DocCodeSnippet :html="intensityHtml" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Pairing recipe</h6></div>
          <div class="vd-card-body">
            <div class="vd-surface vd-surface-aurora vd-surface-5 surface-hero">
              <div
                class="vd-glass vd-glass-8 vd-glass-adaptive vd-glass-floating surface-hero-panel"
              >
                <h4 style="color: var(--vd-color-primary); margin-top: 0">
                  Surface + Seemore Glass
                </h4>
                <p>
                  Put busy color in the Surface; keep one Fibonacci glass step
                  on the content panel. Consumers get the same classes we use in
                  docs.
                </p>
                <RouterLink to="/effects/glass" class="vd-btn vd-btn-primary">
                  Explore Seemore Glass
                </RouterLink>
              </div>
            </div>
            <DocCodeSnippet class="vd-mt-4" :html="baseHtml" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Focal drift</h6></div>
          <div class="vd-card-body">
            <p class="vd-text-muted vd-mb-4">
              <code>useSurface(driftRoot, { amplitude: 16, speed: 1 })</code>
              moves <code>--vd-surface-focal-x</code> and
              <code>--vd-surface-focal-y</code> on this card.
              <code>[data-surface-drift]</code> follows a 1 : φ Lissajous curve
              (±16 points at 1 rad/s).
              <code>[data-surface-parallax]</code> offsets by
              <code>nx × 8</code> (about ±4 points). Library defaults stay 5.5
              points, 0.45 rad/s, and <code>nx × 8</code>. The loop pauses
              off-screen and stops under
              <code>prefers-reduced-motion: reduce</code>.
            </p>
            <div
              ref="driftRoot"
              class="vd-surface vd-surface-phi-radial vd-surface-5 surface-hero"
              data-surface-drift
              data-surface-parallax
            >
              <div
                class="vd-glass vd-glass-3 vd-glass-caustic surface-hero-panel"
              >
                <h4 style="margin-top: 0">Golden horizon + caustic glass</h4>
                <p style="margin-bottom: 0">
                  Drift and pointer parallax stay inside this surface.
                </p>
              </div>
            </div>
            <DocCodeSnippet class="vd-mt-4" :html="motionHtml" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Recommended glass pairings</h6></div>
          <div class="vd-card-body">
            <table class="vd-table">
              <thead>
                <tr>
                  <th>Surface</th>
                  <th>Glass</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="[surface, glass] in pairings" :key="surface">
                  <td>
                    <code>{{ surface }}</code>
                  </td>
                  <td>
                    <code>{{ glass }}</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Tokens</h6></div>
          <div class="vd-card-body">
            <table class="vd-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Role</th>
                  <th>Default</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="[name, role, def] in tokens" :key="name">
                  <td>
                    <code>{{ name }}</code>
                  </td>
                  <td>{{ role }}</td>
                  <td>
                    <code>{{ def }}</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.surface-card {
  overflow: hidden;
}
.surface-preview {
  min-height: 10rem;
  border-radius: 0;
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.surface-glass {
  border-radius: var(--vd-radius-fib-5, 0.5rem);
  padding: 0.85rem 1rem;
  text-align: center;
  display: grid;
  gap: 0.25rem;
}
.surface-hero {
  min-height: 16rem;
  border-radius: var(--vd-radius-fib-8, 0.75rem);
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.surface-hero-panel {
  max-width: 28rem;
  width: 100%;
  border-radius: var(--vd-radius-fib-8, 0.75rem);
  padding: 1.5rem;
}
</style>
