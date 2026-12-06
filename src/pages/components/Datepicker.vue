<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import {
  useDatepicker,
  VdDatepicker,
  VdIcon,
  type DateRangeValue,
} from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useDatepicker(root);

// Live v-model demos for the <VdDatepicker> showcase cards.
const selectedDate = ref("");
const selectedRange = ref<DateRangeValue>({ start: "", end: "" });
const inlineDate = ref("");

const vuePopup = `<script setup lang="ts">
import { ref } from "vue";
import { VdDatepicker } from "@vanduo-oss/vd3";

const selectedDate = ref("");
<\/script>

<template>
  <!-- Popup opens on focus; header: « ‹ Month Year › » -->
  <VdDatepicker v-model="selectedDate" label="Event Date" />
  <p>Bound value: {{ selectedDate || "—" }}</p>
</template>`;

const vueRange = `<script setup lang="ts">
import { ref } from "vue";
import { VdDatepicker, type DateRangeValue } from "@vanduo-oss/vd3";

const selectedRange = ref<DateRangeValue>({ start: "", end: "" });
<\/script>

<template>
  <VdDatepicker v-model="selectedRange" range label="Trip Dates" />
  <p>{{ selectedRange.start || "—" }} — {{ selectedRange.end || "—" }}</p>
</template>`;

const vueInline = `<script setup lang="ts">
import { ref } from "vue";
import { VdDatepicker } from "@vanduo-oss/vd3";

const inlineDate = ref("");
<\/script>

<template>
  <!-- Always-visible calendar: « ‹ Month Year › » header,
       today marker, Today / Clear footer -->
  <VdDatepicker v-model="inlineDate" inline />
</template>`;

const constraintsHtml = `<div class="vd-form-group">
  <label for="dp-minmax">Appointment (May 2026 only)</label>
  <div class="vd-suggest-wrapper">
    <input type="text"
      id="dp-minmax"
      class="vd-input"
      placeholder="YYYY-MM-DD"
      data-vd-datepicker
      data-vd-datepicker-min="2026-05-01"
      data-vd-datepicker-max="2026-05-31"
      readonly />
  </div>
</div>

<div class="vd-form-group">
  <label for="dp-format">Birthday</label>
  <div class="vd-suggest-wrapper">
    <input type="text"
      id="dp-format"
      class="vd-input"
      placeholder="MM/DD/YYYY"
      data-vd-datepicker
      data-vd-datepicker-format="MM/DD/YYYY"
      data-vd-datepicker-footer="true"
      readonly />
  </div>
</div>`;

// Vue 3 — the useDatepicker composable wires every
// [data-vd-datepicker] input inside the root ref. The trailing
// calendar icon is injected into .vd-datepicker-input-wrap
// inside the .vd-suggest-wrapper automatically.
const vue3Wiring = `import { ref } from 'vue';
import { useDatepicker } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useDatepicker(root);   // cleanup is automatic on unmount

// listen for picks
root.value?.addEventListener('datepicker:select', (e) => {
  // single: { date, formatted } — range: { start, end, formatted }
  console.log(e.detail.formatted);
});`;

const vue3Api: [string, string][] = [
  [
    "useDatepicker(root)",
    "Composable — attaches a calendar to every [data-vd-datepicker] input (and [data-vd-datepicker-inline] container) inside the root ref. Call once in setup().",
  ],
  [
    "(automatic cleanup)",
    "The popup and listeners are removed on component unmount via onUnmounted — there is no manual destroy step.",
  ],
];

