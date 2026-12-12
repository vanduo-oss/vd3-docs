<script setup lang="ts">
import { useWaypoint, VdIcon } from "@vanduo-oss/vd3";
import { nextTick, onMounted, ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import {
  VD_CHARTS_VERSION,
  VdChart,
  VdDonutChart,
  VdPieChart,
  listChartTypes,
  registerChartType,
  useChart,
  type ChartInstance,
  type ClickEvent,
  type Series,
  type VdChartType,
} from "@vanduo-oss/vd3-charts";

const chartsRoot = ref<HTMLElement | null>(null);
useWaypoint(chartsRoot);

// ---------------------------------------------------------------------------
// Demo Datasets
// ---------------------------------------------------------------------------

// 1. Accessibility & Interactive Keyboard demo
const quarterlyRevenue = [
  { quarter: "Q1", revenue: 145 },
  { quarter: "Q2", revenue: 210 },
  { quarter: "Q3", revenue: 185 },
  { quarter: "Q4", revenue: 290 },
];
const lastBarClick = ref<string | null>(null);
const onBarClick = (e: ClickEvent<(typeof quarterlyRevenue)[number]>): void => {
  lastBarClick.value = `${e.datum.quarter}: $${e.datum.revenue}k (bar #${e.index + 1})`;
};

// 2. Core Chart Types
const barData = [
  { month: "Jan", sales: 120 },
  { month: "Feb", sales: 180 },
  { month: "Mar", sales: 150 },
  { month: "Apr", sales: 220 },
];

const lineData = [
  { month: "Jan", visits: 3200 },
  { month: "Feb", visits: 4100 },
  { month: "Mar", visits: 3700 },
  { month: "Apr", visits: 5200 },
];

const donutData = [
  { channel: "Direct", revenue: 4200 },
  { channel: "Referral", revenue: 3100 },
  { channel: "Social", revenue: 2400 },
  { channel: "Email", revenue: 1800 },
];

const areaData = [
  { month: "Jan", sessions: 2800 },
  { month: "Feb", sessions: 3600 },
  { month: "Mar", sessions: 3300 },
  { month: "Apr", sessions: 4700 },
];

const lastSliceClick = ref<string | null>(null);
const onSliceClick = (e: ClickEvent<(typeof donutData)[number]>): void => {
  lastSliceClick.value = `${e.datum.channel}: $${e.datum.revenue} (slice #${e.index + 1})`;
};

// 3. Negative Values (Profit / Loss)
const profitLossData = [
  { quarter: "Q1", profit: 45 },
  { quarter: "Q2", profit: -25 },
  { quarter: "Q3", profit: -15 },
  { quarter: "Q4", profit: 60 },
];

// 4. Multi-Series Grouped Bar
const seriesData = [
  { month: "Jan", product: 120, service: 80 },
  { month: "Feb", product: 180, service: 110 },
  { month: "Mar", product: 150, service: 130 },
  { month: "Apr", product: 220, service: 160 },
];
const series = [
  { name: "Product", y: "product" },
  { name: "Service", y: "service" },
];

// 5. Annotations & Targets
const trendData = [
  { week: "W1", mrr: 120 },
  { week: "W2", mrr: 168 },
  { week: "W3", mrr: 153 },
  { week: "W4", mrr: 244 },
];
const targetLine = [{ y: 200, label: "Target ($200k)", color: "#e5484d" }];

// 6. Scatter Plot
const scatterData = [
  { x: 10, y: 25 },
  { x: 25, y: 55 },
  { x: 40, y: 35 },
  { x: 55, y: 85 },
  { x: 70, y: 65 },
  { x: 90, y: 110 },
];
const lastPointClick = ref<string | null>(null);
const onPointClick = (e: ClickEvent<(typeof scatterData)[number]>): void => {
  lastPointClick.value = `(${e.datum.x}, ${e.datum.y}) at index #${e.index + 1}`;
};

// 7. Data Labels & Per-Datum Coloring
const funnelStageData = [
  { stage: "Visit", users: 4200 },
  { stage: "Signup", users: 2600 },
  { stage: "Trial", users: 1500 },
  { stage: "Paid", users: 820 },
];
const barColor = (row: Record<string, unknown>): string =>
  Number(row.users) >= 2600 ? "#22c55e" : "#64748b";

// ---------------------------------------------------------------------------
// v2 · Plugin chart types (registered from the package entry)
// ---------------------------------------------------------------------------

const gaugeData = [{ value: 72, max: 100 }];
const gaugeThresholds = [
  { value: 60, color: "#fab005" },
  { value: 85, color: "#20c997" },
];

const heatmapDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const heatmapSlots = ["AM", "PM"];
const heatmapCells = heatmapDays.flatMap((day, di) =>
  heatmapSlots.map((slot, si) => ({
    x: day,
    y: slot,
    value: ((di * 2 + si * 3) % 9) + 1,
  })),
);

const boxplotGroups = [
  { label: "Control", values: [12, 14, 15, 16, 17, 18, 19, 21] },
  { label: "Treatment", values: [15, 16, 17, 18, 19, 22, 24, 30] },
];

const ohlcDays = [
  { x: "Mon", open: 10, high: 15, low: 8, close: 12 },
  { x: "Tue", open: 12, high: 14, low: 9, close: 10 },
  { x: "Wed", open: 10, high: 16, low: 9, close: 15 },
  { x: "Thu", open: 15, high: 17, low: 12, close: 13 },
];

const histogramSample = Array.from({ length: 60 }, (_, i) => ({
  value: Math.round(50 + 30 * Math.sin(i / 5) + (i % 7)),
}));

const waterfallSteps = [
  { label: "Start", value: 100 },
  { label: "Sales", value: 45 },
  { label: "Costs", value: -30 },
  { label: "Tax", value: -12 },
  { label: "End", value: 103, total: true },
];

const funnelStages = [
  { label: "Visited", value: 1000 },
  { label: "Signed up", value: 420 },
  { label: "Activated", value: 250 },
  { label: "Bought", value: 90 },
];

const radarAxes = [
  { axis: "Speed", A: 80, B: 60 },
  { axis: "Power", A: 50, B: 90 },
  { axis: "Range", A: 70, B: 55 },
  { axis: "Safety", A: 65, B: 75 },
];
const radarSeries = [
  { name: "A", y: "A" },
  { name: "B", y: "B" },
];

const bubblePoints = [
  { x: 1, y: 2, r: 5 },
  { x: 2, y: 3, r: 40 },
  { x: 3, y: 2.5, r: 18 },
  { x: 4, y: 5, r: 28 },
];

const comboMonths = [
  { x: "Jan", revenue: 120, deals: 8 },
  { x: "Feb", revenue: 180, deals: 12 },
  { x: "Mar", revenue: 150, deals: 10 },
  { x: "Apr", revenue: 210, deals: 15 },
];
const comboSeries: Series[] = [
  { name: "Revenue", y: "revenue", type: "bar" },
  { name: "Deals", y: "deals", type: "line", axis: "right" },
];

// ---------------------------------------------------------------------------
// v2 · Scales, time axes, curves, gaps, stacking
// ---------------------------------------------------------------------------

const logData = [
  { label: "p50", v: 1 },
  { label: "p90", v: 10 },
  { label: "p99", v: 100 },
  { label: "p999", v: 1000 },
  { label: "max", v: 10000 },
];
const symlogData = [
  { label: "A", v: -1000 },
  { label: "B", v: -10 },
  { label: "C", v: 0 },
  { label: "D", v: 12 },
  { label: "E", v: 900 },
];
const timeData = Array.from({ length: 12 }, (_, i) => ({
  d: `2026-${String(i + 1).padStart(2, "0")}-15`,
  v: 40 + Math.round(30 * Math.sin(i / 2) + (i % 3) * 8),
}));

const stepData = [
  { x: "Mon", v: 2 },
  { x: "Tue", v: 5 },
  { x: "Wed", v: 4 },
  { x: "Thu", v: 8 },
  { x: "Fri", v: 6 },
];
const monotoneData = [
  { x: "W1", v: 10 },
  { x: "W2", v: 26 },
  { x: "W3", v: 18 },
  { x: "W4", v: 40 },
  { x: "W5", v: 34 },
  { x: "W6", v: 58 },
];
const gapData = [
  { x: "A", y: 3 },
  { x: "B", y: null },
  { x: "C", y: 7 },
  { x: "D", y: null },
  { x: "E", y: 5 },
];

const stackData = [
  { month: "Jan", product: 120, service: 80, addon: 30 },
  { month: "Feb", product: 180, service: 110, addon: 45 },
  { month: "Mar", product: 150, service: 130, addon: 60 },
  { month: "Apr", product: 220, service: 160, addon: 75 },
];
const stackSeries = [
  { name: "Product", y: "product" },
  { name: "Service", y: "service" },
  { name: "Add-on", y: "addon" },
];

// ---------------------------------------------------------------------------
// v2 · Zoom / crosshair (useChart handles)
// ---------------------------------------------------------------------------

const zoomData = Array.from({ length: 24 }, (_, i) => ({
  x: i,
  y: (i % 5) + 1 + Math.round(Math.sin(i / 3) * 2),
}));
const { el: zoomEl, instance: zoomInstance } = useChart({
  type: "line",
  data: zoomData,
  x: "x",
  y: "y",
  zoom: { x: true, brush: true, wheel: true },
  crosshair: true,
  title: "Brush-drag, scroll, or use +/- to zoom the x axis",
  height: 300,
});

const crosshairData = [
  { month: "Jan", a: 12, b: 20 },
  { month: "Feb", a: 18, b: 15 },
  { month: "Mar", a: 14, b: 26 },
  { month: "Apr", a: 22, b: 19 },
];
const crosshairSeries = [
  { name: "Alpha", y: "a" },
  { name: "Beta", y: "b" },
];

const legendData = [
  { month: "Jan", s1: 12, s2: 8, s3: 5, s4: 9, s5: 4, s6: 7, s7: 6, s8: 3 },
  { month: "Feb", s1: 18, s2: 11, s3: 7, s4: 12, s5: 6, s6: 9, s7: 8, s8: 5 },
  { month: "Mar", s1: 15, s2: 13, s3: 9, s4: 10, s5: 8, s6: 11, s7: 7, s8: 6 },
];
const legendSeries = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
  name: `Series ${n}`,
  y: `s${n}`,
}));

