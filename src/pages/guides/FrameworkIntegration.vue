<script setup lang="ts">
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import GuideLinkCards from "@/shell/components/GuideLinkCards.vue";
import { RouterLink } from "vue-router";

const installShell = `# The Vue 3 component library (tokens + CSS + components)
pnpm add @vanduo-oss/vd3

# Charts and flowchart ship as dedicated packages
pnpm add @vanduo-oss/vd3-charts
pnpm add @vanduo-oss/vd3-flowchart`;

const mainJs = `// main.ts — register the plugin and the stylesheet once
import { createApp } from 'vue';
import { VanduoVue } from '@vanduo-oss/vd3';
import '@vanduo-oss/vd3/css';
import App from './App.vue';

createApp(App).use(VanduoVue).mount('#app');`;

const optionsJs = `// Plugin options apply synchronously on install, before the first storage read.
app.use(VanduoVue, {
  storagePrefix: 'my-app-',           // default 'vanduo-'
  themeDefaults: { PRIMARY_DARK: 'green' },
});`;

const usageJs = `<script setup lang="ts">
import { VdCard, VdButton } from '@vanduo-oss/vd3';
<\/script>

<template>
  <VdCard>
    <h1>Build fast with VD3 UI</h1>
    <p class="vd-text-lg vd-text-muted">First-class Vue 3 components.</p>
    <VdButton variant="primary" size="lg">Get started</VdButton>
  </VdCard>
</template>`;

const cbunJs = `// Optional charts and flowchart packages.
import { VdChart } from '@vanduo-oss/vd3-charts';
import '@vanduo-oss/vd3-charts/css';

import { VdFlowchart } from '@vanduo-oss/vd3-flowchart';
import '@vanduo-oss/vd3-flowchart/css';`;

const ssgJs = `// main.ts — SSR / SSG entry with vite-ssg
import { ViteSSG } from 'vite-ssg';
import { VanduoVue } from '@vanduo-oss/vd3';
import '@vanduo-oss/vd3/css';
import App from './App.vue';
import { routes } from './routes';

export const createApp = ViteSSG(App, { routes }, ({ app }) => {
  app.use(VanduoVue, {
    storagePrefix: 'my-app-',
    themeDefaults: { PRIMARY_DARK: 'green' },
  });
});`;

const nuxtConfigJs = `// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@vanduo-oss/vd3/css'],
});`;

const nuxtPluginJs = `// plugins/vanduo.client.ts
import { VanduoVue } from '@vanduo-oss/vd3';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VanduoVue, {
    storagePrefix: 'my-app-',
    themeDefaults: { PRIMARY_DARK: 'green' },
  });
});`;

const nuxtBridgeJs = `// Optional: keep VD3 UI in sync with @nuxtjs/color-mode
import { computed } from 'vue';
import { useThemeBridge } from '@vanduo-oss/vd3';
import { useColorMode } from '#imports';

const colorMode = useColorMode();
useThemeBridge(
  computed(() => colorMode.preference as 'light' | 'dark' | 'system'),
  { syncDarkClass: true },
);`;

const nuxtSsrHeadJs = `// app.vue — stamp data-theme on <html> during SSR via useHead + explicit imports
<script setup lang="ts">
import { VdButton, VdCard } from '@vanduo-oss/vd3';
import { useColorMode, useHead } from '#imports';

const colorMode = useColorMode();
useHead({
  htmlAttrs: {
    'data-theme': () => (colorMode.value === 'dark' ? 'dark' : 'light'),
  },
});
<\/script>`;

const pluginOptions: [string, string, string][] = [
  [
    "themeDefaults",
    "Partial<ThemeDefaults>",
    "Site-specific overrides shallow-merged over the generated theme baseline (e.g. { PRIMARY_DARK: 'green' }). Applied synchronously on install, before the theme model first reads its defaults. Optional.",
  ],
  [
    "storagePrefix",
    "string",
    'localStorage key prefix for theme preferences (default "vanduo-"). Applied synchronously on install, before the first storage read. Use a unique prefix when two apps share an origin so keys do not collide. Example: "my-app-" → my-app-theme-preference, my-app-palette, …',
  ],
  [
    "themePersistence",
    "boolean",
    "When false, theme changes still apply on the document but are not written to localStorage. Default true.",
  ],
];

