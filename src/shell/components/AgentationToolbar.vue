<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import type { Root } from "react-dom/client";

/**
 * Dev-only Agentation toolbar: mounts the official <Agentation/> React
 * component (npm `agentation`) into document.body so annotations made on
 * the locally served docs sync to the agentation-mcp server on :4747.
 * Only activates on localhost preview/dev ports, never on production hosts
 * or in tests (jsdom runs on :3000).
 */
// Same-origin path proxied to the agentation-mcp server by vite.config.ts
// (server.proxy / preview.proxy), so no cross-origin request is made.
const AGENTATION_ENDPOINT = "/agentation";
const LOCAL_PORTS = new Set(["5173", "8787", "8788"]);

let host: HTMLDivElement | null = null;
let root: Root | null = null;

const shouldMount = (): boolean =>
  typeof location !== "undefined" &&
  typeof navigator !== "undefined" &&
  !navigator.webdriver &&
  (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
  LOCAL_PORTS.has(location.port);

onMounted(async () => {
  if (!shouldMount()) return;
  const [{ createElement }, { createRoot }, { Agentation }] = await Promise.all(
    [import("react"), import("react-dom/client"), import("agentation")],
  );
  host = document.createElement("div");
  host.id = "agentation-root";
  document.body.appendChild(host);
  root = createRoot(host);
  // Remounting per route (key in DocsAppShell) makes the toolbar follow
  // vue-router pushState navigations, which emit no popstate event.
  root.render(
    createElement(Agentation as never, { endpoint: AGENTATION_ENDPOINT }),
  );
});

onBeforeUnmount(() => {
  try {
    root?.unmount();
  } catch {
    // already unmounted
  }
  host?.remove();
  root = null;
  host = null;
});
</script>

<template>
  <!-- React root renders into document.body; this placeholder keeps the template root valid. -->
  <div hidden aria-hidden="true"></div>
</template>
