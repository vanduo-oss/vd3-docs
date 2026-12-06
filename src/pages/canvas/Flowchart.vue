<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useTooltips, VdIcon } from "@vanduo-oss/vd3";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import {
  FLOWCHART_CLIPBOARD_MIME,
  FLOWCHART_COLOR_PRESETS,
  FLOWCHART_DEFAULT_LABELS,
  FLOWCHART_DOCUMENT_VERSION,
  FLOWCHART_EDGE_ROUTES,
  VD_FLOWCHART_VERSION,
  VdFlowchart,
  migrateDocument,
  registerNodeType,
  type FlowchartColorPreset,
  type FlowchartConnectEvent,
  type FlowchartLabels,
  type FlowchartNodePort,
  type FlowchartPlugin,
  type FlowchartProvider,
  type FlowchartSelectEvent,
  type FlowchartTheme,
  type FlowchartViewportEvent,
  type VdFlowchartDocument,
  type VdFlowchartExposed,
} from "@vanduo-oss/vd3-flowchart";
import {
  bpmnPlugin,
  fromBpmnXml,
  installBpmn,
  toBpmnXml,
} from "@vanduo-oss/vd3-flowchart/bpmn";

// Register the bpmn:* stencil types in this module graph as well: each dist
// entry (root, ./bpmn, ./yjs) bundles its own type registry, so installBpmn()
// from the ./bpmn subpath is what lets fromBpmnXml keep bpmn:* node types
// instead of flattening them to rounded-rect. bpmnPlugin below does the same
// for the editor's own registry so the shapes render.
installBpmn();

type FlowchartInstance = NonNullable<
  ReturnType<VdFlowchartExposed["getInstance"]>
>;

/**
 * Branching workflow diagram — Start → Decision ("Yes" / "No"), with the
 * approved branch fanning out into 8 parallel curved pipelines (keeping
 * `start` first and `proc-8` last for keyboard Home/End navigation).
 */