// ---------------------------------------------------------------------------
// v2.0.1 · Stress-tested layout & data correctness
// ---------------------------------------------------------------------------

// Multi-series null gaps: y: null is a gap (never coerced to zero), the
// categorical X order survives, and connectNulls: false splits the paths.
const gapSeriesData = [
  { x: "Day 1", alpha: 3, beta: 5 },
  { x: "Day 2", alpha: null, beta: 4 },
  { x: "Day 3", alpha: 7, beta: null },
  { x: "Day 4", alpha: 6, beta: 8 },
  { x: "Day 5", alpha: null, beta: 6 },
  { x: "Day 6", alpha: 9, beta: 7 },
];
const gapSeries: Series[] = [
  { name: "Alpha", y: "alpha" },
  { name: "Beta", y: "beta" },
];

// Ordinal labels that look date-ish stay categorical (no time-axis corruption).
const ordinalData = [
  { label: "Day 1", v: 4 },
  { label: "Cohort 2024", v: 9 },
  { label: "Wave 1 2024", v: 6 },
  { label: "Plan 2024", v: 3 },
  { label: "2024-99-99", v: 7 },
];

// Crowded X labels auto-fit: thinning, ellipsis truncation, or -90° rotation —
// with the bottom/left margins growing to fit.
const crowdedData = Array.from({ length: 14 }, (_, i) => ({
  label: `Enterprise rollout phase ${String(i + 1).padStart(2, "0")}`,
  v: 20 + ((i * 37) % 60),
}));

// Wide Y tick labels grow the left margin; a title and a top legend share one
// row only when both fit, otherwise the legend wraps below and margin.top grows.
const wideYData = [
  { month: "Jan", product: 12_400_000, service: 8_200_000 },
  { month: "Feb", product: 15_900_000, service: 9_750_000 },
  { month: "Mar", product: 14_100_000, service: 11_300_000 },
  { month: "Apr", product: 18_600_000, service: 10_900_000 },
];
const wideYSeries: Series[] = [
  { name: "Product", y: "product" },
  { name: "Service", y: "service" },
];

// Overlapping data labels are pruned deterministically; negative bar labels
// render below the bar.
const denseLabelData = [
  { k: "A", v: 42 },
  { k: "B", v: -18 },
  { k: "C", v: 55 },
  { k: "D", v: 39 },
  { k: "E", v: -7 },
  { k: "F", v: 61 },
  { k: "G", v: 33 },
  { k: "H", v: -25 },
  { k: "I", v: 48 },
  { k: "J", v: 52 },
];

// Funnel stage labels keep a contrasting fill inside the stage, or move outside
// only when that fits more characters.
const funnelLongStages = [
  { label: "Visited the marketing site", value: 10_000 },
  { label: "Signed up for a free trial", value: 4_200 },
  { label: "Activated the workspace", value: 2_500 },
  { label: "Converted to a paid plan", value: 900 },
];

// ---------------------------------------------------------------------------
// v2 · Animation / i18n / RTL / palettes
// ---------------------------------------------------------------------------

const localeData = [
  { month: "Jan", revenue: 12400 },
  { month: "Feb", revenue: 18900 },
  { month: "Mar", revenue: 15300 },
  { month: "Apr", revenue: 24100 },
];

// ---------------------------------------------------------------------------
// v2 · Export (useChart handle → core instance)
// ---------------------------------------------------------------------------

const { el: exportEl, instance: exportInstance } = useChart({
  type: "bar",
  data: [
    { month: "Jan", value: 120 },
    { month: "Feb", value: 180 },
    { month: "Mar", value: 150 },
  ],
  x: "month",
  y: "value",
  title: "Exportable bar chart",
  height: 300,
});
const exportMessage = ref("");

function download(name: string, href: string): void {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = name;
  anchor.click();
}
function exportSvg(): void {
  const svg = exportInstance()?.toSVG() ?? "";
  exportMessage.value = `toSVG(): ${svg.length} characters`;
  download(
    "chart.svg",
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  );
}
function exportCsv(): void {
  exportMessage.value = `toCSV(): ${exportInstance()?.toCSV() ?? ""}`;
}
async function exportPng(): Promise<void> {
  const url = await exportInstance()?.toPNG();
  if (url) {
    exportMessage.value = "toPNG(): PNG data URL ready";
    download("chart.png", url);
  }
}

// ---------------------------------------------------------------------------
// v2 · Performance: renderer switch, decimation, streaming
// ---------------------------------------------------------------------------

function makeWave(count: number, offset = 0): Array<{ x: number; y: number }> {
  return Array.from({ length: count }, (_, i) => {
    const x = offset + i;
    return {
      x,
      y: Math.round(50 + 40 * Math.sin(x / 40) + 18 * Math.sin(x / 7)),
    };
  });
}

const PERF_RENDERERS = ["svg", "canvas", "auto"] as const;
type PerfRenderer = (typeof PERF_RENDERERS)[number];
const perfRenderer = ref<PerfRenderer>("auto");
const perfCount = ref(2000);
const perfStats = ref({ renderer: "auto", marks: 0, estimate: 0 });
const {
  el: perfEl,
  instance: perfInstance,
  update: perfUpdate,
} = useChart({
  type: "line",
  data: makeWave(2000),
  x: "x",
  y: "y",
  renderer: "auto",
  decimation: { threshold: 2000 },
  maxPoints: 150_000,
  crosshair: true,
  /* 2k–100k points. The sr-only data table is capped at 1000 rows but a
     table's height is a minimum, so those rows still stretch the page. */
  dataTable: false,
  title: "Streaming line — renderer and decimation apply live",
  height: 320,
});

function syncPerfStats(): void {
  const chart = perfInstance();
  if (!chart) return;
  perfStats.value = {
    renderer: chart.renderer,
    marks: chart.getMarks().length,
    estimate: chart.estimateMarkCount(),
  };
}
function setPerfRenderer(name: PerfRenderer): void {
  perfRenderer.value = name;
  perfUpdate({ renderer: name });
  syncPerfStats();
}
function loadPerfPoints(count: number): void {
  perfCount.value = count;
  perfUpdate({ data: makeWave(count) });
  syncPerfStats();
}
function appendPerfPoints(): void {
  const chart = perfInstance();
  if (!chart) return;
  chart.appendData(makeWave(1000, perfCount.value));
  perfCount.value += 1000;
  syncPerfStats();
}
onMounted(() => {
  void nextTick(() => {
    if (zoomEl.value && exportEl.value && perfEl.value) syncPerfStats();
  });
});

// ---------------------------------------------------------------------------
// v2 · Custom chart type through the registry
// ---------------------------------------------------------------------------

registerChartType("meter", {
  render(instance: ChartInstance) {
    const el = instance.target as HTMLElement;
    const options = instance.options as { data?: Array<{ value: number }> };
    const rows = Array.isArray(options.data) ? options.data : [{ value: 0 }];
    const ratio = Math.max(0, Math.min(1, Number(rows[0]?.value ?? 0) / 100));
    const NS = "http://www.w3.org/2000/svg";
    const arc = (r: number, sweep: number) => {
      const a0 = Math.PI;
      const a1 = Math.PI * (1 + sweep);
      const x0 = 100 + r * Math.cos(a0);
      const y0 = 100 + r * Math.sin(a0);
      const x1 = 100 + r * Math.cos(a1);
      const y1 = 100 + r * Math.sin(a1);
      // sweep is a fraction of the upper semicircle, so the angle is at most
      // 180°. large-arc-flag 1 sends values above 50% the long way out of
      // the viewBox and over the card header.
      return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
    };
    el.innerHTML = "";
    el.classList.add("vd-chart-root", `vd-chart-${instance.kind}`);
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "vd-chart-svg");
    svg.setAttribute("viewBox", "0 0 200 120");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "192");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("overflow", "hidden");
    svg.setAttribute("role", "graphics-document document");
    svg.setAttribute("aria-roledescription", "meter chart");
    svg.setAttribute("aria-label", `Meter: ${Math.round(ratio * 100)}%`);
    const bg = document.createElementNS(NS, "path");
    bg.setAttribute("d", arc(80, 1));
    bg.setAttribute("fill", "none");
    bg.setAttribute("stroke", "var(--vd-border-color, #e9ecef)");
    bg.setAttribute("stroke-width", "16");
    const fg = document.createElementNS(NS, "path");
    fg.setAttribute("d", arc(80, ratio));
    fg.setAttribute("fill", "none");
    fg.setAttribute("stroke", "var(--vd-color-primary, #5c7cfa)");
    fg.setAttribute("stroke-width", "16");
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", "100");
    label.setAttribute("y", "92");
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("font-size", "28");
    label.setAttribute("font-weight", "700");
    label.textContent = `${Math.round(ratio * 100)}%`;
    svg.append(bg, fg, label);
    el.appendChild(svg);
  },
});
const registeredTypes = listChartTypes();
const meterType = "meter" as VdChartType;

