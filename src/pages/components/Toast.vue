<script setup lang="ts">
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { useToast, VdIcon } from "@vanduo-oss/vd3";

const toast = useToast();

const typesJs = `import { useToast } from "@vanduo-oss/vd3";
const toast = useToast();

toast.success('Operation completed successfully!');
toast.error('An error occurred!');
toast.warning('Please review your input.');
toast.info('Here is some information.');`;

const optionsJs = `const toast = useToast();

// Toast with title
toast.show({ title: 'With Title', message: 'This toast has a title and message.', type: 'info' });

// Long duration (10 seconds)
toast.show({ message: 'This toast will stay for 10 seconds.', type: 'success', duration: 10000 });

// Custom position
toast.show({ message: 'Bottom left position.', type: 'warning', position: 'bottom-left' });`;

const apiRows: [string, string, string][] = [
  [
    "message",
    "The main text content displayed in the toast notification.",
    "string (required)",
  ],
  [
    "title",
    "An optional bolder heading displayed above the message.",
    "string",
  ],
  ["type", "Visual variant (success, error, warning, info).", "info"],
  [
    "duration",
    "Time in milliseconds before the toast automatically dismisses.",
    "5000",
  ],
  ["position", "Screen placement (e.g., top-right, bottom-left).", "top-right"],
  [
    "dismissible",
    "Shows a close button. toast.dismiss(id) removes one toast.",
    "true",
  ],
  ["showProgress", "Draws the remaining-time bar.", "true"],
  ["solid", "Uses the solid status fill instead of the soft surface.", "false"],
];
</script>

<template>
  <section id="toasts">
    <h5 class="demo-title">
      <VdIcon name="bell-ringing" />Toast Notifications
    </h5>
    <p class="vd-mb-8">
      Brief, non-blocking notifications triggered imperatively with the
      <code>useToast</code> composable, in contextual success, error, warning,
      and info styles.
    </p>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Toast Types</h6></div>
          <div class="vd-card-body">
            <div class="demo-control-row">
              <button
                class="vd-btn vd-btn-success"
                @click="toast.success('Operation completed successfully!')"
              >
                Success Toast
              </button>
              <button
                class="vd-btn vd-btn-danger"
                @click="toast.error('An error occurred!')"
              >
                Error Toast
              </button>
              <button
                class="vd-btn vd-btn-warning"
                @click="toast.warning('Please review your input.')"
              >
                Warning Toast
              </button>
              <button
                class="vd-btn vd-btn-info"
                @click="toast.info('Here is some information.')"
              >
                Info Toast
              </button>
            </div>
            <DocCodeSnippet :js="typesJs" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Toast Options</h6></div>
          <div class="vd-card-body">
            <div class="demo-control-row">
              <button
                class="vd-btn vd-btn-primary"
                @click="
                  toast.show({
                    title: 'With Title',
                    message: 'This toast has a title and message.',
                    type: 'info',
                  })
                "
              >
                With Title
              </button>
              <button
                class="vd-btn vd-btn-primary"
                @click="
                  toast.show({
                    message: 'This toast will stay for 10 seconds.',
                    type: 'success',
                    duration: 10000,
                  })
                "
              >
                Long Duration
              </button>
              <button
                class="vd-btn vd-btn-primary"
                @click="
                  toast.show({
                    message: 'Bottom left position.',
                    type: 'warning',
                    position: 'bottom-left',
                  })
                "
              >
                Bottom Left
              </button>
            </div>
            <DocCodeSnippet :js="optionsJs" />
          </div>
        </div>
      </div>
    </div>

    <h4 id="api" class="docs-heading">Toast API Reference</h4>
    <p class="vd-mb-5">
      Toasts are generated dynamically via JavaScript. The configuration object
      accepts the following fields:
    </p>
    <div class="vd-table-responsive" style="margin-bottom: 3rem">
      <table class="vd-table vd-table-hover">
        <thead>
          <tr>
            <th style="width: 25%">Property</th>
            <th style="width: 55%">Description</th>
            <th style="width: 20%">Default / Type</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in apiRows" :key="row[0]">
            <td>
              <code>{{ row[0] }}</code>
            </td>
            <td>{{ row[1] }}</td>
            <td>
              <code>{{ row[2] }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header"><h6>Mount the container once</h6></div>
      <div class="vd-card-body">
        <p>
          <code>useToast()</code> only queues messages.
          <code>VdToastContainer</code> teleports them to <code>body</code>.
          These docs mount it in <code>App.vue</code>. Mount it once in your app
          or the queue stays invisible.
        </p>
        <DocCodeSnippet
          js="import { VdToastContainer } from '@vanduo-oss/vd3';"
        />
      </div>
    </div>

    <div class="vd-alert vd-alert-info vd-mb-6">
      <VdIcon name="shield-check" />
      <div>
        v1.4.1 sanitizes toast title and message HTML with inline styles
        disabled for framework call sites. Prefer plain text strings for
        user-provided notification content.
      </div>
    </div>
  </section>
</template>
