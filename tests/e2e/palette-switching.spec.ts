import { expect, test, type Page } from "@playwright/test";

interface PaletteProbe {
  paletteAttr: string | null;
  secondary5: string;
  danger5: string;
  blue5: string;
  colorPrimary: string;
}

async function readResolvedTokens(page: Page): Promise<PaletteProbe> {
  return page.evaluate(() => {
    const root = document.documentElement;
    const probe = document.createElement("span");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    document.body.appendChild(probe);

    const resolve = (expr: string): string => {
      probe.style.backgroundColor = "";
      probe.style.backgroundColor = expr;
      return getComputedStyle(probe).backgroundColor;
    };

    const result: PaletteProbe = {
      paletteAttr: root.getAttribute("data-palette"),
      secondary5: resolve("var(--vd-secondary-5)"),
      danger5: resolve("var(--vd-danger-5)"),
      blue5: resolve("var(--vd-blue-5)"),
      colorPrimary: resolve("var(--vd-color-primary)"),
    };

    probe.remove();
    return result;
  });
}

test.describe("Palette switching", () => {
  test("repaints scales and primary colors from both Color Palette page and dock studio", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/core/color-palette", { waitUntil: "networkidle" });

    // 1. Initial Fibonacci baseline
    await expect(page.locator("html")).toHaveAttribute(
      "data-palette",
      "fibonacci",
    );
    const fib = await readResolvedTokens(page);

    const secondarySwatchHex = page
      .locator(".color-swatch", { hasText: "secondary-5" })
      .locator(".color-swatch-hex");
    const dangerSwatchHex = page
      .locator(".color-swatch", { hasText: "danger-5" })
      .locator(".color-swatch-hex");
    const blueHueHex = page
      .locator(".cp-hue-btn", { hasText: /^blue/ })
      .locator("code");

    const fibSecondaryText = (await secondarySwatchHex.innerText()).trim();
    const fibDangerText = (await dangerSwatchHex.innerText()).trim();
    const fibBlueText = (await blueHueHex.innerText()).trim();

    // 2. Click Open Color, Radix, Catppuccin, and back to Fibonacci on /core/color-palette
    const seenPalettes = new Map<string, PaletteProbe>([["fibonacci", fib]]);

    for (const [key, label] of [
      ["open-color", "Open Color"],
      ["radix", "Radix"],
      ["catppuccin", "Catppuccin"],
    ] as const) {
      await page
        .locator("label.cp-palette-card", { hasText: label })
        .click();
      await expect(page.locator("html")).toHaveAttribute("data-palette", key);

      const probe = await readResolvedTokens(page);
      expect(probe.secondary5).not.toBe(fib.secondary5);
      expect(probe.danger5).not.toBe(fib.danger5);
      expect(probe.blue5).not.toBe(fib.blue5);
      seenPalettes.set(key, probe);

      await expect(secondarySwatchHex).not.toHaveText(fibSecondaryText);
      await expect(dangerSwatchHex).not.toHaveText(fibDangerText);
      await expect(blueHueHex).not.toHaveText(fibBlueText);
    }

    // Distinctness across external adapters
    expect(seenPalettes.get("open-color")!.secondary5).not.toBe(
      seenPalettes.get("radix")!.secondary5,
    );
    expect(seenPalettes.get("radix")!.secondary5).not.toBe(
      seenPalettes.get("catppuccin")!.secondary5,
    );

    // Return to Fibonacci via page card
    await page
      .locator("label.cp-palette-card", { hasText: "Fibonacci" })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-palette",
      "fibonacci",
    );
    const backToFib = await readResolvedTokens(page);
    expect(backToFib.secondary5).toBe(fib.secondary5);
    expect(backToFib.danger5).toBe(fib.danger5);
    expect(backToFib.blue5).toBe(fib.blue5);
    await expect(secondarySwatchHex).toHaveText(fibSecondaryText);

    // 3. Switch palettes via Theme Customizer Studio opened from the site dock
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    await dock.getByRole("button", { name: "Open theme customizer" }).click();

    const studio = page.locator(".vd-theme-customizer-studio");
    await expect(studio).toHaveClass(/is-open/);
    const paletteGroup = studio.locator(
      '[role="radiogroup"][aria-label="Color palette"]',
    );

    await paletteGroup
      .getByRole("radio", { name: "Open Color" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page.locator("html")).toHaveAttribute(
      "data-palette",
      "open-color",
    );
    const studioOpenColor = await readResolvedTokens(page);
    expect(studioOpenColor.secondary5).toBe(
      seenPalettes.get("open-color")!.secondary5,
    );
    expect(studioOpenColor.blue5).toBe(seenPalettes.get("open-color")!.blue5);

    await paletteGroup
      .getByRole("radio", { name: "Catppuccin" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page.locator("html")).toHaveAttribute(
      "data-palette",
      "catppuccin",
    );
    const studioCatppuccin = await readResolvedTokens(page);
    expect(studioCatppuccin.secondary5).toBe(
      seenPalettes.get("catppuccin")!.secondary5,
    );

    await paletteGroup
      .getByRole("radio", { name: "Fibonacci" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page.locator("html")).toHaveAttribute(
      "data-palette",
      "fibonacci",
    );
    const studioFib = await readResolvedTokens(page);
    expect(studioFib.secondary5).toBe(fib.secondary5);

    // 4. Verify data-primary hue override coexists with external palette (@layer vd3 specificity)
    await paletteGroup
      .getByRole("radio", { name: "Open Color" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page.locator("html")).toHaveAttribute(
      "data-palette",
      "open-color",
    );

    await studio
      .locator('.vd-color-rosette.is-blade[aria-label="Primary color"]')
      .getByRole("radio", { name: "Blue" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page.locator("html")).toHaveAttribute("data-primary", "blue");

    const openColorBluePrimary = await readResolvedTokens(page);
    // Light mode uses --vd-primary-5 -> --vd-blue-5 -> --oc-blue-5 (#339af0 -> rgb(51, 154, 240))
    expect(openColorBluePrimary.colorPrimary).toBe("rgb(51, 154, 240)");
    expect(openColorBluePrimary.colorPrimary).toBe(
      seenPalettes.get("open-color")!.blue5,
    );
  });
});
