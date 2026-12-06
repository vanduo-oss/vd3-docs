<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { useRoute } from "vue-router";
import { VdIcon } from "@vanduo-oss/vd3";
import { docsConfig } from "@/docs.config";
import { domToMarkdown } from "../lib/html-to-markdown";

const route = useRoute();
const isDev = import.meta.env.DEV;
const copied = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | undefined;

const mdPath = computed(() =>
  route.path === "/" ? "/index.md" : `${route.path}.md`,
);

const pageTitle = computed(
  () => (route.meta?.title as string | undefined) || docsConfig.site.name,
);

const pageUrl = computed(() => {
  const base = docsConfig.site.baseUrl.replace(/\/+$/, "");
  return `${base}${route.path}`;
});

async function resolveMarkdown(): Promise<string> {
  if (!isDev) {
    try {
      const res = await fetch(mdPath.value);
      if (res.ok) {
        const text = await res.text();
        if (text.trimStart().startsWith("---")) return text;
      }
    } catch {
      /* fallback to live DOM conversion */
    }
  }
  const target =
    document.querySelector(".doc-content") ?? document.querySelector("main");
  if (!target) return "";
  return domToMarkdown(target, {
    title: pageTitle.value,
    url: pageUrl.value,
    section: (route.meta?.category as string | undefined) ?? undefined,
  });
}

async function copyMarkdown(): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.clipboard) return;
  const md = await resolveMarkdown();
  if (!md) return;
  await navigator.clipboard.writeText(md);
  copied.value = true;
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    copied.value = false;
  }, 2000);
}

onBeforeUnmount(() => {
  clearTimeout(resetTimer);
});
</script>

<template>
  <div class="doc-page-actions" role="group" aria-label="Agent page actions">
    <button
      type="button"
      class="vd-btn vd-btn-outline vd-btn-sm doc-page-action-btn"
      @click="copyMarkdown"
    >
      <VdIcon :name="copied ? 'check' : 'copy'" size="sm" />
      <span>{{ copied ? "Copied" : "Copy as Markdown" }}</span>
    </button>
    <a
      v-if="!isDev"
      :href="mdPath"
      target="_blank"
      rel="noopener"
      class="vd-btn vd-btn-ghost vd-btn-sm doc-page-action-btn"
    >
      <VdIcon name="file-text" size="sm" />
      <span>Open .md</span>
    </a>
  </div>
</template>
