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
import SunsetBanner from "./components/SunsetBanner.vue";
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

/** Landing pages that render the notice under their own hero set this meta. */
const pagePlacesSunsetBanner = computed(
  () => route.meta.sunsetBanner === "hero",
);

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
        <SunsetBanner class="sunset-banner-column" />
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
    <template v-else>
      <div
        v-if="!pagePlacesSunsetBanner"
        class="vd-container-responsive sunset-banner-wrap"
      >
        <SunsetBanner />
      </div>
      <slot>
        <RouterView />
      </slot>
    </template>
  </main>

  <GlobalSearchModal />
  <VdToastContainer />
  <AgentationToolbar :key="route.fullPath" />
</template>

<style scoped>
.sunset-banner-wrap {
  margin-bottom: 1rem;
}

.sunset-banner-column {
  margin-bottom: 0.75rem;
}
</style>
