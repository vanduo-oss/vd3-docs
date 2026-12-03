<script setup lang="ts">
import { VdAvatar } from "@vanduo-oss/vd3";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";

const vue3Usage = `<script setup lang="ts">
import { VdAvatar } from "@vanduo-oss/vd3";
<\/script>

<template>
  <VdAvatar initials="AL" />
  <VdAvatar src="/ada.jpg" alt="Ada Lovelace" size="lg" status="online" />
  <VdAvatar initials="JS" variant="success" shape="rounded" />
  <VdAvatar initials="AB" variant="danger" shape="square" size="xl" />
</template>`;

const vue3Api: [string, string][] = [
  [":src / :alt", "Image source and alt text."],
  [":initials", "Fallback initials shown when there is no image."],
  [":size", "xs | sm | md | lg | xl | 2xl (default md)."],
  [
    ":variant",
    "Initials background colour: primary | secondary | success | warning | error | danger | info (default primary).",
  ],
  [":shape", "circle | rounded | square (default circle)."],
  [":status", "online | offline | away | busy — renders a presence dot."],
];

const apiRows: [string, string, string][] = [
  [
    ".vd-avatar",
    "Base component class required for all VD3 UI avatars.",
    "Component",
  ],
  [
    ".vd-avatar-[size]",
    "Size modifier class (e.g., -xs, -sm, -lg, -xl, -2xl). Defaults to medium if omitted.",
    "Modifier",
  ],
  [
    ".vd-avatar-status-[status]",
    "Adds a status indicator badge (e.g., -online, -offline, -busy, -away).",
    "Modifier",
  ],
  [
    ".vd-avatar-group",
    "Wrapper class for grouping multiple avatars together with overlapping margins.",
    "Layout",
  ],
];
</script>

<template>
  <section id="avatars">
    <h5 class="demo-title"><i class="ph ph-user-circle"></i>Avatars</h5>
    <p class="vd-mb-8">
      Represent a user or entity with an image, initials, or icon across a range
      of sizes and shapes, and combine several into a stacked group.
    </p>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Avatar Sizes</h6></div>
          <div class="vd-card-body">
            <VdAvatar initials="XS" size="xs" variant="primary" />
            <VdAvatar initials="SM" size="sm" variant="secondary" />
            <VdAvatar initials="MD" variant="success" />
            <VdAvatar initials="LG" size="lg" variant="warning" />
            <VdAvatar initials="XL" size="xl" variant="danger" />
            <VdAvatar initials="2XL" size="2xl" variant="info" />
          </div>
        </div>
      </div>

      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Avatar with Status</h6></div>
          <div class="vd-card-body">
            <VdAvatar
              initials="JD"
              size="lg"
              variant="primary"
              status="online"
            />
            <VdAvatar
              initials="AB"
              size="lg"
              variant="secondary"
              status="offline"
            />
            <VdAvatar initials="CD" size="lg" variant="success" status="busy" />
            <VdAvatar initials="EF" size="lg" variant="warning" status="away" />
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Avatar Group</h6></div>
          <div class="vd-card-body">
            <div class="vd-avatar-group">
              <VdAvatar initials="A" variant="primary" />
              <VdAvatar initials="B" variant="success" />
              <VdAvatar initials="C" variant="warning" />
              <VdAvatar initials="D" variant="danger" />
              <VdAvatar initials="+5" variant="info" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="vd-row">
      <div class="vd-col-12">
        <div class="vd-card vd-card-glow demo-card">
          <div class="vd-card-header"><h6>Usage</h6></div>
          <div class="vd-card-body">
            <DocCodeSnippet :vue="vue3Usage" :default-open="true" />
          </div>
        </div>
      </div>
    </div>

    <div id="api" class="vd-card vd-card-glow demo-card vd-mt-6">
      <div class="vd-card-header">
        <h6>
          <i
            class="ph ph-list-dashes mr-2"
            style="color: var(--vd-color-primary)"
          ></i
          >API Reference
        </h6>
      </div>
      <div class="vd-card-body">
        <h4>CSS Classes</h4>
        <div class="vd-table-responsive vd-mb-6">
          <table class="vd-table vd-table-hover">
            <thead>
              <tr>
                <th style="width: 25%">Class Name</th>
                <th style="width: 55%">Description</th>
                <th style="width: 20%">Type</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in apiRows" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
                <td>{{ row[2] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4>Component API (Vue 3)</h4>
        <div class="vd-table-responsive">
          <table class="vd-table vd-table-hover">
            <thead>
              <tr>
                <th style="width: 25%">Prop</th>
                <th style="width: 75%">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in vue3Api" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="vd-card vd-card-glow demo-card vd-mt-6">
      <div class="vd-card-header">
        <h6>
          <i
            class="ph ph-wheelchair mr-2"
            style="color: var(--vd-color-primary)"
          ></i
          >Accessibility
        </h6>
      </div>
      <div class="vd-card-body">
        <ul>
          <li>
            Always pass a descriptive <code>:alt</code> when using
            <code>:src</code> so screen readers announce the person or entity
            represented by the image.
          </li>
          <li>
            When rendering initials without an image,
            <code>VdAvatar</code> exposes <code>role="img"</code> and uses
            <code>:alt</code> (falling back to <code>:initials</code>) as its
            <code>aria-label</code>.
          </li>
          <li>
            Presence status dots (<code>online</code>, <code>offline</code>,
            <code>busy</code>, <code>away</code>) are visual indicators; convey
            critical availability state in adjacent text or an accessible label.
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
