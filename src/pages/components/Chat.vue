<script setup lang="ts">
import { ref } from "vue";
import DocCodeSnippet from "@/shell/components/DocCodeSnippet.vue";
import ChatElizaDemo from "@/components/chat/ChatElizaDemo.vue";
import MiniChat from "@/components/chat/MiniChat.vue";
import {
  VdChatAttachment,
  VdChatMessage,
  VdChatMessages,
  VdChatPalette,
  VdChatPrompt,
  VdChatPromptSubmit,
  VdChatShimmer,
  VdChatTyping,
  VdIcon,
  VdMarkdown,
  createTextMessage,
  type ChatMessage,
  type ChatStatus,
} from "@vanduo-oss/vd3";

// ── Snippets (kept as consts: a literal closing script tag in attributes breaks SFC parsing)
const demoVue = String.raw`<script setup lang="ts">
import { ref } from "vue";
import { VdChat, VdChatMessages, VdChatPrompt, useChat } from "@vanduo-oss/vd3";
import { createElizaTransport } from "@/lib/eliza"; // docs-only demo engine

const chat = useChat({ transport: createElizaTransport({ seed: 7 }) });
const draft = ref("");
// autoplay: watch chat.status and send the next scripted line when ready…
<\/script>

<template>
  <VdChat style="height: 520px">
    <template #header>ELIZA demo bot</template>
    <VdChatMessages
      :messages="chat.messages.value"
      :status="chat.status.value"
      :assistant="{ avatar: { icon: 'robot' } }"
    />
    <template #prompt>
      <VdChatPrompt
        v-model="draft"
        :status="chat.status.value"
        @submit="({ text }) => chat.send(text)"
        @stop="chat.stop()"
        @reload="chat.regenerate()"
      />
    </template>
  </VdChat>
</template>`;

const transportJs = `import { useChat } from "@vanduo-oss/vd3";

const chat = useChat({
  // transport = YOUR backend: fetch/SSE, WebSocket, on-device engine…
  transport: async (messages, ctx) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
      signal: ctx.signal,            // aborts on chat.stop()
    });
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      ctx.onDelta(dec.decode(value, { stream: true })); // stream text
      // ctx.onPart({ type: "tool", … }) for structured parts
    }
  },
});

await chat.send("Hello");   // status: submitted → streaming → ready
chat.stop();                 // abort the in-flight reply
await chat.regenerate();     // resend the last user turn`;

const messagesVue = String.raw`<VdChatMessages :messages="messages" :status="status" :assistant="{ avatar: { icon: 'robot' } }" />`;
const actionVue = String.raw`<VdChatMessage :message="m" :actions="[{ label: 'Copy', icon: 'copy', onClick: copy }]" @action="onAction" />`;
const partsVue = `// parts drive the default renderers:
// { type: 'reasoning', text, state } → VdChatReasoning
// { type: 'tool', tool, state, args, result } → VdChatTool`;
const promptVue = String.raw`<VdChatPrompt v-model="draft" :status="status" allow-attachments @submit="onSubmit" @stop="chat.stop()" />`;
const typingVue = String.raw`<VdChatTyping label="Assistant is typing" />`;
const shimmerVue = String.raw`<VdChatShimmer text="Composing answer…" />`;
const markdownVue = String.raw`<VdMarkdown :source="markdown" />`;
const attachmentVue = String.raw`<VdChatAttachment :file="{ type: 'file', name: 'spec.pdf', mediaType: 'application/pdf' }" />`;
const paletteVue = String.raw`<VdChatPalette v-model:open="open" variant="floating" title="Assistant" persist="home" compact>
  <MiniChat />
</VdChatPalette>`;

