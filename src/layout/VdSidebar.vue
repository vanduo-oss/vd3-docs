<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { nav, type NavSection } from "@/nav";
import { VdSpinner } from "@vanduo-oss/vd3";
import { useNavigation } from "@/navigation";

const route = useRoute();
const { pending, prefetch } = useNavigation();

interface Group {
  title: string;
  sections: NavSection[];
}

const allGroups = computed<Group[]>(() => {
  const groups: Group[] = [];
  for (const tab of nav.tabs) {
    for (const category of tab.categories) {
      groups.push({ title: category.title, sections: category.sections });
    }
  }
  return groups;
});

const componentGroups = computed(() =>
  allGroups.value.filter((g) => g.title !== "Guides"),
);
const guideGroups = computed(() =>
  allGroups.value.filter((g) => g.title === "Guides"),
);

const isGuideRoute = (path: string): boolean => path.startsWith("/guides/");
const mode = ref<"components" | "guides">(
  isGuideRoute(route.path) ? "guides" : "components",
);
watch(
  () => route.path,
  (path) => {
    mode.value = isGuideRoute(path) ? "guides" : "components";
  },
);
const toggleMode = (): void => {
  mode.value = mode.value === "components" ? "guides" : "components";
};

const current = computed(() =>
  mode.value === "components"
    ? { icon: "ph-cube", label: "Components" }
    : { icon: "ph-compass", label: "Guides" },
);
const next = computed(() =>
  mode.value === "components"
    ? { icon: "ph-compass", label: "Guides" }
    : { icon: "ph-cube", label: "Components" },
);

const groups = computed(() =>
  mode.value === "guides" ? guideGroups.value : componentGroups.value,
);

const filter = ref("");
const matches = (s: NavSection): boolean => {
  const q = filter.value.trim().toLowerCase();
  if (q.length === 0) return true;
  return (
    s.title.toLowerCase().includes(q) ||
    s.keywords.some((k) => k.toLowerCase().includes(q))
  );
};
const visibleGroups = computed(() =>
  groups.value
    .map((g) => ({ title: g.title, sections: g.sections.filter(matches) }))
    .filter((g) => g.sections.length > 0),
);

const tocOpen = ref(false);
</script>

<template>
  <div class="doc-water-toggle-wrapper" aria-label="Docs mode switch">
    <button
      type="button"
      class="vd-morph doc-water-toggle"
      :aria-pressed="mode === 'guides'"
      :aria-label="`${current.label}. Switch to ${next.label}`"
      @click="toggleMode"
    >
      <span class="vd-morph-content vd-morph-current" aria-hidden="true">
        <i class="doc-water-icon ph" :class="current.icon"></i>
        <span class="doc-water-label">{{ current.label }}</span>
      </span>
      <span class="vd-morph-content vd-morph-next" aria-hidden="true">
        <i class="doc-water-icon ph" :class="next.icon"></i>
        <span class="doc-water-label">{{ next.label }}</span>
      </span>
    </button>
  </div>

  <div class="doc-sidebar-filter">
    <i
      class="ph-bold ph-funnel-simple doc-sidebar-filter-icon"
      aria-hidden="true"
    ></i>
    <input
      v-model="filter"
      type="search"
      class="doc-sidebar-filter-input"
      placeholder="Filter…"
      autocomplete="off"
      aria-label="Filter navigation items"
    />
  </div>

  <button
    type="button"
    class="doc-sidebar-toggle"
    aria-label="Toggle navigation"
    aria-controls="doc-sidebar-nav"
    :aria-expanded="tocOpen"
    @click="tocOpen = !tocOpen"
  >
    Table of Contents
  </button>

  <nav
    id="doc-sidebar-nav"
    class="doc-nav"
    aria-label="Docs sections"
    :class="{ 'is-open': tocOpen }"
  >
    <ul class="doc-nav-list">
      <template v-for="group in visibleGroups" :key="group.title">
        <li class="doc-nav-section">{{ group.title }}</li>
        <li v-for="section in group.sections" :key="section.id">
          <RouterLink
            :to="section.route"
            class="doc-nav-link"
            :class="{ active: route.path === section.route }"
            :data-section="section.id"
            :data-pending="pending?.path === section.route || undefined"
            @mouseenter="prefetch(section.route)"
            @focus="prefetch(section.route)"
            @click="tocOpen = false"
          >
            <i :class="`ph-bold ph-${section.icon ?? 'circle'} mr-2`"></i>
            <span class="doc-nav-link-text">{{ section.title }}</span>
            <VdSpinner
              v-if="pending?.path === section.route"
              size="sm"
              class="doc-nav-pending"
              aria-hidden="true"
            />
          </RouterLink>
        </li>
      </template>
    </ul>
  </nav>
</template>
