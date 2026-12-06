<script setup lang="ts">
import { VdIcon } from "@vanduo-oss/vd3";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import ButtonExample from "@/examples/ButtonExample.vue";
import vue3Usage from "@/examples/ButtonExample.vue?raw";

const vue3Api: [string, string][] = [
  [
    ":variant",
    'primary | secondary | success | warning | danger | info | ghost | ink | neutral (default "primary"). "neutral" is the quiet pair: .vd-btn-ghost-subtle at rest, .vd-btn-outline when :outline.',
  ],
  [":size", 'sm | md | lg (default "md").'],
  [
    ":loading",
    "Shows a spinner and blocks clicks (adds .is-loading and a .vd-btn-spinner child; label is blanked).",
  ],
  [":disabled", "Disables the button."],
  [
    ":ring",
    "Draws a detached outer ring around the button (adds .vd-btn-ring). Layers on any variant and size; default false.",
  ],
  [
    ":icon",
    "Adds .vd-btn-icon — a true 1:1 square (sm 34×34, md 42×42, lg 55×55 via aspect-ratio). Pair with :circle to round it. Default false.",
  ],
  [
    ":circle",
    "Adds .vd-btn-circle (border-radius: 9999px) — rounds an icon button. Default false.",
  ],
  [
    ":active",
    "Persistent selected look — adds .is-active. Default false.",
  ],
  [
    ":pressed",
    'Toggle semantics — renders aria-pressed="true/false" when set; when absent no aria-pressed attribute is rendered at all. Default undefined.',
  ],
  [
    ":value",
    'Segmented-selection token inside a <VdButtonGroup v-model="…">: the matching button gets .is-active + aria-pressed="true" and clicks emit update:modelValue on the group.',
  ],
  [":outline", "Adds .vd-btn-outline. Default false."],
  [":block", "Adds .vd-btn-block so the button fills its row. Default false."],
  [":type", 'button | submit | reset (default "button").'],
  ["@click", "Emitted on click (suppressed while disabled or loading)."],
];

const variantsHtml = `<button class="vd-btn vd-btn-primary">Primary</button>
<button class="vd-btn vd-btn-secondary">Secondary</button>
<button class="vd-btn vd-btn-success">Success</button>
<button class="vd-btn vd-btn-warning">Warning</button>
<button class="vd-btn vd-btn-danger">Danger</button>
<button class="vd-btn vd-btn-info">Info</button>
<button class="vd-btn vd-btn-outline">Outline</button>
<button class="vd-btn vd-btn-outline-primary">Outline Primary</button>
<button class="vd-btn vd-btn-outline-secondary">Outline Secondary</button>`;

const variantsCss = `.vd-btn {
  display: inline-block;
  padding: var(--vd-btn-padding-y) var(--vd-btn-padding-x);
  font-weight: var(--vd-font-weight-medium);
  border-radius: var(--vd-btn-border-radius);
  cursor: pointer;
  transition: all 0.15s ease;
}

.vd-btn-primary {
  background-color: var(--vd-color-primary);
  color: var(--vd-text-on-primary);
}

/* .vd-btn-outline keeps a neutral border;
 * .vd-btn-outline-primary / -secondary take the brand border + fill on hover. */
.vd-btn-outline {
  border: 1px solid var(--vd-border-color);
  color: var(--vd-text-secondary);
}`;

const sizesHtml = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; margin-bottom: 1rem">
  <button class="vd-btn vd-btn-primary vd-btn-sm">Small</button>
  <button class="vd-btn vd-btn-primary">Default</button>
  <button class="vd-btn vd-btn-primary vd-btn-lg">Large</button>
</div>
<!-- Block button sits flush on its own row, left edge at 0 -->
<button class="vd-btn vd-btn-primary vd-btn-block">Block Button</button>`;

const sizesCss = `.vd-btn-sm {
  padding: var(--vd-btn-padding-y-sm) var(--vd-btn-padding-x-sm);
  font-size: var(--vd-font-size-sm);
}

.vd-btn-lg {
  padding: var(--vd-btn-padding-y-lg) var(--vd-btn-padding-x-lg);
  font-size: var(--vd-font-size-lg);
}

.vd-btn-block {
  display: block;
  width: 100%;
}`;

const inkHtml = `<button class="vd-btn vd-btn-ink vd-btn-sm">Small</button>
<button class="vd-btn vd-btn-ink">Default</button>
<button class="vd-btn vd-btn-ink vd-btn-lg">Large</button>

