<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import { VdFlexDeck, VdIcon, type FlexDeckItem } from "@vanduo-oss/vd3";

const base = import.meta.env.BASE_URL;

const activePhoto = ref<string | number>("boardwalk");
const activeColor = ref<string | number>("design");

const photoItems: FlexDeckItem[] = [
  {
    id: "boardwalk",
    image: `${base}images/forest-boardwalk.jpg`,
    icon: "compass",
    title: "Pine boardwalk",
    subtitle: "Wooden trail into the pines",
  },
  {
    id: "cove",
    image: `${base}images/expanding/0.jpg`,
    icon: "drop",
    title: "Quiet cove",
    subtitle: "Dock and lily pads",
  },
  {
    id: "glow",
    image: `${base}images/expanding/1.jpg`,
    icon: "sun",
    title: "Lakeside glow",
    subtitle: "Sun through the trees",
  },
  {
    id: "forest",
    image: `${base}images/expanding/2.jpg`,
    icon: "tree",
    title: "Sunlit forest",
    subtitle: "Rays through the canopy",
  },
  {
    id: "moss",
    image: `${base}images/expanding/3.jpg`,
    icon: "sparkles",
    title: "Forest floor",
    subtitle: "Moss and wild strawberry",
  },
  {
    id: "lichen",
    image: `${base}images/expanding/4.jpg`,
    icon: "palette",
    title: "Reindeer lichen",
    subtitle: "Pale coral on pine needles",
  },
];

const colorItems: FlexDeckItem[] = [
  {
    id: "design",
    icon: "paint-brush",
    title: "Design",
    subtitle: "Fibonacci tokens & themes",
  },
  {
    id: "quality",
    icon: "shield-check",
    title: "Quality",
    subtitle: "A11y & unit tests",
  },
  {
    id: "ship",
    icon: "rocket-launch",
    title: "Ship",
    subtitle: "Zero 3rd-party licenses",
  },
  {
    id: "docs",
    icon: "book-open-text",
    title: "Docs",
    subtitle: "Guides & live API",
  },
  {
    id: "issues",
    icon: "bug",
    title: "Issues",
    subtitle: "Triage & fixes",
  },
  {
    id: "code",
    icon: "code",
    title: "Code",
    subtitle: "Clean Vue 3 & TypeScript",
  },
];

const vueUsage = `<script setup lang="ts">
import { ref } from "vue";
import { VdFlexDeck, type FlexDeckItem } from "@vanduo-oss/vd3";

const active = ref("design");
const items: FlexDeckItem[] = [
  { id: "design", title: "Design", subtitle: "Fibonacci tokens", icon: "paint-brush" },
  { id: "ship", title: "Ship", subtitle: "Zero 3rd-party deps", icon: "rocket-launch" },
];
<\/script>

<template>
  <VdFlexDeck v-model="active" :items="items" />
</template>`;

const composableUsage = `import { ref } from "vue";
import { useFlexDeck } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useFlexDeck(root); // Wires .vd-flex-deck click, Arrow/Home/End/Enter/Space & ARIA`;

const tokenRows: [string, string, string][] = [
  ["--vd-flex-deck-height", "25rem", "Desktop strip height"],
  ["--vd-flex-deck-max-width", "56.25rem", "Maximum deck width"],
  [
    "--vd-flex-deck-gap",
    "var(--vd-space-fib-13)",
    "Fibonacci gap between cards",
  ],
  [
    "--vd-flex-deck-radius",
    "calc(var(--vd-border-radius-xl) * 1.5)",
    "Collapsed card radius (tracks Theme Customizer)",
  ],
  [
    "--vd-flex-deck-active-radius",
    "calc(var(--vd-border-radius-2xl) * 1.5)",
    "Expanded card radius (tracks Theme Customizer)",
  ],
  [
    "--vd-flex-deck-badge-radius",
    "clamp(0px, calc(var(--vd-radius-scale) * 40px), 9999px)",
    "Icon badge corner radius",
  ],
];
</script>

<template>
  <section id="flex-deck">
    <h5 class="demo-title"><VdIcon name="squares-four" />Flex Deck</h5>
    <p class="vd-mb-8">
      Interactive expanding card strip (<code class="vd-code"
        >&lt;VdFlexDeck&gt;</code
      >
      and <code class="vd-code">useFlexDeck</code>) built on Vanduo&rsquo;s
      Fibonacci spacing, golden-track accents (<code class="vd-code"
        >--vd-golden-1..6</code
      >), global <code class="vd-code">--vd-radius-scale</code> adherence, and
      mobile vertical accordion stacking.
    </p>

    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Photo Showcase</h6></div>
          <div class="vd-card-body">
            <p class="vd-mb-6">
              Click or use Arrow keys / Home / End to expand a panel. Try
              changing <strong>Border Radius</strong> in the Theme Customizer
              &mdash; every card and badge adapts live.
            </p>
            <VdFlexDeck v-model="activePhoto" :items="photoItems" />
          </div>
        </div>
      </div>

      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header">
            <h6>Fibonacci Golden-Track Accents (No Images)</h6>
          </div>
          <div class="vd-card-body">
            <p class="vd-mb-6">
              Without background images, panels default to
              <code class="vd-code">--vd-golden-1</code> through
              <code class="vd-code">--vd-golden-6</code> from the active
              Fibonacci palette.
            </p>
            <VdFlexDeck v-model="activeColor" :items="colorItems" />
          </div>
        </div>
      </div>

      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Usage</h6></div>
          <div class="vd-card-body">
            <DocCodeSnippet
              :vue="vueUsage"
              :js="composableUsage"
              :default-open="true"
            />
          </div>
        </div>
      </div>

      <div class="vd-col-12">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>CSS Custom Properties</h6></div>
          <div class="vd-card-body">
            <div class="vd-table-responsive">
              <table class="vd-table vd-table-striped">
                <thead>
                  <tr>
                    <th>Variable</th>
                    <th>Default</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="[v, def, desc] in tokenRows" :key="v">
                    <td>
                      <code class="vd-code">{{ v }}</code>
                    </td>
                    <td>
                      <code class="vd-code">{{ def }}</code>
                    </td>
                    <td>{{ desc }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