// ── Static message demos ─────────────────────────────────────────
const now = new Date(2026, 11, 6, 10, 15, 0).getTime();
const conversation: ChatMessage[] = [
  {
    ...createTextMessage(
      "user",
      "Hey! Can you show me what assistant messages look like?",
      "m1",
    ),
    createdAt: now - 60000,
  },
  {
    id: "m2",
    role: "assistant",
    createdAt: now - 55000,
    parts: [
      {
        type: "text",
        text: "Of course! I render **Markdown**, and I can be `soft`, `naked`, `outline` or `solid`.",
      },
      { type: "source", url: "https://vd3.vanduo.dev", title: "vd3 docs" },
    ],
  },
  {
    ...createTextMessage(
      "user",
      "Nice. What about long answers with code?",
      "m3",
    ),
    createdAt: now - 30000,
  },
  {
    id: "m4",
    role: "assistant",
    createdAt: now - 20000,
    parts: [
      {
        type: "text",
        text: "Fenced code is highlighted by vd3's own highlighter:\n\n```ts\nimport { VdChat } from '@vanduo-oss/vd3';\n```\n\nAnd lists, tables, quotes — all safe, escape-first Markdown.",
      },
    ],
  },
];

const reasoningMessage: ChatMessage = {
  id: "m-r",
  role: "assistant",
  createdAt: now,
  parts: [
    {
      type: "reasoning",
      text: "The user asked about streaming. I should mention **token deltas** and the `status` enum.",
      state: "done",
    },
    {
      type: "text",
      text: "Streaming replies arrive as token deltas — watch `status` go `submitted → streaming → ready`.",
    },
    {
      type: "tool",
      tool: "web_search",
      state: "output-available",
      args: { query: "vd3 chat components" },
      result: { hits: 3, top: "vd3.vanduo.dev/components/chat" },
    },
  ],
};

const variantMessages: ChatMessage[] = [
  {
    ...createTextMessage("assistant", "naked — no bubble chrome", "v1"),
    createdAt: now,
  },
  { ...createTextMessage("assistant", "soft bubble", "v2"), createdAt: now },
  { ...createTextMessage("assistant", "outline bubble", "v3"), createdAt: now },
  { ...createTextMessage("assistant", "solid bubble", "v4"), createdAt: now },
];
const variantOf = ["naked", "soft", "outline", "solid"] as const;

const actionMessage: ChatMessage = {
  ...createTextMessage(
    "assistant",
    "Hover me — the action buttons appear.",
    "a1",
  ),
  createdAt: now,
};

// ── Composer states ──────────────────────────────────────────────
const promptDraft = ref("");
const promptStatus = ref<ChatStatus>("ready");
const promptFiles = ref<File[]>([]);
const statuses: ChatStatus[] = ["ready", "submitted", "streaming", "error"];

// ── Markdown demo ────────────────────────────────────────────────
const markdownSource = `# Markdown in chat

Assistant text parts render as **Markdown** via \`VdMarkdown\` — escape-first,
so untrusted model output is safe.

- lists with **bold** and \`code\`
- [links](https://vd3.vanduo.dev) (http/https/mailto only)

\`\`\`js
const { messages, status } = useChat({ transport });
\`\`\`

| part type | component |
| --- | --- |
| \`text\` | VdMarkdown |
| \`reasoning\` | VdChatReasoning |
| \`tool\` | VdChatTool |`;

// ── Palette demos ────────────────────────────────────────────────
const modalOpen = ref(false);
const drawerOpen = ref(false);
const floatingOpen = ref(false);

