<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { usePopover } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
usePopover(root);

const basicHtml = `<!-- Basic popover via data attribute -->
<button class="vd-btn vd-btn-primary"
        data-vd-bubble="This is a simple popover message.">
  Show Popover
</button>

<!-- Alias: data-vd-popover also works -->
<button class="vd-btn vd-btn-outline"
        data-vd-popover="Same behaviour.">
  Alias
</button>`;

const placementHtml = `<button data-vd-bubble="Top"
        data-vd-bubble-placement="top">Top</button>

<button data-vd-bubble="Right"
        data-vd-bubble-placement="right">Right</button>

<button data-vd-bubble="Bottom"
        data-vd-bubble-placement="bottom">Bottom</button>

<button data-vd-bubble="Left"
        data-vd-bubble-placement="left">Left</button>`;

const titledHtml = `<button class="vd-btn vd-btn-primary"
        data-vd-bubble="Body text for the popover."
        data-vd-bubble-title="Popover Title"
        data-vd-bubble-placement="bottom">
  Titled Popover
</button>`;

const bodyOnlyHtml = `<!-- A button supports keyboard activation as well as click/tap -->
<button type="button" class="vd-btn vd-btn-outline-secondary"
      data-vd-bubble="A compact bubble with no header — just content."
      data-vd-bubble-placement="top">
  No Title
</button>`;

const vue3Wiring = `import { ref } from 'vue';
import { usePopover } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
usePopover(root);   // wires every [data-vd-bubble] inside root; cleanup on unmount`;

const classRows: [string, string][] = [
  [".vd-bubble-content", "Generated popover bubble container."],
  [".vd-popover-content", "Alias for .vd-bubble-content."],
  [
    ".vd-popover-panel",
    "Target-panel popover container referenced by data-vd-popover-target.",
  ],
  [".vd-popover-trigger", "Optional trigger class for target-panel popovers."],
  [
    ".vd-bubble-header",
    "Header bar (present only when data-vd-bubble-title is set; wraps the title <span> and close button).",
  ],
  [".vd-bubble-close", "Close button rendered in the header."],
  [".vd-bubble-body", "Body content area."],
];

const attrRows: [string, string][] = [
  [
    "data-vd-bubble",
    "Popover text for attribute-built bubbles. (alias: data-vd-popover)",
  ],
  [
    "data-vd-bubble-placement",
    "top | right | bottom | left. Default: bottom. (alias: data-vd-popover-placement)",
  ],
  [
    "data-vd-bubble-title",
    "Adds a .vd-bubble-header with the given title and a close button. (alias: data-vd-popover-title)",
  ],
  [
    "data-vd-bubble-html",
    "Render trusted HTML content sanitised via sanitizeHtml. (alias: data-vd-popover-html)",
  ],
  [
    "data-vd-bubble-allow-svg",
    "Boolean attribute allowing <svg> tags inside data-vd-bubble-html. (alias: data-vd-popover-allow-svg)",
  ],
  [
    "data-vd-popover-target",
    "CSS selector pointing to an authored .vd-popover-panel element.",
  ],
  [
    "data-vd-popover-trigger",
    'Space-separated trigger modes for target panels: "click", "hover", "focus" (default "click focus").',
  ],
  [
    "data-vd-popover-flip",
    'Set to "false" to disable automatic viewport overflow flipping on target panels (default "true").',
  ],
];

const jsRows: [string, string][] = [
  [
    "usePopover(root, options?)",
    "Wire every [data-vd-bubble] and [data-vd-popover-target] trigger inside root; returns a UsePopoverController.",
  ],
  [
    "UsePopoverOptions",
    "{ placement?: 'top' | 'bottom' | 'left' | 'right' ('bottom'), trigger?: string ('click focus'), flip?: boolean (true), hoverLeaveDelay?: number (80) }.",
  ],
  [
    "controller.show(trigger)",
    "Open the bubble/panel for a wired trigger element.",
  ],
  [
    "controller.hide(trigger)",
    "Close the bubble/panel for a wired trigger element.",
  ],
  [
    "controller.hideAll()",
    "Close every bubble and panel wired by this instance.",
  ],
  [
    "controller.refresh()",
    "Re-scan the root and wire triggers added since mount.",
  ],
];

