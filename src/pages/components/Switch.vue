<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { VdSwitch, VdIcon } from "@vanduo-oss/vd3";

const wifi = ref(true);
const notifications = ref(false);
const sizeSm = ref(true);
const sizeMd = ref(true);
const sizeLg = ref(true);
const lockedOn = ref(true);
const lockedOff = ref(false);
const vPrimary = ref(true);
const vSecondary = ref(true);
const vSuccess = ref(true);
const vWarning = ref(false);
const vDanger = ref(false);

const basicHtml = `<label class="vd-form-switch">
  <input type="checkbox" class="vd-form-switch-input" role="switch" checked />
  <span class="vd-form-switch-label">Wi-Fi</span>
</label>`;

const sizesHtml = `<!-- Small — 34×20 -->
<label class="vd-form-switch vd-form-switch-sm">
  <input type="checkbox" class="vd-form-switch-input" role="switch" checked />
  <span class="vd-form-switch-label">Small</span>
</label>

<!-- Default (md) — 44×26 -->
<label class="vd-form-switch">
  <input type="checkbox" class="vd-form-switch-input" role="switch" checked />
  <span class="vd-form-switch-label">Default</span>
</label>

<!-- Large — 55×34 -->
<label class="vd-form-switch vd-form-switch-lg">
  <input type="checkbox" class="vd-form-switch-input" role="switch" checked />
  <span class="vd-form-switch-label">Large</span>
</label>`;

const disabledHtml = `<!-- Disabled, ON — the tinted primary pill is preserved -->
<label class="vd-form-switch">
  <input type="checkbox" class="vd-form-switch-input" role="switch" checked disabled />
  <span class="vd-form-switch-label">Locked on</span>
</label>

<!-- Disabled, OFF -->
<label class="vd-form-switch">
  <input type="checkbox" class="vd-form-switch-input" role="switch" disabled />
  <span class="vd-form-switch-label">Locked off</span>
</label>`;

const variantsHtml = `<!-- Status color variants on the wrapper label -->
<label class="vd-form-switch">…</label>                  <!-- primary (default) -->
<label class="vd-form-switch vd-form-switch-secondary">…</label>
<label class="vd-form-switch vd-form-switch-success">…</label>
<label class="vd-form-switch vd-form-switch-warning">…</label>
<label class="vd-form-switch vd-form-switch-danger">…</label>`;

const cssClasses: [string, string][] = [
  [".vd-form-switch", "The <label> wrapper that styles the track + thumb"],
  [
    ".vd-form-switch-input",
    'The visually-styled checkbox input — pair with role="switch"',
  ],
  [".vd-form-switch-label", "Text label rendered beside the track"],
  [
    ".vd-form-switch-sm",
    "Small size variant — 34×20 track (place on the wrapper)",
  ],
  [
    ".vd-form-switch-lg",
    "Large size variant — 55×34 track (default md is 44×26)",
  ],
  [
    ".vd-form-switch-{variant}",
    "Status colors: primary (default), secondary, success, warning, danger, info",
  ],
  [
    ".vd-form-switch-inline",
    "Lays the label and track inline for compact rows",
  ],
];

const vue3Usage = `<script setup lang="ts">
import { ref } from "vue";
import { VdSwitch } from "@vanduo-oss/vd3";

const wifi = ref(true);
<\/script>

<template>
  <VdSwitch v-model="wifi" label="Wi-Fi" />
  <VdSwitch v-model="wifi" label="Compact" size="sm" variant="success" />
</template>`;

const vue3Api: [string, string][] = [
  ["v-model (modelValue)", "Two-way bound on/off state (boolean)."],
  [":label", "Text label rendered beside the track (or use the default slot)."],
  [
    ":size",
    "'sm' | 'md' | 'lg' — track size (default 'md'; 34×20 / 44×26 / 55×34).",
  ],
  [
    ":variant",
    "'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' (default 'primary').",
  ],
  [
    ":disabled",
    "Greys out and blocks interaction when true; keeps the tinted pill.",
  ],
  [":name / :id", "Forwarded to the underlying input for forms / labels."],
  [
    "@update:modelValue",
    "Fired with the new boolean when the user toggles the switch.",
  ],
];
</script>