const seedDoc = {
  version: FLOWCHART_DOCUMENT_VERSION,
  nodes: [
    {
      id: "start",
      type: "circle",
      x: 127.35,
      y: 403.04,
      width: 128,
      height: 128,
      text: "Start",
      color: "primary",
    },
    {
      id: "decision",
      type: "diamond",
      x: 340.19,
      y: 407.04,
      width: 184,
      height: 120,
      text: "Decision",
      color: "warning",
    },
    {
      id: "yes",
      type: "rounded-rect",
      x: 342.19,
      y: 226.69,
      width: 180,
      height: 96,
      text: "Yes",
      color: "success",
    },
    {
      id: "no",
      type: "rounded-rect",
      x: 344.19,
      y: 611.97,
      width: 180,
      height: 96,
      text: "No",
      color: "danger",
    },
    {
      id: "proc-1",
      type: "rect",
      x: 1023.42,
      y: -193.31,
      width: 180,
      height: 96,
      text: "Validate tokens",
    },
    {
      id: "proc-2",
      type: "rect",
      x: 1023.42,
      y: -73.31,
      width: 180,
      height: 96,
      text: "Build CSS layer",
    },
    {
      id: "proc-3",
      type: "rect",
      x: 1023.42,
      y: 46.69,
      width: 180,
      height: 96,
      text: "Compile SFCs",
    },
    {
      id: "proc-4",
      type: "rect",
      x: 1023.42,
      y: 166.69,
      width: 180,
      height: 96,
      text: "Emit TypeScript d.ts",
    },
    {
      id: "proc-5",
      type: "rect",
      x: 1023.42,
      y: 286.69,
      width: 180,
      height: 96,
      text: "Check class coverage",
    },
    {
      id: "proc-6",
      type: "rect",
      x: 1023.42,
      y: 406.69,
      width: 180,
      height: 96,
      text: "Run Vitest suite",
    },
    {
      id: "proc-7",
      type: "rect",
      x: 1023.42,
      y: 526.69,
      width: 180,
      height: 96,
      text: "Verify bundle budget",
    },
    {
      id: "proc-8",
      type: "rect",
      x: 1023.42,
      y: 646.69,
      width: 180,
      height: 96,
      text: "Publish release",
    },
  ],
  edges: [
    {
      id: "edge-74",
      from: { nodeId: "start", port: "right" },
      to: { nodeId: "decision", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
      color: "primary",
    },
    {
      id: "edge-264",
      from: { nodeId: "decision", port: "bottom" },
      to: { nodeId: "no", port: "top" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
      color: "danger",
      strokeStyle: "dashed",
    },
    {
      id: "edge-289",
      from: { nodeId: "decision", port: "top" },
      to: { nodeId: "yes", port: "bottom" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
      color: "success",
    },
    {
      id: "edge-374",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-1", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-410",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-2", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-435",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-3", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-460",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-4", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-485",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-5", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-511",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-6", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-537",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-7", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
    {
      id: "edge-563",
      from: { nodeId: "yes", port: "right" },
      to: { nodeId: "proc-8", port: "left" },
      kind: "arrow",
      startMarker: "none",
      endMarker: "arrow",
      strokeWidth: 2.25,
      route: "curve",
      label: "",
    },
  ],
};

const stageRoot = ref<HTMLElement | null>(null);
const editor = ref<VdFlowchartExposed | null>(null);
const cameraScale = ref("1.0000");
let fitFrame: number | undefined;
let userAdjustedViewport = false;

const TOOLBAR_TOOLTIPS: Record<string, string> = {
  "zoom-out": "Zoom out (Cmd/Ctrl + -)",
  "zoom-in": "Zoom in (Cmd/Ctrl + =)",
  "reset-view": "Reset zoom to 100% (Cmd/Ctrl + 0)",
  "zoom-reset": "Reset zoom to 100% (Cmd/Ctrl + 0)",
  "fit-view": "Fit diagram to view (Shift + 1)",
  undo: "Undo last change (Cmd/Ctrl + Z)",
  redo: "Redo change (Shift + Cmd/Ctrl + Z)",
  "color-popover": "Color selection",
  clear: "Clear canvas",
  delete: "Delete selection (Delete / Backspace)",
  outline: "Toggle graph outline",
  minimap: "Toggle overview minimap",
  shortcuts: "Keyboard shortcuts (?)",
};

const colorPresets = FLOWCHART_COLOR_PRESETS;
const activePreset = ref<FlowchartColorPreset>("default");
const selectionSummary = ref("Select a node or edge to color or reorder");
const hasSelection = ref(false);
const selectedNodeLocked = ref(false);

const SWATCH_COLORS: Record<
  FlowchartColorPreset,
  { fill: string; border: string }
> = {
  default: { fill: "var(--vd-bg-primary)", border: "var(--vd-border-color)" },
  primary: {
    fill: "var(--vd-flowchart-palette-primary-fill)",
    border: "var(--vd-flowchart-palette-primary-stroke)",
  },
  secondary: {
    fill: "var(--vd-flowchart-palette-secondary-fill)",
    border: "var(--vd-flowchart-palette-secondary-stroke)",
  },
  success: {
    fill: "var(--vd-flowchart-palette-success-fill)",
    border: "var(--vd-flowchart-palette-success-stroke)",
  },
  warning: {
    fill: "var(--vd-flowchart-palette-warning-fill)",
    border: "var(--vd-flowchart-palette-warning-stroke)",
  },
  danger: {
    fill: "var(--vd-flowchart-palette-danger-fill)",
    border: "var(--vd-flowchart-palette-danger-stroke)",
  },
  info: {
    fill: "var(--vd-flowchart-palette-info-fill)",
    border: "var(--vd-flowchart-palette-info-stroke)",
  },
  violet: {
    fill: "var(--vd-flowchart-palette-violet-fill)",
    border: "var(--vd-flowchart-palette-violet-stroke)",
  },
  teal: {
    fill: "var(--vd-flowchart-palette-teal-fill)",
    border: "var(--vd-flowchart-palette-teal-stroke)",
  },
  orange: {
    fill: "var(--vd-flowchart-palette-orange-fill)",
    border: "var(--vd-flowchart-palette-orange-stroke)",
  },
  pink: {
    fill: "var(--vd-flowchart-palette-pink-fill)",
    border: "var(--vd-flowchart-palette-pink-stroke)",
  },
  neutral: {
    fill: "var(--vd-flowchart-palette-neutral-fill)",
    border: "var(--vd-flowchart-palette-neutral-stroke)",
  },
};

function onSelect(payload: FlowchartSelectEvent) {
  if (!payload.selection) {
    hasSelection.value = false;
    activePreset.value = "default";
    selectedNodeLocked.value = false;
    selectionSummary.value = "Select a node or edge to color or reorder";
    return;
  }
  hasSelection.value = true;
  if (payload.nodeIds.length > 1) {
    selectionSummary.value = `${payload.nodeIds.length} nodes selected`;
    activePreset.value =
      (payload.selection.kind === "node" && payload.selection.node.color) ||
      "default";
    selectedNodeLocked.value = Boolean(
      payload.selection.kind === "node" && payload.selection.node.locked,
    );
    return;
  }
  if (payload.selection.kind === "node") {
    const node = payload.selection.node;
    selectionSummary.value = `Node: ${node.text || node.id}`;
    activePreset.value = node.color || "default";
    selectedNodeLocked.value = Boolean(node.locked);
  } else {
    const edge = payload.selection.edge;
    selectionSummary.value = `Edge: ${edge.id}`;
    const c = edge.color as FlowchartColorPreset | undefined;
    activePreset.value = c && colorPresets.includes(c) ? c : "default";
    selectedNodeLocked.value = false;
  }
}

function applyPresetColor(preset: FlowchartColorPreset) {
  const core = editor.value?.getInstance();
  if (!core) return;
  if (!hasSelection.value) {
    core.selectNode("decision");
  }
  editor.value?.setSelectionColor(preset);
  activePreset.value = preset;
}

function applyPipelinePalette() {
  const core = editor.value?.getInstance();
  if (!core) return;
  const paletteCycle: FlowchartColorPreset[] = [
    "info",
    "teal",
    "primary",
    "secondary",
    "violet",
    "pink",
    "orange",
    "success",
  ];
  paletteCycle.forEach((preset, idx) => {
    core.setNodeColor(`proc-${idx + 1}`, preset);
  });
}

function resetAllColors() {
  const core = editor.value?.getInstance();
  if (!core) return;
  const doc = core.toJSON();
  doc.nodes.forEach((n) => core.setNodeColor(n.id, "default"));
  doc.edges.forEach((e) => core.setEdgeColor(e.id, "default"));
  activePreset.value = "default";
}

function toggleLockSelected() {
  if (!editor.value) return;
  editor.value.toggleNodeLocked();
  const snap = editor.value.getInstance()?.toJSON();
  const selectedId = editor.value.getInstance()?.getSelectedNodeIds()[0];
  const node = snap?.nodes.find((n) => n.id === selectedId);
  selectedNodeLocked.value = Boolean(node?.locked);
}

function stampToolbarTooltips(): void {
  const root = stageRoot.value;
  if (!root) return;
  const controls = root.querySelectorAll<HTMLElement>(
    ".vd-flowchart-toolbar button, .vd-flowchart-toolbar select[data-flowchart-arrange]",
  );
  for (const control of controls) {
    const action = control.getAttribute("data-flowchart-action") ?? "";
    const isArrange = control.hasAttribute("data-flowchart-arrange");
    const label = isArrange
      ? "Auto-arrange layout (Tree, Radial, Grid)"
      : TOOLBAR_TOOLTIPS[action] ||
        control.getAttribute("data-tooltip") ||
        control.getAttribute("title") ||
        control.getAttribute("aria-label") ||
        "";
    if (label) {
      control.setAttribute("data-tooltip", label);
      control.setAttribute("data-tooltip-placement", "bottom");
    }
    control.removeAttribute("title");
  }
}

function fitInitialView(instance?: FlowchartInstance | null): void {
  const core = instance ?? editor.value?.getInstance();
  if (!core) return;
  core.fitView();
  cameraScale.value = core.toJSON().viewport.scale.toFixed(4);
}

function onReady(instance: FlowchartInstance): void {
  stampToolbarTooltips();
  fitInitialView(instance);
  if (typeof requestAnimationFrame === "function") {
    if (fitFrame !== undefined) cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(() => {
      fitFrame = undefined;
      if (!userAdjustedViewport) {
        fitInitialView(instance);
      }
    });
  }
}

onMounted(() => {
  stampToolbarTooltips();
  fitInitialView();
});

useTooltips(stageRoot);

/* Full-screen editor mode — inset from the fixed site dock, which stays
   visible above the stage. */
const fullscreen = ref(false);

function onKeydown(event: KeyboardEvent) {
  // The editor uses Escape to cancel editing and deselect first.
  if (event.key === "Escape" && !event.defaultPrevented) exitFullscreen();
}

function enterFullscreen() {
  fullscreen.value = true;
  document.body.style.overflow = "hidden";
  window.addEventListener("keydown", onKeydown);
}

function exitFullscreen() {
  if (!fullscreen.value) return;
  fullscreen.value = false;
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKeydown);
}

function toggleFullscreen() {
  if (fullscreen.value) exitFullscreen();
  else enterFullscreen();
}

onBeforeUnmount(() => {
  if (fitFrame !== undefined && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(fitFrame);
    fitFrame = undefined;
  }
  exitFullscreen();
});

function onViewport(payload: FlowchartViewportEvent) {
  cameraScale.value = payload.viewport.scale.toFixed(4);
  if (payload.reason && payload.reason !== "viewport:fit") {
    userAdjustedViewport = true;
  }
}

function showOverview() {
  userAdjustedViewport = true;
  editor.value?.getInstance()?.zoomTo(0.05);
}

// ---------------------------------------------------------------------------
// v2 · Playground labs — each tab mounts its own live editor when selected,
// so the main stage above stays the only mounted canvas by default.
// ---------------------------------------------------------------------------

const playgroundTab = ref("");
const playgroundTabs: [string, string][] = [
  ["plugins", "Plugin API"],
  ["ports", "Ports v2 · waypoints · containers"],
  ["routes", "Edge routes"],
  ["interop", "Mermaid & DOT"],
  ["bpmn", "BPMN"],
  ["collab", "Collaboration"],
  ["perf", "Performance at scale"],
  ["migrate", "Migrations & i18n"],
];

// --- Lab: plugin API --------------------------------------------------------

const hexPlugin: FlowchartPlugin = {
  name: "hex-plugin",
  install(editorInstance, api) {
    api.registerNodeType({
      type: "hex",
      label: "Hex",
      defaultSize: { width: 160, height: 100, text: "Hex" },
      shape: (node) => ({
        tag: "polygon",
        attrs: {
          points: `${node.width * 0.25},0 ${node.width * 0.75},0 ${node.width},${node.height / 2} ${node.width * 0.75},${node.height} ${node.width * 0.25},${node.height} 0,${node.height / 2}`,
        },
      }),
      ports: ["top", "bottom"],
    });
    // Middleware: return false from beforeChange to cancel a mutation.
    editorInstance.on("beforeChange", ({ reason }) => {
      if (reason === "node:remove") return false;
      return undefined;
    });
  },
};
const pluginEditor = ref<VdFlowchartExposed | null>(null);
const pluginDoc = ref<VdFlowchartDocument>({
  nodes: [
    { id: "start", text: "Start", x: 40, y: 120 },
    { id: "hex1", type: "hex", text: "Custom shape", x: 320, y: 100 },
  ],
  edges: [
    {
      id: "next",
      from: { nodeId: "start", port: "right" },
      to: { nodeId: "hex1", port: "left" },
    },
  ],
});

// --- Lab: ports v2, waypoints, containers -----------------------------------

const devicePorts: FlowchartNodePort[] = [
  { id: "in-1", side: "left", label: "In 1", maxConnections: 1 },
  { id: "in-2", side: "left", label: "In 2" },
  { id: "out", side: "right", label: "Out", maxConnections: 2 },
];
registerNodeType({
  type: "device",
  label: "Device",
  defaultSize: { width: 180, height: 120, text: "Device" },
  shape: (node) => ({
    tag: "rect",
    attrs: { x: 0, y: 0, width: node.width, height: node.height, rx: 10 },
  }),
  ports: devicePorts,
});
const portsEditor = ref<VdFlowchartExposed | null>(null);
const portsDoc = ref<VdFlowchartDocument>({
  nodes: [
    {
      id: "lane",
      type: "rect",
      text: "Rack A",
      x: 20,
      y: 20,
      width: 660,
      height: 260,
    },
    { id: "src", type: "rect", text: "Source", x: 60, y: 90 },
    {
      id: "dev",
      type: "device",
      text: "Gateway",
      x: 330,
      y: 70,
      parentId: "lane",
    },
    { id: "dst", type: "rect", text: "Sink", x: 580, y: 90 },
  ],
  edges: [
    {
      id: "e1",
      from: { nodeId: "src", port: "right" },
      to: { nodeId: "dev", port: "in-1" },
      route: "orthogonal",
      points: [{ x: 260, y: 130 }],
    },
    {
      id: "e2",
      from: { nodeId: "dev", port: "out" },
      to: { nodeId: "dst", port: "left" },
      route: "step",
    },
  ],
});
const connectLog = ref<string[]>([]);
function onDemoConnect(payload: FlowchartConnectEvent): void {
  const summary = payload.error
    ? `rejected (${payload.error})`
    : `edge ${payload.edge?.id ?? "?"} added`;
  connectLog.value = [summary, ...connectLog.value].slice(0, 3);
}

// --- Lab: edge routes --------------------------------------------------------

const routesEditor = ref<VdFlowchartExposed | null>(null);
const routesDoc = ref<VdFlowchartDocument>({
  nodes: [
    {
      id: "a",
      type: "circle",
      x: 40,
      y: 200,
      width: 96,
      height: 96,
      text: "A",
    },
    {
      id: "b",
      type: "circle",
      x: 620,
      y: 200,
      width: 96,
      height: 96,
      text: "B",
    },
    {
      id: "obstacle",
      type: "rect",
      x: 330,
      y: 160,
      width: 120,
      height: 120,
      text: "Obstacle",
      locked: true,
    },
  ],
  edges: [
    {
      id: "r-curve",
      from: { nodeId: "a", port: "right" },
      to: { nodeId: "b", port: "left" },
      route: "curve",
      label: "curve",
    },
    {
      id: "r-straight",
      from: { nodeId: "a", port: "top" },
      to: { nodeId: "b", port: "top" },
      route: "straight",
      label: "straight",
    },
    {
      id: "r-orthogonal",
      from: { nodeId: "a", port: "bottom" },
      to: { nodeId: "b", port: "bottom" },
      route: "orthogonal",
      label: "orthogonal (avoids the obstacle)",
    },
    {
      id: "r-step",
      from: { nodeId: "a", port: "left" },
      to: { nodeId: "b", port: "right" },
      route: "step",
      label: "step",
    },
    {
      id: "r-bus",
      from: { nodeId: "a", port: "top" },
      to: { nodeId: "b", port: "left" },
      route: "bus",
      label: "bus",
    },
  ],
});

// --- Lab: mermaid & DOT interop ----------------------------------------------

const mermaidEditor = ref<VdFlowchartExposed | null>(null);
const mermaidDoc = ref<VdFlowchartDocument>({ nodes: [], edges: [] });
const mermaidText = ref(
  [
    "graph LR",
    "  subgraph Approval[Approval]",
    "    A[Start] --> B{Decision}",
    "  end",
    "  B -->|yes| C[End]",
    "",
  ].join("\n"),
);
const dotText =
  'digraph {\n  a [label="Start"];\n  b [label="Ship it"];\n  a -> b [label="go"];\n}\n';
const interopError = ref("");
function importMermaidDemo(): void {
  interopError.value = "";
  try {
    const doc = mermaidEditor.value?.importMermaid(mermaidText.value);
    if (doc) mermaidDoc.value = doc as unknown as VdFlowchartDocument;
  } catch (err) {
    interopError.value = String((err as Error).message || err);
  }
}
function exportMermaidDemo(): void {
  mermaidText.value = mermaidEditor.value?.toMermaid() ?? "";
}
function importDotDemo(): void {
  interopError.value = "";
  try {
    const doc = mermaidEditor.value?.importDot(dotText);
    if (doc) mermaidDoc.value = doc as unknown as VdFlowchartDocument;
  } catch (err) {
    interopError.value = String((err as Error).message || err);
  }
}

// --- Lab: BPMN ----------------------------------------------------------------

const bpmnEditor = ref<VdFlowchartExposed | null>(null);
const bpmnDoc = ref<VdFlowchartDocument>({ nodes: [], edges: [] });
const bpmnXml = ref(
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL">',
    '  <collaboration id="c1"><participant id="pool1" name="Order desk" processRef="p1" /></collaboration>',
    '  <process id="p1">',
    '    <startEvent id="start" name="Order received" />',
    '    <task id="check" name="Check stock" />',
    '    <exclusiveGateway id="gw" name="In stock?" />',
    '    <endEvent id="done" />',
    '    <sequenceFlow id="f1" sourceRef="start" targetRef="check" />',
    '    <sequenceFlow id="f2" sourceRef="check" targetRef="gw" name="checked" />',
    '    <sequenceFlow id="f3" sourceRef="gw" targetRef="done" name="yes" />',
    "  </process>",
    "</definitions>",
    "",
  ].join("\n"),
);
const bpmnError = ref("");
function importBpmnDemo(): void {
  bpmnError.value = "";
  try {
    bpmnDoc.value = fromBpmnXml(
      bpmnXml.value,
    ) as unknown as VdFlowchartDocument;
  } catch (err) {
    bpmnError.value = String((err as Error).message || err);
  }
}
function exportBpmnDemo(): void {
  const doc = bpmnEditor.value?.getInstance()?.toJSON();
  if (doc) bpmnXml.value = toBpmnXml(doc);
}

// --- Lab: collaboration --------------------------------------------------------

const collabEditor = ref<VdFlowchartExposed | null>(null);
const collabDoc = ref<VdFlowchartDocument>({
  nodes: [
    { id: "a", text: "Local node", x: 60, y: 80 },
    { id: "b", text: "Remote target", x: 320, y: 80 },
  ],
  edges: [
    {
      id: "e1",
      from: { nodeId: "a", port: "right" },
      to: { nodeId: "b", port: "left" },
    },
  ],
});
const collabStatus = ref("No provider attached.");
const demoProvider: FlowchartProvider = {
  broadcast: () => {
    // A real transport would forward the change to other peers here.
  },
  applyRemote: (doc) => {
    collabEditor.value
      ?.getInstance()
      ?.load(doc, { silent: true, fromProvider: true });
  },
  onPresence: () => {},
};
function attachDemoProvider(): void {
  collabEditor.value?.attachProvider(demoProvider);
  collabEditor.value
    ?.getInstance()
    ?.setPresence([
      { id: "peer-1", name: "Peer", x: 200, y: 140, color: "#dc2626" },
    ]);
  collabStatus.value =
    "Provider attached — a remote presence cursor is rendered in the overlay.";
}
function detachDemoProvider(): void {
  collabEditor.value?.detachProvider();
  collabStatus.value = "Provider detached.";
}
function simulateRemoteDoc(): void {
  collabEditor.value?.getInstance()?.applyRemote({
    nodes: [
      {
        id: "remote",
        type: "rect",
        x: 200,
        y: 260,
        width: 160,
        height: 80,
        text: "From peer",
        data: {},
      },
    ],
    edges: [],
  });
  collabStatus.value = "Remote document applied silently (no undo entry).";
}
onBeforeUnmount(() => collabEditor.value?.detachProvider());

// --- Lab: performance at scale -------------------------------------------------

const perfEditor = ref<VdFlowchartExposed | null>(null);
const perfDoc = ref<VdFlowchartDocument>({ nodes: [], edges: [] });
const perfStats = ref<string[]>([]);

function makeBigDoc(count: number): VdFlowchartDocument {
  const cols = Math.ceil(Math.sqrt(count));
  const nodes: Record<string, unknown>[] = [];
  const edges: Record<string, unknown>[] = [];
  for (let i = 0; i < count; i += 1) {
    nodes.push({
      id: `n${i}`,
      type: "rect",
      x: (i % cols) * 220,
      y: Math.floor(i / cols) * 140,
      width: 180,
      height: 96,
      text: `Task ${i + 1}`,
    });
    if (i % cols !== 0) {
      edges.push({
        id: `e${i}h`,
        from: { nodeId: `n${i - 1}`, port: "right" },
        to: { nodeId: `n${i}`, port: "left" },
      });
    }
    if (i >= cols) {
      edges.push({
        id: `e${i}v`,
        from: { nodeId: `n${i - cols}`, port: "bottom" },
        to: { nodeId: `n${i}`, port: "top" },
      });
    }
  }
  return { nodes, edges };
}
async function loadBigDoc(): Promise<void> {
  const t0 = performance.now();
  const doc = makeBigDoc(10_000);
  perfDoc.value = doc;
  await nextTick();
  const t1 = performance.now();
  const nodes = doc.nodes?.length ?? 0;
  const edges = doc.edges?.length ?? 0;
  perfStats.value = [
    `${nodes.toLocaleString()} nodes / ${edges.toLocaleString()} edges loaded + rendered in ${(t1 - t0).toFixed(0)} ms`,
  ];
}
async function runWorkerLayout(): Promise<void> {
  if (!perfEditor.value) return;
  const t0 = performance.now();
  await perfEditor.value.layoutAsync("grid");
  const t1 = performance.now();
  perfStats.value = [
    ...perfStats.value,
    `layoutAsync('grid') in ${(t1 - t0).toFixed(0)} ms — dist/layout-worker.js when Workers exist, identical sync fallback otherwise`,
  ];
}
function compareExportScopes(): void {
  const core = perfEditor.value?.getInstance();
  if (!core) return;
  const all = core.exportSvg();
  const viewport = core.exportSvg({ scope: "viewport" });
  perfStats.value = [
    ...perfStats.value,
    `exportSvg(): ${(all.length / 1024).toFixed(0)} KiB (scope 'all', default) vs ${(viewport.length / 1024).toFixed(0)} KiB (scope 'viewport') — culling is render-only; toJSON(), outline, minimap, and keyboard stay full-graph`,
  ];
}

// --- Lab: migrations & i18n ----------------------------------------------------

const migEditor = ref<VdFlowchartExposed | null>(null);
const migDoc = ref<VdFlowchartDocument>({
  nodes: [{ id: "a", text: "Current doc", x: 60, y: 80 }],
  edges: [],
});
const doc130 = JSON.stringify(
  {
    version: "1.3.0",
    nodes: [
      {
        id: "legacy",
        type: "rect",
        x: 40,
        y: 40,
        width: 160,
        height: 80,
        text: "Legacy 1.3.0",
      },
    ],
    edges: [],
  },
  null,
  2,
);
const migStatus = ref("");
function previewMigration(): void {
  try {
    const result = migrateDocument(JSON.parse(doc130));
    migStatus.value = `migrateDocument(): -> version ${String(result.document.version)} · warnings: ${result.warnings.join("; ") || "none"}`;
  } catch (err) {
    migStatus.value = `migrateDocument() threw: ${String((err as Error).message || err)}`;
  }
}
function loadMigrated(): void {
  try {
    migEditor.value?.getInstance()?.load(doc130, { migrate: true });
    migStatus.value =
      "load(doc, { migrate: true }): 1.3.0 document walked the migrator registry and loaded.";
  } catch (err) {
    migStatus.value = `load threw: ${String((err as Error).message || err)}`;
  }
}
function rejectFuture(): void {
  try {
    migEditor.value
      ?.getInstance()
      ?.load({ version: "9.0.0", nodes: [], edges: [] });
    migStatus.value = "unexpectedly accepted";
  } catch (err) {
    migStatus.value = `load({ version: '9.0.0' }) rejected before any mutation: ${String((err as Error).message || err)}`;
  }
}
const deLabels: FlowchartLabels = {
  clearCanvas: "Canvas leeren",
  toggleMinimap: "Übersicht",
  keyboardShortcuts: "Tastenkürzel",
  shapes: "Formen",
  inspector: "Inspektor",
  json: "JSON",
  graphOutline: "Gliederung",
  delete: "Löschen",
  refresh: "Aktualisieren",
  load: "Laden",
  nothingSelected: "Nichts ausgewählt",
};
const i18nEditor = ref<VdFlowchartExposed | null>(null);
const i18nDoc = ref<VdFlowchartDocument>({
  nodes: [{ id: "hallo", text: "Hallo Welt", x: 60, y: 80 }],
  edges: [],
});
const i18nTheme = ref<FlowchartTheme>("auto");
const defaultLabelKeys = Object.keys(FLOWCHART_DEFAULT_LABELS).slice(0, 10);

const installShell = `pnpm add @vanduo-oss/vd3-flowchart`;

const vue3Usage = `<script setup lang="ts">
import { ref } from 'vue';
import { VdFlowchart, type VdFlowchartDocument, type VdFlowchartExposed } from '@vanduo-oss/vd3-flowchart';
import '@vanduo-oss/vd3-flowchart/css';
const editor = ref<VdFlowchartExposed | null>(null);
const readonly = ref(false);
const document = ref<VdFlowchartDocument>({
  nodes: [
    { id: 'start', text: 'Start', x: 40, y: 100 },
    { id: 'note', text: 'Note', x: 280, y: 120, width: 16, height: 16 },
  ],
  edges: [{ id: 'next', from: { nodeId: 'start', port: 'right' }, to: { nodeId: 'note', port: 'left' } }],
});
<\/script>
<template>
  <button type="button" @click="readonly = !readonly">Toggle read-only</button>
  <button type="button" :disabled="!editor?.canUndo()" @click="editor?.undo()">Undo</button>
  <button type="button" @click="editor?.fitNode('note')">Fit note</button>
  <VdFlowchart ref="editor" :data="document" :readonly="readonly"
    :min-scale="0.05" :max-scale="20" :min-node-size="6" :max-node-size="4800"
    auto-fit style="height: 560px" @change="document = $event.document" />
</template>`;

const nodeTypes: [string, string][] = [
  ["rounded-rect", "Primary flow step"],
  ["rect", "Sharp process block"],
  ["diamond", "Decision"],
  ["circle", "Start or end state"],
  ["textbox", "Notes or descriptive payload"],
  ["label", "Free text annotation"],
  [
    "junction",
    "Branch or merge point. Stays 28×28. Node-size bounds do not resize it.",
  ],
  [
    "custom (plugin)",
    "v2: any type registered via registerNodeType / a plugin's api.registerNodeType — shape(node) returns an SVG descriptor; unknown types in loaded documents fall back to rounded-rect with a loadWarnings entry.",
  ],
];

const vue3Api: [string, string][] = [
  [
    ":data",
    "External document replacement. Echoing @change back into :data is safe and does not emit again.",
  ],
  [
    ":readonly",
    "Disable editing; preserve the document, view, selection, and history.",
  ],
  [":gridSize", "Background grid size in px."],
  [
    ":preserveSelection",
    "Keep the current selection across data-driven reloads when possible.",
  ],
  [
    ":autoFit",
    "Fit the view to content once the editor reports a measurable size.",
  ],
  [
    ":history / :historyLimit",
    "Limit retained snapshots. Disabling history clears it; reenabling starts from the current document.",
  ],
  [
    ":keyboardShortcuts",
    "'mindmap' (default): Tab adds a child, Enter adds a sibling, F2/Space/typing edits. 'basic': Enter edits and Tab moves focus.",
  ],
  [
    ":snapGuides",
    "Snap dragged nodes to other nodes' edges and centres; hold Alt to bypass (default true).",
  ],
  [
    ":minimap",
    "Show the overview minimap in the canvas corner. It is pointer-only, aria-hidden, and hides below 480px wide (default true).",
  ],
  [
    ":autoLayout",
    "Re-run the current tree or radial layout after keyboard or handle insertions, in the same undo step (default false).",
  ],
  [
    ":minScale / :maxScale",
    "Camera bounds. Defaults are 0.35 and 3. Pass both ends. This demo uses 0.05 and 20. Omitting one end on a later update keeps that end's current value. An invalid pair (missing, non-finite, non-positive, or min not below max) falls back to the whole default pair.",
  ],
  [
    ":minNodeSize / :maxNodeSize",
    "Resizable-node sides. Defaults are 56 and 420. Pass both ends. This demo uses 6 and 4800. Junctions stay 28. The same omit-one-end and invalid-pair rules apply. Changing the bounds later does not resize nodes already on the canvas.",
  ],
  [
    "@change",
    "Document mutations and camera changes. Pan and zoom fire change as well as viewport. Pan and zoom are not undoable.",
  ],
  [
    "@select / @viewport / @connect",
    "Selection, camera, and edge-added events. viewport is the camera event. connect fires for every added edge, not only edges created with the pointer.",
  ],
  ["@ready", "Emitted once with the underlying VdFlowchart core instance."],
  [
    ":snapToGrid",
    "v2: additionally round dragged nodes to the grid (default false). :snapGuides (default true) snaps to other nodes' edges and centres; Alt bypasses.",
  ],
  [
    ":gridLines",
    "v2: background grid lines — 'minor' (default) | 'major' | 'none'.",
  ],
  [":theme", "v2: 'light' | 'dark' | 'auto' — sets data-theme on the shell."],
  [
    ":labels",
    "v2: UI string overrides for i18n (defaults in FLOWCHART_DEFAULT_LABELS); values are strings or (...args) => string.",
  ],
  [
    ":canConnect",
    "v2: (from, to) => boolean validation hook consulted by the connect tool and addEdge/updateEdge; vetoes emit connect with { error: 'forbidden', edge: null }.",
  ],
  [
    ":autoJunction",
    "v2: insert a junction node where a new edge crosses an existing one (default false).",
  ],
  [
    ":plugins",
    "v2: FlowchartPlugin[] installed once per editor — registerNodeType / registerEdgeRoute / registerLayout / registerTool plus beforeChange / afterRender / beforeExport middleware.",
  ],
  [
    ":layoutInWorker",
    "v2: true (or a worker URL) runs built-in layouts in dist/layout-worker.js via layoutAsync(); false keeps the sync layout().",
  ],
];

const events: [string, string][] = [
  [
    "change",
    "A document mutation or a camera change. The payload includes reason and document. Resize completion uses reason node:resize. Pan and zoom also emit change; they are not history entries.",
  ],
  [
    "select",
    "Selection changed. The payload carries the primary selection snapshot and nodeIds for every selected node.",
  ],
  [
    "viewport",
    "The camera event. The payload includes reason, viewport (x, y, and scale to four decimal places), and document. fitNode uses reason viewport:fit-node.",
  ],
  [
    "connect",
    "An edge was added. Pointer drags, handle clicks, keyboard insertion, Graph outline, and addEdge all emit it. It is not limited to pointer-created edges.",
  ],
  [
    "history",
    "Core only: editor.on('history', …) with reason, canUndo, and canRedo. The Vue component does not emit history. Read canUndo() and canRedo() from the template ref.",
  ],
];

const methods: [string, string][] = [
  ["undo() / redo()", "Step through the whole-document history."],
  [
    "canUndo() / canRedo()",
    "Whether the template ref can step backward or forward. False when history is empty or disabled.",
  ],
  [
    "fitNode(nodeId, padding?)",
    "Frame one visible node. Padding is screen pixels and defaults to 48. Unknown or hidden nodes do nothing. Also available as getInstance().fitNode().",
  ],
  [
    "layout(mode?)",
    "Auto-arrange nodes — exactly three modes: 'tree', 'radial', or 'grid' (default 'tree'). The toolbar select mirrors the active mode.",
  ],
  [
    "setNodeColor(id, color) / setEdgeColor(id, color)",
    "Apply one of the 12 theme-adaptive color presets (FLOWCHART_COLOR_PRESETS) or a custom CSS color override ({ fill, stroke, textColor } on nodes; CSS color string on edges). Pass 'default' or null to reset.",
  ],
  [
    "setSelectionColor(color) / clearSelectionColor()",
    "Color or reset the active selection (single node, multi-node selection, or edge) in a single undoable step.",
  ],
  [
    "bringToFront() / bringForward() / sendBackward() / sendToBack()",
    "Reorder the active selection (or an explicit node/edge id) in the SVG stacking layer and serialized document order.",
  ],
  [
    "alignNodes(alignment) / distributeNodes(axis)",
    "Align multi-selected nodes ('left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') or distribute 3+ nodes ('horizontal' | 'vertical').",
  ],
  [
    "setNodeLocked(id?, locked?) / toggleNodeLocked(id?)",
    "Lock or unlock nodes against dragging, resizing, nudging, inline editing, and deletion.",
  ],
  [
    "exportSvg(options?)",
    "Serialize the visible diagram to a cropped, standalone <svg> string with inlined colors.",
  ],
  [
    "getInstance()",
    "The underlying core: fitView(), zoomTo(), fitNode(), toJSON(), load(), canUndo(), canRedo(), addNode(), addEdge(), insertBranchNode(), and the rest of the core API.",
  ],
  [
    "layoutAsync(mode?, options?)",
    "v2: run the layout in the worker (layoutInWorker) and resolve with the editor; identical positions to sync layout(), sync fallback without Workers. layout(mode) stays synchronous.",
  ],
  [
    "importMermaid(text) / importDot(text) / toMermaid(options?)",
    "v2: interop — parse the mermaid graph subset (subgraphs become containers) or a DOT digraph subset into a document; emit the mermaid subset from the current document. Parse errors throw with a line number before any mutation.",
  ],
  [
    "exportPng(options?) / print(options?)",
    "v2: rasterize exportSvg() to a PNG data URL ({ scale, background, padding }), or open a print window with @media print styles.",
  ],
  [
    "exportSvg(options?)",
    "Standalone <svg> string with inlined colors. v2: options.scope — 'all' (default, full graph regardless of viewport culling) or 'viewport' (cropped to the current view).",
  ],
  [
    "attachProvider(provider) / detachProvider()",
    "v2: collaboration seam — broadcast every local change, apply remote documents silently (no history entry).",
  ],
  [
    "zoomToSelection()",
    "v2: frame the current selection (or a selected edge's endpoints).",
  ],
  [
    "find(text)",
    "v2: case-insensitive text search; matches are selected and marked with .vd-flowchart-find-highlight. Returns the matched node ids.",
  ],
  ["markHistory(label?)", "v2: push a named undo checkpoint."],
  [
    "duplicateSelection() / copySelection() / pasteClipboard() / pasteSelection() / cutSelection()",
    "Clipboard operations; copy/paste use the system clipboard under the MIME application/vnd.vd3-flowchart+json (FLOWCHART_CLIPBOARD_MIME) when available.",
  ],
];

const shortcuts: [string, string][] = [
  ["Arrow keys", "Select the nearest node in that direction"],
  ["Home / End", "Select the first or last visible node in document order"],
  ["Shift+Arrow", "Select a connection on that side (repeat to cycle)"],
  [
    "Enter, F2, or typing on a connection",
    "Edit the connection label (or double-click it)",
  ],
  [
    "Shift+click, Shift+drag",
    "Add nodes to the selection, or select with a box",
  ],
  ["Cmd/Ctrl+A", "Select all nodes"],
  ["Cmd/Ctrl+C / X / V", "Copy, cut, or paste the selection"],
  ["Cmd/Ctrl+/", "Collapse or expand the branch (or click its badge)"],
  [
    "Cmd/Ctrl + ] / [",
    "Bring forward / send backward (add Shift for front / back)",
  ],
  ["Cmd/Ctrl+L", "Lock or unlock the selected node(s)"],
  ["Tab", "Add a child node and edit it"],
  ["Enter / Shift+Enter", "Add a sibling below / above and edit it"],
  ["F2, Space, or start typing", "Edit the label"],
  ["Enter while editing", "Save the label (Shift+Enter adds a new line)"],
  ["Tab while editing", "Save and add a child"],
  ["Alt+Arrow", "Nudge the selection one grid step (add Shift for 1 px)"],
  ["Alt while dragging", "Turn off alignment snapping for that drag"],
  [
    "Delete / Backspace",
    "Delete the selection (a single node selects its parent)",
  ],
  ["Cmd/Ctrl+D", "Duplicate the selection"],
  ["Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z", "Undo, redo"],
  ["Cmd/Ctrl + = / - / 0", "Zoom in, out, to 100%"],
  ["Shift+1", "Fit the diagram to the view"],
  ["Esc", "Cancel editing, then the active tool, then deselect"],
  ["Shift+Tab, or Esc then Tab", "Leave the canvas"],
  ["?", "Show every shortcut in the editor"],
];

// ---------------------------------------------------------------------------
// v2 playground snippets
// ---------------------------------------------------------------------------

const pluginSnippet = `<script setup lang="ts">
import {
  VdFlowchart,
  type FlowchartPlugin,
  type VdFlowchartDocument,
  type VdFlowchartExposed,
} from '@vanduo-oss/vd3-flowchart';

// A plugin installs once per editor via the :plugins prop. api carries the
// same register* functions the built-ins use.
const hexPlugin: FlowchartPlugin = {
  name: 'hex-plugin',
  install(editor, api) {
    api.registerNodeType({
      type: 'hex',
      defaultSize: { width: 160, height: 100, text: 'Hex' },
      shape: (node) => ({
        tag: 'polygon',
        attrs: { points: \`\${node.width * 0.25},0 \${node.width * 0.75},0 \${node.width},\${node.height / 2} \${node.width * 0.75},\${node.height} \${node.width * 0.25},\${node.height} 0,\${node.height / 2}\` },
      }),
      ports: ['top', 'bottom'],
    });
    // Middleware — return false to cancel the mutation:
    editor.on('beforeChange', ({ reason }) => reason === 'node:remove' ? false : undefined);
    // Also: editor.on('afterRender', …), editor.on('beforeExport', (svg) => …)
  },
};

const document = ref<VdFlowchartDocument>({ nodes: [...], edges: [...] });
<\/script>
<template>
  <VdFlowchart :data="document" :plugins="[hexPlugin]" auto-fit style="height: 480px" />
</template>`;

const portsSnippet = `<script setup lang="ts">
import { registerNodeType, VdFlowchart, type FlowchartNodePort } from '@vanduo-oss/vd3-flowchart';

// Ports v2: a node TYPE port list with { id, side, label?, maxConnections? }.
// maxConnections is enforced by addEdge/updateEdge — a rejected connection
// emits @connect with { error: 'port-full', edge: null }. The canConnect
// option can veto any pair ({ error: 'forbidden' }).
const devicePorts: FlowchartNodePort[] = [
  { id: 'in-1', side: 'left', label: 'In 1', maxConnections: 1 },
  { id: 'out', side: 'right', label: 'Out', maxConnections: 2 },
];
registerNodeType({ type: 'device', defaultSize: { width: 180, height: 120 }, shape: …, ports: devicePorts });
<\/script>
<template>
  <!-- node.ports overrides the type list per instance; edge.points are
       draggable waypoints every route passes through (select the edge);
       node.parentId renders the parent as an auto-sized swimlane. -->
  <VdFlowchart :data="doc" :can-connect="(from, to) => from.nodeId !== to.nodeId"
               snap-to-grid grid-lines="major" auto-fit style="height: 420px"
               @connect="log" />
</template>`;

const routesSnippet = `<!-- Edge routes: curve (default), straight, orthogonal (avoids every
     node rect, padded), step, bus — all registered via registerEdgeRoute
     and selectable per edge. autoJunction inserts a junction node where a
     new edge crosses an existing one. -->
<VdFlowchart :data="doc" :auto-junction="true" auto-fit style="height: 420px" />

// edges in the document:
{ id: 'e1', from: { nodeId: 'a', port: 'right' }, to: { nodeId: 'b', port: 'left' },
  route: 'orthogonal', points: [{ x: 260, y: 130 }] }  // points = waypoints`;

const mermaidSnippet = `<script setup lang="ts">
import { VdFlowchart, type VdFlowchartDocument, type VdFlowchartExposed } from '@vanduo-oss/vd3-flowchart';
const editor = ref<VdFlowchartExposed | null>(null);
const document = ref<VdFlowchartDocument>({ nodes: [], edges: [] });

// importMermaid parses graph LR|TD|BT|RL (id[label], id{label}, -->|label|,
// subgraph … end -> container via parentId); importDot parses
// digraph { a -> b [label="x"] }. Errors throw with a line number before
// any mutation. toMermaid() emits the same subset.
function importMermaid() {
  try {
    const doc = editor.value?.importMermaid(text.value);
    if (doc) document.value = doc;
  } catch (err) { /* show err.message — it carries the line number */ }
}
<\/script>
<template>
  <VdFlowchart ref="editor" :data="document" auto-fit style="height: 420px" />
</template>

// Copy/paste also use the system clipboard under the MIME
// 'application/vnd.vd3-flowchart+json' (FLOWCHART_CLIPBOARD_MIME) when available.`;

const bpmnSnippet = `<script setup lang="ts">
import { VdFlowchart } from '@vanduo-oss/vd3-flowchart';
import { bpmnPlugin, fromBpmnXml, installBpmn, toBpmnXml } from '@vanduo-oss/vd3-flowchart/bpmn';

// The ./bpmn subpath registers a BPMN stencil (bpmn:* node types) through
// the public registerNodeType API and converts the BPMN 2.0 XML subset;
// participants become pool containers (node.parentId). Each dist entry
// bundles its own type registry, so call installBpmn() once from the same
// ./bpmn import you take fromBpmnXml from — otherwise imported bpmn:* types
// flatten to rounded-rect.
installBpmn();
<\/script>
<template>
  <VdFlowchart :data="doc" :plugins="[bpmnPlugin]" auto-fit style="height: 480px" />
</template>`;

const collabSnippet = `<script setup lang="ts">
import { VdFlowchart, type FlowchartProvider, type VdFlowchartExposed } from '@vanduo-oss/vd3-flowchart';

// attachProvider wires any transport: every local change is broadcast;
// applyRemote loads a remote document silently (load(doc, { silent: true,
// fromProvider: true }) — no history entry). setPresence([...]) renders
// remote cursors in the overlay layer.
const provider: FlowchartProvider = {
  broadcast: (change) => transport.send(change),
  applyRemote: (doc) => editor.value?.getInstance()?.load(doc, { silent: true, fromProvider: true }),
  onPresence: (list) => editor.value?.getInstance()?.setPresence(list),
};
editor.value?.attachProvider(provider);

// Real multi-client sync: the optional ./yjs subpath —
//   import { attachYjs } from '@vanduo-oss/vd3-flowchart/yjs';
//   await attachYjs(editor.getInstance());
// yjs is an optional peer loaded only via dynamic import('yjs'), never bundled.
<\/script>`;

const perfSnippet = `<script setup lang="ts">
import { VdFlowchart, type VdFlowchartExposed } from '@vanduo-oss/vd3-flowchart';
const editor = ref<VdFlowchartExposed | null>(null);
<\/script>
<template>
  <!-- Run built-in layouts in dist/layout-worker.js (IIFE build entry);
       layoutAsync() resolves with the editor, sync fallback without Workers. -->
  <VdFlowchart ref="editor" :data="bigDoc" layout-in-worker auto-fit style="height: 560px" />
</template>

// editor.layoutAsync('grid')            // worker layout, Promise<editor>
// core.exportSvg({ scope: 'viewport' }) // crop export; default 'all' is full-graph
// Viewport culling is render-only: toJSON(), outline, minimap, keyboard
// navigation, and exportSvg() always cover the full graph.`;

const migrateSnippet = `import { migrateDocument, registerMigration } from '@vanduo-oss/vd3-flowchart';

// Register a migrator for your own format steps:
registerMigration('1.3.0', '1.4.0', (doc) => ({ ...doc, version: '1.4.0' }));

// Preview without mutating the input:
const { document, warnings } = migrateDocument(JSON.parse(savedJson));

// Load with migration (walks the chain within the same major):
editor.getInstance().load(savedJson, { migrate: true });

// Strict default (migrate: false) still accepts every 1.x document the
// loader supports (1.1 through 1.4.0); unknown majors and malformed JSON
// throw before the current diagram changes.`;

const i18nSnippet = `<template>
  <!-- labels overrides any chrome string (defaults: FLOWCHART_DEFAULT_LABELS);
       theme sets data-theme on the shell: 'light' | 'dark' | 'auto'. -->
  <VdFlowchart :data="doc" :labels="deLabels" :theme="theme" auto-fit style="height: 420px" />
</template>`;

// ---------------------------------------------------------------------------
// v2 reference tables
// ---------------------------------------------------------------------------

const pluginApi: [string, string][] = [
  [
    ":plugins / plugins option",
    "FlowchartPlugin[] installed once per editor: { name, install(editor, api) } or a bare install function.",
  ],
  [
    "api.registerNodeType(def)",
    "Custom node shape: { type, label?, shape(node) → SVG descriptor, ports?, defaultSize?, resizable?, textEditable? }. Unknown types in loaded documents fall back to rounded-rect with editor.loadWarnings.",
  ],
  [
    "api.registerEdgeRoute(name, fn)",
    "Custom route: fn(from, to, ctx) returns points[] or { d, labelX, labelY }. Built-ins: curve, straight, orthogonal, step, bus (FLOWCHART_EDGE_ROUTES).",
  ],
  [
    "api.registerLayout(mode, fn, meta?)",
    "Custom layout mode for layout() and the toolbar select. Built-in 'lane' mode (containers stacked vertically) is deliberately not in the select.",
  ],
  ["api.registerTool(name, def?)", "Palette tool registration."],
  [
    "editor.on('beforeChange', fn)",
    "Middleware; return false to cancel the mutation. Payload { reason, patch, document }.",
  ],
  [
    "editor.on('afterRender', fn) / editor.on('beforeExport', fn)",
    "afterRender gets { options }; beforeExport receives the standalone <svg> before exportSvg() serializes it.",
  ],
];

const subpathsTable: [string, string][] = [
  [
    "@vanduo-oss/vd3-flowchart",
    "Root entry: VdFlowchart, the core (as VdFlowchartCore), interop parsers, registry, migrators, constants. What this page imports.",
  ],
  [
    "@vanduo-oss/vd3-flowchart/bpmn",
    "BPMN stencil plugin (bpmnPlugin / installBpmn) + BPMN 2.0 XML subset converters (fromBpmnXml / toBpmnXml). No extra dependencies.",
  ],
  [
    "@vanduo-oss/vd3-flowchart/yjs",
    "Optional Yjs binding (attachYjs). yjs is an optional peer loaded only via dynamic import('yjs') — never bundled.",
  ],
  [
    "@vanduo-oss/vd3-flowchart/css",
    "Token-based stylesheet with fallbacks; import once.",
  ],
  [
    "dist/layout-worker.js",
    "The single documented IIFE worker build entry for layoutInWorker: true / layoutAsync().",
  ],
];

const docFormatTable: [string, string][] = [
  [
    "version",
    "Document format 1.4.0 (FLOWCHART_DOCUMENT_VERSION), separate from package 2.0.0. Loader accepts 1.1–1.4.0; anything above 1.4.0 is rejected before any mutation.",
  ],
  [
    "node fields (1.4.0 additions)",
    "parentId (container/swimlane), ports (per-instance port override) — written only when non-default.",
  ],
  [
    "edge fields (1.4.0 additions)",
    "points (waypoints) — written only when non-empty.",
  ],
  [
    "carried from 1.3.0",
    "optional collapsed, color, fill, stroke, textColor, locked on nodes; color, strokeStyle on edges — only when non-default, so unstyled documents serialize byte-identically across 1.2.0/1.3.0/1.4.0.",
  ],
  ["viewport", "scale stored to four decimal places; positions/sizes at two."],
  [
    "migrations",
    "load(doc, { migrate: true }) walks registerMigration chains within the same major; migrateDocument(json) previews { document, warnings } without mutating; default migrate: false keeps strict 1.x behavior.",
  ],
];

const flowPerfTable: [string, string][] = [
  [
    "initial render+layout",
    "1k / 5k / 10k nodes: 30 / 144 / 282 ms median (budgets 900 / 1600 / 2500)",
  ],
  [
    "label-edit commit",
    "1k / 5k / 10k nodes: 18 / 18 / 28 ms (budgets 60 / 90 / 120)",
  ],
  ["pan frame", "16.7 ms at every size (budget 33)"],
  ["undo", "1k / 5k / 10k nodes: 4 / 16 / 48 ms (budgets 80 / 120 / 150)"],
  [
    "gzip budgets",
    "index.js ≤ 88 KiB, css ≤ 60 KiB, layout-worker.js ≤ 12 KiB (scripts/check-size.mjs)",
  ],
  [
    "what keeps it fast",
    "render-only viewport culling over a uniform-grid spatial index (CULL_PADDING 64 px); rAF-batched scheduleRender with per-epoch caches; in-place incremental updates for drag/waypoint/resize/connect; layoutInWorker + layoutAsync; exportSvg({ scope: 'viewport' }) crops exports (default 'all')",
  ],
];
</script>

<template>
  <section id="vd-flowchart">
    <h5 class="demo-title"><VdIcon name="flow-arrow" />Flowchart</h5>
    <p class="vd-mb-8">
      <strong>VdFlowchart</strong> edits a diagram of nodes and edges, with
      layouts, inline labels, and undo/redo. This page runs package
      <code>{{ VD_FLOWCHART_VERSION }}</code>. v2 adds a plugin API (custom node
      types, edge routes, layouts, tools), ports v2 with labels and connection
      limits, draggable edge waypoints, containers/swimlanes, obstacle-aware
      routes, mermaid/DOT/BPMN interop, a collaboration seam, document
      migrators, i18n labels, and viewport-culled rendering that stays fast at
      10k nodes — see the playground labs below. The live editor opts into
      camera scales <code>0.05</code>–<code>20</code> and resizable node sides
      <code>6</code>–<code>4800</code>. Defaults stay <code>0.35</code>–<code
        >3</code
      >
      and <code>56</code>–<code>420</code> when you omit both ends of a pair.
    </p>

    <div
      ref="stageRoot"
      class="vd-card demo-card vd-mb-6 flowchart-stage"
      :class="{ 'is-fullscreen docs-stage-fullscreen': fullscreen }"
    >
      <div class="vd-card-header flowchart-stage-header">
        <h6><VdIcon name="flow-arrow" /> Editor</h6>
        <div class="flowchart-stage-actions">
          <span class="flowchart-scale">
            Scale
            <output data-flowchart-scale>{{ cameraScale }}</output>
          </span>
          <button
            type="button"
            class="vd-btn vd-btn-outline vd-btn-sm"
            data-flowchart-demo="overview"
            @click="showOverview"
          >
            Overview
          </button>
          <button
            type="button"
            class="vd-btn vd-btn-outline vd-btn-sm"
            :aria-pressed="fullscreen"
            @click="toggleFullscreen"
          >
            <VdIcon :name="fullscreen ? 'arrows-in' : 'arrows-out'" />
            {{ fullscreen ? "Exit full screen" : "Full screen" }}
          </button>
        </div>
      </div>
      <div class="vd-card-body flowchart-stage-body">
        <div
          class="flowchart-demo-stylebar"
          role="toolbar"
          aria-label="Coloring and layer order controls"
          data-flowchart-stylebar
        >
          <div class="flowchart-stylebar-group">
            <span class="flowchart-stylebar-label">
              <VdIcon name="palette" /> Color
            </span>
            <div class="flowchart-stylebar-swatches">
              <button
                v-for="preset in colorPresets"
                :key="preset"
                type="button"
                class="flowchart-demo-swatch"
                :class="{ 'is-active': activePreset === preset }"
                :data-demo-color-preset="preset"
                :aria-label="`Apply ${preset} color`"
                :aria-pressed="activePreset === preset"
                :style="{
                  backgroundColor: SWATCH_COLORS[preset].fill,
                  borderColor: SWATCH_COLORS[preset].border,
                }"
                @click="applyPresetColor(preset)"
              ></button>
            </div>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="color-pipeline"
              @click="applyPipelinePalette"
            >
              Color pipeline
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="reset-colors"
              @click="resetAllColors"
            >
              Reset theme default
            </button>
          </div>

          <div class="flowchart-stylebar-group">
            <span class="flowchart-stylebar-label">
              <VdIcon name="stack" /> Layer
            </span>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="bring-to-front"
              :disabled="!hasSelection"
              @click="editor?.bringToFront()"
            >
              Front
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="bring-forward"
              :disabled="!hasSelection"
              @click="editor?.bringForward()"
            >
              Forward
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="send-backward"
              :disabled="!hasSelection"
              @click="editor?.sendBackward()"
            >
              Backward
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="send-to-back"
              :disabled="!hasSelection"
              @click="editor?.sendToBack()"
            >
              Back
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              data-flowchart-demo="toggle-lock"
              :disabled="!hasSelection"
              :aria-pressed="selectedNodeLocked"
              @click="toggleLockSelected"
            >
              <VdIcon :name="selectedNodeLocked ? 'lock-open' : 'lock-key'" />
              {{ selectedNodeLocked ? "Unlock" : "Lock" }}
            </button>
            <span
              class="flowchart-stylebar-status"
              data-flowchart-selection-status
            >
              {{ selectionSummary }}
            </span>
          </div>
        </div>

        <VdFlowchart
          ref="editor"
          :data="seedDoc"
          :min-scale="0.05"
          :max-scale="20"
          :min-node-size="6"
          :max-node-size="4800"
          auto-fit
          :class="{ 'flowchart-main-editor': !fullscreen }"
          @ready="onReady"
          @select="onSelect"
          @viewport="onViewport"
        />
      </div>
    </div>

    <p>
      <strong>Overview</strong> sets the camera to <code>0.05</code>, so the
      whole workspace is visible at once. The editor toolbar still zooms, fits,
      and undoes. Every step is a flat node rather than a nested container.
      Hover a node to show a handle outside each side: drag a handle to connect,
      or click it to add a connected node.
    </p>
    <p>
      A node resized smaller than its default size scales its text, wrapping,
      radius, stroke, markers, curve arms, orthogonal routes, labels, and inline
      editor with it. Default-size steps keep their standard chrome, and larger
      nodes do not grow that chrome. Junctions stay <code>28×28</code>. With
      these wider camera bounds the background grid covers 240,000 units and
      keeps a readable screen spacing. The default <code>0.35</code>–<code
        >3</code
      >
      camera keeps the 12,000-unit grid.
    </p>
    <p class="vd-text-sm vd-text-muted">
      Saved JSON uses document format
      <code>{{ FLOWCHART_DOCUMENT_VERSION }}</code>, which is separate from
      package <code>{{ VD_FLOWCHART_VERSION }}</code>. Format 1.3.0 writes
      optional <code>collapsed: true</code>, <code>color</code>,
      <code>fill</code>, <code>stroke</code>, <code>textColor</code>, and
      <code>locked: true</code> on nodes and <code>color</code>,
      <code>strokeStyle</code> on edges only when non-default, and does not add
      a parent id. <code>viewport.scale</code> is stored to four decimal places;
      positions and sizes stay at two. Every older 1.x document still loads.
      Malformed JSON and unsupported future versions throw before the current
      diagram changes. Catch errors when calling <code>load()</code> directly.
      Use <code>exportSvg()</code> to export a cropped standalone SVG string.
    </p>

    <!-- ===================================================================== -->
    <!-- v2 · Playground labs                                                  -->
    <!-- ===================================================================== -->
    <h3 class="vd-mb-4" style="color: var(--vd-color-primary)">
      <VdIcon name="puzzle-piece" /> v2 Playground Labs
      <span class="v2-tag">v2</span>
    </h3>
    <p class="vd-text-muted vd-mb-6">
      Each lab mounts its own live editor when selected, so the main stage above
      stays the only mounted canvas by default. Pick a lab:
    </p>

    <div class="vd-card demo-card vd-mb-8">
      <div class="vd-card-header">
        <h6><VdIcon name="toolbox" /> Labs</h6>
      </div>
      <div class="vd-card-body">
        <div class="lab-tabs" role="tablist" aria-label="v2 playground labs">
          <button
            v-for="tab in playgroundTabs"
            :key="tab[0]"
            type="button"
            class="vd-btn vd-btn-sm"
            :class="
              playgroundTab === tab[0] ? 'vd-btn-primary' : 'vd-btn-outline'
            "
            role="tab"
            :aria-selected="playgroundTab === tab[0]"
            @click="playgroundTab = playgroundTab === tab[0] ? '' : tab[0]"
          >
            {{ tab[1] }}
          </button>
        </div>

        <p
          v-if="!playgroundTab"
          class="vd-text-sm vd-text-muted vd-mt-4 vd-mb-0"
        >
          No lab selected — editors mount on demand to keep this page light.
        </p>

        <!-- Lab: plugin API -->
        <div
          v-if="playgroundTab === 'plugins'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            A custom <code>hex</code> node type registered through a plugin
            passed via <code>:plugins</code>. The plugin's
            <code>beforeChange</code> middleware vetoes deletions in this editor
            — try Delete on the hex node.
          </p>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="pluginEditor?.getInstance()?.fitView()"
            >
              Fit view
            </button>
          </div>
          <VdFlowchart
            ref="pluginEditor"
            :data="pluginDoc"
            :plugins="[hexPlugin]"
            auto-fit
            style="height: 380px"
          />
          <DocCodeSnippet :vue="pluginSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: ports v2, waypoints, containers -->
        <div
          v-if="playgroundTab === 'ports'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            Ports v2 on the <code>device</code> type: labeled ports with
            <code>maxConnections</code> (try connecting a third edge to “Out”).
            <code>edge.points</code> is a draggable waypoint on the selected
            orthogonal edge. <code>parentId</code> makes “Rack A” an auto-sized
            swimlane. <code>:can-connect</code> vetoes self-connections;
            <code>snap-to-grid</code> and <code>grid-lines="major"</code> are
            active.
          </p>
          <div class="chart-status-bar vd-mb-3">
            <span v-for="entry in connectLog" :key="entry" class="status-chip"
              >@connect: {{ entry }}</span
            >
            <span v-if="!connectLog.length" class="status-chip"
              >@connect events appear here.</span
            >
          </div>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="portsEditor?.getInstance()?.fitView()"
            >
              Fit view
            </button>
          </div>
          <VdFlowchart
            ref="portsEditor"
            :data="portsDoc"
            :can-connect="(from, to) => from.nodeId !== to.nodeId"
            snap-to-grid
            grid-lines="major"
            auto-fit
            style="height: 420px"
            @connect="onDemoConnect"
          />
          <DocCodeSnippet :vue="portsSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: edge routes -->
        <div
          v-if="playgroundTab === 'routes'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            Every built-in route between A and B at once —
            <span v-for="route in FLOWCHART_EDGE_ROUTES" :key="route">
              <code>{{ route }}</code>
              &nbsp;
            </span>
            — with the locked obstacle in the middle: the orthogonal route bends
            around every node rect. <code>:auto-junction</code> is on: crossing
            edges get a junction node.
          </p>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="routesEditor?.getInstance()?.fitView()"
            >
              Fit view
            </button>
          </div>
          <VdFlowchart
            ref="routesEditor"
            :data="routesDoc"
            :auto-junction="true"
            auto-fit
            style="height: 420px"
          />
          <DocCodeSnippet :vue="routesSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: mermaid & DOT -->
        <div
          v-if="playgroundTab === 'interop'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            <code>importMermaid</code> / <code>importDot</code> parse into a
            document (subgraphs become containers via <code>parentId</code>);
            <code>toMermaid</code> emits the subset back. Parse errors throw
            with a line number before any mutation.
          </p>
          <div class="interop-grid">
            <div class="interop-editor-pane">
              <textarea
                v-model="mermaidText"
                rows="8"
                class="interop-textarea"
                aria-label="Mermaid source"
              ></textarea>
              <div class="chart-status-bar vd-mt-3">
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="importMermaidDemo"
                >
                  Import mermaid
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="exportMermaidDemo"
                >
                  Export mermaid
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="importDotDemo"
                >
                  Import sample DOT
                </button>
                <span v-if="interopError" class="status-chip" role="alert">{{
                  interopError
                }}</span>
              </div>
            </div>
            <VdFlowchart
              ref="mermaidEditor"
              :data="mermaidDoc"
              auto-fit
              style="height: 420px"
            />
          </div>
          <DocCodeSnippet :vue="mermaidSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: BPMN -->
        <div
          v-if="playgroundTab === 'bpmn'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            The <code>./bpmn</code> subpath: <code>bpmnPlugin</code> registers
            the BPMN stencil (events, tasks, gateways, pools) through the public
            plugin API; <code>fromBpmnXml</code>/<code>toBpmnXml</code> cover
            the BPMN 2.0 XML subset. The participant becomes a pool container.
            Call <code>installBpmn()</code> once from the same subpath import so
            the converters keep <code>bpmn:*</code> node types (each dist entry
            bundles its own type registry).
          </p>
          <div class="interop-grid">
            <div class="interop-editor-pane">
              <textarea
                v-model="bpmnXml"
                rows="14"
                class="interop-textarea"
                aria-label="BPMN XML"
              ></textarea>
              <div class="chart-status-bar vd-mt-3">
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="importBpmnDemo"
                >
                  Import BPMN XML
                </button>
                <button
                  type="button"
                  class="vd-btn vd-btn-outline vd-btn-sm"
                  @click="exportBpmnDemo"
                >
                  Export BPMN XML
                </button>
                <span v-if="bpmnError" class="status-chip" role="alert">{{
                  bpmnError
                }}</span>
              </div>
            </div>
            <VdFlowchart
              ref="bpmnEditor"
              :data="bpmnDoc"
              :plugins="[bpmnPlugin]"
              auto-fit
              style="height: 480px"
            />
          </div>
          <DocCodeSnippet :vue="bpmnSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: collaboration -->
        <div
          v-if="playgroundTab === 'collab'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            <code>attachProvider</code> broadcasts every local
            <code>change</code>; remote documents apply through
            <code>load(doc, { silent: true, fromProvider: true })</code> with no
            history entry. <code>setPresence</code> renders remote cursors in
            the overlay layer. For real sync use the optional
            <code>./yjs</code> subpath (yjs stays an optional peer, loaded via
            dynamic import only).
          </p>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="attachDemoProvider"
            >
              Attach provider
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="detachDemoProvider"
            >
              Detach
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="simulateRemoteDoc"
            >
              Apply remote doc
            </button>
            <span class="status-chip" aria-live="polite">{{
              collabStatus
            }}</span>
          </div>
          <VdFlowchart
            ref="collabEditor"
            :data="collabDoc"
            auto-fit
            style="height: 420px"
          />
          <DocCodeSnippet :vue="collabSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: performance at scale -->
        <div
          v-if="playgroundTab === 'perf'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            Load a 10,000-node grid, run the layout in
            <code>dist/layout-worker.js</code> via <code>layoutAsync</code>, and
            compare <code>exportSvg</code> scopes. Viewport culling is
            render-only: <code>toJSON()</code>, the outline, the minimap, and
            keyboard navigation always cover the full graph.
          </p>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-primary vd-btn-sm"
              @click="loadBigDoc"
            >
              Load 10k nodes
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              :disabled="!perfDoc.nodes?.length"
              @click="runWorkerLayout"
            >
              layoutAsync('grid')
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              :disabled="!perfDoc.nodes?.length"
              @click="compareExportScopes"
            >
              Compare exportSvg scopes
            </button>
          </div>
          <ul v-if="perfStats.length" class="perf-stats">
            <li v-for="stat in perfStats" :key="stat">{{ stat }}</li>
          </ul>
          <VdFlowchart
            ref="perfEditor"
            :data="perfDoc"
            layout-in-worker
            auto-fit
            style="height: 480px"
          />
          <DocCodeSnippet :vue="perfSnippet" class="vd-mt-4" />
        </div>

        <!-- Lab: migrations & i18n -->
        <div
          v-if="playgroundTab === 'migrate'"
          class="vd-mt-5 lab-panel"
          role="tabpanel"
        >
          <p class="vd-text-sm vd-text-muted">
            <code>migrateDocument</code> previews a 1.3.0 → 1.4.0 migration
            without mutating the input;
            <code>load(doc, { migrate: true })</code>
            walks the registered chain; versions above
            <code>{{ FLOWCHART_DOCUMENT_VERSION }}</code> are rejected before
            any mutation. Below, the same editor also shows the
            <code>:labels</code> i18n override (German chrome strings) and the
            <code>:theme</code> prop.
          </p>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="previewMigration"
            >
              Preview migrateDocument(1.3.0)
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="loadMigrated"
            >
              load(doc, { migrate: true })
            </button>
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="rejectFuture"
            >
              Try load(version 9.0.0)
            </button>
            <span class="status-chip" aria-live="polite">{{ migStatus }}</span>
          </div>
          <VdFlowchart
            ref="migEditor"
            :data="migDoc"
            auto-fit
            style="height: 300px"
          />
          <div class="chart-status-bar vd-mt-4 vd-mb-3">
            <span class="vd-text-sm vd-text-muted">i18n + theme editor:</span>
            <button
              v-for="mode in ['auto', 'light', 'dark']"
              :key="mode"
              type="button"
              class="vd-btn vd-btn-sm"
              :class="i18nTheme === mode ? 'vd-btn-primary' : 'vd-btn-outline'"
              @click="i18nTheme = mode"
            >
              {{ mode }}
            </button>
          </div>
          <div class="chart-status-bar vd-mb-3">
            <button
              type="button"
              class="vd-btn vd-btn-outline vd-btn-sm"
              @click="i18nEditor?.getInstance()?.fitView()"
            >
              Fit view
            </button>
            <span class="status-chip"
              >default keys: {{ defaultLabelKeys.join(", ") }} …</span
            >
          </div>
          <VdFlowchart
            ref="i18nEditor"
            :data="i18nDoc"
            :labels="deLabels"
            :theme="i18nTheme"
            auto-fit
            style="height: 300px"
          />
          <DocCodeSnippet :js="migrateSnippet" class="vd-mt-4" />
          <DocCodeSnippet :vue="i18nSnippet" class="vd-mt-4" />
        </div>
      </div>
    </div>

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
        <h4>Install</h4>
        <DocCodeSnippet :shell="installShell" />

        <h4 class="vd-mt-6">Usage</h4>
        <DocCodeSnippet :vue="vue3Usage" :default-open="true" />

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

        <h4 class="vd-mt-6">Ports</h4>
        <p>
          Edges attach on the four cardinal ports by default:
          <code>top</code>, <code>right</code>, <code>bottom</code>, and
          <code>left</code>. When a port is omitted, <code>from</code> falls
          back to <code>right</code> and <code>to</code> falls back to
          <code>left</code>, unless <code>autoPort</code> aims each end at the
          other node.
        </p>
        <p>
          v2 (ports v2): a node type's port list may use named entries
          <code>{ id, side, label?, maxConnections? }</code> instead of bare
          sides, and a node's own <code>ports</code> overrides the type list per
          instance. Labeled ports render their label next to the handle.
          <code>maxConnections</code> is enforced by <code>addEdge</code>/<code
            >updateEdge</code
          >
          — a rejected connection emits <code>connect</code> with
          <code>{ error: 'port-full', edge: null }</code> — and the
          <code>:can-connect</code> option can veto any pair (<code
            >{ error: 'forbidden' }</code
          >). <code>edge.points</code> are draggable waypoints shown on a
          selected edge; every route passes through them.
        </p>

        <h4 class="vd-mt-6">Keyboard shortcuts</h4>
        <p>
          With the canvas focused and the default
          <code>keyboard-shortcuts="mindmap"</code>. Home, End, and
          Cmd/Ctrl+C/X/V work in <code>basic</code> as well. Copy, cut, and
          paste are ignored while a field is being edited.
        </p>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Keys</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in shortcuts" :key="row[0]">
                <td>
                  <kbd>{{ row[0] }}</kbd>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="vd-text-sm vd-text-muted">
          A node and its connection undo as one step, and naming a node you just
          added joins that step. Use
          <code>keyboard-shortcuts="basic"</code> when Tab must always move
          focus: Enter or F2 then edits a label and Ctrl/Cmd+Enter saves it.
        </p>

        <h4 class="vd-mt-6">Accessibility</h4>
        <p>
          The canvas is a keyboard surface (<code>tabindex="0"</code>). Arrow
          keys, Home, and End move the selection when the canvas itself is
          focused. Graph outline lists nodes and connections behind labelled
          Edit and Connect controls. Press <kbd>?</kbd> for the shortcut dialog.
          The minimap is pointer-only (click and drag) and
          <code>aria-hidden</code>, so it is not a keyboard or screen-reader
          control; use the canvas keys and Graph outline instead. These notes
          describe the controls that ship. They are not a WCAG conformance
          claim.
        </p>

        <h4 class="vd-mt-6">Node Types</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Type</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in nodeTypes" :key="row[0]">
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

        <h4 class="vd-mt-6">Exposed methods (template ref)</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th>Method</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in methods" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Plugin API</h4>
        <div class="vd-table-responsive vd-mb-6">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 320px">Function / hook</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pluginApi" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Entry points</h4>
        <div class="vd-table-responsive vd-mb-6">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 320px">Import</th>
                <th>What it gives you</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in subpathsTable" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">
          Document format {{ FLOWCHART_DOCUMENT_VERSION }} &amp; migrations
        </h4>
        <div class="vd-table-responsive vd-mb-6">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 260px">Field / rule</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in docFormatTable" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Measured performance (e2e budgets)</h4>
        <p class="vd-text-sm vd-text-muted">
          Mac mini (Apple M4, macOS 27), Chromium 1280×720, five trials, median
          of in-page <code>performance.now()</code>; budgets enforced in
          <code>tests/e2e/perf.spec.ts</code> inside the package's
          <code>release:check</code>.
        </p>
        <div class="vd-table-responsive vd-mb-6">
          <table class="vd-table vd-table-striped">
            <thead>
              <tr>
                <th style="width: 260px">Scenario</th>
                <th>Measured (budget)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in flowPerfTable" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 class="vd-mt-6">Clipboard MIME</h4>
        <p>
          Copy/paste use the system clipboard under
          <code>{{ FLOWCHART_CLIPBOARD_MIME }}</code> when available (internal
          clipboard otherwise). Default chrome strings live in
          <code>FLOWCHART_DEFAULT_LABELS</code> and are overridable per editor
          via <code>:labels</code>.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.flowchart-stage-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.flowchart-stage-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.flowchart-scale {
  color: var(--vd-text-secondary);
  font-size: 0.875rem;
}

.flowchart-scale output {
  font-variant-numeric: tabular-nums;
}

.flowchart-demo-stylebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
  margin-bottom: 0.85rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--vd-border-color);
  border-radius: 8px;
  background: var(--vd-bg-secondary);
}

