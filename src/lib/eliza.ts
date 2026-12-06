/**
 * Docs-only ELIZA-style chat engine (Weizenbaum, 1966) used by the vd3 docs
 * self-playing chat demo. Lives in the docs site, NOT in @vanduo-oss/vd3.
 *
 * `createElizaTransport()` returns a `ChatTransport` for `useChat()`: it picks
 * a reply with classic keyword ranking + reflections and streams it word by
 * word so the demo shows off typing/streaming UI. A few keyword hits return
 * canned rich Markdown answers (lists, tables, code fences) to demo
 * `VdMarkdown`. Deterministic when seeded (used by e2e/unit tests).
 */

import type { ChatTransport } from "@vanduo-oss/vd3";

/** mulberry32 — tiny seeded PRNG so tests/demos can be deterministic. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ElizaRule {
  keys: string[];
  pattern: RegExp;
  responses: string[];
  /** Reflect captured groups (you→me, my→your, …). */
  reflect?: boolean;
}

const REFLECTION_MAP: Readonly<Record<string, string>> = {
  "i'm": "you are",
  i: "you",
  me: "you",
  my: "your",
  mine: "yours",
  am: "are",
  myself: "yourself",
  "you're": "I am",
  you: "me",
  your: "my",
  yours: "mine",
};

const REFLECTION_RE =
  /\b(i'm|you're|i|me|my|mine|am|myself|you|your|yours)\b/gi;

export function reflect(text: string): string {
  // Single pass: replacements are never re-scanned (no you→me→… cascades).
  return text
    .replace(REFLECTION_RE, (m) => REFLECTION_MAP[m.toLowerCase()] ?? m)
    .trim();
}

const RULES: ElizaRule[] = [
  {
    keys: ["hello", "hi", "hey", "greetings"],
    pattern: /^(hello|hi|hey|greetings)\b/i,
    responses: [
      "Hello! How are you feeling today?",
      "Hi there! What is on your mind?",
      "Hey! Tell me something interesting.",
    ],
  },
  {
    keys: ["who are you", "your name", "what are you"],
    pattern: /\b(who are you|your name|what are you)\b/i,
    responses: [
      "I am a tiny ELIZA-style demo engine running inside the vd3 docs — a pattern-matching chatbot from 1966, here to show off the chat UI.",
      "I'm the docs demo bot. I only match patterns and reflect them back — but the VdChat components around me are the real deal.",
    ],
  },
  {
    keys: ["markdown", "format", "list", "table"],
    pattern: /\b(markdown|format|table|list)\b/i,
    responses: [
      "Sure! Assistant messages render **Markdown** out of the box:\n\n- headings, lists, quotes\n- `inline code` and fences\n- tables and [links](https://vd3.vanduo.dev)\n\n| part | rendered by |\n| --- | --- |\n| text | VdMarkdown |\n| reasoning | VdChatReasoning |\n| tool | VdChatTool |",
    ],
  },
  {
    keys: ["code", "snippet", "function", "example"],
    pattern: /\b(code|snippet|function|example)\b/i,
    responses: [
      "Here is a fenced code block, highlighted by vd3's own highlighter:\n\n```ts\nimport { useChat } from '@vanduo-oss/vd3';\n\nconst chat = useChat({ transport });\nawait chat.send('hello');\n```",
      "```js\n// every chat component is pure vd3 — zero third-party deps\nconst { messages, status } = useChat({ transport: myBackend });\n```",
    ],
  },
  {
    keys: ["vd3", "vanduo"],
    pattern: /\b(vd3|vanduo)\b/i,
    responses: [
      "vd3 is a 100% first-party Vue 3 design system: 85 components, 47 composables, zero runtime dependencies beyond vue itself. This chat family is part of v2.",
    ],
  },
  {
    keys: ["sorry", "apolog"],
    pattern: /\b(sorry|apolog\w*)\b/i,
    responses: [
      "Please don't apologize.",
      "Apologies are not necessary.",
      "What feelings do you have when you apologize?",
    ],
  },
  {
    keys: ["mother", "father", "mom", "dad", "family", "parent"],
    pattern: /\b(mother|father|mom|dad|family|parent)s?\b/i,
    responses: [
      "Tell me more about your {1}.",
      "How does your {1} make you feel?",
    ],
    reflect: true,
  },
  {
    keys: ["feel", "feeling", "felt"],
    pattern: /\b(I feel|I'm feeling|I am feeling|I've been feeling)\s+(.+)/i,
    responses: [
      "Why do you feel {2}?",
      "Do you often feel {2}?",
      "What makes you feel {2}?",
    ],
    reflect: true,
  },
  {
    keys: ["sad", "happy", "angry", "anxious", "depressed", "lonely"],
    pattern: /\b(sad|happy|angry|anxious|depressed|lonely|upset|tired)\b/i,
    responses: [
      "I hear that. What do you think brings on those feelings?",
      "When did you start feeling {1}?",
    ],
    reflect: true,
  },
  {
    keys: ["think", "believe", "opinion"],
    pattern: /\b(I think|I believe)\s+(.+)/i,
    responses: ["What makes you think {2}?", "How long have you thought {2}?"],
    reflect: true,
  },
  {
    keys: ["because"],
    pattern: /\bbecause\b/i,
    responses: [
      "Is that the real reason?",
      "What other reasons might there be?",
    ],
  },
  {
    keys: ["yes", "yeah", "yep"],
    pattern: /^\s*(yes|yeah|yep)\b/i,
    responses: ["Why do you say yes?", "You seem quite sure.", "Tell me more."],
  },
  {
    keys: ["no"],
    pattern: /^\s*no\b/i,
    responses: ["Why not?", "What would it take to change your mind?"],
  },
  {
    keys: ["dream"],
    pattern: /\bdream/i,
    responses: ["What does that dream suggest to you?", "Do you dream often?"],
  },
  {
    keys: ["bye", "goodbye", "see you"],
    pattern: /\b(bye|goodbye|see you)\b/i,
    responses: ["Goodbye! It was nice talking with you.", "See you soon!"],
  },
];

