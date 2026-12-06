<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterView, useRoute } from "vue-router";
import { useHead } from "@unhead/vue";
import { VdToastContainer } from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import VdSiteDock from "./layout/VdSiteDock.vue";
import DocsLayout from "./layout/DocsLayout.vue";
import NavigationStatus from "./layout/NavigationStatus.vue";
import GlobalSearchModal from "./overlays/GlobalSearchModal.vue";
import AgentationToolbar from "./components/AgentationToolbar.vue";
import { useThemeStore } from "./stores/theme";
import { useSearchStore } from "./stores/search";
import { useNavigation } from "./navigation";
import { docsDocumentTitle } from "./lib/document-title";

const route = useRoute();
const theme = useThemeStore();
const search = useSearchStore();
const { pending } = useNavigation();

const baseUrl = docsConfig.site.baseUrl.replace(/\/+$/, "");

const pageTitle = computed(() =>
  docsDocumentTitle(route.path, route.meta?.title as string | undefined),
);

const pageDescription = computed(() => {
  const d = route.meta?.description as string | undefined;
  if (d) return d;
  const t = route.meta?.title as string | undefined;
  return t && route.path !== "/"
    ? docsConfig.site.subpageDescriptionTemplate.replace("{title}", t)
    : docsConfig.site.defaultDescription;
});

const canonical = computed(() => `${baseUrl}${route.path}`);

useHead({
  title: pageTitle,
  link: [{ rel: "canonical", href: canonical }],
  meta: [
    { name: "description", content: pageDescription },
    { property: "og:title", content: pageTitle },
    { property: "og:description", content: pageDescription },
    { property: "og:url", content: canonical },
    { name: "twitter:title", content: pageTitle },
    { name: "twitter:description", content: pageDescription },
  ],
});

onMounted(() => {
  theme.init();
  search.init();
  document.documentElement.dataset.vdHydrated = "true";
});
</script>

<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <VdSiteDock />
  <NavigationStatus />

  <main id="main-content" :aria-busy="pending ? 'true' : undefined">
    <DocsLayout v-if="route.meta.layout === 'docs'">
      <slot>
        <RouterView />
      </slot>
    </DocsLayout>
    <slot v-else>
      <RouterView />
    </slot>
  </main>

  <GlobalSearchModal />
  <VdToastContainer />
  <AgentationToolbar :key="route.fullPath" />
</template>
