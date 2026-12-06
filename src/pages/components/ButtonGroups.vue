<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { VdButtonGroup, VdButton, VdIcon } from "@vanduo-oss/vd3";

const period = ref("week");
const seg = ref("two");

const vdBtnGroupUsage = `<script setup lang="ts">
import { ref } from "vue";
import { VdButtonGroup, VdButton, VdIcon } from "@vanduo-oss/vd3";

const period = ref("week");
<\/script>

<template>
  <!-- Horizontal group — shared edges; filled buttons get crisp 1px inner dividers -->
  <VdButtonGroup size="md">
    <VdButton variant="primary">Left</VdButton>
    <VdButton variant="primary">Middle</VdButton>
    <VdButton variant="primary">Right</VdButton>
  </VdButtonGroup>

  <!-- Segmented toggle: single selection through v-model.
       Each valued button mirrors the selection with .is-active + aria-pressed="true". -->
  <VdButtonGroup v-model="period" aria-label="Billing period">
    <VdButton variant="neutral" outline value="day">Day</VdButton>
    <VdButton variant="neutral" outline value="week">Week</VdButton>
    <VdButton variant="neutral" outline value="month">Month</VdButton>
  </VdButtonGroup>

  <!-- Toolbar mode: one tab stop; Arrow / Home / End keys move between buttons -->
  <VdButtonGroup toolbar aria-label="Text alignment">
    <VdButton icon variant="ghost" aria-label="Align left"><VdIcon name="arrow-line-left" /></VdButton>
    <VdButton icon variant="ghost" aria-label="Align center"><VdIcon name="text-align-center" /></VdButton>
    <VdButton icon variant="ghost" aria-label="Align right"><VdIcon name="arrow-line-right" /></VdButton>
    <VdButton icon variant="ghost" aria-label="Justify"><VdIcon name="arrow-fat-lines-right" /></VdButton>
  </VdButtonGroup>

  <!-- vertical stack — equal widths, shared edges -->
  <VdButtonGroup vertical>
    <VdButton variant="secondary">Top</VdButton>
    <VdButton variant="secondary">Middle</VdButton>
    <VdButton variant="secondary">Bottom</VdButton>
  </VdButtonGroup>

  <!-- full-width, large -->
  <VdButtonGroup full-width size="lg">
    <VdButton variant="primary">Left</VdButton>
    <VdButton variant="primary">Middle</VdButton>
    <VdButton variant="primary">Right</VdButton>
  </VdButtonGroup>
</template>`;

const vdBtnGroupApi: [string, string][] = [
  [
    ":size",
    "'sm' | 'md' | 'lg' — sizes every button in the group (default 'md').",
  ],
  [":vertical", "Stacks the buttons vertically (adds .vd-btn-group-vertical)."],
  [
    ":full-width",
    "Stretches the group to 100% width (adds .vd-btn-group-full).",
  ],
  [
    ":toolbar",
    'Roving-focus toolbar: role="toolbar", a single tab stop, and Arrow/Home/End keys move focus between the buttons. Default false.',
  ],
  [
    ":aria-label (ariaLabel)",
    'Accessible name for the group (role="group") or toolbar (role="toolbar").',
  ],
  [
    "v-model (modelValue)",
    'string | number — once defined, the group runs in segmented single-select mode: every child <VdButton value="…"> mirrors the selection with .is-active + aria-pressed="true".',
  ],
  [
    "@update:modelValue",
    "Emitted when a valued child button is clicked in segmented mode.",
  ],
  ["default slot", "The VdButton (or .vd-btn) children to group."],
];

const horizontalHtml = `<!-- Horizontal Button Group -->
<div class="vd-btn-group">
  <button class="vd-btn vd-btn-primary">Left</button>
  <button class="vd-btn vd-btn-primary">Middle</button>
  <button class="vd-btn vd-btn-primary">Right</button>
</div>

<!-- Outline segmented group — .is-active + aria-pressed="true" marks the selection.
     Filled siblings get a crisp 1px inner divider; outline siblings share one border. -->
<div class="vd-btn-group" role="group" aria-label="Segmented example">
  <button class="vd-btn vd-btn-outline" aria-pressed="false">One</button>
  <button class="vd-btn vd-btn-outline is-active" aria-pressed="true">Two</button>
  <button class="vd-btn vd-btn-outline" aria-pressed="false">Three</button>
</div>

<!-- Full Width Button Group -->
<div class="vd-btn-group vd-btn-group-full">
  <button class="vd-btn vd-btn-secondary">Left</button>
  <button class="vd-btn vd-btn-secondary">Middle</button>
  <button class="vd-btn vd-btn-secondary">Right</button>
</div>`;

