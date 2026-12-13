<template>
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
</template>

<style scoped>
.sunset-banner {
  position: relative;
  z-index: 1;
  background-color: var(--vd-bg-secondary, #f5f5f5);
  color: var(--vd-text-primary, inherit);
  border: 1px solid var(--vd-border-color, #ddd);
  border-radius: 12px;
  padding: 0.75rem 1rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: 1.45;
}

.sunset-banner p {
  margin: 0;
}

.sunset-banner a {
  color: inherit;
  text-decoration: underline;
}
</style>