const FALLBACKS = [
  "Please go on.",
  "That is interesting. Tell me more.",
  "I see. What does that suggest to you?",
  "Let's talk about that. How does it make you feel?",
  "Can you elaborate on that?",
  "Very interesting. And then?",
];

const QUESTION_RESPONSES = [
  "Why do you ask that?",
  "What do you think yourself?",
  "Does that question matter to you?",
];

/**
 * Pure reply picker (also handy for unit tests). Returns the chosen reply
 * string without any streaming.
 */
export function elizaReply(
  input: string,
  rng: () => number = Math.random,
): string {
  const text = input.trim();
  if (!text) return FALLBACKS[Math.floor(rng() * FALLBACKS.length)];

  // keyword ranking: earliest keyword position wins; ties → longest keyword
  let best: { rule: ElizaRule; index: number; keyLen: number } | null = null;
  for (const rule of RULES) {
    for (const key of rule.keys) {
      const idx = text.toLowerCase().indexOf(key);
      if (idx === -1) continue;
      if (
        !best ||
        idx < best.index ||
        (idx === best.index && key.length > best.keyLen)
      ) {
        best = { rule, index: idx, keyLen: key.length };
      }
    }
  }

  if (best) {
    const m = text.match(best.rule.pattern);
    const tpl =
      best.rule.responses[Math.floor(rng() * best.rule.responses.length)];
    if (m && best.rule.reflect) {
      const groups = m.slice(1).filter(Boolean);
      let out = tpl;
      groups.forEach((g, i) => {
        out = out.replace(`{${i + 1}}`, reflect(g));
      });
      return out;
    }
    return tpl;
  }

  if (text.endsWith("?"))
    return QUESTION_RESPONSES[Math.floor(rng() * QUESTION_RESPONSES.length)];
  return FALLBACKS[Math.floor(rng() * FALLBACKS.length)];
}

export interface ElizaTransportOptions {
  /** Seed for deterministic replies (tests). */
  seed?: number;
  /** Base delay between streamed words in ms (default 45). */
  baseDelay?: number;
  /** Extra random jitter in ms (default 55). */
  jitter?: number;
  /** Prefix a "thinking" pause before the first word (default 350ms). */
  thinkDelay?: number;
}

const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const t = setTimeout(done, ms);
    function done() {
      clearTimeout(t);
      signal.removeEventListener("abort", onAbort);
      resolve();
    }
    function onAbort() {
      clearTimeout(t);
      resolve();
    }
    signal.addEventListener("abort", onAbort, { once: true });
  });

/**
 * A `ChatTransport` for `useChat()` that answers with ELIZA and streams the
 * reply word by word (respecting `ctx.signal`).
 */
export function createElizaTransport(
  options: ElizaTransportOptions = {},
): ChatTransport {
  const rng = mulberry32(options.seed ?? 1966);
  const baseDelay = options.baseDelay ?? 45;
  const jitter = options.jitter ?? 55;
  const thinkDelay = options.thinkDelay ?? 350;
  return async (messages, ctx) => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const input = lastUser
      ? lastUser.parts
          .filter((p) => p.type === "text")
          .map((p) => (p as { text: string }).text)
          .join("")
      : "";
    const reply = elizaReply(input, rng);
    if (thinkDelay > 0) await sleep(thinkDelay, ctx.signal);
    for (const word of reply.split(/(\s+)/)) {
      if (ctx.signal.aborted) return;
      if (word) ctx.onDelta(word);
      const delay = baseDelay + rng() * jitter;
      if (delay > 0) await sleep(delay, ctx.signal);
    }
    ctx.onFinish();
  };
}

/** Scripted conversation used by the self-playing docs demo. */
export const ELIZA_DEMO_SCRIPT = [
  "Hi! Who are you?",
  "Nice — show me some markdown",
  "Can you write code?",
  "So what is vd3?",
  "I feel like shipping a chat UI today",
];
