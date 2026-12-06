<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import ChatElizaDemo from "@/components/chat/ChatElizaDemo.vue";
import MiniChat from "@/components/chat/MiniChat.vue";
import { VdChatPalette, VdIcon } from "@vanduo-oss/vd3";

const floatingOpen = ref(false);

const pageVue = `<script setup lang="ts">
import ChatElizaDemo from "@/components/chat/ChatElizaDemo.vue";
<\/script>

<template>
  <!-- self-playing demo: press Play, or type to take over -->
  <ChatElizaDemo height="560px" />
</template>`;
</script>

<template>
  <section id="interactive-chat">
    <h5 class="demo-title"><VdIcon name="robot" />Interactive AI Chat</h5>
    <p class="vd-mb-8">
      The vd3 chat family playing by itself. Press <strong>Play</strong> to run
      the scripted ELIZA conversation, or type your own message to take over.
      Open the floating window to try the draggable, resizable chat palette.
    </p>

    <div class="vd-row">
      <div class="vd-col-12 vd-col-lg-8">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Self-playing ELIZA demo</h6></div>
          <div class="vd-card-body">
            <ChatElizaDemo height="560px" />
            <DocCodeSnippet :vue="pageVue" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-lg-4">
        <div class="vd-card demo-card vd-mb-6">
          <div class="vd-card-header"><h6>Plain chat</h6></div>
          <div class="vd-card-body">
            <MiniChat height="420px" />
          </div>
        </div>
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Floating window palette</h6></div>
          <div class="vd-card-body">
            <p class="vd-text-muted">
              Drag the header, resize from any edge (or focus the corner handle
              and use arrow keys).
            </p>
            <button
              type="button"
              class="vd-btn vd-btn-outline"
              @click="floatingOpen = true"
            >
              <VdIcon name="arrows-out-cardinal" size="sm" /> Open floating chat
            </button>
            <VdChatPalette
              v-model:open="floatingOpen"
              variant="floating"
              title="Floating chat"
              persist="interactive"
              compact
            >
              <MiniChat height="400px" title="" :seed="21" />
            </VdChatPalette>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