// ---------------------------------------------------------------------------
// Documentation Snippets & Reference
// ---------------------------------------------------------------------------

const installShell = `pnpm add @vanduo-oss/vd3-charts`;

const installSnippet = `import { VdChart, useChart } from '@vanduo-oss/vd3-charts';
import '@vanduo-oss/vd3-charts/css';

// Entry points:
//   root                          — Vue components + useChart + core + canvas renderer (this page)
//   '@vanduo-oss/vd3-charts/vue'  — Vue wrappers + useChart only
//   '@vanduo-oss/vd3-charts/core' — framework-agnostic, zero imports (safe in Node/SSR);
//                                   svg-only renderer, no vue peer needed
//   '@vanduo-oss/vd3-charts/css'  — token-based stylesheet (fallbacks included)`;

const a11yUsage = `<!-- WAI-ARIA Graphics, keyboard navigation, and data table fallback -->
<script setup lang="ts">
import { VdChart, type ClickEvent } from '@vanduo-oss/vd3-charts';
import '@vanduo-oss/vd3-charts/css';

const data = [
  { quarter: 'Q1', revenue: 145 },
  { quarter: 'Q2', revenue: 210 },
  { quarter: 'Q3', revenue: 185 },
  { quarter: 'Q4', revenue: 290 },
];

const onClick = (e: ClickEvent) => console.log('Clicked:', e.datum);
<\/script>

<template>
  <!-- data-table default is true (sr-only). Use "visible" to show the
       data table in layout, or false to suppress it. -->
  <VdChart
    type="bar"
    :data="data"
    x="quarter"
    y="revenue"
    title="Quarterly Revenue"
    data-table="visible"
    @bar-click="onClick"
  />
</template>`;

const pluginTypesUsage = `<!-- Ten plugin chart types ship in the package entry; each renders graphics
     roles, a data table, and roving keyboard focus like the six built-ins. -->
<VdChart type="gauge" :data="[{ value: 72, max: 100 }]" :min="0" :max="100"
         :thresholds="[{ value: 60 }, { value: 85 }]" label="Completion" />
<VdChart type="heatmap" :data="cells" :color-scale="['#e7f5ff', '#1971c2']" />
<VdChart type="boxplot" :data="groups" values="values" label="label" />
<VdChart type="candlestick" :data="days" x="x" open="open" high="high" low="low" close="close" />
<VdChart type="histogram" :data="sample" :bins="8" />
<VdChart type="waterfall" :data="steps" label="label" value="value" />
<VdChart type="funnel" :data="stages" label="label" value="value" />
<VdChart type="radar" :data="axes" x="axis" :series="[{ name: 'A', y: 'A' }, { name: 'B', y: 'B' }]" />
<VdChart type="bubble" :data="points" x="x" y="y" r="r" />
<VdChart type="combo" :data="months" x="x"
         :series="[{ name: 'Revenue', y: 'revenue', type: 'bar' },
                   { name: 'Deals', y: 'deals', type: 'line', axis: 'right' }]"
         :y-axis-right="{ label: 'Deals' }" />`;

const v2CapabilitiesUsage = `<!-- Scales, calendar time axis, curves, stacking, zoom, crosshair -->
<VdChart type="line" :data="rows" x="label" y="v" y-scale="log" />
<VdChart type="area" :data="year" x="d" y="v" x-scale="time"
         :x-tick-count="6" time-ticks="calendar" />
<VdChart type="line" :data="rows" x="x" y="y" curve="step" />
<VdChart type="area" :data="rows" x="x" y="y" curve="monotone" :connect-nulls="false" />
<VdChart type="bar" :data="rows" x="month" :series="series" stack />
<VdChart type="bar" :data="rows" x="month" :series="series" stack="percent" />

<!-- Zoom + crosshair: brush-drag, wheel, or +/- keys; reset via the instance -->
<VdChart type="line" :data="rows" x="x" y="y"
         :zoom="{ x: true, brush: true, wheel: true }" crosshair />
<!-- instance.resetZoom() — get the instance from useChart or a core factory -->

<!-- Secondary right axis (also y-scale-right, series[].axis = 'right') -->
<VdChart type="combo" :data="rows" x="x" :series="mixed"
         :y-axis-right="{ label: 'Deals' }" />

<!-- Animation (WAAPI; skipped under prefers-reduced-motion), i18n, RTL, palettes -->
<VdChart type="bar" :data="rows" x="month" y="v" :animation="{ duration: 500, stagger: 40 }" />
<VdChart type="bar" :data="rows" x="month" y="revenue" locale="de-DE" />
<VdChart type="bar" :data="rows" x="month" y="v" direction="rtl" />
<VdChart type="bar" :data="rows" x="month" :series="series" palette="colorblind" />
<VdChart type="bar" :data="rows" x="month" :series="manySeries" legend-toggle />`;

const v201Usage = `<!-- v2.0.1: stress-tested layout & data correctness -->
<!-- Null gaps never corrupt the categorical X order; connectNulls: false
     splits multi-series paths at gaps, and y: null is a gap, never zero. -->
<VdChart type="line" :data="rows" x="x" :series="series" :connect-nulls="false" />

<!-- Ordinal labels like "Day 1", "Cohort 2024", or "2024-99-99" stay categorical -->
<VdChart type="bar" :data="rows" x="label" y="v" />

<!-- Crowded X labels auto-fit (thin / ellipsize / rotate -90°); margins grow for
     wide Y labels, the title+legend row, and labels poking into chrome.
     Overlapping data labels are pruned; negative bar labels sit below bars. -->
<VdChart type="bar" :data="many" x="label" y="v" :data-labels="true" />

<!-- An explicit palette wins over the CSS --vd-chart-N tokens even with
     '@vanduo-oss/vd3-charts/css' imported; custom arrays keep their full length.
     theme: { colors: [...] } still wins over everything. -->
<VdChart type="bar" :data="rows" x="month" :series="series" palette="colorblind" />

<!-- Legend toggle is two-way: hiding every slice renders "No data" while the
     legend stays interactive (also radar). direction="rtl" mirrors categorical
     order on every categorical chart type. stack="percent" ticks read 0%..100%. -->
<VdChart type="donut" :data="slices" label="label" value="value" :legend="{ toggle: true }" />
<VdChart type="bar" :data="rows" x="month" :series="series" stack="percent" direction="rtl" />`;

const customTypeUsage = `<script setup lang="ts">
import { VdChart, registerChartType, type ChartInstance } from '@vanduo-oss/vd3-charts';

// Register once at module scope; type resolution is registry -> built-ins ->
// bar fallback, so unknown type values still render a bar chart.
registerChartType('meter', {
  render(instance: ChartInstance) {
    // instance.target owns the DOM: build SVG, the data table, and focus marks.
    // See this page's live demo for the full render function.
  },
});
<\/script>

<template>
  <VdChart type="meter" :data="[{ value: 72 }]" title="Custom meter" />
</template>`;

const perfUsage = `<script setup lang="ts">
import { useChart } from '@vanduo-oss/vd3-charts';

const { el, instance, update } = useChart({
  type: 'line',
  data: bigSeries,                 // e.g. 100_000 rows
  x: 'x',
  y: 'y',
  renderer: 'auto',                // 'svg' (default) | 'canvas' | 'auto'
  autoThreshold: 2000,             // 'auto' switches to canvas above this mark count
  decimation: { threshold: 2000 }, // LTTB downsampling for line/area/scatter paths
  maxPoints: 150_000,              // ring buffer for appendData/prependData
  crosshair: true,
});
// <div ref="el"></div>

// Streaming: instance().appendData(rows) / prependData(rows) re-render only
// the changed marks (keyed partial updates); maxPoints drops from the front.
instance()?.appendData(newRows);

// Renderer switching at runtime + hit testing:
instance()?.setRenderer('canvas');
instance()?.hitTest(clientX, clientY); // delegated to the active renderer
<\/script>`;

const exportUsage = `<script setup lang="ts">
import { useChart } from '@vanduo-oss/vd3-charts';
const { el, instance } = useChart({ type: 'bar', data, x: 'month', y: 'value' });

instance()?.toSVG();              // standalone SVG string, theme inlined
instance()?.toCSV();              // the visible data table as CSV
await instance()?.toPNG();        // PNG data URL via canvas rasterization
instance()?.resetZoom();          // clear brush/wheel/keyboard zoom
<\/script>`;

const hooksUsage = `import { createChart } from '@vanduo-oss/vd3-charts/core';

const chart = createChart('bar', { target: el, data, x: 'month', y: 'value' });
chart.on('beforeRender', (instance) => console.log('about to render', instance.kind));
chart.on('afterRender', (instance) => console.log('rendered', instance.getMarks().length));
chart.on('beforeUpdate', () => {});
chart.on('destroy', () => {});
// chart.off('afterRender', fn) removes a listener; destroy() runs the hooks.`;

