<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { VdSpinner } from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import { nav } from "@/nav";
import type { NavSection } from "../types";
import { useNavigation } from "../navigation";
import { filterCategoriesForMode, resolveSidebarMode } from "../sidebarModes";

const route = useRoute();
const { pending, prefetch } = useNavigation();

interface Group {
  id: string;
  title: string;
  sections: NavSection[];
}

const allGroups = computed<Group[]>(() => {
  const groups: Group[] = [];
  for (const tab of nav.tabs) {
    for (const category of tab.categories) {
      groups.push({
        id: category.id,
        title: category.title,
        sections: category.sections,
      });
    }
  }
  return groups;
});

const modes = computed(() => docsConfig.sidebar?.modes ?? []);
const hasModeToggle = computed(() => modes.value.length === 2);

const activeModeId = ref<string>(
  resolveSidebarMode(route.path, modes.value)?.id ?? "",
);

watch(
  () => route.path,
  (path) => {
    const resolved = resolveSidebarMode(path, modes.value);
    if (resolved) activeModeId.value = resolved.id;
  },
);

const activeMode = computed(
  () =>
    modes.value.find((m) => m.id === activeModeId.value) ??
    modes.value[0] ??
    undefined,
);

const toggleMode = (): void => {
  if (modes.value.length < 2) return;
  const idx = modes.value.findIndex((m) => m.id === activeModeId.value);
  const nextMode = modes.value[(idx + 1) % modes.value.length];
  if (nextMode) activeModeId.value = nextMode.id;
};

const current = computed(
  () => activeMode.value ?? { id: "", label: "Docs", icon: "ph-book" },
);
const next = computed(() => {
  if (modes.value.length < 2) return current.value;
  const idx = modes.value.findIndex((m) => m.id === activeModeId.value);
  return modes.value[(idx + 1) % modes.value.length] ?? current.value;
});

const groups = computed(() =>
  filterCategoriesForMode(allGroups.value, activeMode.value),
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
    .map((g) => ({
      id: g.id,
      title: g.title,
      sections: g.sections.filter(matches),
    }))
    .filter((g) => g.sections.length > 0),
);

const tocOpen = ref(false);
</script>

<template>
  <div
    v-if="hasModeToggle"
    class="doc-water-toggle-wrapper"
    aria-label="Docs mode switch"
  >
    <button
      type="button"
      class="vd-morph doc-water-toggle"
      :aria-pressed="activeModeId === modes[1]?.id"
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
      <template v-for="group in visibleGroups" :key="group.id">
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
