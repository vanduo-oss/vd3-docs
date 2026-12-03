<script setup lang="ts">
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { VdTransfer } from "@vanduo-oss/vd3";

const items = [
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "python", label: "Python" },
  { id: "ruby", label: "Ruby" },
  { id: "go", label: "Go" },
  { id: "rust", label: "Rust" },
  { id: "java", label: "Java" },
  { id: "csharp", label: "C#" },
  { id: "php", label: "PHP" },
  { id: "swift", label: "Swift" },
  { id: "kotlin", label: "Kotlin" },
  { id: "dart", label: "Dart" },
  { id: "scala", label: "Scala" },
];

const transferHtml = `<script setup lang="ts">
import { VdTransfer } from "@vanduo-oss/vd3";

const items = [
  { id: "html",       label: "HTML" },
  { id: "css",        label: "CSS" },
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "python",     label: "Python" },
];
<\/script>

<template>
  <VdTransfer :items="items" />
</template>`;

const transferJs = `import { ref } from 'vue';

const transferRef = ref();

// Read the current Target-panel ids via the exposed method:
const selected = transferRef.value?.getSelected();
console.log(selected); // ["javascript", "python"]

// VdTransfer also dispatches a native transfer:change event
// ({ selected, available }) on its root — listen via a template ref.`;

const cssClasses: [string, string][] = [
  [
    ".vd-transfer",
    "Auto-generated root container (flex layout with two panels)",
  ],
  [".vd-transfer-panel", "Each side panel (Available / Selected)"],
  [".vd-transfer-header", "Panel header showing title and item count"],
  [".vd-transfer-search", "Search input inside each panel for filtering items"],
  [".vd-transfer-list", "Scrollable list container holding items"],
  [".vd-transfer-item", "Individual item row with a checkbox"],
  [
    ".vd-transfer-item.is-selected",
    "Selected state on an item (ready to move)",
  ],
  [".vd-transfer-actions", "Center column holding the move buttons"],
  [".vd-transfer-btn", "Arrow button to move checked items between panels"],
];

const events: [string, string][] = [
  [
    "transfer:change",
    "Fired on the element when items are moved. event.detail contains { selected: string[], available: string[] }",
  ],
];

const vue3Usage = `<script setup lang="ts">
import { VdTransfer } from "@vanduo-oss/vd3";
const items = [
  { id: 'html', label: 'HTML' },
  { id: 'css',  label: 'CSS' },
];
<\/script>

<template>
  <VdTransfer :items="items" />
</template>`;

const vue3Api: [string, string][] = [
  [":items", "Array of { id, label } objects; all start in the Source panel."],
  [
    "transfer:change",
    "Native event on the root; detail = { selected, available } (id arrays).",
  ],
  [
    "ref.getSelected()",
    "Exposed method — returns the current Target-panel id array.",
  ],
];
</script>

<template>
  <section id="transfer">
    <h5 class="demo-title">
      <i class="ph ph-arrows-left-right"></i>Transfer / Dual List
    </h5>
    <p class="vd-mb-8">
      The <strong>VdTransfer</strong> component renders a dual-panel picker —
      users move items from a "Source" list to a "Target" list using arrow
      buttons. Search filtering is built into both panels automatically, and
      selected items are accessible programmatically at any time.
    </p>

    <div class="vd-row">
      <div class="vd-col-12">
        <div id="demo-transfer" class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Transfer</h6></div>
          <div class="vd-card-body">
            <VdTransfer :items="items" />
            <DocCodeSnippet :html="transferHtml" :js="transferJs" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-card vd-card-glow demo-card">
      <div class="vd-card-header">
        <h6>
          <i
            class="ph ph-list-dashes mr-2"
            style="color: var(--vd-color-primary)"
          ></i
          >API Reference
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
                <th>Prop / event / method</th>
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
              <tr v-for="row in events" :key="row[0]">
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

    <!-- Accessibility -->
    <div class="vd-card vd-card-glow demo-card">
      <div class="vd-card-header">
        <h6>
          <i
            class="ph ph-wheelchair mr-2"
            style="color: var(--vd-color-primary)"
          ></i
          >Accessibility
        </h6>
      </div>
      <div class="vd-card-body">
        <ul>
          <li>
            Each panel list renders
            <code>&lt;ul role="listbox" aria-multiselectable="true"&gt;</code>,
            and each item renders <code>&lt;li role="option"&gt;</code> with
            <code>:aria-selected</code> reflecting its checked state.
          </li>
          <li>
            Each row includes a native
            <code>&lt;input type="checkbox" :aria-label="item.label"&gt;</code>
            for assistive technology labelling.
          </li>
          <li>
            The transfer action buttons are native
            <code>&lt;button type="button"&gt;</code> elements with
            <code>aria-label="Move to target"</code> and
            <code>aria-label="Move to source"</code>, automatically disabled
            when no items are checked in the corresponding list.
          </li>
          <li>
            Search inputs are labelled with
            <code>aria-label="Search source"</code> and
            <code>aria-label="Search target"</code>, and panel count badges use
            <code>aria-live="polite"</code> to announce selection and total
            counts.
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
