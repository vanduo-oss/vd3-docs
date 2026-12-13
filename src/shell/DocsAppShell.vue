<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import { useHead } from "@unhead/vue";
import { VdIcon, VdToastContainer } from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import VdSiteDock from "./layout/VdSiteDock.vue";
import DocsLayout from "./layout/DocsLayout.vue";
import NavigationStatus from "./layout/NavigationStatus.vue";
import GlobalSearchModal from "./overlays/GlobalSearchModal.vue";
import AgentationToolbar from "./components/AgentationToolbar.vue";
import DocPageActions from "./components/DocPageActions.vue";
import { useThemeStore } from "./stores/theme";
import { useSearchStore } from "./stores/search";
import { useNavigation } from "./navigation";
import { useNavParent } from "./composables/useNavParent";
import { docsDocumentTitle } from "./lib/document-title";

const route = useRoute();
const theme = useThemeStore();
const search = useSearchStore();
const { pending } = useNavigation();
const navParent = useNavParent();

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
const markdownUrl = computed(() =>
  route.path === "/" ? `${baseUrl}/index.md` : `${baseUrl}${route.path}.md`,
);

useHead({
  title: pageTitle,
  link: [
    { rel: "canonical", href: canonical },
    { rel: "alternate", type: "text/markdown", href: markdownUrl },
  ],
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

  <div class="sunset-banner" role="status">
    <p>
      🌅
      <strong
        >vd3 is in its final maintenance period and will be archived on 31
        January 2027.</strong
      >
      vanduo-oss cannot continue maintaining it due to lack of time resources —
      no new features, critical fixes only. Takeover inquiries: see the
      <a href="https://github.com/vanduo-oss/vd3/issues/44"
        >pinned issue on GitHub</a
      >.
    </p>
  </div>

  <VdSiteDock />
  <NavigationStatus />

  <main id="main-content" :aria-busy="pending ? 'true' : undefined">
    <DocsLayout v-if="route.meta.layout === 'docs'">
      <slot>
        <RouterView />
      </slot>
    </DocsLayout>
    <div
      v-else-if="route.meta.layout === 'child'"
      id="docs-view"
      class="is-active is-child-page"
    >
      <div class="vd-container-responsive">
        <div class="doc-content">
          <div class="doc-child-header">
            <RouterLink
              v-if="navParent"
              :to="navParent.route"
              class="doc-back-link"
            >
              <VdIcon name="arrow-left" size="sm" />
              <span>{{ navParent.title }}</span>
            </RouterLink>
          </div>
          <div class="doc-content-toolbar">
            <DocPageActions />
          </div>
          <slot>
            <RouterView />
          </slot>
        </div>
      </div>
    </div>
    <slot v-else>
      <RouterView />
    </slot>
  </main>

  <GlobalSearchModal />
  <VdToastContainer />
  <AgentationToolbar :key="route.fullPath" />
</template>

<style scoped>
.sunset-banner {
  background: var(--vd-bg-secondary, #f5f5f5);
  border-bottom: 1px solid var(--vd-border-color, #ddd);
  padding: 0.5rem 1rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: 1.45;
}
.sunset-banner p {
  margin: 0;
}
.sunset-banner a {
  text-decoration: underline;
}
</style>
