import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 412, height: 915 } });

async function expectVerticalScrollOnly(page: Page): Promise<void> {
  const pageScroll = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(pageScroll.scrollWidth).toBeLessThanOrEqual(pageScroll.clientWidth);

  const surfaceScroll = await page
    .locator(".vd-tc-studio-surface")
    .evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
  expect(surfaceScroll.scrollWidth).toBeLessThanOrEqual(
    surfaceScroll.clientWidth,
  );
}

test.describe("Theme Studio on a narrow screen", () => {
  test("opens compact and stays vertically scrolled in Full", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const studio = page.locator(".vd-theme-customizer-studio");
    await page
      .locator("nav.vd-site-dock")
      .getByRole("button", { name: "Open theme customizer" })
      .click();

    await expect(studio).toHaveClass(/is-open/);
    await expect(studio).toHaveClass(/phase-morphed/);
    await expect(studio).toHaveClass(/size-compact/);
    await expectVerticalScrollOnly(page);

    await studio.locator('[data-studio-size="full"]').click();
    await expect(studio).toHaveClass(/size-full/);
    await expect(studio).toHaveClass(/phase-morphed/);
    await expectVerticalScrollOnly(page);
  });
});
