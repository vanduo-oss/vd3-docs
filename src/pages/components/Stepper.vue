<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import {
  useStepper,
  VdIcon,
  VdStepper,
  type StepperStep,
} from "@vanduo-oss/vd3";

// ---------------------------------------------------------------------------
// Flagship interactive <VdStepper> (v-model) demo
// ---------------------------------------------------------------------------
const vueStep = ref(0);
const vueSteps: StepperStep[] = [
  { id: "account", label: "Account", description: "Create your credentials" },
  { id: "profile", label: "Profile", description: "Personal information" },
  {
    id: "preferences",
    label: "Preferences",
    description: "Customize your experience",
  },
  { id: "confirm", label: "Confirmation", description: "Review & submit" },
];
const vueLast = computed(() => vueSteps.length - 1);
const vueAtStart = computed(() => vueStep.value <= 0);
const vueAtEnd = computed(() => vueStep.value >= vueLast.value);
const vueNext = (): void => {
  if (!vueAtEnd.value) vueStep.value += 1;
};
const vuePrev = (): void => {
  if (!vueAtStart.value) vueStep.value -= 1;
};
const vueReset = (): void => {
  vueStep.value = 0;
};

// ---------------------------------------------------------------------------
// Vertical clickable <VdStepper> demo
// ---------------------------------------------------------------------------
const vStep = ref(1);
const verticalSteps: StepperStep[] = [
  { id: "placed", label: "Order Placed", description: "Order confirmed" },
  { id: "processing", label: "Processing", description: "Preparing items" },
  { id: "shipped", label: "Shipped", description: "On the way" },
  { id: "delivered", label: "Delivered", description: "Package received" },
];

// ---------------------------------------------------------------------------
// Error & success modifier demo (variant="success" -> .vd-stepper-success)
// ---------------------------------------------------------------------------
const stateStep = ref(1);
const stateSteps: StepperStep[] = [
  { id: "plan", label: "Plan", description: "Choose a subscription" },
  { id: "billing", label: "Billing", description: "Payment details" },
  {
    id: "verify",
    label: "Verification",
    description: "Identity check failed",
    error: true,
  },
  { id: "done", label: "Activated", description: "Welcome aboard" },
];

// ---------------------------------------------------------------------------
// Horizontal useStepper demo (vanilla .vd-stepper markup + imperative API)
// ---------------------------------------------------------------------------
const root = ref<HTMLElement | null>(null);
const stepper = useStepper(root);

// Initial markup ships with the 3rd item (index 2) as .is-active.
const hCurrent = ref(2);
const hTotal = 4;
const hDemo = (): Element | null =>
  root.value?.querySelector("#stepper-h-demo") ?? null;
const hNext = (): void => stepper.next(hDemo());
const hPrev = (): void => stepper.prev(hDemo());

// Keep the Prev/Next disabled state in sync with the imperative stepper.
onMounted(() => {
  hDemo()?.addEventListener("stepper:change", (e) => {
    hCurrent.value = (e as CustomEvent<{ current: number }>).detail.current;
  });
});

// ---------------------------------------------------------------------------
// Code snippets
// ---------------------------------------------------------------------------
const stepperVueSnippet = `<script setup lang="ts">
import { computed, ref } from "vue";
import { VdStepper, type StepperStep } from "@vanduo-oss/vd3";

const step = ref(0);
const steps: StepperStep[] = [
  { label: "Account", description: "Create your credentials" },
  { label: "Profile", description: "Personal information" },
  { label: "Preferences", description: "Customize your experience" },
  { label: "Confirmation", description: "Review & submit" },
];

const last = computed(() => steps.length - 1);
const atStart = computed(() => step.value <= 0);
const atEnd = computed(() => step.value >= last.value);
<\/script>

<template>
  <!-- clickable + animated: directional circle -> rail -> circle progression -->
  <VdStepper v-model="step" :steps="steps" clickable animated />

  <div class="vd-d-flex vd-gap-2 justify-between vd-mt-6">
    <button :disabled="atStart" @click="step > 0 && step--">
      Previous
    </button>
    <button :disabled="atStart" @click="step = 0">Reset</button>
    <button :disabled="atEnd" @click="!atEnd && step++">
      {{ atEnd ? "Complete" : "Next" }}
    </button>
  </div>
</template>`;

