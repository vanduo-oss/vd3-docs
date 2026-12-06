<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  VdChat,
  VdChatMessages,
  VdChatPrompt,
  VdEmptyState,
  VdIcon,
  chatText,
  useChat,
  useToast,
  type ChatMessage,
} from "@vanduo-oss/vd3";
import { ELIZA_DEMO_SCRIPT, createElizaTransport } from "@/lib/eliza";

interface Props {
  /** Scripted user turns the demo plays by itself. */
  script?: string[];
  /** Start playing automatically on mount (default true). */
  autoplay?: boolean;
  /** Fixed height of the chat shell, e.g. "520px". */
  height?: string;
}

const props = withDefaults(defineProps<Props>(), {
  script: () => ELIZA_DEMO_SCRIPT,
  autoplay: true,
  height: "520px",
});

const toast = useToast();

const chat = useChat({
  transport: createElizaTransport({ seed: 7 }),
});

const draft = ref("");
const playing = ref(false);
const speed = ref(1);
const scriptIndex = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

const pauseMs = () => 900 / speed.value;

const clearTimer = (): void => {
  if (timer) clearTimeout(timer);
  timer = undefined;
};

const scheduleNext = (): void => {
  clearTimer();
  if (!playing.value) return;
  if (scriptIndex.value >= props.script.length) {
    playing.value = false;
    return;
  }
  timer = setTimeout(() => {
    void nextScriptLine();
  }, pauseMs());
};

const nextScriptLine = async (): Promise<void> => {
  if (scriptIndex.value >= props.script.length) {
    playing.value = false;
    return;
  }
  const line = props.script[scriptIndex.value];
  scriptIndex.value += 1;
  await chat.send(line);
  // when the reply finished, schedule the next scripted line
  scheduleNext();
};

// Follow the state machine: whenever a reply completes, advance the script.
watch(
  () => chat.status.value,
  (status) => {
    if (status === "ready" && playing.value) scheduleNext();
  },
);

const play = (): void => {
  if (playing.value) return;
  playing.value = true;
  if (scriptIndex.value >= props.script.length) {
    // script exhausted — restart from the top
    void restart();
    return;
  }
  scheduleNext();
};

const pause = (): void => {
  playing.value = false;
  clearTimer();
};

const restart = async (): Promise<void> => {
  clearTimer();
  chat.stop();
  chat.clear();
  scriptIndex.value = 0;
  playing.value = true;
  await nextScriptLine();
};

const onSubmit = ({ text }: { text: string }): void => {
  // user interaction pauses the self-playing demo
  pause();
  if (chat.status.value === "streaming" || chat.status.value === "submitted") {
    chat.stop();
  }
  void chat.send(text);
};

const copyMessage = (message: ChatMessage): void => {
  const text = chatText(message);
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(text).then(
      () => toast.success("Copied to clipboard"),
      () => toast.error("Copy failed"),
    );
  }
};

const assistantActions = [
  { label: "Copy", icon: "copy", onClick: (m: ChatMessage) => copyMessage(m) },
  {
    label: "Retry",
    icon: "arrow-counter-clockwise",
    onClick: () => void chat.regenerate(),
  },
];

onMounted(() => {
  if (props.autoplay) void play();
});

onBeforeUnmount(() => {
  clearTimer();
  chat.stop();
});
</script>

<template>
  <VdChat class="chat-eliza-demo" :style="{ height }">
    <template #header>
      <div class="chat-eliza-demo-bar">
        <span class="chat-eliza-demo-title">
          <VdIcon name="robot" />
          ELIZA demo bot
          <span
            class="vd-badge vd-badge-success"
            :class="{ 'vd-badge-outline': !playing }"
          >
            {{ playing ? "auto-playing" : "paused" }}
          </span>
        </span>
        <span class="chat-eliza-demo-controls">
          <label class="chat-eliza-demo-speed">
            <span class="vd-visually-hidden">Demo speed</span>
            <select v-model.number="speed" aria-label="Demo speed">
              <option :value="0.5">0.5×</option>
              <option :value="1">1×</option>
              <option :value="2">2×</option>
            </select>
          </label>
          <button
            v-if="!playing"
            type="button"
            class="vd-btn vd-btn-outline vd-btn-sm"
            aria-label="Play demo"
            title="Play demo"
            @click="play"
          >
            <VdIcon name="play" size="sm" /> Play
          </button>
          <button
            v-else
            type="button"
            class="vd-btn vd-btn-outline vd-btn-sm"
            aria-label="Pause demo"
            title="Pause demo"
            @click="pause"
          >
            <VdIcon name="pause" size="sm" /> Pause
          </button>
          <button
            type="button"
            class="vd-btn vd-btn-outline vd-btn-sm"
            aria-label="Restart demo"
            title="Restart demo"
            @click="restart"
          >
            <VdIcon name="arrow-counter-clockwise" size="sm" /> Restart
          </button>
        </span>
      </div>
    </template>

    <VdChatMessages
      :messages="chat.messages.value"
      :status="chat.status.value"
      :assistant="{ avatar: { icon: 'robot' }, actions: assistantActions }"
      :user="{ avatar: { icon: 'user' } }"
    >
      <template #empty>
        <VdEmptyState
          icon="robot"
          title="The demo bot is listening"
          description="Press Play to watch a scripted conversation, or just type below — ELIZA will answer."
        />
      </template>
    </VdChatMessages>

    <template #prompt>
      <VdChatPrompt
        v-model="draft"
        :status="chat.status.value"
        placeholder="Talk to ELIZA… (typing pauses the demo)"
        @submit="onSubmit"
        @stop="chat.stop()"
        @reload="chat.regenerate()"
      />
    </template>
  </VdChat>
</template>

<style scoped>
.chat-eliza-demo-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.chat-eliza-demo-title {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.chat-eliza-demo-controls {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.chat-eliza-demo-speed select {
  font: inherit;
  font-size: var(--vd-font-size-sm);
  padding: 0.125rem 0.375rem;
  border: 1px solid var(--vd-border-color);
  border-radius: var(--vd-border-radius);
  background: var(--vd-card-bg);
  color: var(--vd-text-primary);
}
</style>