// ── API tables ───────────────────────────────────────────────────
const messagesApi: [string, string, string][] = [
  ["messages", "ChatMessage[] to render (AI-SDK-aligned parts).", "[]"],
  [
    "status",
    "Drives the typing indicator: submitted shows VdChatTyping.",
    '"ready"',
  ],
  [
    "user / assistant",
    "Per-role VdChatMessage prop overrides (side, variant, avatar, actions).",
    "—",
  ],
  ["autoScroll", "Follow new content while near the bottom.", "true"],
  ["scrollThreshold", "px from bottom that still counts as at-bottom.", "80"],
  [
    "scrollButton",
    "Show the scroll-to-bottom button when scrolled up.",
    "true",
  ],
];
const messageApi: [string, string, string][] = [
  [
    "message",
    "ChatMessage { id, role, parts[], createdAt?, metadata? }.",
    "required",
  ],
  ["side", "Bubble side (default: user right, assistant left).", "by role"],
  ["variant", "naked | soft | outline | solid.", "soft/naked"],
  ["avatar", "{ src?, icon?, alt? } leading avatar.", "—"],
  [
    "actions",
    "{ label, icon?, onClick?(message) }[] action buttons; emits action.",
    "[]",
  ],
  ["compact", "Compact bubble (auto inside a compact VdChatPalette).", "false"],
];
const promptApi: [string, string, string][] = [
  ["modelValue", "Composer text (v-model).", '""'],
  ["status", "Forwarded to the default VdChatPromptSubmit.", '"ready"'],
  [
    "files",
    "Picked attachments (v-model:files), chip row in header slot.",
    "[]",
  ],
  ["allowAttachments", "Show the paperclip attach button.", "false"],
  ["maxRows", "Autogrow limit of the textarea.", "8"],
  ["submitOnEnter", "Enter submits, Shift+Enter newline.", "true"],
  ["submit / stop / reload", "Emits for the composer lifecycle.", "—"],
];
const paletteApi: [string, string, string][] = [
  ["open", "Visibility (v-model:open).", "required"],
  [
    "variant",
    "modal | drawer | floating (draggable + resizable window).",
    '"modal"',
  ],
  ["title", "Header title (floating header is the drag handle).", '"Chat"'],
  ["size", "Modal size (sm|md|lg|xl|2xl).", '"lg"'],
  ["side", "Drawer placement (drawer variant).", '"right"'],
  [
    "pos / windowSize",
    "Floating geometry (v-model:pos / v-model:windowSize).",
    "defaults",
  ],
  ["persist", "Store floating geometry under vanduo-chat-<persist>.", "—"],
  ["compact", "Compact messages inside the palette.", "false"],
  ["draggable / resizable", "Floating window gestures.", "true"],
];
const useChatApi: [string, string, string][] = [
  [
    "messages / status / error",
    "Reactive chat state (status: ready|submitted|streaming|error).",
    "—",
  ],
  [
    "send(text | { parts })",
    "Queue a user turn; resolves when its reply settles.",
    "—",
  ],
  ["stop()", "Abort the in-flight reply via the transport's AbortSignal.", "—"],
  ["regenerate()", "Resend the last user turn.", "—"],
  ["setMessages / clear / remove", "List management.", "—"],
  [
    "transport",
    "(messages, ctx) => stream via ctx.onDelta/onPart; ctx.signal aborts.",
    "required",
  ],
];
</script>

