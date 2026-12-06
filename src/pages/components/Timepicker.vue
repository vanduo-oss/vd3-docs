<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useTimepicker, VdTimepicker, VdIcon } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useTimepicker(root);

// Live v-model demos for the <VdTimepicker> showcase cards.
const meetingTime = ref("");
const flightTime = ref("");
const inlineTime = ref("");

const vueColumns = `<script setup lang="ts">
import { ref } from "vue";
import { VdTimepicker } from "@vanduo-oss/vd3";

const meetingTime = ref("");
const flightTime = ref("");
<\/script>

<template>
  <!-- Multi-column popup: Hr / Min / (AM-PM) columns + Now / Clear footer -->
  <VdTimepicker v-model="meetingTime" format="12h" label="Meeting Time (12h)" />
  <VdTimepicker v-model="flightTime" format="24h" label="Departure (24h)" />
</template>`;

const vueInline = `<script setup lang="ts">
import { ref } from "vue";
import { VdTimepicker } from "@vanduo-oss/vd3";

const inlineTime = ref("");
<\/script>

<template>
  <!-- Always-visible multi-column picker rendered on the page -->
  <VdTimepicker v-model="inlineTime" inline format="24h" :step="5" />
</template>`;

const htmlList = `<input type="text"
  class="vd-input"
  placeholder="Select time…"
  data-vd-timepicker
  data-vd-timepicker-step="15"
  data-vd-timepicker-footer="true"
  readonly />`;

const htmlColumns = `<input type="text"
  class="vd-input"
  placeholder="hh:mm AM/PM"
  data-vd-timepicker
  data-vd-timepicker-mode="columns"
  readonly />`;

// Engine-specific wiring (the markup, classes and data-* are identical).
const vue3Wiring = `import { ref } from 'vue';
import { useTimepicker } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useTimepicker(root);   // wires [data-vd-timepicker] inside root; cleanup on unmount

// react to a time being chosen
root.value?.addEventListener('timepicker:select', (e) => {
  console.log(e.detail.time, e.detail.hours, e.detail.minutes);
});`;

const vue3Api: [string, string][] = [
  [
    "useTimepicker(root)",
    "Composable — attaches a time dropdown to every [data-vd-timepicker] input (and [data-vd-timepicker-inline] container) inside the root ref. Call once in setup().",
  ],
  [
    "(automatic cleanup)",
    "The popup and listeners are removed on component unmount.",
  ],
];

const propsRows: [string, string, string][] = [
  [
    "v-model (modelValue)",
    "string",
    'Two-way bound time string (e.g. "2:30 PM" or "14:30"). Default "".',
  ],
  [
    "format",
    '"12h" | "24h"',
    '12-hour with AM/PM column (default "12h") or 24-hour. Default "12h".',
  ],
  [
    "mode",
    '"columns" | "list"',
    '"columns" renders Hr / Min / (AM-PM) columns (default); "list" renders a scrollable slot listbox. Default "columns".',
  ],
  [
    "step",
    "number",
    "Minute interval between slots. Default 5 in columns mode, 30 in list mode.",
  ],
  [
    "inline",
    "boolean",
    "Renders the picker always visible instead of in a popup. Default false.",
  ],
  [
    "clearable",
    "boolean",
    "Shows a trailing clear (×) button on the input when a value is set. Default true.",
  ],
  [
    "showFooter",
    "boolean",
    "Shows the Now / Clear footer inside the picker. Default true.",
  ],
  ["label", "string", 'Label rendered above the input. Default "".'],
  ["placeholder", "string", 'Input placeholder. Default "".'],
  ["disabled", "boolean", "Greys out and blocks the input. Default false."],
  [
    "name / id",
    "string",
    'Forwarded to the underlying input (id also labels the popup). Default "".',
  ],
];

const events: [string, string][] = [
  [
    "update:modelValue",
    "Fired on every pick with the new formatted time <code>string</code>.",
  ],
  [
    "select",
    "Fired on every pick with <code>{ time, hours, minutes }</code> — the display string plus the 24h numeric parts.",
  ],
];