const propsRows: [string, string, string][] = [
  [
    "v-model (modelValue)",
    "string | DateRangeValue",
    'Two-way bound value. With range, a { start, end } pair of formatted strings; otherwise a single formatted string. Default "".',
  ],
  [
    "range",
    "boolean",
    "Enables date-range picking (two clicks: start, then end). Default false.",
  ],
  [
    "inline",
    "boolean",
    "Renders the calendar always visible instead of in a popup. Default false.",
  ],
  [
    "format",
    "string",
    'Display/parse format. Tokens: YYYY, MM, DD (case-insensitive). Default "YYYY-MM-DD".',
  ],
  [
    "min / max",
    "string",
    'Selectable bounds in YYYY-MM-DD; out-of-range days are disabled. Default "".',
  ],
  ["label", "string", 'Label rendered above the input. Default "".'],
  ["placeholder", "string", 'Input placeholder. Default "".'],
  ["disabled", "boolean", "Greys out and blocks the input. Default false."],
  [
    "clearable",
    "boolean",
    "Shows a trailing clear (×) button on the input when a value is set. Default true.",
  ],
  [
    "showFooter",
    "boolean",
    "Shows the Today / Clear footer inside the calendar. Default true.",
  ],
  [
    "name / id",
    "string",
    'Forwarded to the underlying input (id also labels the popup). Default "".',
  ],
];

const events: [string, string][] = [
  [
    "update:modelValue",
    "Fired on every pick with the new <code>string</code> (single) or <code>{ start, end }</code> (range).",
  ],
  [
    "select",
    "Fired on every pick with <code>{ date?, start?, end?, formatted }</code> — <code>date</code> for single picks, <code>start</code>/<code>end</code> for range picks.",
  ],
];

const cssClasses: [string, string][] = [
  [
    ".vd-datepicker",
    "Root of the <code>&lt;VdDatepicker&gt;</code> component (a <code>.vd-form-group</code>)",
  ],
  [
    ".vd-datepicker-input-wrap",
    "Wraps the input + trailing trigger icon; gets <code>.is-clearable</code> when a clear button shows",
  ],
  [
    ".vd-datepicker-trigger-icon",
    "The automatic trailing calendar icon injected next to the input",
  ],
  [
    ".vd-datepicker-input-clear",
    "Trailing clear (×) button shown when <code>clearable</code> and a value is set",
  ],
  [
    ".vd-datepicker-popup",
    "The floating calendar container anchored under the input (<code>.is-open</code> when visible, <code>[hidden]</code> when closed)",
  ],
  [
    ".vd-datepicker-inline",
    "Modifier on the popup when rendered inline (always visible)",
  ],
  [
    ".vd-datepicker-header",
    "Header row: <code>«</code> / <code>‹</code> nav-group, clickable title, <code>›</code> / <code>»</code> nav-group",
  ],
  [
    ".vd-datepicker-nav-group",
    "Pair of navigation buttons (<code>.vd-datepicker-prev-year</code> <code>«</code>, <code>.vd-datepicker-prev</code> <code>‹</code> and mirrored next buttons)",
  ],
  [
    ".vd-datepicker-title",
    "Clickable month/year title — cycles day → month → year (decade) views",
  ],
  [
    ".vd-datepicker-grid",
    'Wraps the weekday row and week rows (<code>role="grid"</code>)',
  ],
  [
    ".vd-datepicker-weekdays",
    'Weekday header row (<code>role="row"</code> of <code>columnheader</code>s)',
  ],
  [
    ".vd-datepicker-row",
    'One week row (<code>role="row"</code>) of 7 day cells',
  ],
  [
    ".vd-datepicker-day",
    'Individual day cell button (<code>role="gridcell"</code>)',
  ],
  [
    ".vd-datepicker-day.is-today",
    "Highlights today's date with a bold, primary-colored number",
  ],
  [
    ".vd-datepicker-day.is-selected",
    "The currently selected date (filled primary color)",
  ],
  [
    ".vd-datepicker-day.is-range-start / .is-range-end / .is-in-range",
    "Range-mode highlighting: endpoints and the in-between days (range pickers only)",
  ],
  [
    ".vd-datepicker-day.is-disabled",
    "Dates outside the min/max range (greyed out, not clickable)",
  ],
  [
    ".vd-datepicker-day.is-outside",
    "Days from the previous/next month shown for grid continuity",
  ],
  [
    ".vd-datepicker-months / .vd-datepicker-month-btn",
    "Month-picker view and its 12 month buttons",
  ],
  [
    ".vd-datepicker-years / .vd-datepicker-year-btn",
    "Year (decade) picker view and its year buttons",
  ],
  [".vd-datepicker-footer", "Footer row holding the Today / Clear buttons"],
  [
    ".vd-datepicker-today-btn / .vd-datepicker-clear-btn",
    "Footer buttons: jump to & pick today, or clear the value",
  ],
];