const chartTypes: [string, string][] = [
  [
    'type="bar" / VdBarChart',
    "Category bars with band scale, axes, grid lines, negative y handling, keyboard arrow navigation, and data table fallback.",
  ],
  [
    'type="line" / VdLineChart',
    "Line path with interactive circle marks over category, numeric, or date-like x values.",
  ],
  [
    'type="area" / VdAreaChart',
    "Filled area path closing to zero baseline plus line path, sharing the cartesian scale engine.",
  ],
  [
    'type="scatter" / VdScatterChart',
    "Circle marks over 2D numeric, date-like, or categorical scales with point click handling.",
  ],
  [
    'type="donut" / VdDonutChart',
    "Arc slices with inner-radius ratio (default 0.62), percentage tooltips, center total summary (or custom centerLabel / centerSubLabel), and legend.",
  ],
  [
    'type="pie" / VdPieChart',
    'Solid pie wedges. Both VdChart type="pie" and VdPieChart default to an inner-radius ratio of 0.',
  ],
  [
    'type="gauge"',
    "v2 plugin type: dial reading with min/max and arc thresholds. Accessors: value, min, max, thresholds.",
  ],
  [
    'type="heatmap"',
    "v2 plugin type: categorical x/y grid of rects colored by value on a sequential colorScale [low, high].",
  ],
  [
    'type="boxplot"',
    "v2 plugin type: five-number summary computed from each row's values array.",
  ],
  [
    'type="candlestick"',
    "v2 plugin type: OHLC bars from open/high/low/close accessors.",
  ],
  [
    'type="histogram"',
    "v2 plugin type: bins a value field into bins (count or explicit thresholds) and renders counts as bars.",
  ],
  [
    'type="waterfall"',
    "v2 plugin type: running-total deltas; rows with total: true restart from zero.",
  ],
  [
    'type="funnel"',
    "v2 plugin type: centered trapezoids, widest first, with share-of-top in the data table.",
  ],
  [
    'type="radar"',
    "v2 plugin type: one polygon per series over x axis labels.",
  ],
  [
    'type="bubble"',
    "v2 plugin type: scatter with radius scaled by the r accessor.",
  ],
  [
    'type="combo"',
    "v2 plugin type: bar + line in one cartesian chart; series[].axis = 'right' binds to yAxisRight.",
  ],
];

const vue3Api: [string, string][] = [
  [
    ":type",
    "'bar' | 'line' | 'area' | 'scatter' | 'donut' | 'pie' (default 'bar') plus the ten plugin types (gauge, heatmap, boxplot, candlestick, histogram, waterfall, funnel, radar, bubble, combo) and any type registered with registerChartType. Unknown values fall back to 'bar'. Or import typed VdBarChart, VdLineChart, VdAreaChart, VdScatterChart, VdDonutChart, VdPieChart.",
  ],
  [":data", "Array of row objects."],
  [
    "x / y",
    "Cartesian accessors — field key string or (datum) => value function.",
  ],
  [
    "label / value",
    "Pie / donut accessors (and plugin types such as funnel, waterfall, gauge).",
  ],
  [
    "refresh() (template ref)",
    "Charts observe data-theme, data-primary, data-palette, data-neutral, class, and style mutations automatically. Call refresh() for imperative redraws.",
  ],
  [
    "title / description / :aria-label",
    "Rendered into SVG accessibility metadata (<title>, <desc>, and aria-label).",
  ],
  [
    ":data-table",
    "true (sr-only, default) | 'visible' | false. Generates an HTML data table. :data-table-max-rows caps rendered rows (default 1000; full data stays in toCSV()).",
  ],
  [
    ":inner-radius-ratio",
    "Hole size (0–0.9): donut defaults to 0.62; pie defaults to 0.",
  ],
  [
    ":center-label / :center-sub-label",
    'Custom center text and subtitle inside a donut hole (or :center-label="false" to hide).',
  ],
  [
    ":aria-role-description",
    "Custom ARIA role description override for the SVG shell (defaults to the chart kind + ' chart').",
  ],
  [
    ":svg-role",
    "Override the inner SVG graphics role. The standard role attribute still falls through to the wrapper root; core factories use the role option directly.",
  ],
  [
    ":width / :height / :margin",
    "Explicit SVG width, container min-height in px (default 300), and plot margin override ({ top, right, bottom, left } or number). v2.0.1: explicit width/height are honored as-is — the 160/140 px floors apply only to measured sizes.",
  ],
  [
    ":theme / :tooltip / :responsive",
    "Theme overrides, custom/disabled tooltip, responsive resize observer.",
  ],
  [
    ":series",
    "Multiple series — grouped bars, or one line/area path each (Series[]). Series accept { name, y, type: 'bar' | 'line', axis: 'left' | 'right' }.",
  ],
  [
    ":color",
    "A CSS color string ('#40c057', 'rgb(...)', 'var(...)'), category-field name, or per-datum (row) => color callback across Cartesian and polar charts.",
  ],
  [
    ":stroke / :stroke-width / :fill / :fill-opacity",
    "Line and area mark styling overrides (stroke color, stroke width, area fill color/boolean, and area opacity).",
  ],
  [
    ":points / :point-radius / :point-fill / :point-opacity",
    "Point mark visibility (false hides line/area points), radius in px, fill color, and scatter point opacity.",
  ],
  [
    ":bar-padding / :x-scale",
    "Bar band padding (0–0.8, default 0.18) and horizontal scale type ('band' | 'point' | 'linear' | 'time'; date-like strings auto-detect as time). v2.0.1: only real date formats auto-detect — ordinal labels like 'Day 1', 'Cohort 2024', or '2024-99-99' stay categorical.",
  ],
  [
    ":data-labels",
    "true or { format, color } — draw value labels on each mark. v2.0.1: overlapping labels are pruned deterministically, and negative bar labels render below the bar.",
  ],
  [":annotations", "Reference lines: [{ y?, x?, label?, color?, dash? }]."],
  [
    ":x-min / :x-max / :y-min / :y-max / :y-tick-count / :y-include-zero",
    "Pin axis bounds and tick density (supports negative floors and clamped baselines).",
  ],
  [
    ":x-format / :y-format / :x-axis / :y-axis",
    "Custom tick formatters and axis titles ({ label }).",
  ],
  [
    ":legend / :legend-toggle",
    "true, false, or { position: 'top' | 'right', toggle: true } — shown by default for multi-series and polar charts. Toggle renders legend items as buttons that hide/show series; long legends page as '+N more'. v2.0.1: toggle is two-way — hiding every slice renders 'No data' while the legend stays interactive (also radar series).",
  ],
  [
    "@bar-click / @point-click / @slice-click",
    "Mark-click events — each carries ClickEvent { event, datum, index }.",
  ],
  [
    ":y-scale / :y-scale-right",
    "v2: vertical scale type 'linear' (default) | 'log' | 'sqrt' | 'symlog'; yScaleRight applies to the secondary axis.",
  ],
  [
    ":y-axis-right / series[].axis",
    "v2: secondary right y axis ({ label, format? }) with per-series axis: 'right' binding.",
  ],
  [
    ":x-tick-count / :time-ticks",
    "v2: target x tick count; on time axes selects calendar intervals (month/quarter/year boundaries). timeTicks 'calendar' (default when xTickCount is set) or 'linear' (1.x epoch ticks).",
  ],
  [
    ":curve",
    "v2: line/area curve smoothing — 'linear' (default) | 'step' | 'monotone'.",
  ],
  [
    ":connect-nulls",
    "v2: bridge null y gaps (default true = 1.x behavior); false leaves a gap. v2.0.1: multi-series paths split at gaps and null y is never coerced to zero.",
  ],
  [
    ":stack",
    "v2: stack bar/area series — true, 'percent' (100% stack), or a group key string. v2.0.1: 'percent' formats Y ticks as 0%..100% unless yFormat is set.",
  ],
  [
    ":zoom",
    "v2: { x?, y?, brush?, wheel? } — brush-drag region select, wheel zoom around cursor, +/- keys; reset with instance.resetZoom().",
  ],
  [
    ":crosshair",
    "v2: crosshair lines plus a shared nearest-x tooltip across series.",
  ],
  [
    ":animation",
    "v2: WAAPI mark animation — true or { duration, easing, delay, stagger }. Skipped under prefers-reduced-motion.",
  ],
  [
    ":locale",
    "v2: BCP-47 locale for all Intl number/date output (axes, tooltips, data table, toCSV). Pair with setNumberFormatter() for a global override.",
  ],
  [
    ":direction",
    "v2: 'ltr' (default) | 'rtl' layout direction. v2.0.1: 'rtl' mirrors categorical order on every categorical chart type (line, area, scatter, bubble, histogram, boxplot, candlestick included).",
  ],
  [
    ":palette",
    "v2: 'default' | 'colorblind' | array of CSS colors for categorical series. v2.0.1: an explicit palette wins over the CSS --vd-chart-N tokens even when /css is imported, and custom arrays keep their full length (> 8); theme.colors still wins over everything.",
  ],
  [
    "plugin accessors",
    "v2: :r (bubble), :bins (histogram), :thresholds + :min/:max (gauge), :open/:high/:low/:close (candlestick), :values (boxplot), :color-scale (heatmap).",
  ],
  [
    ":renderer / :auto-threshold",
    "v2: marks-layer renderer 'svg' (default) | 'canvas' | 'auto'; 'auto' switches to canvas above autoThreshold marks (default 2000) and re-evaluates on update(). Canvas draws only the marks layer on a DPR-aware canvas; chrome, tooltip, and data table stay SVG/DOM, and keyboard focus uses an SVG focus ring over instance.getMarks().",
  ],
  [
    ":decimation",
    "v2: false | { threshold? } (default 2000) — LTTB downsampling for line/area/scatter paths above the threshold; tooltips still map to the nearest original point.",
  ],
  [
    ":max-points",
    "v2: ring-buffer cap for appendData/prependData streaming (drops from the opposite end).",
  ],
];

const keyboardShortcuts: [string, string][] = [
  ["Tab / Shift+Tab", "Enter or leave the interactive chart mark group."],
  [
    "ArrowRight / ArrowDown",
    "Move focus to the next data mark (cycles with wraparound) and displays its tooltip.",
  ],
  [
    "ArrowLeft / ArrowUp",
    "Move focus to the previous data mark (cycles with wraparound) and displays its tooltip.",
  ],
  ["Home", "Jump keyboard focus directly to the first data mark."],
  ["End", "Jump keyboard focus directly to the last data mark."],
  [
    "Enter / Space",
    "Trigger the mark's click callback (e.g. @bar-click, @point-click, @slice-click).",
  ],
  ["Escape", "Blur the focused mark and dismiss the active tooltip."],
];

