<script setup lang="ts">
import { VdIcon } from "@vanduo-oss/vd3";
import type { Component } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import CbunShowcaseRow from "@/components/cbun/CbunShowcaseRow.vue";
import CbunPreviewCharts from "@/components/cbun/CbunPreviewCharts.vue";
import CbunPreviewFlowchart from "@/components/cbun/CbunPreviewFlowchart.vue";

interface CbunEntry {
  id: string;
  title: string;
  icon: string;
  blurb: string;
  strengths: string[];
  docsTo: string;
  preview: Component;
  installShell: string;
  /** Brief CSS import shown beside the shell tab. */
  installCss: string;
}

/** vd3 line — docs stay on this site. */
const vd3Entries: CbunEntry[] = [
  {
    id: "charts",
    title: "Charts",
    icon: "chart-donut",
    blurb:
      "Sixteen chart types — six SVG built-ins plus ten plugin types — with an opt-in canvas renderer that stays fast at 100k points.",
    strengths: [
      "SVG-first by default; canvas renderer kicks in above autoThreshold (default 2000 marks)",
      "Plugin registry: registerChartType for your own kinds; ./core entry is Node/SSR-safe",
      "Zoom & brush, crosshair, legend toggle, export to SVG/CSV/PNG",
      "Log/sqrt/symlog scales, calendar time axes, stacking, locales & RTL, colorblind palette",
      "Labelled marks, keyboard navigation, and a data table for every chart type",
      "Reads the same --vd-* tokens as the rest of VD3 UI",
    ],
    docsTo: "/canvas/charts",
    preview: CbunPreviewCharts,
    installShell: `pnpm add @vanduo-oss/vd3-charts`,
    installCss: `import '@vanduo-oss/vd3-charts/css';`,
  },
  {
    id: "flowchart",
    title: "Flowchart",
    icon: "flow-arrow",
    blurb:
      "Edit diagrams with a plugin API, containers, waypoints, and interop — fast at 10k nodes.",
    strengths: [
      "Plugin API: custom node types, edge routes, layouts, tools + middleware",
      "Ports v2 (labels, maxConnections), draggable edge waypoints, swimlane containers",
      "Mermaid/DOT import-export, ./bpmn stencil, collaboration seam with optional ./yjs",
      "Orthogonal routing avoids obstacles; step and bus routes; auto junctions",
      "Auto-fit viewport, undo/redo, document migrators (format 1.4.0), i18n labels",
      "Theme-aware chrome on --vd-* backgrounds",
    ],
    docsTo: "/canvas/flowchart",
    preview: CbunPreviewFlowchart,
    installShell: `pnpm add @vanduo-oss/vd3-flowchart`,
    installCss: `import '@vanduo-oss/vd3-flowchart/css';`,
  },
];
</script>

<template>
  <section id="cbun">
    <div class="about-header vd-surface vd-surface-noise">
      <div class="vd-container-responsive">
        <h2 style="color: var(--vd-color-primary)">
          <VdIcon name="tree-structure" /> Canvas Components Bundle
        </h2>
        <p class="vd-text-lg vd-text-muted">
          Add data visualization and diagram editing to your Vue app. Both
          packages use Vanduo theme tokens and install separately.
        </p>
      </div>
    </div>

    <div class="vd-container-responsive cbun-showcase">
      <template v-for="(entry, index) in vd3Entries" :key="entry.id">
        <CbunShowcaseRow
          :title="entry.title"
          :icon="entry.icon"
          :blurb="entry.blurb"
          :strengths="entry.strengths"
          :docs-to="entry.docsTo"
          :reversed="index % 2 === 1"
        >
          <component :is="entry.preview" />
        </CbunShowcaseRow>
        <DocCodeSnippet
          class="cbun-install"
          :shell="entry.installShell"
          :js="entry.installCss"
          toggle-label="Show Installation"
          expanded-label="Hide Installation"
          :default-open="true"
        />
      </template>
    </div>
  </section>
</template>

<style scoped>
.cbun-showcase {
  padding-top: 2rem;
  padding-bottom: 2rem;
}

.cbun-install {
  max-width: 48rem;
  margin: -0.5rem 0 2rem;
  border-radius: var(--vd-card-border-radius);
  box-shadow: var(--vd-shadow-sm);
}
</style>