const dataAttrs: [string, string][] = [
  ["data-vd-datepicker", "Activates the datepicker on the input"],
  [
    "data-vd-datepicker-inline",
    "On a container (or input) renders the calendar inline instead of in a popup",
  ],
  [
    "data-vd-datepicker-range",
    "Enables range picking — two clicks produce <code>{ start, end, formatted }</code>",
  ],
  [
    "data-vd-datepicker-footer",
    'Set to "true" to show the opt-in Today / Clear footer',
  ],
  [
    "data-vd-datepicker-format",
    'Date format string. Tokens: <code>YYYY</code>, <code>MM</code>, <code>DD</code> (matched case-insensitively). Default: <code>"YYYY-MM-DD"</code>',
  ],
  [
    "data-vd-datepicker-min",
    "Earliest selectable date in <code>YYYY-MM-DD</code> format",
  ],
  [
    "data-vd-datepicker-max",
    "Latest selectable date in <code>YYYY-MM-DD</code> format",
  ],
];

const composableEvents: [string, string][] = [
  [
    "datepicker:select",
    "Fired on the input (or inline container) when a date is picked. <code>event.detail</code> contains <code>{ date, formatted }</code> for single picks or <code>{ start, end, formatted }</code> for range picks.",
  ],
];

const keys: [string, string][] = [
  ["← / →", "Move the focused day by one day"],
  ["↑ / ↓", "Move the focused day by one week"],
  ["Home / End", "Jump to the start / end of the current week"],
  ["Page Up / Page Down", "Navigate by one month"],
  ["Enter / Space", "Select the focused date"],
  ["Escape", "Close the popup and return focus to the input"],
  [
    "Title click",
    "Cycle day → month → year (decade) views; « / » step year, decade or century per view",
  ],
];
</script>