const nuxtUiCss = `/* assets/css/main.css */
@layer vd3, base, components, utilities;

@import '@vanduo-oss/vd3/css' layer(vd3);
@import 'tailwindcss';`;

const nuxtUiConfig = `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxtjs/color-mode'],
  css: ['~/assets/css/main.css'],
  colorMode: { classSuffix: '' },
});`;
</script>

<template>
  <section id="framework-integration">
    <h5 class="demo-title">
      <i class="ph ph-plug"></i>Installation &amp; Integration
      <code class="vd-text-sm">Guide</code>
    </h5>
    <p class="vd-mb-6">
      Reference for installing <code>@vanduo-oss/vd3</code>: plugin options, the
      optional canvas bundle, vite-ssg, and Nuxt. For a five-minute first page,
      start at
      <RouterLink to="/guides/getting-started">Getting started</RouterLink>. VD3
      UI is Vue 3 only.
    </p>

    <div class="vd-alert vd-alert-info vd-mb-6">
      <i class="ph ph-tree"></i>
      <div>
        <strong>What tree-shakes.</strong> Named JS imports tree-shake.
        <code>VanduoVue</code> does not register components globally — import
        each <code>Vd*</code> you use. <code>@vanduo-oss/vd3/css</code> is the
        full stylesheet; <code>/css/core</code> is the same tree without bundled
        icon fonts, not a tokens-only sheet.
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6><i class="ph ph-number-circle-one"></i> Install the package</h6>
          </div>
          <div class="vd-card-body">
            <p>
              Install the design system. Add charts or flowchart if your app
              needs them.
            </p>
            <DocCodeSnippet :shell="installShell" :default-open="true" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6>
              <i class="ph ph-number-circle-two"></i> Register the plugin &amp;
              styles
            </h6>
          </div>
          <div class="vd-card-body">
            <p>
              Import <code>@vanduo-oss/vd3/css</code> once in your entry file so
              the whole stylesheet is loaded, then install the plugin:
            </p>
            <DocCodeSnippet :js="mainJs" :default-open="true" />
            <p class="vd-mt-4">
              <code>VanduoVue</code> only applies theme defaults and the storage
              prefix — it does not register components globally:
            </p>
            <DocCodeSnippet :js="optionsJs" />
            <div class="vd-table-responsive vd-mt-4">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Option</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in pluginOptions" :key="row[0]">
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
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row vd-mb-6">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6>
              <i class="ph ph-number-circle-three"></i> Use the components
            </h6>
          </div>
          <div class="vd-card-body">
            <p>
              Import <code>Vd*</code> components from
              <code>@vanduo-oss/vd3</code> — typed, tree-shakeable, ready to
              compose:
            </p>
            <DocCodeSnippet :js="usageJs" :default-open="true" />
            <p class="vd-text-sm vd-text-muted vd-mt-3">
              Import each optional package and its stylesheet:
            </p>
            <DocCodeSnippet :js="cbunJs" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6><i class="ph ph-cloud-arrow-up"></i> vite-ssg &amp; SSR</h6>
      </div>
      <div class="vd-card-body">
        <p>
          Every <code>Vd*</code> component is SSR-safe — no
          <code>window</code> or DOM access at module or setup scope, with
          browser-only work (observers, listeners) deferred to
          <code>onMounted</code>. Register the plugin inside the
          <code>vite-ssg</code> setup callback:
        </p>
        <p>
          Browser guards support static SSR shells. Theme defaults, preferences
          and toast queues are shared at module scope; do not write
          request-specific values during server rendering. A storage prefix
          separates browser keys, not app state. Independent requests or apps
          need an app-owned state boundary.
        </p>
        <DocCodeSnippet :js="ssgJs" :default-open="true" />
        <ul class="vd-mt-4">
          <li>
            Import <code>@vanduo-oss/vd3/css</code> in the entry so the
            stylesheet is baked into the prerendered HTML (no flash of unstyled
            content).
          </li>
          <li>
            Set <code>themeDefaults</code> (and <code>storagePrefix</code> if
            you need it) in the setup callback so the first server-rendered
            paint matches the client.
          </li>
        </ul>
      </div>
    </div>

    <div class="vd-card demo-card">
      <div class="vd-card-header">
        <h6><i class="ph ph-app-window"></i> Nuxt</h6>
      </div>
      <div class="vd-card-body">
        <p>
          Load the stylesheet from <code>nuxt.config</code>, then install
          <code>VanduoVue</code> in a <strong>client</strong> plugin so
          localStorage theming stays off the server:
        </p>
        <DocCodeSnippet :js="nuxtConfigJs" :default-open="true" />
        <DocCodeSnippet
          class="vd-mt-3"
          :js="nuxtPluginJs"
          :default-open="true"
        />
        <p class="vd-mt-4">
          If <code>@nuxtjs/color-mode</code> already owns light/dark, bridge it
          instead of adding a second toggle:
        </p>
        <DocCodeSnippet :js="nuxtBridgeJs" />
        <p class="vd-mt-4">
          Scaffold with <code>npx nuxi@latest init my-app</code>, then
          <code>pnpm add @vanduo-oss/vd3</code>. Named imports stay explicit —
          VD3 UI does not ship a Nuxt auto-import module. To avoid a flash of
          the wrong theme during SSR, stamp <code>data-theme</code> on
          <code>&lt;html&gt;</code> with <code>useHead</code>:
        </p>
        <DocCodeSnippet class="vd-mt-3" :js="nuxtSsrHeadJs" />
        <p class="vd-text-sm vd-text-muted vd-mt-3">
          More on the bridge:
          <RouterLink to="/guides/css-variables"
            >CSS variables &amp; theming</RouterLink
          >.
        </p>
      </div>
    </div>

    <div class="vd-card demo-card vd-mt-6">
      <div class="vd-card-header">
        <h6><i class="ph ph-squares-four"></i> Nuxt UI and Tailwind CSS</h6>
      </div>
      <div class="vd-card-body">
        <p>
          VD3 UI and Nuxt UI are meant to sit in the same Nuxt app. Nuxt UI
          components are <code>U*</code> and tokens are <code>--ui-*</code>. VD3
          UI components are <code>Vd*</code> and tokens are <code>--vd-*</code>.
          Use VD3 UI where you want Fibonacci spacing, Seemore glass, the dock,
          charts, or flowchart, and Nuxt UI where its form, overlay, and
          dashboard components already fit. Neither library replaces the other.
        </p>
        <p class="vd-mt-4">
          Put VD3 UI in a cascade layer so Tailwind utilities win when both set
          the same property. Prefer prefixed VD3 UI utilities
          (<code>vd-mt-4</code>,
          <code>vd-col-6</code>) next to Tailwind's own (<code>mt-4</code>,
          <code>col-span-6</code>). Sync <code>@nuxtjs/color-mode</code> with
          <code>useThemeBridge</code> and <code>syncDarkClass: true</code> so
          <code>data-theme</code> and the <code>dark</code> class move together.
        </p>
        <DocCodeSnippet :js="nuxtUiConfig" :default-open="true" />
        <DocCodeSnippet class="vd-mt-3" :css="nuxtUiCss" />
        <DocCodeSnippet class="vd-mt-3" :js="nuxtBridgeJs" />
      </div>
    </div>

    <GuideLinkCards
      icon="ph-compass"
      title="Next steps"
      :links="[
        {
          to: '/guides/getting-started',
          icon: 'ph-rocket-launch',
          title: 'Getting started',
          desc: 'Scaffold a Vue app and add VD3 UI in a few minutes.',
          badge: 'Guide',
        },
        {
          to: '/guides/runtime-architecture',
          icon: 'ph-circuitry',
          title: 'VD3 UI Architecture',
          desc: 'Tokens to CSS to components — how the package is built.',
          badge: 'Guide',
        },
        {
          to: '/components/button',
          icon: 'ph-cursor-click',
          title: 'Browse components',
          desc: 'Start with Button and explore the reference.',
          badge: 'Component',
        },
      ]"
    />
  </section>
</template>