const cssClasses: [string, string][] = [
  [
    ".vd-timepicker",
    "Root of the <code>&lt;VdTimepicker&gt;</code> component (a <code>.vd-form-group</code>)",
  ],
  [
    ".vd-timepicker-input-wrap",
    "Wraps the input + trailing trigger icon; gets <code>.is-clearable</code> when a clear button shows",
  ],
  [
    ".vd-timepicker-trigger-icon",
    "The automatic trailing clock icon injected next to the input",
  ],
  [
    ".vd-timepicker-input-clear",
    "Trailing clear (×) button shown when <code>clearable</code> and a value is set",
  ],
  [
    ".vd-timepicker-popup",
    "The floating dropdown anchored under the input (<code>.is-open</code> when visible, <code>[hidden]</code> when closed)",
  ],
  [
    ".vd-timepicker-inline",
    "Modifier on the popup when rendered inline (always visible)",
  ],
  [
    ".vd-timepicker-columns",
    "Columns mode: flex row of <code>.vd-timepicker-col-wrap</code> columns",
  ],
  [".vd-timepicker-col-header", "Column caption (Hr / Min / Period)"],
  [".vd-timepicker-col", "Scrollable column of selectable cell pills"],
  [
    ".vd-timepicker-cell",
    "Individual hour/minute/period option; <code>.is-selected</code> marks the current value",
  ],
  [
    ".vd-timepicker-list",
    'List mode: scrollable single-column listbox (<code>role="listbox"</code>)',
  ],
  [
    ".vd-timepicker-item",
    'Time slot option (<code>role="option"</code>); <code>.is-selected</code> / <code>.is-highlighted</code> state classes',
  ],
  [".vd-timepicker-footer", "Footer row holding the Now / Clear buttons"],
  [
    ".vd-timepicker-now-btn / .vd-timepicker-clear-btn",
    "Footer buttons: snap to the current time (rounded to step), or clear the value",
  ],
];

const dataAttrs: [string, string][] = [
  ["data-vd-timepicker", "Activates the timepicker on the input"],
  [
    "data-vd-timepicker-inline",
    "On a container (or input) renders the picker inline instead of in a popup",
  ],
  [
    "data-vd-timepicker-mode",
    '"list" (default) renders a scrollable slot listbox; "columns" renders Hr / Min / (AM-PM) columns',
  ],
  [
    "data-vd-timepicker-format",
    'Set to "24h" for 24-hour format. Default is 12-hour with AM/PM',
  ],
  [
    "data-vd-timepicker-step",
    "Minute interval between time slots (default: 30). Common values: 5, 15, 30, 60",
  ],
  [
    "data-vd-timepicker-footer",
    'Set to "true" to show the opt-in Now / Clear footer',
  ],
];

const composableEvents: [string, string][] = [
  [
    "timepicker:select",
    "Fired on the input (or inline container) when a time is chosen. <code>event.detail</code> contains <code>{ time, hours, minutes }</code>.",
  ],
];

const keys: [string, string][] = [
  ["Arrow Down (on input)", "Opens the popup / moves focus into the columns"],
  ["↑ / ↓", "List mode: move the roving highlight between time slots"],
  ["Enter", "List mode: select the highlighted time slot"],
  ["Escape", "Close the popup and return focus to the input"],
];
</script>