<button class="vd-btn vd-btn-ink vd-btn-ring">Ink + ring</button>`;

const inkCss = `/* Fat single stroke on the border box — not .vd-btn-ring.
 * Light hover: white on black. Dark hover: on-fill ink on primary. */
.vd-btn-ink {
  background-color: transparent;
  border: 2px solid var(--vd-color-primary);
  color: var(--vd-color-primary);
}

.vd-btn-ink:hover:not(:disabled):not(.disabled):not(.is-disabled) {
  background-color: var(--vd-color-black);
  border-color: var(--vd-color-black);
  color: var(--vd-color-white);
}

[data-theme="dark"] .vd-btn-ink:hover:not(:disabled):not(.disabled):not(.is-disabled) {
  background-color: var(--vd-color-primary);
  border-color: var(--vd-color-primary);
  color: var(--vd-text-on-primary);
}`;

const ghostHtml = `<button class="vd-btn vd-btn-ghost">Ghost</button>
<button class="vd-btn vd-btn-ghost-primary">Ghost Primary</button>
<button class="vd-btn vd-btn-ghost-secondary">Ghost Secondary</button>
<button class="vd-btn vd-btn-ghost-success">Ghost Success</button>
<button class="vd-btn vd-btn-ghost-error">Ghost Error</button>
<button class="vd-btn vd-btn-ghost-subtle">Ghost Subtle</button>`;

const ringHtml = `<button class="vd-btn vd-btn-primary vd-btn-ring">Primary</button>
<button class="vd-btn vd-btn-success vd-btn-ring">Success</button>
<button class="vd-btn vd-btn-danger vd-btn-ring">Danger</button>
<button class="vd-btn vd-btn-outline vd-btn-ring">Outline</button>
<button class="vd-btn vd-btn-ghost-primary vd-btn-ring">Ghost</button>

<button class="vd-btn vd-btn-primary vd-btn-ring vd-btn-sm">Small</button>
<button class="vd-btn vd-btn-primary vd-btn-ring">Default</button>
<button class="vd-btn vd-btn-primary vd-btn-ring vd-btn-lg">Large</button>`;

const ringCss = `/* The ring is drawn on ::before, outside the border box, so the
 * gap is real transparency — it works on cards, glass and imagery.
 * Retune it with the custom properties rather than overriding rules.
 * The stroke is px (a hairline is physical, not typographic); the
 * gap is rem, so it scales with your type scale. */
.vd-btn-ring {
  --vd-btn-ring-width: 2px;
  --vd-btn-ring-gap: 0.25rem;     /* 4px - fib */
  --vd-btn-ring-color: currentcolor;
}`;

const iconHtml = `<!-- Icon buttons are true 1:1 squares: sm 34×34, md 42×42, lg 55×55 -->
<button class="vd-btn vd-btn-icon vd-btn-primary vd-btn-sm" aria-label="Add small"><VdIcon name="plus" /></button>
<button class="vd-btn vd-btn-icon vd-btn-primary" aria-label="Add"><VdIcon name="plus" /></button>
<button class="vd-btn vd-btn-icon vd-btn-primary vd-btn-lg" aria-label="Add large"><VdIcon name="plus" /></button>

<button class="vd-btn vd-btn-icon vd-btn-secondary" aria-label="Edit"><VdIcon name="pencil-simple" /></button>
<button class="vd-btn vd-btn-icon vd-btn-success" aria-label="Confirm"><VdIcon name="check" /></button>
<button class="vd-btn vd-btn-icon vd-btn-danger" aria-label="Delete"><VdIcon name="trash" /></button>
<button class="vd-btn vd-btn-icon vd-btn-outline" aria-label="More options"><VdIcon name="dots-three" /></button>

<!-- .vd-btn-circle rounds an icon button -->
<button class="vd-btn vd-btn-icon vd-btn-circle vd-btn-primary" aria-label="Add round"><VdIcon name="plus" /></button>
<button class="vd-btn vd-btn-icon vd-btn-circle vd-btn-outline" aria-label="More round"><VdIcon name="dots-three" /></button>`;

const iconVue = `<script setup lang="ts">
import { VdButton, VdIcon } from "@vanduo-oss/vd3";
<\/script>

