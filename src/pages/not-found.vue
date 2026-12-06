<template>
  <section
    id="not-found"
    class="vd-stack vd-center vd-p-6"
    data-gap="lg"
    style="min-height: 50vh; text-align: center"
  >
    <p
      class="vd-text-muted"
      style="font-size: 5rem; font-weight: 700; line-height: 1; margin: 0"
      aria-hidden="true"
    >
      404
    </p>
    <h1 style="margin: 0">Page not found</h1>
    <p class="vd-muted" style="max-width: 32rem">
      That URL doesn't exist on vd3.vanduo.dev. Try the docs, search, or head
      back home.
    </p>
    <div class="vd-d-flex vd-gap-3 vd-flex-wrap justify-center vd-mt-4">
      <RouterLink to="/" class="vd-btn vd-btn-primary">
        <VdIcon name="house" /> Home
      </RouterLink>
      <RouterLink to="/guides/getting-started" class="vd-btn vd-btn-outline">
        <VdIcon name="rocket" /> Getting Started
      </RouterLink>
      <RouterLink to="/docs-landing" class="vd-btn vd-btn-outline">
        <VdIcon name="book" /> Documentation
      </RouterLink>
    </div>
    <p class="vd-text-sm vd-text-muted vd-mt-6">
      Use the search icon in the navbar to find a page.
    </p>
  </section>
</template>