const eventRows: [string, string][] = [
  [
    "bubble:show",
    "Fired on an attribute-built bubble trigger when its bubble opens ({ trigger, placement }).",
  ],
  [
    "bubble:hide",
    "Fired on an attribute-built bubble trigger when its bubble closes ({ trigger }).",
  ],
  [
    "popover:show",
    "Fired on a target-panel trigger when its panel opens ({ trigger, placement }).",
  ],
  [
    "popover:hide",
    "Fired on a target-panel trigger when its panel closes ({ trigger }).",
  ],
];
</script>

<template>
  <section id="popover" ref="root">
    <h5 class="demo-title">
      <i class="ph ph-chat-circle-dots"></i>Popover / Bubble
    </h5>
    <p class="vd-mb-8">
      Attribute-driven popover bubbles. Drop <code>data-vd-bubble="…"</code> on
      any element and the framework builds, positions, and wires the panel for
      you — with outside-click and <kbd>Escape</kbd> dismissal. Target-panel
      popovers also support overflow flipping, as shown below.
      <code>data-vd-popover</code> is a drop-in alias.
    </p>

    <div class="vd-card demo-card vd-mb-6" id="moving-anchor-demo">
      <div class="vd-card-header"><h6>Following a moving anchor</h6></div>
      <div class="vd-card-body">
        <p>
          Open either panel, then scroll inside the box or resize the window.
          The panel should follow its button. “No flip” keeps its bottom
          placement; “Auto flip” may switch sides near the viewport edge. Escape
          closes it.
        </p>
        <div
          id="popover-scroll-demo"
          tabindex="0"
          role="region"
          aria-label="Scrollable popover example"
          style="
            height: 15rem;
            overflow: auto;
            border: 1px solid var(--vd-border-color);
            border-radius: var(--vd-border-radius-md);
          "
        >
          <div style="min-height: 28rem; padding: 5rem 1rem 1rem">
            <div class="vd-flex vd-flex-wrap vd-gap-3">
              <button
                type="button"
                class="vd-btn vd-btn-primary"
                data-vd-popover-target="#demo-follow-auto"
                data-vd-popover-trigger="click"
                data-vd-popover-placement="bottom"
              >
                Auto flip
              </button>
              <button
                type="button"
                class="vd-btn vd-btn-outline"
                data-vd-popover-target="#demo-follow-fixed"
                data-vd-popover-trigger="click"
                data-vd-popover-placement="bottom"
                data-vd-popover-flip="false"
              >
                No flip
              </button>
            </div>
          </div>
        </div>
        <Teleport to="body">
          <div
            id="demo-follow-auto"
            class="vd-popover-panel"
            hidden
            aria-label="Auto-flipping panel"
          >
            I follow the Auto flip button and can change sides near a viewport
            edge.
          </div>
          <div
            id="demo-follow-fixed"
            class="vd-popover-panel"
            hidden
            aria-label="Fixed-placement panel"
          >
            I follow the No flip button while keeping bottom placement.
          </div>
        </Teleport>
      </div>
    </div>

    <!-- Basic -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Basic Popover</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; gap: 1rem; flex-wrap: wrap; min-height: 6rem"
          >
            <button
              class="vd-btn vd-btn-primary"
              data-vd-bubble="This is a simple popover message."
            >
              Show Popover
            </button>
            <button
              class="vd-btn vd-btn-outline"
              data-vd-popover="Same behaviour via the data-vd-popover alias."
            >
              Alias
            </button>
          </div>
        </div>
        <DocCodeSnippet :html="basicHtml" />
      </div>
    </div>

    <!-- Placement -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Placement Variants</h6></div>
          <div
            class="vd-card-body"
            style="
              display: flex;
              gap: 1rem;
              flex-wrap: wrap;
              align-items: center;
              justify-content: center;
              min-height: 9rem;
            "
          >
            <button
              class="vd-btn vd-btn-outline-primary"
              data-vd-bubble="Appears on top"
              data-vd-bubble-placement="top"
            >
              Top
            </button>
            <button
              class="vd-btn vd-btn-outline-primary"
              data-vd-bubble="Appears on the right"
              data-vd-bubble-placement="right"
            >
              Right
            </button>
            <button
              class="vd-btn vd-btn-outline-primary"
              data-vd-bubble="Appears on the bottom"
              data-vd-bubble-placement="bottom"
            >
              Bottom
            </button>
            <button
              class="vd-btn vd-btn-outline-primary"
              data-vd-bubble="Appears on the left"
              data-vd-bubble-placement="left"
            >
              Left
            </button>
          </div>
        </div>
        <DocCodeSnippet :html="placementHtml" />
      </div>
    </div>

    <!-- Title + close / Body-only -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header">
            <h6>With Title &amp; Close Button</h6>
          </div>
          <div class="vd-card-body" style="min-height: 6rem">
            <button
              class="vd-btn vd-btn-primary"
              data-vd-bubble="This popover has a title header and a close button for click-triggered popovers."
              data-vd-bubble-title="Popover Title"
              data-vd-bubble-placement="bottom"
            >
              Titled Popover
            </button>
          </div>
        </div>
        <DocCodeSnippet :html="titledHtml" />
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Body-only (No Title)</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; gap: 1rem; flex-wrap: wrap; min-height: 6rem"
          >
            <button
              type="button"
              class="vd-btn vd-btn-outline-secondary"
              data-vd-bubble="A compact bubble with no header — just content."
              data-vd-bubble-placement="top"
            >
              No Title
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline-secondary"
              data-vd-bubble="Use a semantic button for an accessible interactive trigger."
              data-vd-bubble-placement="right"
            >
              Button trigger
            </button>
          </div>
        </div>
        <DocCodeSnippet :html="bodyOnlyHtml" />
      </div>
    </div>

    <!-- Engine wiring -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-code"></i> Engine wiring</h6>
          </div>
          <div class="vd-card-body">
            <DocCodeSnippet :js="vue3Wiring" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-list-dashes"></i> API Reference</h6>
          </div>
          <div class="vd-card-body">
            <h4>CSS Classes</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Description</th>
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

            <h4 class="vd-mt-6">Data Attributes</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in attrRows" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">JavaScript Methods</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in jsRows" :key="row[0]">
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
                  <tr v-for="row in eventRows" :key="row[0]">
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

    <div class="vd-card vd-card-glow demo-card vd-mb-6">
      <div class="vd-card-header"><h6>Choosing a trigger</h6></div>
      <div class="vd-card-body">
        <p>
          Use click/tap for popovers that users deliberately open or interact
          with. Use a real button so Enter and Space activate it. Keep Escape
          and outside-click dismissal available.
        </p>
        <p>
          Use a tooltip for short, noninteractive hints shown on hover and
          keyboard focus. Avoid making hover the only way to access a popover:
          touch users cannot hover.
        </p>
      </div>
    </div>

    <!-- Accessibility -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-wheelchair"></i> Accessibility</h6>
          </div>
          <div class="vd-card-body">
            <ul>
              <li>
                Trigger carries <code>aria-haspopup="dialog"</code> + toggled
                <code>aria-expanded</code> + <code>aria-controls</code> pointing
                at the generated panel.
              </li>
              <li>
                <kbd>Escape</kbd> closes the most recently opened popover.
              </li>
              <li>
                Click triggers close on outside click; resize / scroll
                recomputes placement and flips on overflow.
              </li>
              <li>
                Content is sanitised; inline styles are stripped (v1.4.1+).
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