const horizontalHtml = `<div class="vd-stepper vd-stepper-animated" role="list">
  <div class="vd-stepper-item is-completed" role="listitem">
    <div class="vd-stepper-circle"><i class="ph ph-check"></i></div>
    <div class="vd-stepper-label">Account</div>
  </div>
  <div class="vd-stepper-item is-active" role="listitem">
    <div class="vd-stepper-circle">2</div>
    <div class="vd-stepper-label">Profile</div>
  </div>
  <div class="vd-stepper-item" role="listitem">
    <div class="vd-stepper-circle">3</div>
    <div class="vd-stepper-label">Confirmation</div>
  </div>
</div>

<button data-stepper-demo-control="prev" data-stepper-target="#my-stepper">Previous</button>
<button data-stepper-demo-control="next" data-stepper-target="#my-stepper">Next</button>`;

const horizontalJs = `import { ref } from "vue";
import { useStepper } from "@vanduo-oss/vd3";

const root = ref(null);
const stepper = useStepper(root); // wires every .vd-stepper inside root

const demo = () => root.value.querySelector("#my-stepper");
stepper.next(demo());   // advance (clamped at the last step)
stepper.prev(demo());   // rewind (clamped at step 0)
stepper.setStep(demo(), 2);

// completed steps swap number -> check icon, active gets aria-current="step",
// and a "stepper:change" event ({ current, previous, total }) fires per change`;

const verticalVueSnippet = `<script setup lang="ts">
import { ref } from "vue";
import { VdStepper, type StepperStep } from "@vanduo-oss/vd3";

const step = ref(1);
const steps: StepperStep[] = [
  { label: "Order Placed", description: "Order confirmed" },
  { label: "Processing", description: "Preparing items" },
  { label: "Shipped", description: "On the way" },
  { label: "Delivered", description: "Package received" },
];
<\/script>

<template>
  <VdStepper v-model="step" :steps="steps" orientation="vertical" clickable />
</template>`;

const successVueSnippet = `<script setup lang="ts">
import { ref } from "vue";
import { VdStepper, type StepperStep } from "@vanduo-oss/vd3";

const step = ref(1);
const steps: StepperStep[] = [
  { label: "Plan", description: "Choose a subscription" },
  { label: "Billing", description: "Payment details" },
  { label: "Verification", description: "Identity check failed", error: true },
  { label: "Activated", description: "Welcome aboard" },
];
<\/script>

<template>
  <!-- variant="success" adds .vd-stepper-success; error steps show a warning -->
  <VdStepper v-model="step" :steps="steps" variant="success" clickable />
</template>`;

// ---------------------------------------------------------------------------
// API reference tables
// ---------------------------------------------------------------------------
const cssClasses: [string, string][] = [
  [
    ".vd-stepper",
    "Base container for the stepper. Renders a horizontal step track with decorative connecting rails by default.",
  ],
  [
    ".vd-stepper-vertical",
    "Stacks steps vertically with a clearly visible connecting rail on the left (VdStepper orientation=\"vertical\").",
  ],
  [
    ".vd-stepper-clickable",
    "Pointer cursor plus click / Arrow / Home / End keyboard navigation on each step (VdStepper clickable).",
  ],
  [
    ".vd-stepper-animated",
    "Staggered scroll-reveal (mirrors timeline); auto-wired by useStepper, per-item --vd-stepper-reveal-delay.",
  ],
  [
    ".vd-stepper-success",
    "Success variant: completed circles and rails use the success color (VdStepper variant=\"success\").",
  ],
  [
    ".is-revealed",
    "Applied to each animated step once it intersects the viewport.",
  ],
  [
    ".vd-stepper-item",
    "Individual step wrapper. Holds the circle, label, and description.",
  ],
  [
    ".vd-stepper-circle",
    "Circular indicator showing the step number, check icon, or error icon. Directional entry is delayed via --vd-stepper-circle-delay.",
  ],
  [
    ".vd-stepper-label",
    "Primary text label for the step (wraps .vd-stepper-content in vertical mode).",
  ],
  [
    ".vd-stepper-description",
    "Secondary text below the label providing additional context.",
  ],
  [
    ".is-active",
    "Marks the currently active step with a primary-colored circle and bold label (aria-current=\"step\").",
  ],
  [
    ".is-completed",
    "Marks a step as finished. Swaps the number for a check icon (aria-label=\"Completed\").",
  ],
  [
    ".is-error",
    "Marks a step as having an error. Danger-colored circle with a warning icon (aria-label=\"Error\").",
  ],
  [
    ".vd-stepper-pop",
    "One-shot pop animation applied to a newly completed checkmark circle.",
  ],
];