const entriesTable: [string, string][] = [
  [
    "@vanduo-oss/vd3-charts",
    "Root entry: Vue components, useChart, core factories, registry, and the canvas renderer. What this page imports.",
  ],
  [
    "@vanduo-oss/vd3-charts/vue",
    "Vue wrappers + useChart only (still pulls the core).",
  ],
  [
    "@vanduo-oss/vd3-charts/core",
    "Framework-agnostic core with zero imports — safe in Node/SSR without a DOM. svg renderer only; no vue peer required.",
  ],
  [
    "@vanduo-oss/vd3-charts/css",
    "Token-based stylesheet with fallbacks; import once. In a VD3 app the base CSS is already loaded — pick /css or the VD3 base, not both.",
  ],
];

const coreApi: [string, string][] = [
  [
    "registerChartType / unregisterChartType / getChartType / listChartTypes / createChart",
    "Chart-type registry. Resolution order: registry → built-ins → bar fallback. The ten plugin types are registered from the root entry.",
  ],
  [
    "registerRenderer / unregisterRenderer / getRenderer / listRenderers",
    "Renderer registry. 'svg' ships in core; 'canvas' registers from the root and /vue entries.",
  ],
  [
    "useChart(options) → { el, instance, update, refresh, destroy }",
    "Composable: bind el to a div; creates the chart on mount, destroys on unmount. instance() returns the live core instance.",
  ],
  [
    "instance methods",
    "render(), update(options), resize(), destroy(), setRenderer(name), hitTest(x, y), getMarks(), estimateMarkCount(), appendData(rows), prependData(rows), resetZoom(), toSVG(), toCSV(), toPNG({ scale, background }), showTooltip/hideTooltip.",
  ],
  [
    "instance.on / off",
    "Lifecycle hooks: 'beforeRender' | 'afterRender' | 'beforeUpdate' | 'destroy'.",
  ],
  [
    "scaleLinear / scaleTime / scaleBand / scalePoint / scaleOrdinal / scaleLog / scaleSqrt / scaleSymlog",
    "Scale factories (log/sqrt/symlog are v2) plus timeIntervalTicks for calendar-aware axes.",
  ],
  [
    "decimatePoints / lttb / lttbIndices",
    "LTTB decimation used above the decimation threshold.",
  ],
  [
    "setNumberFormatter / getNumberFormatter",
    "Global Intl formatter override; the locale prop wins per chart.",
  ],
  [
    "VD_CHARTS_VERSION",
    "Package release constant (this page runs v" + VD_CHARTS_VERSION + ").",
  ],
];

const perfTable: [string, string][] = [
  ["svg, 10k points (update)", "25.2 ms median / 25.9 ms p95 — budget 1500 ms"],
  ["auto → canvas, 10k points", "11.8 ms median / 15.3 ms p95 — budget 400 ms"],
  [
    "auto → canvas, 100k points",
    "37.8 ms median / 50.0 ms p95 — budget 400 ms",
  ],
  [
    "canvas hitTest(), 200 calls",
    "0.000 ms median / 0.100 ms p95 — budget 16 ms",
  ],
  [
    "gzip budgets",
    "index.js ≤ 50 KB, core.js ≤ 44 KB, vue.js ≤ 49 KB, css ≤ 2.5 KB (scripts/check-size.mjs)",
  ],
  [
    "what changed internally",
    "7×N per-mark listeners → one delegated set on the marks group; full mark rebuilds per update → keyed in-place updates; LTTB keeps first/last/global peak; sr-only data table capped at 1000 rows (dataTableMaxRows)",
  ],
];
</script>

