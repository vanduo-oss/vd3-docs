import { describe, expect, it } from "vitest";
import {
  createElizaTransport,
  elizaReply,
  mulberry32,
  reflect,
} from "@/lib/eliza";
import type { ChatMessage } from "@vanduo-oss/vd3";

const userMsg = (text: string): ChatMessage => ({
  id: "u1",
  role: "user",
  parts: [{ type: "text", text }],
});

describe("eliza engine (docs-only demo transport)", () => {
  it("reflects pronouns", () => {
    expect(reflect("I feel my mother is distant")).toMatch(/you/);
    expect(reflect("my")).toBe("your");
    expect(reflect("I")).toBe("you");
  });

  it("answers feelings with a reflection question", () => {
    const rng = mulberry32(1);
    const reply = elizaReply("I feel sad today", rng);
    expect(reply).toMatch(/feel sad/i);
  });

  it("ranks keywords by position", () => {
    const rng = mulberry32(2);
    // "hello" appears before "mother" → greeting rule wins
    expect(elizaReply("hello, my mother said hi", rng)).toMatch(
      /hello|hi|hey/i,
    );
  });

  it("returns canned markdown for markdown keyword", () => {
    const reply = elizaReply("show me some markdown please", mulberry32(3));
    expect(reply).toContain("**Markdown**");
    expect(reply).toContain("| part |");
  });

  it("returns a fenced code block for code keyword", () => {
    const reply = elizaReply("can you write code?", mulberry32(4));
    expect(reply).toContain("```");
  });

  it("answers questions with question responses", () => {
    const reply = elizaReply("why is the sky blue?", mulberry32(5));
    expect(reply.endsWith("?")).toBe(true);
  });

  it("falls back gracefully on empty input", () => {
    expect(elizaReply("   ", mulberry32(6)).length).toBeGreaterThan(0);
  });

  it("transport streams the full reply word by word and finishes", async () => {
    const transport = createElizaTransport({
      seed: 7,
      baseDelay: 0,
      jitter: 0,
      thinkDelay: 0,
    });
    const deltas: string[] = [];
    const controller = new AbortController();
    await transport([userMsg("hello there")], {
      signal: controller.signal,
      onDelta: (t) => deltas.push(t),
      onPart: () => {},
      onFinish: () => {},
    });
    const text = deltas.join("");
    expect(text.length).toBeGreaterThan(10);
    expect(text).toMatch(/hello|hi|hey/i);
  });

  it("transport stops early when aborted", async () => {
    const transport = createElizaTransport({
      seed: 8,
      baseDelay: 50,
      jitter: 0,
      thinkDelay: 0,
    });
    const deltas: string[] = [];
    const controller = new AbortController();
    const run = transport(
      [userMsg("tell me everything about your dreams and feelings")],
      {
        signal: controller.signal,
        onDelta: (t) => {
          deltas.push(t);
          if (deltas.length === 2) controller.abort();
        },
        onPart: () => {},
        onFinish: () => {},
      },
    );
    await run;
    expect(deltas.length).toBeLessThanOrEqual(3);
  });
});
