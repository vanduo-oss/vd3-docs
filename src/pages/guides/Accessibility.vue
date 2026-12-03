<script setup lang="ts">
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import GuideLinkCards from "@/shell/components/GuideLinkCards.vue";

const relatedComponents = [
  {
    to: "/core/motion",
    icon: "ph-wave-sine",
    title: "Motion",
    desc: "Fibonacci motion system with accessible reduced-motion modes.",
    badge: "Core",
  },
  {
    to: "/components/modal",
    icon: "ph-rectangle",
    title: "Modal",
    desc: "Focus trap, Esc to close, and aria-modal handled for you.",
    badge: "Component",
  },
  {
    to: "/components/toast",
    icon: "ph-bell",
    title: "Toast",
    desc: "aria-live regions announce updates to screen readers.",
    badge: "Component",
  },
  {
    to: "/components/tabs",
    icon: "ph-tabs",
    title: "Tabs",
    desc: "Roving arrow-key navigation with the correct ARIA roles.",
    badge: "Component",
  },
  {
    to: "/components/tooltip",
    icon: "ph-chat-text",
    title: "Tooltip",
    desc: "Keyboard- and focus-reachable, never hover-only.",
    badge: "Component",
  },
  {
    to: "/components/pagination",
    icon: "ph-dots-three",
    title: "Pagination",
    desc: "Labelled nav landmark with aria-current on the active page.",
    badge: "Component",
  },
];

const focusCss = `/* VD3 UI ships visible focus rings — never remove them outright */
.vd-btn:focus-visible {
  outline: 2px solid var(--vd-color-primary);
  outline-offset: 2px;
}`;

const ariaHtml = `<!-- Icon-only controls need an accessible name; VdButton does not invent one. -->
<button class="vd-btn vd-btn-icon vd-btn-primary" aria-label="Close dialog">
  <i class="ph ph-x" aria-hidden="true"></i>
</button>

<nav class="vd-pagination" aria-label="Pagination">…</nav>`;

const motionCss = `/* All VD3 UI components and utilities automatically adapt to reduced motion */
@media (prefers-reduced-motion: reduce) {
  :root:not([data-motion="full"]) {
    --vd-duration-instant: 0ms;
    --vd-duration-fast: 89ms;
    --vd-duration-snappy: 89ms;
    --vd-duration-normal: 89ms;
    --vd-duration-moderate: 89ms;
    --vd-duration-slow: 89ms;
    --vd-duration-gentle: 89ms;
  }
}

/* User overrides via html[data-motion]:
   - data-motion="reduce": disables spatial movement, keeps 89ms opacity crossfades
   - data-motion="off": disables transitions completely (0ms)
   - data-motion="full": plays full animations regardless of OS preference */
html[data-motion="off"] * {
  transition-duration: 0ms !important;
  animation-duration: 0ms !important;
}`;

const helpersSnippet = `import { ref } from "vue";
import {
  useClickOutside,
  useFocusTrap,
  useKeyboardNav,
} from "@vanduo-oss/vd3";

const dialogRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);

// 1. Keep Tab / Shift+Tab inside an open dialog
const { active, activate, deactivate } = useFocusTrap(dialogRef);

// 2. Roving Arrow / Home / End / Enter / Escape navigation across items
const { activeIndex, setItems } = useKeyboardNav(menuRef, {
  itemSelector: '[role="menuitem"]',
  onSelect: (index) => console.log("Selected item", index),
  onEscape: () => (isOpen.value = false),
});

// 3. Close when pointerdown lands outside all provided refs while enabled
useClickOutside([menuRef, triggerRef], () => {
  isOpen.value = false;
}, isOpen);`;

const helpersApi: [string, string, string][] = [
  [
    "useFocusTrap(container)",
    "{ active: Ref<boolean>, activate(options?: { focus?: boolean }): void, deactivate(): void }",
    "Traps Tab and Shift+Tab within visible focusable descendants of container. Moves focus to the first focusable element on activate() unless { focus: false } is passed.",
  ],
  [
    "useKeyboardNav(container, options)",
    "{ activeIndex: Ref<number>, setItems(count: number): void }",
    "Wires ArrowDown/ArrowRight, ArrowUp/ArrowLeft, Home, End, Enter (options.onSelect), and Escape (options.onEscape) across elements matching options.itemSelector (skipping disabled items).",
  ],
  [
    "useClickOutside(refs, handler, enabled)",
    "void",
    "Attaches a capture-phase pointerdown listener while enabled (Ref<boolean>) is true and invokes handler() when the event target is outside every element in refs (Ref<HTMLElement | null>[]).",
  ],
];