const verticalHtml = `<!-- Vertical Button Group -->
<div class="vd-btn-group-vertical">
  <button class="vd-btn vd-btn-primary">Top</button>
  <button class="vd-btn vd-btn-primary">Middle</button>
  <button class="vd-btn vd-btn-primary">Bottom</button>
</div>

<!-- Small Button Group -->
<div class="vd-btn-group vd-btn-group-sm">
  <button class="vd-btn vd-btn-outline">S1</button>
  <button class="vd-btn vd-btn-outline">S2</button>
  <button class="vd-btn vd-btn-outline">S3</button>
</div>

<!-- Large Button Group -->
<div class="vd-btn-group vd-btn-group-lg">
  <button class="vd-btn vd-btn-outline">L1</button>
  <button class="vd-btn vd-btn-outline">L2</button>
  <button class="vd-btn vd-btn-outline">L3</button>
</div>`;

const apiRows: [string, string, string][] = [
  [
    ".vd-btn-group",
    "Base container for grouping buttons horizontally and removing inner border-radii.",
    "Layout",
  ],
  [
    ".vd-btn-group > .vd-btn",
    "Filled siblings get a crisp 1px inner divider (border-left: 1px solid color-mix(currentcolor 24%, transparent)); outline/ghost siblings overlap by -1px to share a single border.",
    "Detail",
  ],
  [
    ".vd-btn-group-vertical",
    "Base container for grouping buttons vertically (divider becomes border-top).",
    "Layout",
  ],
  [
    ".vd-btn-group-full",
    "Makes the horizontal button group stretch to 100% of its container width.",
    "Utility",
  ],
  [
    ".vd-btn-group-sm",
    "Applies small sizing to all buttons within the group.",
    "Modifier",
  ],
  [
    ".vd-btn-group-lg",
    "Applies large sizing to all buttons within the group.",
    "Modifier",
  ],
  [
    '.is-active / [aria-pressed="true"]',
    "Selected segment inside a group — outline/ghost variants tint, filled variants fill.",
    "State",
  ],
];
</script>

