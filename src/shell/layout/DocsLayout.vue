<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { docsConfig } from "@/docs.config";
import { resolveSidebarMode } from "../sidebarModes";
import DocPageActions from "../components/DocPageActions.vue";
import SunsetBanner from "../components/SunsetBanner.vue";
import VdSidebar from "./VdSidebar.vue";

const route = useRoute();
const docTab = computed(
  () => resolveSidebarMode(route.path, docsConfig.sidebar?.modes)?.id ?? "docs",
);
</script>

<template>
  <div id="docs-view" class="is-active" :data-doc-tab="docTab">
    <div class="vd-container-responsive">
      <div class="vd-row">
        <aside
          class="vd-col-12 vd-col-lg-2 doc-sidebar"
          aria-label="Docs navigation"
        >
          <VdSidebar />
        </aside>
        <div class="vd-col-12 vd-col-lg-10 docs-main-column">
          <SunsetBanner class="docs-column-sunset" />
          <div class="doc-content">
            <div class="doc-content-toolbar">
              <DocPageActions />
            </div>
            <slot />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.docs-main-column {
  min-width: 0;
}

.docs-column-sunset {
  margin-bottom: 0.75rem;
}
</style>
