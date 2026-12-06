import { test, expect } from "@playwright/test";

/**
 * The self-playing ELIZA chat demo on /components/chat (and /interactive/chat):
 * auto-plays a scripted conversation with streaming replies, and the user can
 * take over by typing. The demo engine is docs-only (src/lib/eliza.ts).
 */

test.describe("AI chat demo page", () => {
  test("auto-plays the scripted conversation with streaming messages", async ({
    page,
  }) => {
    await page.goto("/components/chat");

    await expect(page.locator("h5.demo-title")).toContainText("AI Chat");

    const demo = page.locator(".chat-eliza-demo");
    await expect(demo).toBeVisible();

    // autoplay: user messages appear over time without interaction
    await expect(
      demo.locator('article.vd-chat-message[data-role="user"]').first(),
    ).toBeVisible({ timeout: 15000 });

    // the assistant reply streams in (parts grow)
    await expect
      .poll(
        async () =>
          demo
            .locator(
              'article.vd-chat-message[data-role="assistant"] .vd-markdown',
            )
            .count(),
        { timeout: 20000 },
      )
      .toBeGreaterThan(0);

    // badge shows auto-playing
    await expect(demo.locator(".vd-badge")).toContainText("auto-playing");
  });

  test("user can take over: typing pauses autoplay and ELIZA answers", async ({
    page,
  }) => {
    await page.goto("/components/chat");
    const demo = page.locator(".chat-eliza-demo");
    await expect(demo).toBeVisible();

    // pause the demo first so the assertion below is deterministic
    await demo.getByRole("button", { name: "Pause demo" }).click();
    await expect(demo.locator(".vd-badge")).toContainText("paused");

    const textarea = demo.locator("textarea.vd-chat-prompt-input");
    await textarea.fill("I feel great about shipping chat UIs");
    await textarea.press("Enter");

    // the user message renders on the right
    await expect(
      demo
        .locator('article.vd-chat-message[data-role="user"][data-side="right"]')
        .last(),
    ).toContainText("shipping chat UIs");

    // ELIZA reflects: an assistant reply containing a reflection appears
    await expect
      .poll(
        async () =>
          demo
            .locator('article.vd-chat-message[data-role="assistant"]')
            .last()
            .textContent(),
        { timeout: 20000 },
      )
      .toMatch(/feel/i);

    // submit button switched to send state after completion
    await expect(demo.locator(".vd-chat-prompt-submit")).toHaveAttribute(
      "aria-label",
      "Send",
    );
  });

  test("stop button appears while streaming and aborts", async ({ page }) => {
    await page.goto("/components/chat");
    const demo = page.locator(".chat-eliza-demo");
    await demo.getByRole("button", { name: "Pause demo" }).click();

    const textarea = demo.locator("textarea.vd-chat-prompt-input");
    await textarea.fill(
      "Tell me a long story about your mother please and thank you very much indeed",
    );
    await textarea.press("Enter");

    // while streaming the submit button is a stop button
    const submit = demo.locator(".vd-chat-prompt-submit");
    await expect(submit).toHaveAttribute("aria-label", "Stop", {
      timeout: 8000,
    });
    await submit.click();

    // after abort it settles back to Send
    await expect(submit).toHaveAttribute("aria-label", "Send", {
      timeout: 8000,
    });
  });

  test("markdown, reasoning and tool parts render in static demos", async ({
    page,
  }) => {
    await page.goto("/components/chat");

    // static conversation renders markdown + source chip
    await expect(
      page.locator(".vd-chat-messages .vd-markdown").first(),
    ).toBeVisible();
    await expect(page.locator(".vd-chat-message-source").first()).toContainText(
      "vd3 docs",
    );
    await expect(
      page.locator("pre.vd-markdown-pre code.language-ts").first(),
    ).toBeVisible();

    // reasoning + tool parts
    await expect(page.locator(".vd-chat-reasoning").first()).toBeVisible();
    await expect(page.locator(".vd-chat-tool").first()).toContainText(
      "web_search",
    );

    // composer states + palette buttons
    await expect(page.getByRole("button", { name: "streaming" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Floating window" }),
    ).toBeVisible();
  });

  test("floating palette opens, drags and resizes", async ({ page }) => {
    await page.goto("/components/chat");
    await page.getByRole("button", { name: "Floating window" }).click();

    const panel = page.locator(".vd-chat-palette-floating");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute("role", "dialog");

    const box1 = await panel.boundingBox();
    expect(box1).not.toBeNull();

    // drag the header to the left (or down on narrow viewports already at the left margin)
    const header = panel.locator(".vd-chat-palette-header");
    const hb = await header.boundingBox();
    const startX = hb!.x + hb!.width / 2;
    const startY = hb!.y + hb!.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    if (box1!.x > 40) {
      await page.mouse.move(40, 40, { steps: 5 });
    } else {
      await page.mouse.move(startX, startY + 80, { steps: 5 });
    }
    await page.mouse.up();

    const box2 = await panel.boundingBox();
    if (box1!.x > 40) {
      expect(box2!.x).toBeLessThan(box1!.x);
      expect(box2!.x).toBeGreaterThanOrEqual(8); // viewport margin clamp
    } else {
      const viewport = page.viewportSize();
      expect(box2!.y).toBeGreaterThan(box1!.y);
      expect(box2!.y).toBeGreaterThanOrEqual(8); // viewport margin clamp
      if (viewport) {
        expect(box2!.y).toBeLessThanOrEqual(viewport.height - 8);
      }
    }

    // keyboard resize via the se handle
    const handle = panel.locator(".vd-chat-palette-resize-handle");
    await handle.focus();
    const vw = page.viewportSize()?.width ?? 1280;
    if (box2!.width >= vw - 20) {
      await page.keyboard.press("ArrowLeft");
      const box3 = await panel.boundingBox();
      expect(box3!.width).toBeLessThan(box2!.width);
      expect(box3!.width).toBeGreaterThanOrEqual(280);
    } else {
      await page.keyboard.press("ArrowRight");
      const box3 = await panel.boundingBox();
      expect(box3!.width).toBeGreaterThan(box2!.width);
    }

    // close via the header close button
    await panel.getByRole("button", { name: "Close chat" }).click();
    await expect(panel).toHaveCount(0);
  });

  test("interactive page renders the demo", async ({ page }) => {
    await page.goto("/interactive/chat");
    await expect(page.locator("h5.demo-title")).toContainText(
      "Interactive AI Chat",
    );
    await expect(page.locator(".chat-eliza-demo")).toBeVisible();
    await expect(
      page.locator('article.vd-chat-message[data-role="user"]').first(),
    ).toBeVisible({
      timeout: 15000,
    });
  });
});