<template>
  <section id="vd-charts" ref="chartsRoot" class="charts-with-index">
    <nav
      class="charts-section-nav vd-waypoint-nav vd-waypoint-border"
      data-vd-waypoint-nav="window"
      aria-label="Chart sections"
    >
      <a href="#charts-overview">Overview</a>
      <a href="#charts-core">Core Chart Types</a>
      <a href="#charts-accuracy">Data Accuracy</a>
      <a href="#charts-plugins">Plugin Chart Types</a>
      <a href="#charts-scales">Scales &amp; Stacking</a>
      <a href="#charts-zoom">Zoom &amp; Legend</a>
      <a href="#charts-animation">Animation &amp; Locales</a>
      <a href="#charts-export">Export</a>
      <a href="#charts-performance">Performance</a>
      <a href="#charts-custom">Custom Chart Types</a>
      <a href="#charts-adaptive">Adaptive Layout</a>
    </nav>
    <div class="charts-article">
      <h5 id="charts-overview" class="demo-title charts-page-title">
        <VdIcon name="chart-donut" />Charts
      </h5>
      <div class="vd-badge-group vd-mt-8 vd-mb-8">
        <span class="a11y-pill"
          ><VdIcon name="shield-check" /> Labelled SVG marks</span
        >
        <span class="a11y-pill"
          ><VdIcon name="keyboard" /> Arrow Key Navigation</span
        >
        <span class="a11y-pill"><VdIcon name="table" /> Data table</span>
        <span class="a11y-pill"
          ><VdIcon name="puzzle-piece" /> 16 chart types</span
        >
        <span class="a11y-pill"
          ><VdIcon name="lightning" /> canvas renderer · 100k points</span
        >
        <span class="a11y-pill"
          ><VdIcon name="crosshair" /> zoom &amp; crosshair</span
        >
        <span class="a11y-pill"><VdIcon name="globe" /> locales &amp; RTL</span>
        <span class="a11y-pill"
          ><VdIcon name="ruler" /> v2.0.1 stress-tested layout</span
        >
      </div>

      <p class="vd-mb-6">
        <strong>VdChart</strong> renders bar, line, area, scatter, donut, and
        pie charts, plus ten plugin types (gauge, heatmap, boxplot, candlestick,
        histogram, waterfall, funnel, radar, bubble, combo). Supply data and
        field names. Every chart includes labelled marks, keyboard navigation,
        tooltips, and an accessible data table. This page runs package
        <code>v{{ VD_CHARTS_VERSION }}</code> with an SVG marks layer by default
        and an opt-in canvas renderer for large datasets.
      </p>

      <!-- ===================================================================== -->
      <!-- Feature Showcase: Accessibility & Keyboard Navigation                -->
      <!-- ===================================================================== -->
      <div class="vd-row vd-mb-8">
        <div class="vd-col-12">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon
                  name="keyboard"
                  style="color: var(--vd-color-primary)"
                />
                Keyboard navigation and data table
              </h6>
            </div>
            <div class="vd-card-body">
              <div class="a11y-instructions vd-mb-4">
                <div class="instruction-item">
                  <VdIcon name="cursor-click" />
                  <span
                    ><strong>Tab</strong> into the chart or click a bar to focus
                    it.</span
                  >
                </div>
                <div class="instruction-item">
                  <VdIcon name="arrows-horizontal" />
                  <span
                    >Use <kbd>→</kbd> / <kbd>←</kbd> or <kbd>↓</kbd> /
                    <kbd>↑</kbd> to cycle between bars with roving focus and
                    live tooltip.</span
                  >
                </div>
                <div class="instruction-item">
                  <VdIcon name="arrow-fat-lines-right" />
                  <span
                    >Use <kbd>Home</kbd> / <kbd>End</kbd> to jump to first/last
                    bar; press <kbd>Enter</kbd> or <kbd>Space</kbd> to
                    select.</span
                  >
                </div>
              </div>

              <p class="vd-text-sm vd-text-muted vd-mb-4">
                Show the data table with
                <code>data-table="visible"</code>. Production default is
                <code>true</code> (sr-only, for assistive tech only);
                <code>false</code> suppresses it.
              </p>

              <VdChart
                type="bar"
                :data="quarterlyRevenue"
                x="quarter"
                y="revenue"
                title="Quarterly Revenue ($k)"
                data-table="visible"
                :height="260"
                @bar-click="onBarClick"
              />

              <div class="chart-status-bar vd-mt-5">
                <span class="status-chip">
                  <VdIcon name="hand-pointing" />
                  <template v-if="lastBarClick"
                    >Last selection:
                    <strong>{{ lastBarClick }}</strong></template
                  >
                  <template v-else
                    >No bar selected yet — press <kbd>Enter</kbd> on a focused
                    bar.</template
                  >
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- Core Chart Types Grid                                                 -->
      <!-- ===================================================================== -->
      <h3
        id="charts-core"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="chart-line-up" /> Core Chart Types
      </h3>
      <p class="vd-text-muted vd-mb-6">
        Bar, line, area, scatter, donut, and pie — automatic dimension
        measurement and responsive resize. Click a donut or pie slice to see
        <code>@slice-click</code>.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-bar" /> Bar Chart</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="barData"
                x="month"
                y="sales"
                title="Monthly sales"
                :height="280"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line-up" /> Line Chart</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="lineData"
                x="month"
                y="visits"
                title="Site visits"
                :height="280"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line" /> Area Chart</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="area"
                :data="areaData"
                x="month"
                y="sessions"
                :fill-opacity="0.28"
                :stroke-width="2.5"
                title="Sessions"
                :height="280"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-donut" /> Donut Chart</h6>
            </div>
            <div class="vd-card-body">
              <div class="vd-row">
                <div class="vd-col-12 vd-col-md-6">
                  <p class="vd-text-muted vd-mb-4" style="font-size: 0.85rem">
                    Custom <code>centerLabel</code> string
                  </p>
                  <VdDonutChart
                    :data="donutData"
                    label="channel"
                    value="revenue"
                    center-label="$11.5k"
                    center-sub-label="revenue"
                    title="Revenue mix"
                    :height="280"
                    @slice-click="onSliceClick"
                  />
                </div>
                <div class="vd-col-12 vd-col-md-6">
                  <p class="vd-text-muted vd-mb-4" style="font-size: 0.85rem">
                    <code>centerLabel: true</code> shows the computed total
                  </p>
                  <VdDonutChart
                    :data="donutData"
                    label="channel"
                    value="revenue"
                    :center-label="true"
                    center-sub-label="total"
                    title="Revenue mix (auto total)"
                    :height="280"
                    @slice-click="onSliceClick"
                  />
                </div>
              </div>
              <div class="chart-status-bar vd-mt-4">
                <span class="status-chip">
                  <VdIcon name="hand-pointing" />
                  <template v-if="lastSliceClick"
                    >Last slice: <strong>{{ lastSliceClick }}</strong></template
                  >
                  <template v-else
                    >Click a slice to emit @slice-click.</template
                  >
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-pie" /> Pie Chart</h6>
            </div>
            <div class="vd-card-body">
              <VdPieChart
                :data="donutData"
                label="channel"
                value="revenue"
                title="Revenue mix (pie)"
                :height="280"
                @slice-click="onSliceClick"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- Data Accuracy & Advanced Features                                    -->
      <!-- ===================================================================== -->
      <h3
        id="charts-accuracy"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="sparkle" /> Data Accuracy & Advanced Features
      </h3>
      <p class="vd-text-muted vd-mb-6">
        Handles mixed positive and negative values from zero baseline,
        multi-series grouped bars with legends, reference line annotations, and
        2D scatter plots.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="trend-up" /> Profit & Loss (Negative Y-values)
              </h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="profitLossData"
                x="quarter"
                y="profit"
                title="Net Profit / Loss ($k)"
                :height="280"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="chart-bar" /> Multi-Series Grouped Bar (right
                legend)
              </h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="seriesData"
                x="month"
                :series="series"
                :legend="{ position: 'right' }"
                title="Product vs service revenue"
                :height="280"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="target" /> Annotations & Pinned Range</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="trendData"
                x="week"
                y="mrr"
                :y-min="0"
                :y-max="300"
                :annotations="targetLine"
                title="MRR vs Target"
                :height="280"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="dots-nine" /> Scatter Plot (2D Coordinates)</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="scatter"
                :data="scatterData"
                x="x"
                y="y"
                title="Scatter correlation"
                :height="260"
                @point-click="onPointClick"
              />
              <div class="chart-status-bar vd-mt-4">
                <span class="status-chip">
                  <VdIcon name="crosshair" />
                  <template v-if="lastPointClick"
                    >Point clicked:
                    <strong>{{ lastPointClick }}</strong></template
                  >
                  <template v-else
                    >Click a scatter point to inspect coordinates.</template
                  >
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="funnel" /> Data Labels & Stage Colors</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="funnelStageData"
                x="stage"
                y="users"
                :data-labels="true"
                :color="barColor"
                title="Activation funnel"
                :height="260"
              />
              <div class="chart-status-bar vd-mt-4">
                <span class="status-chip">
                  <VdIcon name="tag" /> Top conversion stages highlighted in
                  green via per-row color callback.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2 · Plugin chart types                                              -->
      <!-- ===================================================================== -->
      <h3
        id="charts-plugins"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="puzzle-piece" /> Plugin Chart Types
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        Ten more chart types ship registered in the package entry —
        <code>gauge</code>, <code>heatmap</code>, <code>boxplot</code>,
        <code>candlestick</code>, <code>histogram</code>,
        <code>waterfall</code>, <code>funnel</code>, <code>radar</code>,
        <code>bubble</code>, and <code>combo</code> — each with graphics roles,
        a data table, and roving keyboard focus like the six built-ins. Register
        your own with <code>registerChartType</code> (see the last demo
        section).
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="target" /> Gauge</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="gauge"
                :data="gaugeData"
                :min="0"
                :max="100"
                :thresholds="gaugeThresholds"
                label="Completion"
                title="Quarterly completion"
                description="72 of 100 quarterly points reached."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="grid-four" /> Heatmap</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="heatmap"
                :data="heatmapCells"
                :color-scale="['#e7f5ff', '#1971c2']"
                title="Weekly activity"
                description="Activity per weekday and daypart; darker cells are busier."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-bar" /> Boxplot</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="boxplot"
                :data="boxplotGroups"
                values="values"
                label="label"
                title="Response by group"
                description="Treatment shifts the median up and widens the upper range."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line-up" /> Candlestick</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="candlestick"
                :data="ohlcDays"
                x="x"
                open="open"
                high="high"
                low="low"
                close="close"
                title="Daily OHLC"
                description="Wednesday closed at the high; Thursday gave most of it back."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-bar" /> Histogram</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="histogram"
                :data="histogramSample"
                :bins="8"
                title="Score distribution"
                description="Sixty samples binned into eight buckets."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line" /> Waterfall</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="waterfall"
                :data="waterfallSteps"
                label="label"
                value="value"
                title="Profit walk"
                description="From 100 start to 103 end after sales, costs, and tax."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="funnel" /> Funnel</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="funnel"
                :data="funnelStages"
                label="label"
                value="value"
                title="Conversion funnel"
                description="1000 visitors narrow to 90 buyers."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="compass" /> Radar</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="radar"
                :data="radarAxes"
                x="axis"
                :series="radarSeries"
                title="Model comparison"
                description="Model A leads on speed and range; B on power and safety."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="circles-three" /> Bubble</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bubble"
                :data="bubblePoints"
                x="x"
                y="y"
                r="r"
                title="Impact vs effort"
                description="Bubble area scales with the r field."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="chart-bar" /> Combo — bars on the left axis, line
                on the right axis
              </h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="combo"
                :data="comboMonths"
                x="x"
                :series="comboSeries"
                :y-axis-right="{ label: 'Deals' }"
                title="Revenue and deals"
                description="Revenue bars on the left axis, deals line on the right axis (series axis: 'right')."
                :height="300"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2 · Scales, time axes, curves, gaps, stacking                        -->
      <!-- ===================================================================== -->
      <h3
        id="charts-scales"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="scales" /> Scales, Time Axes, Curves & Stacking
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        Vertical scales <code>log</code>, <code>sqrt</code>, and
        <code>symlog</code>; calendar-aware time axes with
        <code>xTickCount</code>; step and monotone curves;
        <code>connectNulls</code> gap control; and stacking including 100%
        stacks.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line-up" /> Log scale (yScale)</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="logData"
                x="label"
                y="v"
                y-scale="log"
                title="Latency percentiles (log)"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line-up" /> Symlog scale</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="symlogData"
                x="label"
                y="v"
                y-scale="symlog"
                title="Signed deltas (symlog)"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-4 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line" /> Step curve</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="stepData"
                x="x"
                y="v"
                curve="step"
                title="Quota held until it changes"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line" /> Monotone curve</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="area"
                :data="monotoneData"
                x="x"
                y="v"
                curve="monotone"
                :fill-opacity="0.25"
                title="Smoothed growth (monotone, no overshoot)"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line" /> Null gaps</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="gapData"
                x="x"
                y="y"
                :connect-nulls="false"
                title="connectNulls: false leaves a gap"
                description="Default connectNulls: true bridges the gap between A–C and C–E."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="stack" /> Stacked bars</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="stackData"
                x="month"
                :series="stackSeries"
                stack
                title="Stacked revenue (stack: true)"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-pie" /> 100% stack</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="stackData"
                x="month"
                :series="stackSeries"
                stack="percent"
                title="Share of revenue (stack: 'percent')"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="calendar-dots" /> Calendar-aware time axis</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="area"
                :data="timeData"
                x="d"
                y="v"
                x-scale="time"
                :x-tick-count="6"
                time-ticks="calendar"
                title="2026 monthly active users"
                description="xTickCount picks calendar intervals that land on month boundaries; timeTicks: 'linear' keeps the 1.x epoch ticks."
                :height="280"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2 · Zoom, crosshair, legend toggle                                   -->
      <!-- ===================================================================== -->
      <h3
        id="charts-zoom"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="crosshair" /> Zoom, Crosshair & Legend Toggle
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        <code>:zoom="{ x, brush, wheel }"</code> adds brush-drag, wheel, and
        keyboard zoom with <code>instance.resetZoom()</code>;
        <code>crosshair</code> shares a nearest-x tooltip across series;
        <code>legend-toggle</code> turns legend items into hide/show buttons and
        pages long legends as “+N more”.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="magnifying-glass-plus" /> Brush / wheel zoom
              </h6>
            </div>
            <div class="vd-card-body">
              <div ref="zoomEl" style="min-height: 300px"></div>
              <div class="chart-status-bar vd-mt-4">
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="zoomInstance()?.resetZoom()"
                >
                  Reset zoom
                </button>
                <span class="status-chip">
                  <VdIcon name="cursor-click" /> Drag a region on the plot,
                  scroll to zoom around the cursor, or use <kbd>+</kbd> /
                  <kbd>-</kbd> / <kbd>0</kbd>.
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="crosshair" /> Shared crosshair tooltip</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="crosshairData"
                x="month"
                :series="crosshairSeries"
                crosshair
                title="Two series, one nearest-x tooltip"
                :height="300"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="list-checks" /> Legend toggle + “+N more” paging
              </h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="legendData"
                x="month"
                :series="legendSeries"
                legend-toggle
                title="Eight series — click a legend item to hide it"
                :height="300"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2 · Animation, i18n / RTL / palettes                                 -->
      <!-- ===================================================================== -->
      <h3
        id="charts-animation"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="globe" /> Animation, Locales, RTL & Palettes
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        WAAPI mark animation (skipped under
        <code>prefers-reduced-motion</code>), BCP-47 <code>locale</code> for all
        Intl output, <code>direction="rtl"</code>, and a
        <code>colorblind</code> palette.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="play" /> WAAPI animation</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="localeData"
                x="month"
                y="revenue"
                :animation="{ duration: 500, stagger: 60 }"
                title="Animated bars (reduced-motion safe)"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="globe" /> locale="de-DE"</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="localeData"
                x="month"
                y="revenue"
                locale="de-DE"
                title="German number formatting (12.400)"
                description="Axes, tooltips, the data table, and toCSV() all use the locale."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="arrows-left-right" /> direction="rtl"</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="barData"
                x="month"
                y="sales"
                direction="rtl"
                title="Mirrored layout (RTL)"
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="palette" /> palette="colorblind"</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="seriesData"
                x="month"
                :series="series"
                palette="colorblind"
                title="Color-vision-deficiency-safe palette"
                :height="260"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2 · Export                                                           -->
      <!-- ===================================================================== -->
      <h3
        id="charts-export"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="download-simple" /> Export SVG / CSV / PNG
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        Every core instance exports itself:
        <code>toSVG()</code> (standalone SVG with the resolved theme inlined),
        <code>toCSV()</code> (the visible data table as CSV),
        <code>toPNG()</code> (rasterized data URL). Reach the instance through
        <code>useChart</code> or a core factory.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="file-code" /> Exportable chart</h6>
            </div>
            <div class="vd-card-body">
              <div ref="exportEl" style="min-height: 300px"></div>
              <div class="chart-status-bar vd-mt-4">
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="exportSvg"
                >
                  toSVG()
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="exportCsv"
                >
                  toCSV()
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="exportPng"
                >
                  toPNG()
                </button>
                <span class="status-chip" aria-live="polite">
                  <VdIcon name="info" />
                  {{ exportMessage || "Pick an export." }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2 · Performance at scale                                             -->
      <!-- ===================================================================== -->
      <h3
        id="charts-performance"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="lightning" /> Performance at Scale
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        <code>renderer</code> switches the marks layer between
        <code>svg</code> (default) and a DPR-aware <code>canvas</code>;
        <code>auto</code> picks canvas above <code>autoThreshold</code> marks
        (default 2000). Line/area/scatter paths above the decimation threshold
        draw an LTTB-sampled path while tooltips still map to the nearest
        original point. <code>appendData()</code> /
        <code>prependData()</code> stream rows into a
        <code>maxPoints</code> ring buffer with keyed partial updates — only the
        changed marks re-render.
      </p>

      <div class="vd-row vd-mb-6">
        <div class="vd-col-12">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="wave-sine" /> Live renderer / decimation /
                streaming demo
              </h6>
            </div>
            <div class="vd-card-body">
              <div ref="perfEl" style="min-height: 320px"></div>
              <div class="chart-status-bar vd-mt-4 vd-mb-3">
                <span class="status-chip"
                  >renderer: <strong>{{ perfStats.renderer }}</strong></span
                >
                <span class="status-chip"
                  >marks rendered: <strong>{{ perfStats.marks }}</strong></span
                >
                <span class="status-chip"
                  >data rows: <strong>{{ perfStats.estimate }}</strong></span
                >
              </div>
              <div class="chart-status-bar">
                <span class="vd-text-sm vd-text-muted vd-mr-2">Renderer:</span>
                <button
                  v-for="name in PERF_RENDERERS"
                  :key="name"
                  type="button"
                  class="vd-btn vd-btn-sm"
                  :class="
                    perfRenderer === name ? 'vd-btn-primary' : 'vd-btn-outline'
                  "
                  @click="setPerfRenderer(name)"
                >
                  {{ name }}
                </button>
                <span class="vd-text-sm vd-text-muted vd-mx-2">Data:</span>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="loadPerfPoints(10_000)"
                >
                  10k points
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="loadPerfPoints(100_000)"
                >
                  100k points
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="appendPerfPoints"
                >
                  append 1k (streaming)
                </button>
              </div>
              <p class="vd-text-sm vd-text-muted vd-mt-4 vd-mb-0">
                With <code>renderer: 'auto'</code> the 10k/100k loads switch to
                canvas automatically. Keyboard focus in canvas mode uses an SVG
                focus ring over <code>instance.getMarks()</code>; hit testing
                delegates to <code>instance.hitTest(x, y)</code>. Measured on
                this machine (Chromium, 800×420, built dist, 5-trial median):
                see the table below.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="timer" /> Measured numbers (e2e budgets)</h6>
            </div>
            <div class="vd-card-body">
              <div class="vd-table-responsive">
                <table class="vd-table vd-table-striped">
                  <thead>
                    <tr>
                      <th style="width: 320px">Scenario</th>
                      <th>
                        Measured (budget enforced in tests/e2e/perf.spec.ts)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in perfTable" :key="row[0]">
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

      <!-- ===================================================================== -->
      <!-- v2 · Custom chart types via the registry                              -->
      <!-- ===================================================================== -->
      <h3
        id="charts-custom"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="puzzle-piece" /> Custom Chart Types
        <span class="v2-tag">v2</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        <code>registerChartType(name, { render })</code> adds a chart kind
        through the same registry the built-ins use. Type resolution is registry
        → built-ins → bar fallback, so unknown <code>type</code> values still
        render a bar chart. Registered right now:
      </p>
      <div class="vd-badge-group vd-mb-6">
        <span v-for="kind in registeredTypes" :key="kind" class="a11y-pill"
          ><code>{{ kind }}</code></span
        >
      </div>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-donut" /> Live custom “meter” type</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                :type="meterType"
                :data="[{ value: 72 }]"
                title="Custom meter"
                :height="220"
              />
              <p class="vd-text-sm vd-text-muted vd-mt-4 vd-mb-0">
                Registered at module scope of this page with
                <code>registerChartType('meter', …)</code> — the render function
                owns the target DOM (see the snippet below).
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- v2.0.1 · Stress-tested layout & data correctness                       -->
      <!-- ===================================================================== -->
      <h3
        id="charts-adaptive"
        class="vd-mb-4"
        style="color: var(--vd-color-primary)"
      >
        <VdIcon name="ruler" /> Adaptive Layout &amp; Data Correctness
        <span class="v2-tag">v2.0.1</span>
      </h3>
      <p class="vd-text-muted vd-mb-6">
        v2.0.1 hardened every chart type against an 8-page stress workbench:
        <code>y: null</code> is always a gap (never coerced to zero) and no
        longer corrupts the categorical X order or loops lines backwards;
        ordinal labels like <code>"Day 1"</code> stay categorical; crowded X
        labels auto-fit (thinning, ellipsis, or -90° rotation) while margins
        grow for wide Y labels, the title/legend row, and labels poking into
        chrome; an explicit <code>palette</code> wins over the CSS
        <code>--vd-chart-N</code> tokens; legend toggle is two-way; overlapping
        data labels are pruned. Charts that already fit render exactly as in
        2.0.0.
      </p>

      <div class="vd-row vd-mb-8">
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="chart-line-up" /> Multi-series null gaps</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="line"
                :data="gapSeriesData"
                x="x"
                :series="gapSeries"
                :connect-nulls="false"
                title="connectNulls: false splits paths at null gaps"
                description="Default connectNulls: true bridges the gaps; the 'Day N' labels keep their categorical order either way."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="text-aa" /> Ordinal labels stay categorical</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="ordinalData"
                x="label"
                y="v"
                title="'Day 1', 'Cohort 2024', '2024-99-99'… stay categories"
                description="Only real date formats auto-detect as a time axis."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="arrows-out" /> Crowded X labels auto-fit</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="crowdedData"
                x="label"
                y="v"
                title="14 long labels — thinned, ellipsized, or rotated -90°"
                description="Bottom and left margins grow so rotated ticks never intrude or overlap."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="text-aa" /> Wide Y labels grow the margin; title +
                top legend share a row
              </h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="wideYData"
                x="month"
                :series="wideYSeries"
                :legend="{ position: 'top' }"
                title="A deliberately long chart title next to a top legend"
                description="The legend wraps below the title and the top margin grows when both don't fit one row."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="palette" /> Explicit palette beats CSS tokens
              </h6>
            </div>
            <div class="vd-card-body">
              <p class="vd-text-muted vd-mb-3" style="font-size: 0.85rem">
                Default <code>--vd-chart-N</code> cascade (the /css stylesheet
                is imported on this page)
              </p>
              <VdChart
                type="bar"
                :data="seriesData"
                x="month"
                :series="series"
                title="Default CSS token palette"
                :height="200"
              />
              <p
                class="vd-text-muted vd-mt-4 vd-mb-3"
                style="font-size: 0.85rem"
              >
                <code>palette="colorblind"</code> wins over the tokens
              </p>
              <VdChart
                type="bar"
                :data="seriesData"
                x="month"
                :series="series"
                palette="colorblind"
                title="colorblind palette prop"
                :height="200"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="list-checks" /> Two-way legend toggle</h6>
            </div>
            <div class="vd-card-body">
              <VdDonutChart
                :data="donutData"
                label="channel"
                value="revenue"
                :legend="{ toggle: true }"
                title="Click legend items to hide/show slices"
                :height="260"
              />
              <div class="chart-status-bar vd-mt-4">
                <span class="status-chip">
                  <VdIcon name="eye-off" /> Hide every slice and the chart
                  renders “No data” — the legend itself stays interactive.
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6>
                <VdIcon name="tag" /> Data labels: pruned overlaps, negatives
                below
              </h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="bar"
                :data="denseLabelData"
                x="k"
                y="v"
                :data-labels="true"
                title="10 dense bars with mixed signs"
                description="Clashing value labels are hidden deterministically; negative labels render below their bars."
                :height="260"
              />
            </div>
          </div>
        </div>
        <div class="vd-col-12 vd-col-lg-6 vd-mb-4">
          <div class="vd-card demo-card">
            <div class="vd-card-header">
              <h6><VdIcon name="funnel" /> Funnel labels stay readable</h6>
            </div>
            <div class="vd-card-body">
              <VdChart
                type="funnel"
                :data="funnelLongStages"
                label="label"
                value="value"
                title="Long stage names on narrow stages"
                description="Stage labels keep a contrasting fill inside the trapezoid or move outside only when that fits more characters."
                :height="260"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="vd-card demo-card vd-mb-8">
        <div class="vd-card-header"><h6>Accessibility</h6></div>
        <div class="vd-card-body">
          <p>
            Give the chart a title and a description of the takeaway. Marks
            expose value labels; the generated table exposes the data through
            standard table navigation. Test your labels, colors, and
            interactions with your users’ assistive technology.
          </p>
          <p>
            Graphics roles and a data table are features, not a claim of WCAG
            conformance for the finished page.
          </p>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- Code Snippets & API Reference                                         -->
      <!-- ===================================================================== -->
      <div class="vd-card demo-card">
        <div class="vd-card-header">
          <h6>
            <VdIcon name="list-dashes" style="color: var(--vd-color-primary)" />
            API & Keyboard Reference
          </h6>
        </div>
        <div class="vd-card-body">
          <h4>Installation</h4>
          <DocCodeSnippet :shell="installShell" class="vd-mb-4" />
          <DocCodeSnippet :js="installSnippet" class="vd-mb-6" />

          <h4>Accessible Chart Usage</h4>
          <DocCodeSnippet
            :vue="a11yUsage"
            :default-open="true"
            class="vd-mb-6"
          />

          <h4>Plugin Chart Types</h4>
          <DocCodeSnippet :vue="pluginTypesUsage" class="vd-mb-6" />

          <h4>v2 Capabilities</h4>
          <DocCodeSnippet :vue="v2CapabilitiesUsage" class="vd-mb-6" />

          <h4>v2.0.1 Hardening (stress-tested layout &amp; data)</h4>
          <DocCodeSnippet :vue="v201Usage" class="vd-mb-6" />

          <h4>Custom Chart Type (registry)</h4>
          <DocCodeSnippet :vue="customTypeUsage" class="vd-mb-6" />

          <h4>Performance: renderer, decimation, streaming</h4>
          <DocCodeSnippet :vue="perfUsage" class="vd-mb-6" />

          <h4>Export</h4>
          <DocCodeSnippet :vue="exportUsage" class="vd-mb-6" />

          <h4>Lifecycle Hooks (core)</h4>
          <DocCodeSnippet :js="hooksUsage" class="vd-mb-6" />

          <h4 class="vd-mt-6">Keyboard Navigation Shortcuts</h4>
          <div class="vd-table-responsive vd-mb-6">
            <table class="vd-table vd-table-striped">
              <thead>
                <tr>
                  <th style="width: 280px">Key</th>
                  <th>Behavior</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in keyboardShortcuts" :key="row[0]">
                  <td>
                    <kbd>{{ row[0] }}</kbd>
                  </td>
                  <td>{{ row[1] }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h4 class="vd-mt-6">Entry Points</h4>
          <div class="vd-table-responsive vd-mb-6">
            <table class="vd-table vd-table-striped">
              <thead>
                <tr>
                  <th style="width: 300px">Import</th>
                  <th>What it gives you</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in entriesTable" :key="row[0]">
                  <td>
                    <code>{{ row[0] }}</code>
                  </td>
                  <td>{{ row[1] }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h4 class="vd-mt-6">Chart Types</h4>
          <div class="vd-table-responsive vd-mb-6">
            <table class="vd-table vd-table-striped">
              <thead>
                <tr>
                  <th style="width: 220px">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in chartTypes" :key="row[0]">
                  <td>
                    <code>{{ row[0] }}</code>
                  </td>
                  <td>{{ row[1] }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h4 class="vd-mt-6">Component API (Props & Events)</h4>
          <div class="vd-table-responsive vd-mb-6">
            <table class="vd-table vd-table-striped">
              <thead>
                <tr>
                  <th style="width: 280px">Prop / Event</th>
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

          <h4 class="vd-mt-6">Core & Registry API</h4>
          <div class="vd-table-responsive">
            <table class="vd-table vd-table-striped">
              <thead>
                <tr>
                  <th style="width: 380px">Function / handle</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in coreApi" :key="row[0]">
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
  </section>
</template>

<style scoped>
.charts-page-title {
  margin-bottom: 0;
}

.charts-section-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.85rem;
  width: calc(100% - 18.5rem);
  margin-bottom: var(--docs-space-md, 1.3125rem);
}

@container doc-content (max-width: 34rem) {
  .charts-section-nav {
    width: auto;
  }
}

.charts-section-nav a {
  color: var(--vd-text-secondary);
  font-size: var(--vd-font-size-base, 1rem);
  line-height: var(--vd-line-height-normal, 1.5);
  text-decoration: none;
}

.charts-section-nav a:hover,
.charts-section-nav a:focus-visible {
  color: var(--vd-color-primary);
}

@media (min-width: 1920px) {
  .charts-with-index {
    display: grid;
    grid-template-columns: 12.5rem minmax(0, 1fr);
    column-gap: 1rem;
    align-items: start;
    width: calc(100% + 12.5rem + 1rem);
    margin-inline-start: calc(-12.5rem - 1rem);
  }

  .charts-section-nav {
    position: sticky;
    top: calc(var(--docs-sticky-offset, 1rem) + 0.5rem);
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: 0.2rem;
    width: auto;
    max-height: calc(100dvh - var(--docs-sticky-offset, 1rem) - 1.5rem);
    margin-bottom: 0;
    overflow: auto;
  }

  .charts-section-nav a {
    padding-block: 0.2rem;
  }
}

.v2-tag {
  display: inline-block;
  vertical-align: middle;
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--vd-color-primary, #5c7cfa);
  background: color-mix(
    in srgb,
    var(--vd-color-primary, #5c7cfa) 12%,
    transparent
  );
  border: 1px solid
    color-mix(in srgb, var(--vd-color-primary, #5c7cfa) 28%, transparent);
}

.a11y-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.55rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: color-mix(
    in srgb,
    var(--vd-color-primary, #5c7cfa) 12%,
    transparent
  );
  color: var(--vd-color-primary, #5c7cfa);
  border: 1px solid
    color-mix(in srgb, var(--vd-color-primary, #5c7cfa) 28%, transparent);
}

.vd-badge-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.a11y-instructions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background: color-mix(
    in srgb,
    var(--vd-bg-secondary, #f8f9fa) 80%,
    transparent
  );
  border: 1px solid var(--vd-border-color, #dee2e6);
  font-size: 0.8125rem;
}

.instruction-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--vd-text-primary, #1a1d20);
}

.instruction-item i {
  color: var(--vd-color-primary, #5c7cfa);
  font-size: 1.1rem;
}

.chart-status-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8125rem;
  color: var(--vd-text-muted, #64748b);
  padding: 0.25rem 0.6rem;
  border-radius: 0.375rem;
  background: color-mix(
    in srgb,
    var(--vd-bg-secondary, #f8f9fa) 60%,
    transparent
  );
}

.status-chip.is-active {
  color: var(--vd-color-primary, #5c7cfa);
  font-weight: 600;
}

.a11y-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.a11y-card {
  padding: 0.85rem;
  border-radius: 0.5rem;
  border: 1px solid var(--vd-border-color, #dee2e6);
  background: color-mix(
    in srgb,
    var(--vd-bg-secondary, #f8f9fa) 50%,
    transparent
  );
}

.a11y-card code {
  display: inline-block;
  font-size: 0.8125rem;
  color: var(--vd-color-primary, #5c7cfa);
  margin-bottom: 0.4rem;
  font-weight: 600;
}

.a11y-card p {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--vd-text-muted, #64748b);
}

kbd {
  display: inline-block;
  padding: 0.15rem 0.4rem;
  font-size: 0.75rem;
  font-family: inherit;
  line-height: 1;
  color: var(--vd-text-primary, #1a1d20);
  background: color-mix(
    in srgb,
    var(--vd-bg-primary, #ffffff) 90%,
    var(--vd-border-color, #dee2e6)
  );
  border: 1px solid var(--vd-border-color, #dee2e6);
  border-bottom-width: 2px;
  border-radius: 0.25rem;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.05);
}

[data-theme="dark"] kbd {
  background: color-mix(
    in srgb,
    var(--vd-bg-secondary, #25282c) 90%,
    var(--vd-border-color, #495057)
  );
}
</style>

<style>
/* A table treats height as a minimum, so the charts sr-only clip
   (height: 1px; clip: rect(0,0,0,0)) still lays out every row and
   stretches the page. Keep display:table; contain the box instead.
   Tooltips stay on .vd-chart-root and are not clipped. */
.vd-chart-data-table.vd-chart-sr-only {
  contain: strict;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