const vdStepperProps: [string, string][] = [
  [
    "v-model / modelValue",
    "Zero-based active step (number, default 0). Two-way bound — updated on step clicks (when clickable) and by the exposed next/prev/setStep.",
  ],
  [
    ":steps",
    "readonly StepperStep[] — each step is { id?, label, description?, error?, icon?, disabled? }.",
  ],
  [
    "orientation",
    "\"horizontal\" (default) or \"vertical\" — vertical adds .vd-stepper-vertical with a left rail.",
  ],
  [
    "clickable",
    "Enables click + Arrow/Home/End keyboard navigation on steps (.vd-stepper-clickable).",
  ],
  [
    "animated",
    "Opt into the staggered scroll-reveal (.vd-stepper-animated + .is-revealed).",
  ],
  [
    "variant",
    "\"primary\" (default) or \"success\" — success adds .vd-stepper-success.",
  ],
  [
    "StepperStep.error",
    "Renders a warning icon and .is-error while the step is current or upcoming.",
  ],
  [
    "StepperStep.icon",
    "Custom circle icon shown while the step is the active one.",
  ],
  [
    "StepperStep.disabled",
    "Skips the step during next/prev and click navigation.",
  ],
];

const vdStepperEvents: [string, string][] = [
  [
    "update:modelValue",
    "Emitted with the new zero-based step index on every navigation.",
  ],
  [
    "change",
    "Emitted with { current, previous, total } after the active step changes.",
  ],
  [
    "exposed: next() / prev() / setStep(i)",
    "Imperative navigation via template ref — advances, rewinds, or jumps (clamped to the step range).",
  ],
];

const events: [string, string][] = [
  [
    "stepper:change",
    "DOM event fired on the .vd-stepper element by useStepper when the active step changes. event.detail contains { current, previous, total }.",
  ],
];

const vue3Api: [string, string][] = [
  [
    "useStepper(root, options?)",
    "Composable — wires every .vd-stepper inside the root ref (clickable nav + optional animated reveal); returns an imperative API. Call once in setup(). options: { staggerMs = 140, maxStaggerIndex = 7 }.",
  ],
  [
    "stepper.next(el) / prev(el)",
    "Advance or rewind the given stepper element; clamped at the first and last step.",
  ],
  [
    "stepper.setStep(el, index)",
    "Set the active step (zero-based); earlier steps become .is-completed with check icons, later steps reset to their numbers.",
  ],
  [
    "computeStepperDelays(prev, next, total)",
    "Returns per-item circle/rail delays (ms) driving the directional circle -> rail -> circle choreography; prev === next yields all zeros.",
  ],
  [
    "STEPPER_STEP_SPAN_MS / STEPPER_RAIL_OFFSET_MS / STEPPER_DEST_OFFSET_MS / STEPPER_MAX_DELAY_MS",
    "Choreography constants: 160ms per jumped segment, 80ms rail offset, 60ms destination offset, 610ms cap so large jumps stay snappy.",
  ],
];
</script>