<template>
  <section id="timepicker" ref="root">
    <h5 class="demo-title"><VdIcon name="clock" />Timepicker</h5>
    <p class="vd-mb-8">
      The <strong>timepicker</strong> ships as the
      <code>&lt;VdTimepicker&gt;</code> Vue component (<code>v-model</code>,
      12h/24h multi-column picker, popup or inline) and as the
      <code>useTimepicker</code> composable that wires any
      <code>[data-vd-timepicker]</code> input with a list or columns popover.
      Both get the automatic trailing clock icon and the Now/Clear footer.
    </p>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-timepicker-columns"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Multi-Column Picker (12h &amp; 24h)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              Focus a field to open the column popover — Hr / Min and (in 12h
              mode) an AM/PM column — with the Now/Clear footer. Both pickers
              bind live via <code>v-model</code>.
            </p>
            <VdTimepicker
              v-model="meetingTime"
              format="12h"
              label="Meeting Time (12h)"
            />
            <VdTimepicker
              v-model="flightTime"
              format="24h"
              label="Departure (24h)"
              class="vd-mt-4"
            />
            <p class="vd-text-sm vd-mt-4">
              12h: <code>{{ meetingTime || "—" }}</code> · 24h:
              <code>{{ flightTime || "—" }}</code>
            </p>
            <DocCodeSnippet :vue="vueColumns" style="margin-top: auto" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-timepicker-inline"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Inline Multi-Column Timepicker (inline)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              <code>inline</code> renders the Hr / Min columns directly on the
              page — here in 24h with a 5-minute step.
            </p>
            <VdTimepicker v-model="inlineTime" inline format="24h" :step="5" />
            <p class="vd-text-sm vd-mt-4">
              Bound value: <code>{{ inlineTime || "—" }}</code>
            </p>
            <DocCodeSnippet :vue="vueInline" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-timepicker-list"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Slot-List Mode (15-min step, useTimepicker)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              A plain HTML input wired by <code>useTimepicker</code> in the
              default <code>list</code> mode: a scrollable slot listbox with
              15-minute steps. The clock icon is injected into
              <code>.vd-timepicker-input-wrap</code> and the footer adds the
              Now/Clear option.
            </p>
            <div class="vd-form-group">
              <label for="tp-list">Appointment Slot</label>
              <input
                type="text"
                id="tp-list"
                class="vd-input"
                placeholder="Select time…"
                data-vd-timepicker
                data-vd-timepicker-step="15"
                data-vd-timepicker-footer="true"
                readonly
              />
            </div>
            <DocCodeSnippet
              :html="htmlList"
              :js="vue3Wiring"
              style="margin-top: auto"
            />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-timepicker-columns-html"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Column Popover Mode (HTML + useTimepicker)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              Progressive enhancement for non-SFC consumers:
              <code>data-vd-timepicker-mode="columns"</code> turns the same
              input into the Hr / Min / AM-PM column popover.
            </p>
            <div class="vd-form-group">
              <label for="tp-columns">Meeting Time</label>
              <input
                type="text"
                id="tp-columns"
                class="vd-input"
                placeholder="hh:mm AM/PM"
                data-vd-timepicker
                data-vd-timepicker-mode="columns"
                readonly
              />
            </div>
            <DocCodeSnippet :html="htmlColumns" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6><VdIcon name="list-dashes" /> API Reference</h6>
      </div>
      <div class="vd-card-body">
        <h4>Vue Component — &lt;VdTimepicker&gt;</h4>
        <DocCodeSnippet :vue="vueColumns" :default-open="true" />

        <h4 class="vd-mt-6">Props — &lt;VdTimepicker&gt;</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Prop</th>
                <th>Type</th>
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

        <h4 class="vd-mt-6">Events — &lt;VdTimepicker&gt;</h4>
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
                <td v-html="row[1]"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Wiring — useTimepicker (HTML)</h4>
        <DocCodeSnippet :js="vue3Wiring" />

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
                <td v-html="row[1]"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Data Attributes — useTimepicker</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in dataAttrs" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td v-html="row[1]"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Composable API</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Symbol</th>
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

        <h4 class="vd-mt-6">Events — useTimepicker</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Event</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in composableEvents" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td v-html="row[1]"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Keyboard Shortcuts</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Key</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in keys" :key="row[0]">
                <td>
                  <kbd>{{ row[0] }}</kbd>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Accessibility -->
    <div class="vd-card demo-card">
      <div class="vd-card-header">
        <h6><VdIcon name="wheelchair" /> Accessibility</h6>
      </div>
      <div class="vd-card-body">
        <ul>
          <li>
            List mode: the dropdown has <code>role="listbox"</code>; each time
            slot has <code>role="option"</code>. Columns mode uses
            <code>role="dialog"</code> with
            <code>aria-label="Choose time"</code>
          </li>
          <li>
            The input receives <code>aria-haspopup</code> ("listbox" or
            "dialog"), <code>aria-expanded</code> and <code>aria-controls</code>
          </li>
          <li>
            <kbd>↓</kbd> on the closed input opens the popup; <kbd>↑</kbd> /
            <kbd>↓</kbd> move the highlight in list mode;
            <kbd>Enter</kbd> selects; <kbd>Escape</kbd> closes
          </li>
          <li>
            <code>aria-activedescendant</code> tracks the highlighted slot for
            screen readers
          </li>
          <li>Selected slot receives <code>aria-selected="true"</code></li>
          <li>Focus returns to the input after selection or dismissal</li>
        </ul>
      </div>
    </div>
  </section>
</template>