<template>
  <section id="chat">
    <h5 class="demo-title"><VdIcon name="robot" />AI Chat</h5>
    <p class="vd-mb-8">
      A complete, 100% first-party chat family — <code>useChat</code> (headless,
      transport-agnostic state over an AI-SDK-aligned <code>parts</code> model),
      <code>VdChatMessages</code> / <code>VdChatMessage</code> (auto-scroll log,
      bubbles, actions), <code>VdChatPrompt</code> /
      <code>VdChatPromptSubmit</code> (status-aware composer), streaming
      indicators, reasoning/tool parts, safe <code>VdMarkdown</code>, and
      <code>VdChatPalette</code> (modal / drawer / draggable-resizable floating
      window). Zero third-party dependencies.
    </p>

    <!-- ── Self-playing demo ─────────────────────────── -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6>Self-playing ELIZA demo</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-text-muted">
          This demo plays a scripted conversation by itself (watch the badge),
          streaming each reply word by word. Type anything to take over — the
          demo pauses and a docs-only ELIZA engine answers you.
        </p>
        <ChatElizaDemo />
        <DocCodeSnippet :vue="demoVue" />
      </div>
    </div>

    <!-- ── Messages ──────────────────────────────────── -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header"><h6>Messages &amp; auto-scroll</h6></div>
      <div class="vd-card-body">
        <p class="vd-text-muted">
          <code>VdChatMessages</code> is a <code>role="log"</code> region that
          follows streaming while you're near the bottom and offers a
          scroll-to-bottom button when you scroll up.
        </p>
        <VdChatMessages
          :messages="conversation"
          :assistant="{ avatar: { icon: 'robot' } }"
          :user="{ avatar: { icon: 'user' } }"
          style="
            height: 380px;
            border: 1px solid var(--vd-border-color);
            border-radius: var(--vd-border-radius);
          "
        />
        <DocCodeSnippet :vue="messagesVue" />
      </div>
    </div>

    <!-- ── Message variants & actions ────────────────── -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Bubble variants</h6></div>
          <div class="vd-card-body">
            <VdChatMessage
              v-for="(m, i) in variantMessages"
              :key="m.id"
              :message="m"
              :variant="variantOf[i]"
              :avatar="{ icon: 'robot' }"
            />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Actions</h6></div>
          <div class="vd-card-body">
            <VdChatMessage
              :message="actionMessage"
              :avatar="{ icon: 'robot' }"
              :actions="[
                { label: 'Copy', icon: 'copy' },
                { label: 'Retry', icon: 'arrow-counter-clockwise' },
              ]"
            />
            <DocCodeSnippet :vue="actionVue" />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Reasoning & tool ──────────────────────────── -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header"><h6>Reasoning &amp; tool parts</h6></div>
      <div class="vd-card-body">
        <VdChatMessage
          :message="reasoningMessage"
          :avatar="{ icon: 'robot' }"
        />
        <DocCodeSnippet :vue="partsVue" />
      </div>
    </div>

    <!-- ── Composer ──────────────────────────────────── -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header"><h6>Composer &amp; submit states</h6></div>
      <div class="vd-card-body">
        <div class="vd-mb-4">
          <span class="vd-mr-2">status:</span>
          <button
            v-for="s in statuses"
            :key="s"
            type="button"
            class="vd-btn vd-btn-sm"
            :class="promptStatus === s ? 'vd-btn-primary' : 'vd-btn-outline'"
            @click="promptStatus = s"
          >
            {{ s }}
          </button>
        </div>
        <VdChatPrompt
          v-model="promptDraft"
          v-model:files="promptFiles"
          :status="promptStatus"
          allow-attachments
          placeholder="Try the send / stop / retry states…"
        />
        <div class="vd-mt-3">
          <VdChatPromptSubmit :status="promptStatus" />
        </div>
        <DocCodeSnippet :vue="promptVue" />
      </div>
    </div>

    <!-- ── Streaming indicators ──────────────────────── -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Typing indicator</h6></div>
          <div class="vd-card-body">
            <VdChatTyping />
            <DocCodeSnippet :vue="typingVue" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-6">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Shimmer</h6></div>
          <div class="vd-card-body">
            <p class="vd-text-lg"><VdChatShimmer text="Composing answer…" /></p>
            <DocCodeSnippet :vue="shimmerVue" />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Markdown & attachments ────────────────────── -->
    <div class="vd-row vd-mb-6">
      <div class="vd-col-12 vd-col-md-7">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Markdown rendering</h6></div>
          <div class="vd-card-body">
            <VdMarkdown :source="markdownSource" />
            <DocCodeSnippet :vue="markdownVue" />
          </div>
        </div>
      </div>
      <div class="vd-col-12 vd-col-md-5">
        <div class="vd-card demo-card">
          <div class="vd-card-header"><h6>Attachments</h6></div>
          <div class="vd-card-body">
            <div
              class="vd-d-flex"
              style="
                flex-direction: column;
                gap: 0.5rem;
                align-items: flex-start;
              "
            >
              <VdChatAttachment
                :file="{
                  type: 'file',
                  name: 'spec.pdf',
                  mediaType: 'application/pdf',
                }"
              />
              <VdChatAttachment
                :file="{
                  type: 'file',
                  name: 'hero.png',
                  mediaType: 'image/png',
                }"
              />
              <VdChatAttachment
                name="upload.zip"
                media-type="application/zip"
                :progress="0.4"
              />
            </div>
            <DocCodeSnippet :vue="attachmentVue" />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Palette ───────────────────────────────────── -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6>Embedding: modal, drawer, floating window</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-text-muted">
          <code>VdChatPalette</code> wraps any chat in a modal, a drawer, or a
          floating window you can
          <strong>drag by the header and resize from 8 edges</strong> (the
          corner handle is keyboard-operable). Try the floating one — its
          position and size persist in localStorage.
        </p>
        <div class="vd-d-flex" style="gap: 0.5rem; flex-wrap: wrap">
          <button
            type="button"
            class="vd-btn vd-btn-primary"
            @click="modalOpen = true"
          >
            <VdIcon name="layers" size="sm" /> Modal
          </button>
          <button
            type="button"
            class="vd-btn vd-btn-outline"
            @click="drawerOpen = true"
          >
            <VdIcon name="menu" size="sm" /> Drawer
          </button>
          <button
            type="button"
            class="vd-btn vd-btn-outline"
            @click="floatingOpen = true"
          >
            <VdIcon name="arrows-out-cardinal" size="sm" /> Floating window
          </button>
        </div>

        <VdChatPalette
          v-model:open="modalOpen"
          variant="modal"
          title="Chat — modal"
          size="lg"
        >
          <MiniChat height="460px" title="" />
        </VdChatPalette>
        <VdChatPalette
          v-model:open="drawerOpen"
          variant="drawer"
          side="right"
          title="Chat — drawer"
        >
          <MiniChat height="100%" title="" />
        </VdChatPalette>
        <VdChatPalette
          v-model:open="floatingOpen"
          variant="floating"
          title="Chat — floating (drag me!)"
          persist="docs"
          compact
        >
          <MiniChat height="420px" title="" :seed="9" />
        </VdChatPalette>

        <DocCodeSnippet :vue="paletteVue" />
      </div>
    </div>

    <!-- ── useChat ───────────────────────────────────── -->
    <div class="vd-card demo-card vd-mb-6">
      <div class="vd-card-header">
        <h6>useChat — headless, transport-agnostic</h6>
      </div>
      <div class="vd-card-body">
        <p class="vd-text-muted">
          The data model mirrors the Vercel AI SDK UI messages (<code
            >{ id, role, parts[] }</code
          >
          with typed parts
          <code>text | reasoning | tool | file | source</code> and
          <code>status: ready | submitted | streaming | error</code>), so
          AI-SDK-shaped backends drop in — but vd3 never imports the SDK. Your
          <code>transport</code> streams via <code>ctx.onDelta</code> /
          <code>ctx.onPart</code>.
        </p>
        <DocCodeSnippet :js="transportJs" />
        <div class="vd-table-responsive" style="margin-top: 1rem">
          <table class="vd-table vd-table-hover">
            <thead>
              <tr>
                <th style="width: 28%">useChat API</th>
                <th style="width: 52%">Description</th>
                <th style="width: 20%">Default / Type</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in useChatApi" :key="row[0]">
                <td>
                  <code>{{ row[0] }}</code>
                </td>
                <td>{{ row[1] }}</td>
                <td>
                  <code>{{ row[2] }}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ── API tables ────────────────────────────────── -->
    <h6 class="vd-mb-3">Component API</h6>
    <div class="vd-table-responsive" style="margin-bottom: 1.5rem">
      <table class="vd-table vd-table-hover">
        <thead>
          <tr>
            <th style="width: 25%">VdChatMessages prop</th>
            <th style="width: 55%">Description</th>
            <th style="width: 20%">Default</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in messagesApi" :key="row[0]">
            <td>
              <code>{{ row[0] }}</code>
            </td>
            <td>{{ row[1] }}</td>
            <td>
              <code>{{ row[2] }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="vd-table-responsive" style="margin-bottom: 1.5rem">
      <table class="vd-table vd-table-hover">
        <thead>
          <tr>
            <th style="width: 25%">VdChatMessage prop</th>
            <th style="width: 55%">Description</th>
            <th style="width: 20%">Default</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in messageApi" :key="row[0]">
            <td>
              <code>{{ row[0] }}</code>
            </td>
            <td>{{ row[1] }}</td>
            <td>
              <code>{{ row[2] }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="vd-table-responsive" style="margin-bottom: 1.5rem">
      <table class="vd-table vd-table-hover">
        <thead>
          <tr>
            <th style="width: 25%">VdChatPrompt prop / emit</th>
            <th style="width: 55%">Description</th>
            <th style="width: 20%">Default</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in promptApi" :key="row[0]">
            <td>
              <code>{{ row[0] }}</code>
            </td>
            <td>{{ row[1] }}</td>
            <td>
              <code>{{ row[2] }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="vd-table-responsive" style="margin-bottom: 3rem">
      <table class="vd-table vd-table-hover">
        <thead>
          <tr>
            <th style="width: 25%">VdChatPalette prop</th>
            <th style="width: 55%">Description</th>
            <th style="width: 20%">Default</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in paletteApi" :key="row[0]">
            <td>
              <code>{{ row[0] }}</code>
            </td>
            <td>{{ row[1] }}</td>
            <td>
              <code>{{ row[2] }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