<template>
  <section id="datepicker" ref="root">
    <h5 class="demo-title"><VdIcon name="calendar-dots" />Datepicker</h5>
    <p class="vd-mb-8">
      The <strong>datepicker</strong> ships as the
      <code>&lt;VdDatepicker&gt;</code> Vue component (<code>v-model</code>,
      popup or inline, single date or range) and as the
      <code>useDatepicker</code> composable that wires any
      <code>[data-vd-datepicker]</code> input. Both share the same
      <code>« ‹ Month Year › »</code> header, Today/Clear footer, min/max
      constraints and full keyboard grid navigation.
    </p>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-datepicker-popup"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Interactive Popup (v-model)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              Focus the field to open the calendar popup. Navigate with the
              <code>« [ ‹ ] Month Year [ › ] »</code> header — click the title
              to cycle day → month → year views — then pick a day. The bound
              value updates live via <code>v-model</code>.
            </p>
            <VdDatepicker v-model="selectedDate" label="Event Date" />
            <p class="vd-text-sm vd-mt-4">
              Bound value: <code>{{ selectedDate || "—" }}</code>
            </p>
            <DocCodeSnippet :vue="vuePopup" style="margin-top: auto" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-datepicker-range"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Date Range Picker (range)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              Add <code>range</code> and two clicks pick the start and end —
              in-between days highlight as you hover. The model becomes a
              <code>{ start, end }</code> pair of formatted strings.
            </p>
            <VdDatepicker v-model="selectedRange" range label="Trip Dates" />
            <p class="vd-text-sm vd-mt-4">
              Bound range:
              <code
                >{{ selectedRange.start || "—" }} —
                {{ selectedRange.end || "—" }}</code
              >
            </p>
            <DocCodeSnippet :vue="vueRange" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-datepicker-inline"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header"><h6>Inline Calendar (inline)</h6></div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              <code>inline</code> renders the calendar directly on the page —
              always visible, with the <code>« ‹ Month Year › »</code> header,
              today marker and the Today/Clear footer.
            </p>
            <VdDatepicker v-model="inlineDate" inline />
            <p class="vd-text-sm vd-mt-4">
              Bound value: <code>{{ inlineDate || "—" }}</code>
            </p>
            <DocCodeSnippet :vue="vueInline" style="margin-top: auto" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-datepicker-constraints"
          class="vd-card demo-card"
          style="height: 100%; display: flex; flex-direction: column"
        >
          <div class="vd-card-header">
            <h6>Constraints &amp; Custom Formats (useDatepicker)</h6>
          </div>
          <div
            class="vd-card-body"
            style="flex: 1; display: flex; flex-direction: column"
          >
            <p class="vd-text-sm vd-text-muted vd-mb-4">
              Plain HTML inputs wired by <code>useDatepicker</code>: the
              trailing calendar icon is injected automatically into
              <code>.vd-datepicker-input-wrap</code>. The first input is clamped
              to May 2026; the second writes <code>MM/DD/YYYY</code> and opts
              into the Today/Clear footer.
            </p>
            <div class="vd-form-group">
              <label for="dp-minmax">Appointment (May 2026 only)</label>
              <div class="vd-suggest-wrapper">
                <input
                  type="text"
                  id="dp-minmax"
                  role="combobox"
                  class="vd-input"
                  placeholder="YYYY-MM-DD"
                  data-vd-datepicker
                  data-vd-datepicker-min="2026-05-01"
                  data-vd-datepicker-max="2026-05-31"
                  readonly
                />
              </div>
            </div>
            <div class="vd-form-group vd-mt-4">
              <label for="dp-format">Birthday (MM/DD/YYYY + footer)</label>
              <div class="vd-suggest-wrapper">
                <input
                  type="text"
                  id="dp-format"
                  role="combobox"
                  class="vd-input"
                  placeholder="MM/DD/YYYY"
                  data-vd-datepicker
                  data-vd-datepicker-format="MM/DD/YYYY"
                  data-vd-datepicker-footer="true"
                  readonly
                />
              </div>
            </div>
            <DocCodeSnippet
              :html="constraintsHtml"
              :js="vue3Wiring"
              style="margin-top: auto"
            />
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
        <h4>Vue Component — &lt;VdDatepicker&gt;</h4>
        <DocCodeSnippet :vue="vuePopup" :default-open="true" />

        <h4 class="vd-mt-6">Props — &lt;VdDatepicker&gt;</h4>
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

        <h4 class="vd-mt-6">Events — &lt;VdDatepicker&gt;</h4>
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

        <h4 class="vd-mt-6">Wiring — useDatepicker (HTML)</h4>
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

        <h4 class="vd-mt-6">Data Attributes — useDatepicker</h4>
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

        <h4 class="vd-mt-6">Events — useDatepicker</h4>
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
            The popup has <code>role="dialog"</code> and
            <code>aria-label="Choose date"</code>
          </li>
          <li>
            The input is a <code>role="combobox"</code> with
            <code>aria-haspopup="dialog"</code>, <code>aria-expanded</code> and
            <code>aria-controls</code> pointing at the popup
          </li>
          <li>
            Calendar uses <code>role="grid"</code>; weekday labels use
            <code>role="columnheader"</code>; in-month days use
            <code>role="gridcell"</code>
          </li>
          <li>
            <kbd>←</kbd> / <kbd>→</kbd> move by day; <kbd>↑</kbd> /
            <kbd>↓</kbd> move by week
          </li>
          <li>
            <kbd>Home</kbd> / <kbd>End</kbd> jump to start/end of the current
            week
          </li>
          <li><kbd>Page Up</kbd> / <kbd>Page Down</kbd> navigate by month</li>
          <li>
            <kbd>Enter</kbd> selects the focused date; <kbd>Escape</kbd> closes
            the popup and returns focus to the input
          </li>
          <li>
            Disabled dates have <code>aria-disabled="true"</code> and are
            skipped during keyboard navigation
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