<template>
  <section id="switch">
    <h5 class="demo-title"><VdIcon name="toggle-right" />Switch</h5>
    <p class="vd-mb-8">
      <strong>VdSwitch</strong> is an accessible on/off toggle built on a native
      checkbox with <code>role="switch"</code>. It needs no JavaScript — just
      the <code>.vd-form-switch</code> markup — and binds with
      <code>v-model</code>.
    </p>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-switch-basic"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header"><h6>Basic Toggle</h6></div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdSwitch v-model="wifi" label="Wi-Fi" />
            <p class="vd-text-sm vd-text-muted vd-mt-3">
              Wi-Fi is {{ wifi ? "on" : "off" }}.
            </p>
            <VdSwitch
              v-model="notifications"
              label="Notifications"
              class="vd-mt-4"
            />
            <DocCodeSnippet :html="basicHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-switch-sizes"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="ruler" /> Size Variants</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="vd-d-flex vd-flex-col vd-gap-4">
              <VdSwitch v-model="sizeSm" label="Small · 34×20" size="sm" />
              <VdSwitch v-model="sizeMd" label="Default · 44×26" />
              <VdSwitch v-model="sizeLg" label="Large · 55×34" size="lg" />
            </div>
            <DocCodeSnippet :html="sizesHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-switch-disabled"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="prohibit" /> Disabled &amp; States</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="vd-d-flex vd-flex-col vd-gap-4">
              <VdSwitch v-model="lockedOn" label="Locked on" disabled />
              <VdSwitch v-model="lockedOff" label="Locked off" disabled />
            </div>
            <p class="vd-text-sm vd-text-muted vd-mt-3">
              Disabled-ON keeps its tinted primary pill; disabled-OFF stays
              neutral — compare the two states side by side.
            </p>
            <DocCodeSnippet :html="disabledHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-switch-variants"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6><VdIcon name="palette" /> Status Color Variants</h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <div class="vd-d-flex vd-flex-col vd-gap-4">
              <VdSwitch v-model="vPrimary" label="Primary" variant="primary" />
              <VdSwitch
                v-model="vSecondary"
                label="Secondary"
                variant="secondary"
              />
              <VdSwitch v-model="vSuccess" label="Success" variant="success" />
              <VdSwitch v-model="vWarning" label="Warning" variant="warning" />
              <VdSwitch v-model="vDanger" label="Danger" variant="danger" />
            </div>
            <DocCodeSnippet :html="variantsHtml" style="margin-top: auto" />
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-card demo-card">
      <div class="vd-card-header">
        <h6>
          <VdIcon
            name="list-dashes"
            class="mr-2"
            style="color: var(--vd-color-primary)"
          />API Reference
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
              <tr>
                <td><code>change</code></td>
                <td>
                  Native input event fired on toggle. In Vue, prefer
                  <code>@update:modelValue</code> (via <code>v-model</code>).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Accessibility -->
    <div class="vd-card demo-card">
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
            The input carries <code>role="switch"</code>, so assistive tech
            announces it as an on/off control rather than a checkbox.
          </li>
          <li>
            Wrapping everything in the <code>&lt;label&gt;</code> ties the text
            to the control — clicking the label toggles it. Pass
            <code>id</code>/<code>name</code> when you need an explicit
            association.
          </li>
          <li>
            Fully keyboard operable: <kbd>Tab</kbd> to focus, <kbd>Space</kbd>
            to toggle.
          </li>
          <li>
            <code>:disabled</code> sets the native <code>disabled</code>
            attribute, removing it from the tab order.
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