<template>
  <VdButton icon variant="primary" size="sm" aria-label="Add small"><VdIcon name="plus" /></VdButton>
  <VdButton icon variant="primary" aria-label="Add"><VdIcon name="plus" /></VdButton>
  <VdButton icon variant="primary" size="lg" aria-label="Add large"><VdIcon name="plus" /></VdButton>

  <!-- round icon button -->
  <VdButton icon circle variant="outline" aria-label="More options"><VdIcon name="dots-three" /></VdButton>
</template>`;

const loadingHtml = `<button class="vd-btn vd-btn-primary vd-btn-sm is-loading" aria-busy="true">
  <span class="vd-btn-spinner" aria-hidden="true"></span>
  Small
</button>
<button class="vd-btn vd-btn-primary is-loading" aria-busy="true">
  <span class="vd-btn-spinner" aria-hidden="true"></span>
  Default
</button>
<button class="vd-btn vd-btn-primary vd-btn-lg is-loading" aria-busy="true">
  <span class="vd-btn-spinner" aria-hidden="true"></span>
  Large
</button>
<button class="vd-btn vd-btn-outline is-loading" aria-busy="true">
  <span class="vd-btn-spinner" aria-hidden="true"></span>
  Outline
</button>`;

interface ClassRef {
  cls: string;
  desc: string;
  type: string;
}
const classRef: ClassRef[] = [
  {
    cls: ".vd-btn",
    desc: "Base button class — required on all buttons",
    type: "Base",
  },
  { cls: ".vd-btn-primary", desc: "Primary action color", type: "Variant" },
  {
    cls: ".vd-btn-secondary",
    desc: "Secondary/neutral action color",
    type: "Variant",
  },
  {
    cls: ".vd-btn-success",
    desc: "Success/positive action color",
    type: "Variant",
  },
  {
    cls: ".vd-btn-warning",
    desc: "Warning/caution action color",
    type: "Variant",
  },
  {
    cls: ".vd-btn-danger",
    desc: 'Danger/destructive action color — unified status name (matches Vue variant="danger")',
    type: "Variant",
  },
  {
    cls: ".vd-btn-error",
    desc: "Retained backward-compatible alias for .vd-btn-danger",
    type: "Variant",
  },
  { cls: ".vd-btn-info", desc: "Informational action color", type: "Variant" },
  {
    cls: ".vd-btn-outline",
    desc: "Outlined button with a neutral border — add -primary / -secondary / … for a brand or status border",
    type: "Variant",
  },
  {
    cls: ".vd-btn-outline-primary",
    desc: "Outlined button with the primary (brand) border and hover fill",
    type: "Variant",
  },
  {
    cls: ".vd-btn-outline-secondary",
    desc: "Outlined button with the secondary border and hover fill",
    type: "Variant",
  },
  {
    cls: ".vd-btn-ink",
    desc: 'Fat single 2px outline (not the ring). Hover fills black in light. On this docs site in dark, hover fills solid primary with dark ink. Also VdButton variant="ink".',
    type: "Variant",
  },
  { cls: ".vd-btn-sm", desc: "Small button size", type: "Size" },
  { cls: ".vd-btn-lg", desc: "Large button size", type: "Size" },
  { cls: ".vd-btn-block", desc: "Full-width block button", type: "Size" },
  {
    cls: ".vd-btn-ghost",
    desc: "Borderless ghost — transparent background and border, hover tint only",
    type: "Variant",
  },
  {
    cls: ".vd-btn-ghost-primary … .vd-btn-ghost-error",
    desc: "Ghost with color-tinted hover/active states (still borderless at rest)",
    type: "Variant",
  },
  {
    cls: ".vd-btn-ghost-subtle",
    desc: 'The bordered ghost: a subtle 1px --vd-border-color border at rest. Also what VdButton variant="neutral" renders when not outlined',
    type: "Variant",
  },
  {
    cls: ".vd-btn-icon",
    desc: "Square icon-only button — true 1:1 via aspect-ratio (sm 34×34, md 42×42, lg 55×55). Requires an aria-label; pair with .vd-btn-circle to round it",
    type: "Modifier",
  },
  {
    cls: ".vd-btn-circle",
    desc: "Fully rounds a button (border-radius: 9999px) — the circular modifier for icon buttons (:icon + :circle)",
    type: "Modifier",
  },
  {
    cls: ".vd-btn-ring",
    desc: "Detached outer ring with a transparent gap — layers on any variant and size. Suppressed inside .vd-btn-group. Tune with --vd-btn-ring-width / -gap / -color",
    type: "Modifier",
  },
  {
    cls: ".is-active / [aria-pressed=\"true\"]",
    desc: "Selected/pressed look on outline, ghost and filled variants — set via the class/attribute, VdButton :active / :pressed, or a segmented VdButtonGroup v-model",
    type: "State (class/attr)",
  },
  {
    cls: ".is-loading",
    desc: "Loading state — blanks the label and shows a spinner (prefer a .vd-btn-spinner child, matching VdButton; legacy ::after alone is fine for outline/ghost)",
    type: "State (class)",
  },
  {
    cls: ".vd-btn-spinner",
    desc: "Real spinner element used by VdButton :loading — suppresses the legacy ::after and keeps solid-variant colours correct",
    type: "State (child)",
  },
  {
    cls: ".vd-btn-full",
    desc: "Alias of .vd-btn-block — full-width (display: block)",
    type: "Size",
  },
  {
    cls: "disabled",
    desc: "Disables interaction and dims button",
    type: "State (attr)",
  },
];
</script>

<template>
  <section id="buttons">
    <h5 class="demo-title"><VdIcon name="cursor-click" />Buttons</h5>
    <p class="vd-mb-8">
      Clickable actions in contextual color variants, three sizes, and outline,
      ink, ghost, ring, and icon looks, with built-in loading and disabled
      states. Filled primary and status chrome uses contrast-aware on-fill ink
      (<code>--vd-text-on-primary</code> / <code>--vd-text-on-status</code>):
      bright hues keep dark labels in light and dark.
    </p>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Button Variants</h6></div>
          <div
            class="vd-card-body btn-demo-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              Filled status variants first, then outlines:
              <code>.vd-btn-outline</code> keeps a <strong>neutral</strong> border,
              while <code>.vd-btn-outline-primary</code> /
              <code>.vd-btn-outline-secondary</code> take the
              <strong>brand / status border</strong> and fill on hover.
            </p>
            <div class="btn-demo-grid" data-demo="variants">
              <button class="vd-btn vd-btn-primary">Primary</button>
              <button class="vd-btn vd-btn-secondary">Secondary</button>
              <button class="vd-btn vd-btn-success">Success</button>
              <button class="vd-btn vd-btn-warning">Warning</button>
              <button class="vd-btn vd-btn-danger">Danger</button>
              <button class="vd-btn vd-btn-info">Info</button>
              <button class="vd-btn vd-btn-outline">Outline</button>
              <button class="vd-btn vd-btn-outline-primary">
                Outline Primary
              </button>
              <button class="vd-btn vd-btn-outline-secondary">
                Outline Secondary
              </button>
            </div>
            <DocCodeSnippet
              :html="variantsHtml"
              :css="variantsCss"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Button Sizes</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="btn-demo-sizes vd-mb-4" data-demo="sizes">
              <button class="vd-btn vd-btn-primary vd-btn-sm">Small</button>
              <button class="vd-btn vd-btn-primary">Default</button>
              <button class="vd-btn vd-btn-primary vd-btn-lg">Large</button>
            </div>
            <button class="vd-btn vd-btn-primary vd-btn-block">
              Block Button
            </button>
            <DocCodeSnippet
              :html="sizesHtml"
              :css="sizesCss"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Button States</h6></div>
          <div class="vd-card-body">
            <p class="vd-text-muted vd-mb-6">
              Press is the live <code>:active</code> state — hold it down.
            </p>
            <button class="vd-btn vd-btn-primary">Normal</button>
            <button class="vd-btn vd-btn-primary" disabled>Disabled</button>
            <button class="vd-btn vd-btn-primary" type="button">Press</button>
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Ghost Buttons</h6></div>
          <div
            class="vd-card-body btn-demo-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              The <code>.vd-btn-ghost*</code> family is
              <strong>borderless</strong> at rest — transparent border, hover
              tint only. <code>.vd-btn-ghost-subtle</code> is the exception: it
              carries a <strong>subtle 1px</strong>
              <code>--vd-border-color</code> border, so it reads as a quiet
              outlined button (it is also <code>variant="neutral"</code> at
              rest).
            </p>
            <div class="btn-demo-grid" data-demo="ghost">
              <button class="vd-btn vd-btn-ghost">Ghost</button>
              <button class="vd-btn vd-btn-ghost-primary">Ghost Primary</button>
              <button class="vd-btn vd-btn-ghost-secondary">
                Ghost Secondary
              </button>
              <button class="vd-btn vd-btn-ghost-success">Ghost Success</button>
              <button class="vd-btn vd-btn-ghost-error">Ghost Error</button>
              <button class="vd-btn vd-btn-ghost-subtle">Ghost Subtle</button>
            </div>
            <DocCodeSnippet :html="ghostHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Ink Buttons</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-mb-6">
              A fat single outline on the border box — not the detached
              <code>.vd-btn-ring</code> halo, and not the 1px
              <code>.vd-btn-outline</code> stroke that fills primary on hover.
              Rest is transparent; hover fills black with a white label in
              light, and solid primary with on-fill ink in dark. Use it as
              <code>variant="ink"</code> or <code>.vd-btn-ink</code> on a link
              styled as a button.
            </p>
            <div class="btn-demo-sizes" data-demo="ink-sizes">
              <button class="vd-btn vd-btn-ink vd-btn-sm">Small</button>
              <button class="vd-btn vd-btn-ink">Default</button>
              <button class="vd-btn vd-btn-ink vd-btn-lg">Large</button>
            </div>
            <div class="vd-mt-6">
              <button class="vd-btn vd-btn-ink vd-btn-ring">Ink + ring</button>
            </div>
            <DocCodeSnippet
              :html="inkHtml"
              :css="inkCss"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Ring Buttons</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-mb-6">
              A detached outer ring for the one action you want read first on a
              screen that already uses solid buttons everywhere. It is a
              modifier, not a variant — add <code>.vd-btn-ring</code> to
              whatever button you already have. The gap is transparent, so it
              keeps working on cards, glass and imagery.
            </p>
            <div class="btn-demo-sizes vd-mb-6">
              <button class="vd-btn vd-btn-primary vd-btn-ring">Primary</button>
              <button class="vd-btn vd-btn-success vd-btn-ring">Success</button>
              <button class="vd-btn vd-btn-danger vd-btn-ring">Danger</button>
              <button class="vd-btn vd-btn-outline vd-btn-ring">Outline</button>
              <button class="vd-btn vd-btn-ghost-primary vd-btn-ring">
                Ghost
              </button>
            </div>
            <div class="btn-demo-sizes">
              <button class="vd-btn vd-btn-primary vd-btn-ring vd-btn-sm">
                Small
              </button>
              <button class="vd-btn vd-btn-primary vd-btn-ring">Default</button>
              <button class="vd-btn vd-btn-primary vd-btn-ring vd-btn-lg">
                Large
              </button>
            </div>
            <DocCodeSnippet
              :html="ringHtml"
              :css="ringCss"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Icon Buttons</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              <code>.vd-btn-icon</code> makes a true 1:1 square —
              <code>sm</code> 34×34, <code>md</code> 42×42, <code>lg</code>
              55×55 — via <code>aspect-ratio: 1</code>. Add
              <code>.vd-btn-circle</code> to round it. Icon-only buttons need an
              explicit <code>aria-label</code>.
            </p>
            <div class="btn-demo-sizes vd-mb-4" data-demo="icon-sizes">
              <button
                class="vd-btn vd-btn-icon vd-btn-primary vd-btn-sm"
                aria-label="Add small"
              >
                <VdIcon name="plus" />
              </button>
              <button
                class="vd-btn vd-btn-icon vd-btn-primary"
                aria-label="Add"
              >
                <VdIcon name="plus" />
              </button>
              <button
                class="vd-btn vd-btn-icon vd-btn-primary vd-btn-lg"
                aria-label="Add large"
              >
                <VdIcon name="plus" />
              </button>
            </div>
            <div class="btn-demo-sizes vd-mb-4" data-demo="icon-variants">
              <button
                class="vd-btn vd-btn-icon vd-btn-secondary"
                aria-label="Edit"
              >
                <VdIcon name="pencil-simple" />
              </button>
              <button
                class="vd-btn vd-btn-icon vd-btn-success"
                aria-label="Confirm"
              >
                <VdIcon name="check" />
              </button>
              <button
                class="vd-btn vd-btn-icon vd-btn-danger"
                aria-label="Delete"
              >
                <VdIcon name="trash" />
              </button>
              <button
                class="vd-btn vd-btn-icon vd-btn-outline"
                aria-label="More options"
              >
                <VdIcon name="dots-three" />
              </button>
            </div>
            <div class="btn-demo-sizes" data-demo="icon-circle">
              <button
                class="vd-btn vd-btn-icon vd-btn-circle vd-btn-primary"
                aria-label="Add round"
              >
                <VdIcon name="plus" />
              </button>
              <button
                class="vd-btn vd-btn-icon vd-btn-circle vd-btn-outline"
                aria-label="More round"
              >
                <VdIcon name="dots-three" />
              </button>
            </div>
            <DocCodeSnippet
              :html="iconHtml"
              :vue="iconVue"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Loading State</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="btn-demo-sizes vd-mb-6" data-demo="loading-sizes">
              <button
                class="vd-btn vd-btn-primary vd-btn-sm is-loading"
                aria-busy="true"
              >
                <span class="vd-btn-spinner" aria-hidden="true"></span>
                Small
              </button>
              <button class="vd-btn vd-btn-primary is-loading" aria-busy="true">
                <span class="vd-btn-spinner" aria-hidden="true"></span>
                Default
              </button>
              <button
                class="vd-btn vd-btn-primary vd-btn-lg is-loading"
                aria-busy="true"
              >
                <span class="vd-btn-spinner" aria-hidden="true"></span>
                Large
              </button>
            </div>
            <div>
              <button class="vd-btn vd-btn-outline is-loading" aria-busy="true">
                <span class="vd-btn-spinner" aria-hidden="true"></span>
                Outline
              </button>
            </div>
            <DocCodeSnippet :html="loadingHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>
              <VdIcon
                name="list-dashes"
                class="mr-2"
                style="color: var(--vd-color-primary)"
              />Class Reference
            </h6>
          </div>
          <div class="vd-card-body">
            <h4>Usage</h4>
            <ButtonExample class="vd-mb-4" />
            <DocCodeSnippet :vue="vue3Usage" :default-open="true" />

            <h4 class="vd-mt-6">Classes</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-hover">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Description</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in classRef" :key="row.cls">
                    <td>
                      <code>{{ row.cls }}</code>
                    </td>
                    <td>{{ row.desc }}</td>
                    <td>{{ row.type }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">Component API (Vue 3)</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-hover">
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
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mt-6">
      <div class="vd-col-12" style="display: flex">
        <div
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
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
                <code>VdButton</code> renders a native
                <code>&lt;button&gt;</code> element (default
                <code>type="button"</code>) with visible
                <code>:focus-visible</code> outline rings.
              </li>
              <li>
                Icon-only buttons (<code>.vd-btn-icon</code> or
                <code>:icon="true"</code>) must provide an explicit
                <code>aria-label</code> describing the action.
              </li>
              <li>
                Toggle buttons expose their state through
                <code>aria-pressed</code> — the <code>:pressed</code> prop on a
                single button, or automatically on valued buttons inside a
                segmented <code>&lt;VdButtonGroup v-model&gt;</code>.
              </li>
              <li>
                When <code>:loading="true"</code>, <code>VdButton</code> sets
                <code>disabled</code>, marks the spinner
                <code>aria-hidden="true"</code>, and suppresses
                <code>@click</code> emissions.
              </li>
              <li>
                Filled primary and status buttons use contrast-aware foreground
                tokens (<code>--vd-text-on-primary</code> and
                <code>--vd-text-on-status</code>) across light and dark themes.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.btn-demo-card-body {
  container-type: inline-size;
}

.btn-demo-grid {
  display: grid;
  grid-template-columns: 1fr;
  grid-auto-rows: 1fr;
  align-items: stretch;
  gap: var(--vd-space-fib-8, 0.75rem);
}

.btn-demo-grid > .vd-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 100%;
  height: 100%;
  min-height: 4.25rem;
  margin: 0;
  box-sizing: border-box;
}

@container (min-width: 28rem) {
  .btn-demo-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.btn-demo-sizes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--vd-space-fib-8, 0.75rem);
}

.btn-demo-sizes > .vd-btn {
  margin: 0;
}
</style>
