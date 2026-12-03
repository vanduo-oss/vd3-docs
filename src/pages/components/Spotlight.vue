<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useSpotlight } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useSpotlight(root);

const tourSteps = JSON.stringify([
  {
    target: "#spot-target-search",
    title: "Quick Search",
    description:
      "Find anything in your workspace instantly. Supports fuzzy matching and keyboard shortcuts.",
  },
  {
    target: "#spot-target-notifications",
    title: "Notifications",
    description: "Stay informed about mentions, updates, and system alerts.",
  },
  {
    target: "#spot-target-profile",
    title: "Your Profile",
    description:
      "Manage account settings, theme preferences, and sign-out from here.",
  },
]);

const declarativeHtml = `<button class="vd-btn vd-btn-primary" data-vd-spotlight='[
  {"target":"#search","title":"Quick Search","description":"Find anything instantly."},
  {"target":"#bell","title":"Notifications","description":"Mentions and updates."},
  {"target":"#me","title":"Your Profile","description":"Account and theme settings."}
]'>
  Start Tour
</button>

<!-- Targets referenced by the steps above -->
<div id="search">…</div>
<div id="bell">…</div>
<div id="me">…</div>`;

const vue3Wiring = `import { ref } from 'vue';
import { useSpotlight } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useSpotlight(root);   // wires every [data-vd-spotlight] inside root`;

const classRows: [string, string][] = [
  [
    ".vd-spotlight-overlay",
    "Full-screen click catcher; dimming comes from the highlight cutout.",
  ],
  [
    ".vd-spotlight-highlight",
    "Body-level cutout positioned over the active target (box-shadow dimmer).",
  ],
  [
    ".vd-spotlight-tooltip",
    "Floating step tooltip positioned beside the target.",
  ],
  [".vd-spotlight-title", "Tooltip heading (the step's title)."],
  [".vd-spotlight-description", "Tooltip body copy (the step's description)."],
  [".vd-spotlight-counter", "“2 / 3” progress indicator."],
  [".vd-spotlight-footer", "Footer row holding the navigation buttons."],
  [".vd-spotlight-btn", "Secondary navigation button (Back / Skip)."],
  [".vd-spotlight-btn-primary", "Primary navigation button (Next / Done)."],
  [
    ".vd-spotlight-target",
    "Class applied to the highlighted element while active.",
  ],
];

const attrRows: [string, string][] = [
  [
    "data-vd-spotlight",
    "JSON array of steps on the trigger. Each step: { target, title, description }.",
  ],
];

const jsRows: [string, string][] = [
  [
    "useSpotlight(root, options?)",
    "Wire every [data-vd-spotlight] trigger within root; returns a SpotlightApi controller. Call once in setup().",
  ],
  [
    "UseSpotlightOptions",
    "{ tooltipGap?: number (12), viewportMargin?: number (8), settleFrames?: number (30), labels?: { back?, skip?, next?, done? } }.",
  ],
  [
    "controller.start(steps, opts?)",
    "Start a tour from an array of SpotlightStep objects ({ target, title?, description?, content? }). Optional { trigger } restores focus on stop.",
  ],
  [
    "controller.stop()",
    "End the active tour, remove the overlay/cutout, and restore focus to the trigger.",
  ],
  [
    "controller.next() / controller.prev()",
    "Advance to the next step or return to the previous step of the active tour.",
  ],
  [
    "controller.refresh()",
    "Re-scan root and wire [data-vd-spotlight] triggers added after mount.",
  ],
  [
    "spotlight:step",
    "CustomEvent<{ index, step, total, data }> dispatched on document whenever a step is shown.",
  ],
  [
    "spotlight:end",
    "CustomEvent<{ completedSteps, total, completed }> dispatched on document when the tour ends.",
  ],
];
</script>

<template>
  <section id="spotlight" ref="root">
    <h5 class="demo-title">
      <i class="ph ph-flashlight"></i>Spotlight / Feature Discovery
    </h5>
    <p class="vd-mb-8">
      Guide users through your interface with step-by-step tours. An overlay
      highlights target elements while a tooltip provides context and navigation
      controls. Add a JSON array of steps to any trigger via
      <code>data-vd-spotlight</code> and it starts on click.
    </p>

    <!-- Interactive Tour -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-map-trifold"></i> Interactive Tour</h6>
          </div>
          <div class="vd-card-body">
            <p>
              Click the button below to start a 3-step feature discovery tour
              that highlights the elements in this card.
            </p>
            <div class="vd-mb-6">
              <button
                class="vd-btn vd-btn-primary"
                :data-vd-spotlight="tourSteps"
              >
                <i class="ph ph-play mr-1"></i> Start Tour
              </button>
            </div>
            <div
              style="
                display: flex;
                gap: 1rem;
                flex-wrap: wrap;
                justify-content: space-between;
              "
            >
              <div
                id="spot-target-search"
                class="vd-card"
                style="flex: 1; min-width: 150px; text-align: center"
              >
                <div class="vd-card-body">
                  <i
                    class="ph ph-magnifying-glass"
                    style="font-size: 1.75rem; color: var(--vd-color-primary)"
                  ></i>
                  <p class="vd-mb-0 vd-mt-2"><strong>Search Bar</strong></p>
                </div>
              </div>
              <div
                id="spot-target-notifications"
                class="vd-card"
                style="flex: 1; min-width: 150px; text-align: center"
              >
                <div class="vd-card-body">
                  <i
                    class="ph ph-bell"
                    style="font-size: 1.75rem; color: var(--vd-color-warning)"
                  ></i>
                  <p class="vd-mb-0 vd-mt-2"><strong>Notifications</strong></p>
                </div>
              </div>
              <div
                id="spot-target-profile"
                class="vd-card"
                style="flex: 1; min-width: 150px; text-align: center"
              >
                <div class="vd-card-body">
                  <i
                    class="ph ph-user-circle"
                    style="font-size: 1.75rem; color: var(--vd-color-success)"
                  ></i>
                  <p class="vd-mb-0 vd-mt-2"><strong>Profile Menu</strong></p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <DocCodeSnippet :html="declarativeHtml" />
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
          </div>
        </div>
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
                The step tooltip renders with <code>role="dialog"</code>,
                <code>aria-modal="true"</code>, and wires the step title and
                description via <code>aria-labelledby</code> and
                <code>aria-describedby</code>.
              </li>
              <li>
                Pressing <kbd>Escape</kbd> (or clicking the overlay / Skip /
                Done buttons) closes the tour and restores focus to the trigger
                element that launched it.
              </li>
              <li>
                The active target receives <code>.vd-spotlight-target</code> and
                is scrolled smoothly into view while the body-level cutout
                (<code>aria-hidden="true"</code>) tracks its bounding box.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
.spotlight-demo-stack {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.spotlight-demo-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding-top: 0.25rem;
}

.spotlight-demo-targets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.spotlight-demo-target {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  background: var(--vd-bg-secondary);
  border-radius: var(--vd-btn-border-radius);
  min-height: 4.25rem;
}

.spotlight-demo-target-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.spotlight-demo-target-icon-primary {
  color: var(--vd-color-primary);
}

.spotlight-demo-target-icon-warning {
  color: var(--vd-color-warning);
}

.spotlight-demo-target-icon-success {
  color: var(--vd-color-success);
}
</style>
