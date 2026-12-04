<script setup lang="ts">
import { VdChart } from "@vanduo-oss/vd3-charts";

const donutData = [
  { channel: "Direct", revenue: 4200 },
  { channel: "Referral", revenue: 3100 },
  { channel: "Social", revenue: 2400 },
  { channel: "Email", revenue: 1800 },
];
</script>

<template>
  <div class="cbun-charts-wrap">
    <div class="cbun-charts-header">Revenue mix</div>
    <VdChart
      type="donut"
      :data="donutData"
      label="channel"
      value="revenue"
      aria-label="Revenue mix"
      :height="340"
    />
  </div>
</template>

<style scoped>
.cbun-charts-wrap {
  border: 1px solid var(--vd-border-color);
  border-radius: var(--vd-card-border-radius);
  background-color: var(--vd-card-bg);
  box-shadow: var(--vd-shadow-sm);
  overflow: hidden;
}

.cbun-charts-header {
  padding: 0.75rem 1rem 0;
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--vd-text-primary);
}
</style>