const checklist: [string, string][] = [
  [
    "Keyboard reachable",
    "Every interactive control is focusable and operable with Tab/Enter/Space/arrows.",
  ],
  [
    "Visible focus",
    "Keep the focus ring; use :focus-visible to scope it to keyboard users.",
  ],
  [
    "Semantic roles",
    "Use real <button>/<a>/<nav>; components set role / aria-* for you.",
  ],
  [
    "Labels & names",
    "Icon-only VdButton needs aria-label; decorative icons get aria-hidden; images need alt.",
  ],
  [
    "Color contrast",
    "Check text and control contrast in light and dark themes, including your chosen primary color and translucent surfaces.",
  ],
  ["Reduced motion", "Animated effects honour prefers-reduced-motion."],
  [
    "Live regions",
    "Toasts and count changes use aria-live to announce updates.",
  ],
];

const dontUndo: [string, string][] = [
  [
    "Modal",
    "Do not strip aria-modal or replace the dialog markup. Focus is trapped while open and should return to the trigger on close — keep that tree intact.",
  ],
  [
    "Toast",
    "Mount VdToastContainer once so announcements go through its aria-live region. Prefer plain-text messages over HTML.",
  ],
  [
    "Focus helpers",
    "useFocusTrap keeps Tab inside a dialog. useKeyboardNav moves a roving index. useClickOutside closes a popover when the pointer leaves it. They are exported from @vanduo-oss/vd3.",
  ],
  [
    "Tabs",
    'Keep role="tablist" / aria-selected. Do not restyle a row of divs and drop arrow-key roving.',
  ],
  [
    "Overlays",
    'Modals, offcanvas, and menus expect a sensible focus order. Do not tabindex="-1" the first interactive control inside.',
  ],
  [
    "Test it",
    "This docs repo runs an axe smoke suite (pnpm run test:a11y). Run axe (or equivalent) against your app's real routes — the checklist is not a certificate.",
  ],
];
</script>

<template>
  <section id="accessibility">
    <h5 class="demo-title">
      <i class="ph ph-wheelchair"></i>Accessibility
      <code class="vd-text-sm">Guide</code>
    </h5>
    <p class="vd-mb-6">
      VD3 UI's components ship with sensible roles, labels, focus styles, and
      motion guards. Accessibility is mostly about <em>not undoing</em> those
      defaults as you compose — and filling the gaps only you can: meaningful
      labels, alt text, and logical structure.
    </p>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-cursor"></i> Keep focus visible</h6>
          </div>
          <div class="vd-card-body">
            <DocCodeSnippet :css="focusCss" :default-open="true" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-tag"></i> Name every control</h6>
          </div>
          <div class="vd-card-body">
            <DocCodeSnippet :html="ariaHtml" :default-open="true" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6>
              <i class="ph ph-person-simple-walk"></i> Respect reduced motion
            </h6>
          </div>
          <div class="vd-card-body">
            <p>
              VD3 UI respects user motion preference across all components,
              primitives (<code>VdExpandTransition</code>,
              <code>VdTransition</code>), and theme customizer controls. Users
              with motion sensitivities can choose between OS-driven behavior
              (<code>auto</code>), subtle opacity crossfades
              (<code>reduce</code>), or zero transitions (<code>off</code>):
            </p>
            <DocCodeSnippet :css="motionCss" :default-open="true" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6>
          <i class="ph ph-keyboard"></i> Focus &amp; Keyboard Composables API
        </h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-mb-4">
          <code>@vanduo-oss/vd3</code> exports the same low-level accessibility
          composables used by its own modals, menus, lightboxes, and popovers:
        </p>
        <div class="vd-table-responsive vd-mb-4">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Composable</th>
                <th>Returns</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in helpersApi" :key="row[0]">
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
        <DocCodeSnippet :js="helpersSnippet" :default-open="true" />
      </div>
    </div>

    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6><i class="ph ph-prohibit"></i> Don't undo this</h6>
      </div>
      <div class="vd-card-body">
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Component</th>
                <th>Rule</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in dontUndo" :key="row[0]">
                <td>
                  <strong>{{ row[0] }}</strong>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="vd-card demo-card">
      <div class="vd-card-header">
        <h6><i class="ph ph-list-checks"></i> Accessibility checklist</h6>
      </div>
      <div class="vd-card-body">
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Check</th>
                <th>What it means</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in checklist" :key="row[0]">
                <td>
                  <strong>{{ row[0] }}</strong>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="vd-text-sm vd-text-muted vd-mt-3">
          Consult the component-specific guidance where available, and verify
          the keyboard and screen-reader behavior of your composed interface.
        </p>
      </div>
    </div>

    <GuideLinkCards
      class="vd-mt-6"
      icon="ph-list-checks"
      title="Accessibility built into these components"
      :links="relatedComponents"
    />
  </section>
</template>