.flowchart-stylebar-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.flowchart-stylebar-label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--vd-text-secondary);
  margin-right: 0.25rem;
}

.flowchart-stylebar-swatches {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.flowchart-demo-swatch {
  appearance: none;
  width: 1.45rem;
  height: 1.45rem;
  padding: 0;
  border: 2px solid var(--vd-border-color);
  border-radius: 6px;
  cursor: pointer;
  transition:
    transform 120ms ease,
    box-shadow 120ms ease;
}

.flowchart-demo-swatch:hover {
  transform: scale(1.1);
}

.flowchart-demo-swatch.is-active {
  box-shadow:
    0 0 0 2px var(--vd-bg-primary),
    0 0 0 4px var(--vd-color-primary);
}

.flowchart-stylebar-status {
  font-size: 0.78rem;
  color: var(--vd-text-muted);
  margin-left: 0.35rem;
}

.flowchart-main-editor {
  height: 560px;
}

@media (max-width: 840px) {
  .flowchart-main-editor {
    height: 780px;
  }
}

/* Flex-grow instead of height: 100% so the shell stays inside the padded
   body and the bottom border remains visible. */
.flowchart-stage.is-fullscreen .flowchart-stage-body {
  display: flex;
  flex-direction: column;
}

.flowchart-stage.is-fullscreen .flowchart-stage-body :deep(.vd-flowchart-host) {
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
  height: auto;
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

.lab-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.interop-grid {
  display: grid;
  grid-template-columns: minmax(240px, 340px) 1fr;
  gap: 1rem;
  align-items: start;
}

@media (max-width: 900px) {
  .interop-grid {
    grid-template-columns: 1fr;
  }
}

.interop-textarea {
  width: 100%;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--vd-border-color);
  border-radius: 8px;
  background: var(--vd-bg-primary);
  color: var(--vd-text-primary);
  font-family: var(--vd-font-mono, monospace);
  font-size: 0.78rem;
  line-height: 1.45;
  resize: vertical;
}

.perf-stats {
  margin: 0 0 0.85rem;
  padding-left: 1.1rem;
  font-size: 0.8125rem;
  color: var(--vd-text-muted);
}

.perf-stats li + li {
  margin-top: 0.25rem;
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
</style>