<template>
  <section id="stepper">
    <h5 class="demo-title"><VdIcon name="steps" />Stepper</h5>
    <p class="vd-mb-8">
      Multi-step progress indicators for wizards, checkout flows, and onboarding
      sequences. Use the <code>&lt;VdStepper&gt;</code> component with
      <code>v-model</code> for reactive state, or the
      <code>useStepper</code> composable to wire plain
      <code>.vd-stepper</code> markup — horizontal, vertical, and clickable
      variants with directional <code>circle -&gt; rail -&gt; circle</code>
      animation and an optional staggered scroll-reveal
      (<code>.vd-stepper-animated</code>).
    </p>

    <!-- Flagship: Interactive VdStepper component -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12" style="display: flex">
        <div
          id="demo-stepper-component"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>
              <VdIcon name="cursor-click" /> Interactive &lt;VdStepper&gt;
              Component
            </h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <p class="vd-mb-6">
              Reactive <code>v-model</code> stepper with
              <code>clickable</code> + <code>animated</code>: each navigation
              plays the directional <code>circle -&gt; rail -&gt; circle</code>
              progression. Click any step directly, or drive it with the
              buttons — <strong>Previous</strong> disables at step 0 and
              <strong>Next</strong> becomes <strong>Complete</strong> at the
              final step.
            </p>
            <VdStepper
              v-model="vueStep"
              :steps="vueSteps"
              clickable
              animated
            />
            <div
              class="vd-d-flex vd-gap-2 items-center justify-between vd-mt-6"
            >
              <button
                class="vd-btn vd-btn-outline vd-btn-sm"
                :disabled="vueAtStart"
                @click="vuePrev"
              >
                <VdIcon name="caret-left" /> Previous
              </button>
              <div class="vd-d-flex vd-gap-2 items-center">
                <button
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  :disabled="vueAtStart"
                  @click="vueReset"
                >
                  <VdIcon name="arrow-counter-clockwise" /> Reset
                </button>
                <button
                  class="vd-btn vd-btn-primary vd-btn-sm"
                  :disabled="vueAtEnd"
                  @click="vueNext"
                >
                  <VdIcon :name="vueAtEnd ? 'check-circle' : 'caret-right'" />
                  {{ vueAtEnd ? "Complete" : "Next" }}
                </button>
              </div>
            </div>
            <div style="margin-top: auto; padding-top: 1rem">
              <DocCodeSnippet :vue="stepperVueSnippet" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Horizontal Stepper (useStepper) -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div id="demo-stepper-horizontal" class="vd-card demo-card">
          <div class="vd-card-header">
            <h6><VdIcon name="arrow-right" /> Horizontal Stepper (useStepper)</h6>
          </div>
          <!-- useStepper root is scoped to this demo only — VdStepper renders
               its own .vd-stepper and manages it via v-model, so the
               composable must not wire it imperatively. -->
          <div class="vd-card-body" ref="root">
            <div
              id="stepper-h-demo"
              class="vd-stepper vd-stepper-animated"
              role="list"
            >
              <div class="vd-stepper-item is-completed" role="listitem">
                <div class="vd-stepper-circle">
                  <VdIcon name="check" />
                </div>
                <div class="vd-stepper-label">
                  Account
                  <span class="vd-stepper-description"
                    >Create your credentials</span
                  >
                </div>
              </div>
              <div class="vd-stepper-item is-completed" role="listitem">
                <div class="vd-stepper-circle">
                  <VdIcon name="check" />
                </div>
                <div class="vd-stepper-label">
                  Profile
                  <span class="vd-stepper-description"
                    >Personal information</span
                  >
                </div>
              </div>
              <div class="vd-stepper-item is-active" role="listitem">
                <div class="vd-stepper-circle">3</div>
                <div class="vd-stepper-label">
                  Preferences
                  <span class="vd-stepper-description"
                    >Customize your experience</span
                  >
                </div>
              </div>
              <div class="vd-stepper-item" role="listitem">
                <div class="vd-stepper-circle">4</div>
                <div class="vd-stepper-label">
                  Confirmation
                  <span class="vd-stepper-description">Review &amp; submit</span>
                </div>
              </div>
            </div>
            <div
              class="vd-d-flex vd-gap-2 items-center vd-mt-6"
              style="justify-content: center"
            >
              <button
                class="vd-btn vd-btn-outline vd-btn-sm"
                :disabled="hCurrent <= 0"
                @click="hPrev"
              >
                <VdIcon name="caret-left" /> Previous
              </button>
              <button
                class="vd-btn vd-btn-primary vd-btn-sm"
                :disabled="hCurrent >= hTotal - 1"
                @click="hNext"
              >
                Next <VdIcon name="caret-right" />
              </button>
            </div>
            <p class="vd-text-sm vd-text-muted vd-mt-4">
              <VdIcon name="list-checks" /> Advancing swaps step numbers for
              checkmarks automatically; rewinding restores them.
              <strong>Previous</strong> disables at step 1 and
              <strong>Next</strong> at the last step.
            </p>
            <DocCodeSnippet :html="horizontalHtml" :js="horizontalJs" />
          </div>
        </div>
      </div>
    </div>

    <!-- Vertical (clickable) + Error & Success modifier: equal-height row -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-stepper-vertical"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>
              <VdIcon name="arrow-down" /> Vertical Stepper (Clickable)
            </h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdStepper
              v-model="vStep"
              :steps="verticalSteps"
              orientation="vertical"
              clickable
            />
            <p class="vd-text-sm vd-text-muted vd-mt-4">
              <VdIcon name="info" /> <code>orientation="vertical"</code> stacks
              the steps with a visible left connecting rail — click any step to
              navigate.
            </p>
            <div style="margin-top: auto; padding-top: 1rem">
              <DocCodeSnippet :vue="verticalVueSnippet" />
            </div>
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6" style="display: flex">
        <div
          id="demo-stepper-success"
          class="vd-card demo-card"
          style="display: flex; flex-direction: column; height: 100%"
        >
          <div class="vd-card-header">
            <h6>
              <VdIcon name="check-circle" /> Error &amp; Success Modifier
            </h6>
          </div>
          <div
            class="vd-card-body"
            style="display: flex; flex: 1; flex-direction: column"
          >
            <VdStepper
              v-model="stateStep"
              :steps="stateSteps"
              variant="success"
              clickable
            />
            <p class="vd-text-sm vd-text-muted vd-mt-4">
              <VdIcon name="warning" />
              <code>variant="success"</code> adds
              <code>.vd-stepper-success</code> (success-colored circles and
              rails); a step with <code>error: true</code> shows the warning
              state until completed.
            </p>
            <div style="margin-top: auto; padding-top: 1rem">
              <DocCodeSnippet :vue="successVueSnippet" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- API Reference -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>API Reference</h6></div>
          <div class="vd-card-body">
            <h4>Wiring (useStepper)</h4>
            <DocCodeSnippet :js="horizontalJs" :default-open="true" />

            <h4 class="vd-mt-6">&lt;VdStepper&gt; Props</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in vdStepperProps" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h4 class="vd-mt-6">&lt;VdStepper&gt; Events &amp; Exposed</h4>
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Event / Method</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in vdStepperEvents" :key="row[0]">
                    <td>
                      <code>{{ row[0] }}</code>
                    </td>
                    <td>{{ row[1] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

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

            <h4 class="vd-mt-6">useStepper API</h4>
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

            <h4 class="vd-mt-6">DOM Events</h4>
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
      </div>
    </div>

    <!-- Accessibility -->
    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6><VdIcon name="wheelchair" /> Accessibility</h6>
          </div>
          <div class="vd-card-body">
            <ul>
              <li>
                The stepper container uses <code>role="list"</code> and each
                step uses <code>role="listitem"</code> for assistive technology.
              </li>
              <li>
                Active step is announced via <code>aria-current="step"</code>.
              </li>
              <li>
                Completed steps convey state through
                <code>aria-label="Completed"</code> on the circle.
              </li>
              <li>
                Error steps include <code>aria-label="Error"</code> for screen
                reader feedback.
              </li>
              <li>
                Clickable steppers add <code>tabindex="0"</code> and respond to
                <kbd>Enter</kbd>, <kbd>Space</kbd>, and the
                <kbd>Arrow</kbd> / <kbd>Home</kbd> / <kbd>End</kbd> keys.
              </li>
              <li>
                Focus order follows the visual step sequence from first to last.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
