<script setup lang="ts">
import { ref } from "vue";
import {
  VdChat,
  VdChatMessages,
  VdChatPrompt,
  VdEmptyState,
  useChat,
  type ChatMessage,
} from "@vanduo-oss/vd3";
import { createElizaTransport } from "@/lib/eliza";

interface Props {
  height?: string;
  title?: string;
  seed?: number;
}

const props = withDefaults(defineProps<Props>(), {
  height: "420px",
  title: "ELIZA demo bot",
  seed: 42,
});

const draft = ref("");
const chat = useChat({ transport: createElizaTransport({ seed: props.seed }) });

const onSubmit = ({ text }: { text: string }): void => {
  if (chat.status.value === "streaming" || chat.status.value === "submitted") {
    chat.stop();
  }
  void chat.send(text);
};

const assistantActions = [
  {
    label: "Retry",
    icon: "arrow-counter-clockwise",
    onClick: (_m: ChatMessage) => void chat.regenerate(),
  },
];
</script>

<template>
  <VdChat :style="{ height }">
    <template #header>{{ title }}</template>
    <VdChatMessages
      :messages="chat.messages.value"
      :status="chat.status.value"
      :assistant="{ avatar: { icon: 'robot' }, actions: assistantActions }"
      :user="{ avatar: { icon: 'user' } }"
    >
      <template #empty>
        <VdEmptyState
          icon="robot"
          title="Say hi"
          description="ELIZA answers with 1966-style reflections."
        />
      </template>
    </VdChatMessages>
    <template #prompt>
      <VdChatPrompt
        v-model="draft"
        :status="chat.status.value"
        placeholder="Type a message…"
        @submit="onSubmit"
        @stop="chat.stop()"
        @reload="chat.regenerate()"
      />
    </template>
  </VdChat>
</template>