<template>
  <section id="button-groups">
    <h5 class="demo-title"><VdIcon name="squares-four" />Button Groups</h5>
    <p class="vd-mb-8">
      Cluster related buttons so they share edges and read as a single control —
      horizontal or vertical, in three sizes, and optionally full-width. In Vue,
      <code>&lt;VdButtonGroup&gt;</code> also adds segmented
      <code>v-model</code> toggles and roving-focus toolbars.
    </p>

    <!-- VdButtonGroup component (Vue 3) -->
    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>
              <VdIcon
                name="cursor-click"
                class="mr-2"
                style="color: var(--vd-color-primary)"
              />VdButtonGroup component (Vue 3)
            </h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-text-muted vd-mb-5">
              <code>&lt;VdButtonGroup&gt;</code> wraps
              <code>&lt;VdButton&gt;</code> children and applies the group
              layout through the <code>size</code>, <code>vertical</code>, and
              <code>full-width</code> props.
            </p>

            <p class="vd-text-sm vd-text-muted vd-mb-2">
              Segmented toggle (<code>v-model</code>)
            </p>
            <VdButtonGroup
              v-model="period"
              aria-label="Billing period"
              class="vd-mb-2"
            >
              <VdButton variant="neutral" outline value="day">Day</VdButton>
              <VdButton variant="neutral" outline value="week">Week</VdButton>
              <VdButton variant="neutral" outline value="month">Month</VdButton>
            </VdButtonGroup>
            <p class="vd-text-sm vd-text-muted vd-mb-5">
              Click a segment — <code>.is-active</code> and
              <code>aria-pressed="true"</code> follow the
              <code>v-model</code> (currently <code>{{ period }}</code>).
            </p>

            <p class="vd-text-sm vd-text-muted vd-mb-2">
              Toolbar mode (<code>toolbar</code>) — single tab stop, arrow keys
              move between buttons
            </p>
            <VdButtonGroup toolbar aria-label="Text alignment" class="vd-mb-5">
              <VdButton icon variant="ghost" aria-label="Align left">
                <VdIcon name="arrow-line-left" />
              </VdButton>
              <VdButton icon variant="ghost" aria-label="Align center">
                <VdIcon name="text-align-center" />
              </VdButton>
              <VdButton icon variant="ghost" aria-label="Align right">
                <VdIcon name="arrow-line-right" />
              </VdButton>
              <VdButton icon variant="ghost" aria-label="Justify">
                <VdIcon name="arrow-fat-lines-right" />
              </VdButton>
            </VdButtonGroup>

            <div class="vd-row vd-gap-4 vd-mb-4">
              <div class="vd-col-12 vd-col-sm-6">
                <p class="vd-text-sm vd-text-muted vd-mb-2">
                  Horizontal (default) — primary, crisp 1px inner dividers
                </p>
                <VdButtonGroup>
                  <VdButton variant="primary">Left</VdButton>
                  <VdButton variant="primary">Middle</VdButton>
                  <VdButton variant="primary">Right</VdButton>
                </VdButtonGroup>
              </div>
              <div class="vd-col-12 vd-col-sm-6">
                <p class="vd-text-sm vd-text-muted vd-mb-2">Vertical</p>
                <VdButtonGroup vertical>
                  <VdButton variant="secondary">Top</VdButton>
                  <VdButton variant="secondary">Middle</VdButton>
                  <VdButton variant="secondary">Bottom</VdButton>
                </VdButtonGroup>
              </div>
            </div>

            <p class="vd-text-sm vd-text-muted vd-mb-2">
              Horizontal secondary — the 1px divider shows on filled siblings
              too
            </p>
            <VdButtonGroup class="vd-mb-5">
              <VdButton variant="secondary">Left</VdButton>
              <VdButton variant="secondary">Middle</VdButton>
              <VdButton variant="secondary">Right</VdButton>
            </VdButtonGroup>

            <p class="vd-text-sm vd-text-muted vd-mb-2">Full width · large</p>
            <VdButtonGroup full-width size="lg" class="vd-mb-5">
              <VdButton variant="primary">Left</VdButton>
              <VdButton variant="primary">Middle</VdButton>
              <VdButton variant="primary">Right</VdButton>
            </VdButtonGroup>

            <h4 class="vd-mt-4">Usage</h4>
            <DocCodeSnippet :vue="vdBtnGroupUsage" :default-open="true" />

            <h4 class="vd-mt-6">Component API (Vue 3)</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Prop / slot</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in vdBtnGroupApi" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="vd-text-sm vd-text-muted vd-mt-4 vd-mb-0">
              The raw <code>.vd-btn-group</code> classes below ship in VD3 UI's
              CSS and back the same layout for non-Vue markup.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Horizontal Group</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="vd-btn-group vd-mb-5">
              <button class="vd-btn vd-btn-primary">Left</button>
              <button class="vd-btn vd-btn-primary">Middle</button>
              <button class="vd-btn vd-btn-primary">Right</button>
            </div>
            <div
              class="vd-btn-group vd-mb-2"
              role="group"
              aria-label="Segmented example"
            >
              <button
                type="button"
                class="vd-btn vd-btn-outline"
                :class="{ 'is-active': seg === 'one' }"
                :aria-pressed="seg === 'one'"
                @click="seg = 'one'"
              >
                One
              </button>
              <button
                type="button"
                class="vd-btn vd-btn-outline"
                :class="{ 'is-active': seg === 'two' }"
                :aria-pressed="seg === 'two'"
                @click="seg = 'two'"
              >
                Two
              </button>
              <button
                type="button"
                class="vd-btn vd-btn-outline"
                :class="{ 'is-active': seg === 'three' }"
                :aria-pressed="seg === 'three'"
                @click="seg = 'three'"
              >
                Three
              </button>
            </div>
            <p class="vd-text-sm vd-text-muted vd-mb-5">
              Live: clicking One / Two / Three moves <code>.is-active</code> +
              <code>aria-pressed="true"</code> (wired to a ref in this demo).
            </p>
            <p class="vd-mt-3">Full width (<code>.vd-btn-group-full</code>):</p>
            <div class="vd-btn-group vd-btn-group-full vd-mb-5">
              <button class="vd-btn vd-btn-secondary">Left</button>
              <button class="vd-btn vd-btn-secondary">Middle</button>
              <button class="vd-btn vd-btn-secondary">Right</button>
            </div>
            <DocCodeSnippet :html="horizontalHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>Vertical Group &amp; Sizes</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="vd-btn-group-vertical vd-mb-5">
              <button class="vd-btn vd-btn-primary">Top</button>
              <button class="vd-btn vd-btn-primary">Middle</button>
              <button class="vd-btn vd-btn-primary">Bottom</button>
            </div>
            <p class="vd-mt-3">Small group (<code>.vd-btn-group-sm</code>):</p>
            <div class="vd-btn-group vd-btn-group-sm vd-mb-5">
              <button class="vd-btn vd-btn-outline">S1</button>
              <button class="vd-btn vd-btn-outline">S2</button>
              <button class="vd-btn vd-btn-outline">S3</button>
            </div>
            <p class="vd-mt-3">Large group (<code>.vd-btn-group-lg</code>):</p>
            <div class="vd-btn-group vd-btn-group-lg">
              <button class="vd-btn vd-btn-outline">L1</button>
              <button class="vd-btn vd-btn-outline">L2</button>
              <button class="vd-btn vd-btn-outline">L3</button>
            </div>
            <DocCodeSnippet :html="verticalHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference — full-width row -->
    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6 id="api" class="docs-heading">
              <VdIcon
                name="list-dashes"
                class="mr-2"
                style="color: var(--vd-color-primary)"
              />API Reference
            </h6>
          </div>
          <div class="vd-card-body">
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-hover">
                <thead>
                  <tr>
                    <th style="width: 25%">Class Name</th>
                    <th style="width: 55%">Description</th>
                    <th style="width: 20%">Type</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in apiRows" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                    <td>{{ row[2] }}</td>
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
