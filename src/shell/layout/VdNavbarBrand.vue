<script setup lang="ts">
import { docsConfig } from "@/docs.config";

interface Props {
  brand?: string;
  href?: string;
}

withDefaults(defineProps<Props>(), {
  brand: () => docsConfig.site.name,
  href: "/",
});
</script>

<template>
  <a class="vd-navbar-brand" :href="href">
    <span class="vd-navbar-brand-mark" aria-hidden="true">{{
      brand.charAt(0).toUpperCase() || "D"
    }}</span>
    <span class="vd-navbar-brand-name">{{ brand }}</span>
  </a>
</template>
