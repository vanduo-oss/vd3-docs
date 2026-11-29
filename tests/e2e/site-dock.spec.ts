import { test, expect, type Locator } from "@playwright/test";

/** Brand clicks are ignored while the dock is morphing — wait for settle. */
async function cycleDockTo(
  dock: Locator,
  brand: Locator,
  edge: "bottom" | "left" | "top" | "right",
): Promise<void> {
  await expect(dock).not.toHaveClass(/is-morphing/, { timeout: 5000 });
  await brand.locator(".vd-site-dock-brand-mark").click();
  await expect(dock).toHaveClass(new RegExp(`vd-dock-edge-${edge}`), {
    timeout: 5000,
  });
  await expect(dock).not.toHaveClass(/is-morphing/, { timeout: 5000 });
}

test.describe("Site Oola dock chrome", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      window.localStorage.removeItem("vd3-docs-site-dock");
    });
  });

  test("renders site dock with nav and actions on home", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    await expect(dock).toBeVisible();
    await expect(dock).toHaveClass(/vd-dock-edge-top/);
    await expect(dock).toHaveClass(/vd-dock-items-inline/);
    await expect(dock).toHaveCSS("--vd-dock-radius", "1.5rem");
    const home = dock.getByRole("button", { name: "Home" });
    const docs = dock.getByRole("button", { name: "Documentation" });
    await expect(home).toBeVisible();
    await expect(docs).toBeVisible();
    await expect(home).not.toHaveAttribute("data-tooltip");
    await expect(home.locator(".vd-dock-label")).toHaveText("Home");
    await expect(docs.locator(".vd-dock-label")).toHaveText("Documentation");
    await expect(
      dock
        .getByRole("button", { name: "Canvas Components" })
        .locator(".vd-dock-label"),
    ).toHaveText("Canvas Components");
    await expect(
      dock.getByRole("button", { name: "Open global search" }),
    ).toBeVisible();
    await expect(
      dock.getByRole("button", { name: "Open theme customizer" }),
    ).toBeVisible();

    const brand = dock.locator("button.vd-dock-brand").first();
    await cycleDockTo(dock, brand, "right");
    await cycleDockTo(dock, brand, "bottom");
    await cycleDockTo(dock, brand, "left");
    await expect(home).toHaveAttribute("data-tooltip", "Home");
    await expect(home).toHaveAttribute("data-tooltip-placement", "right");
    await expect(home).toHaveAttribute("data-tooltip-variant", "dock");
    await expect(docs).toHaveAttribute("data-tooltip", "Documentation");
    await expect(
      dock.getByRole("button", { name: "Canvas Components" }),
    ).toHaveAttribute("data-tooltip", "Canvas Components");
    await expect(brand).not.toHaveAttribute("data-tooltip");
    await expect(
      dock.getByRole("button", { name: "Open global search" }),
    ).not.toHaveAttribute("data-tooltip");
    await expect(
      dock.getByRole("button", { name: "Open theme customizer" }),
    ).not.toHaveAttribute("data-tooltip");
    await expect(
      dock.locator("button.vd-theme-switcher-toggle").first(),
    ).not.toHaveAttribute("data-tooltip");

    await home.hover();
    const tooltip = page
      .locator(".vd-tooltip.vd-tooltip-right.vd-tooltip-dock")
      .first();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText("Home");
    // Right placement must clear the trigger's right edge, not overlap the dock.
    const homeBox = await home.boundingBox();
    const tipBox = await tooltip.boundingBox();
    expect(homeBox).toBeTruthy();
    expect(tipBox).toBeTruthy();
    expect(tipBox!.x).toBeGreaterThanOrEqual(homeBox!.x + homeBox!.width - 2);
    // Vertically centered on the Home item (allow small optical tolerance).
    const homeCy = homeBox!.y + homeBox!.height / 2;
    const tipCy = tipBox!.y + tipBox!.height / 2;
    expect(Math.abs(tipCy - homeCy)).toBeLessThan(6);
  });

  test("narrow dock keeps Home visible in the nav scrollport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const home = dock.getByRole("button", { name: "Home", exact: true });
    await expect(home).toBeVisible();
    await expect(home).not.toHaveAttribute("data-tooltip");

    const aligned = await dock.evaluate((el) => {
      const nav = el.querySelector(".vd-dock-nav");
      const primary = el.querySelector(".vd-site-dock-nav-primary");
      const item = el.querySelector('.vd-dock-item[aria-label="Home"]');
      if (
        !(nav instanceof HTMLElement) ||
        !(primary instanceof HTMLElement) ||
        !(item instanceof HTMLElement)
      ) {
        return false;
      }
      const navRect = nav.getBoundingClientRect();
      const primaryRect = primary.getBoundingClientRect();
      const homeRect = item.getBoundingClientRect();
      const navCentered = getComputedStyle(nav).justifyContent === "center";
      const homeInPrimary =
        homeRect.left >= primaryRect.left - 1 &&
        homeRect.right <= primaryRect.right + 1;
      const homeInScrollport =
        homeRect.right > navRect.left + 1 && homeRect.left < navRect.right - 1;
      return navCentered && homeInPrimary && homeInScrollport;
    });
    expect(aligned).toBe(true);
  });

  test("narrow dock shows labels, hides tooltips, and sits near edges", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    await expect(dock).toBeVisible();

    for (const label of ["Home", "Docs", "Canvas"] as const) {
      const item = dock.getByRole("button", { name: label, exact: true });
      await expect(item).toBeVisible();
      await expect(item.locator(".vd-dock-label")).toHaveText(label);
      await expect(item).not.toHaveAttribute("data-tooltip");
      // Visibility alone does not catch text clipped by the scrollable strip.
      const labelFits = await item.evaluate((el) => {
        const strip = el.closest(".vd-dock-nav")!.getBoundingClientRect();
        const label = el
          .querySelector(".vd-dock-label")!
          .getBoundingClientRect();
        return label.left >= strip.left - 1 && label.right <= strip.right + 1;
      });
      expect(labelFits).toBe(true);

      const placement = await item.evaluate((el) => {
        const dock = el.closest("nav.vd-site-dock");
        const label = el.querySelector(".vd-dock-label");
        if (!(dock instanceof HTMLElement) || !(label instanceof HTMLElement)) {
          return { belowMidline: false, uppercase: false, delta: 0 };
        }
        const rem = Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        );
        const expectedOffset = 0.1 * rem;
        const dockBox = dock.getBoundingClientRect();
        const itemBox = el.getBoundingClientRect();
        const dockCy = dockBox.top + dockBox.height / 2;
        const itemCy = itemBox.top + itemBox.height / 2;
        const delta = itemCy - dockCy;
        return {
          belowMidline: Math.abs(delta - expectedOffset) < 4,
          uppercase: getComputedStyle(label).textTransform === "uppercase",
          delta,
        };
      });
      expect(placement.uppercase).toBe(true);
      expect(placement.belowMidline).toBe(true);
    }

    const home = dock.getByRole("button", { name: "Home", exact: true });
    await home.focus();
    await page.waitForTimeout(600);
    await expect(page.locator(".vd-tooltip.vd-tooltip-dock")).toHaveCount(0);

    const metrics = await dock.evaluate((el) => {
      const rem = Number.parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      const box = el.getBoundingClientRect();
      const brandMark = el.querySelector(".vd-site-dock-brand-mark");
      const brandBox =
        brandMark instanceof HTMLElement
          ? brandMark.getBoundingClientRect()
          : null;
      // Layout width excludes the scrollbar; fixed docks are laid out against it.
      // window.innerWidth includes the scrollbar and falsely inflates rightGap.
      const viewW = document.documentElement.clientWidth;
      return {
        left: box.left,
        rightGap: viewW - box.right,
        brandWidth: brandBox?.width ?? 0,
        expectedBrand: 2.35 * rem,
        expectedInset: 0.5 * rem,
      };
    });
    expect(metrics.left).toBeLessThanOrEqual(metrics.expectedInset + 2);
    expect(metrics.rightGap).toBeLessThanOrEqual(metrics.expectedInset + 2);
    expect(metrics.brandWidth).toBeGreaterThan(metrics.expectedBrand - 4);
    expect(metrics.brandWidth).toBeLessThan(metrics.expectedBrand + 4);

    // First-time narrow users start on the top horizontal edge.
    await expect(dock).toHaveClass(/vd-dock-edge-top/);

    const topMetrics = await dock.evaluate((el) => {
      const rem = Number.parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      const box = el.getBoundingClientRect();
      const viewW = document.documentElement.clientWidth;
      return {
        top: box.top,
        left: box.left,
        rightGap: viewW - box.right,
        expectedInset: 0.5 * rem,
      };
    });
    expect(topMetrics.top).toBeLessThanOrEqual(topMetrics.expectedInset + 2);
    expect(topMetrics.left).toBeLessThanOrEqual(topMetrics.expectedInset + 2);
    expect(topMetrics.rightGap).toBeLessThanOrEqual(
      topMetrics.expectedInset + 5,
    );
    await expect(dock.locator(".vd-dock-item .vd-dock-label")).toHaveCount(3);
  });

  test("Docs item navigates to docs landing", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page
      .locator("nav.vd-site-dock")
      .getByRole("button", { name: "Documentation" })
      .click();
    await expect(page).toHaveURL(/\/docs-landing/);
    await expect(
      page.getByRole("navigation", { name: "Resources" }),
    ).toBeVisible();
    const resources = page.getByRole("navigation", { name: "Resources" });
    await expect(
      resources.getByRole("heading", { name: "About", exact: true }),
    ).toBeVisible();
    await expect(
      resources.getByRole("heading", { name: "GitHub", exact: true }),
    ).toBeVisible();
  });

  test("brand click cycles four dock edges", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();
    await expect(dock).toHaveClass(/vd-dock-edge-top/);

    await cycleDockTo(dock, brand, "right");
    await cycleDockTo(dock, brand, "bottom");
    await cycleDockTo(dock, brand, "left");
    await cycleDockTo(dock, brand, "top");
  });

  test("vertical dock stacks actions, keeps brand bottom, and clears content", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();
    const search = dock.getByRole("button", { name: "Open global search" });
    const theme = dock.locator("button.vd-theme-switcher-toggle").first();
    const customizer = dock.getByRole("button", {
      name: "Open theme customizer",
    });

    const assertVerticalChrome = async (side: "left" | "right") => {
      await expect(dock).toHaveClass(new RegExp(`vd-dock-edge-${side}`));
      await expect(dock).toHaveClass(/is-vertical/);
      await expect(dock).toHaveClass(/vd-dock-items-stack/);

      const searchBox = await search.boundingBox();
      const themeBox = await theme.boundingBox();
      const customizerBox = await customizer.boundingBox();
      const brandBox = await brand.boundingBox();
      const dockBox = await dock.boundingBox();
      expect(searchBox).toBeTruthy();
      expect(themeBox).toBeTruthy();
      expect(customizerBox).toBeTruthy();
      expect(brandBox).toBeTruthy();
      expect(dockBox).toBeTruthy();

      // Swatches outermost (topmost) on both vertical edges.
      expect(customizerBox!.y).toBeLessThan(themeBox!.y - 4);
      expect(themeBox!.y).toBeLessThan(searchBox!.y - 4);

      // Brand stays at the bottom of the vertical pill.
      expect(brandBox!.y).toBeGreaterThan(customizerBox!.y + 4);

      // Content box must clear the fixed dock (pad tokens ≈ thickness + inset + gap).
      const cleared = await page.evaluate((edge) => {
        const dockEl = document.querySelector("nav.vd-site-dock");
        const mainEl = document.querySelector("#main-content");
        if (
          !(dockEl instanceof HTMLElement) ||
          !(mainEl instanceof HTMLElement)
        ) {
          return false;
        }
        const dockRect = dockEl.getBoundingClientRect();
        const mainRect = mainEl.getBoundingClientRect();
        const style = getComputedStyle(mainEl);
        const padLeft = Number.parseFloat(style.paddingLeft);
        const padRight = Number.parseFloat(style.paddingRight);
        if (edge === "left") {
          return mainRect.left + padLeft >= dockRect.right - 1;
        }
        return mainRect.right - padRight <= dockRect.left + 1;
      }, side);
      expect(cleared).toBe(true);
    };

    await cycleDockTo(dock, brand, "right");
    await cycleDockTo(dock, brand, "bottom");
    await cycleDockTo(dock, brand, "left");
    await assertVerticalChrome("left");

    // Short-axis thickness matches docs --vd-site-dock-height (compact 4.375rem).
    const thickness = await dock.evaluate((el) => {
      const rem = Number.parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      const box = el.getBoundingClientRect();
      return {
        actual: box.width,
        expected: 4.375 * rem,
      };
    });
    expect(thickness.actual).toBeGreaterThan(thickness.expected - 4);
    expect(thickness.actual).toBeLessThan(thickness.expected + 4);

    await cycleDockTo(dock, brand, "top");
    await cycleDockTo(dock, brand, "right");
    await assertVerticalChrome("right");
  });

  test("horizontal top dock keeps brand on the left", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();
    const search = dock.getByRole("button", { name: "Open global search" });
    const customizer = dock.getByRole("button", {
      name: "Open theme customizer",
    });

    await expect(dock).toHaveClass(/vd-dock-edge-top/);
    await expect(dock).toHaveClass(/is-horizontal/);

    const brandBox = await brand.boundingBox();
    const searchBox = await search.boundingBox();
    const customizerBox = await customizer.boundingBox();
    expect(brandBox).toBeTruthy();
    expect(searchBox).toBeTruthy();
    expect(customizerBox).toBeTruthy();
    expect(brandBox!.x).toBeLessThan(searchBox!.x - 4);
    // Swatches outermost (rightmost) on horizontal edges.
    expect(customizerBox!.x).toBeGreaterThan(searchBox!.x + 4);
  });

  test("site dock keeps 90% of the previous span and the long-edge inset", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();

    const measure = () =>
      dock.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const rem = Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        );
        const token = getComputedStyle(el)
          .getPropertyValue("--vd-dock-inset")
          .trim();
        const inset = token.endsWith("rem")
          ? Number.parseFloat(token) * rem
          : Number.parseFloat(token);
        const ratioToken = getComputedStyle(el)
          .getPropertyValue("--vd-site-dock-length-ratio")
          .trim();
        const ratio = Number.parseFloat(ratioToken) || 0.9;
        const prevH = window.innerWidth - 2 * inset;
        const prevV = window.innerHeight - 2 * inset;
        // With scrollbar-gutter: stable, macOS Chromium clientWidth includes
        // the reserved gutter. Fixed right positioning uses the root layout box.
        const layoutWidth =
          document.documentElement.getBoundingClientRect().width;
        return {
          left: box.left,
          rightGap: layoutWidth - box.right,
          top: box.top,
          bottomGap: window.innerHeight - box.bottom,
          width: box.width,
          height: box.height,
          centerX: box.left + box.width / 2,
          centerY: box.top + box.height / 2,
          viewW: layoutWidth,
          viewH: window.innerHeight,
          inset,
          ratio,
          prevH,
          prevV,
          expectedH: ratio * prevH,
          expectedV: ratio * prevV,
        };
      });

    const assertNearInset = (
      value: number,
      inset: number,
      label: string,
    ): void => {
      expect(value, label).toBeGreaterThanOrEqual(inset - 2);
      expect(value, label).toBeLessThanOrEqual(inset + 2);
    };

    const assertCentered = (
      center: number,
      view: number,
      label: string,
    ): void => {
      expect(Math.abs(center - view / 2), label).toBeLessThan(8);
    };

    const assertNinetyPercent = (
      length: number,
      expected: number,
      label: string,
    ): void => {
      expect(length, label).toBeGreaterThan(expected - 4);
      expect(length, label).toBeLessThan(expected + 4);
    };

    await expect(dock).toHaveClass(/vd-dock-edge-top/);
    const top = await measure();
    assertNearInset(top.top, top.inset, "top dock top inset");
    assertCentered(top.centerX, top.viewW, "top dock centered");
    assertNinetyPercent(top.width, top.expectedH, "top dock width");

    await cycleDockTo(dock, brand, "right");
    const right = await measure();
    assertNearInset(right.rightGap, right.inset, "right dock right inset");
    assertCentered(right.centerY, right.viewH, "right dock centered");
    assertNinetyPercent(right.height, right.expectedV, "right dock height");

    await cycleDockTo(dock, brand, "bottom");
    const bottom = await measure();
    assertNearInset(bottom.bottomGap, bottom.inset, "bottom dock bottom inset");
    assertCentered(bottom.centerX, bottom.viewW, "bottom dock centered");
    assertNinetyPercent(bottom.width, bottom.expectedH, "bottom dock width");

    await cycleDockTo(dock, brand, "left");
    const left = await measure();
    assertNearInset(left.left, left.inset, "left dock left inset");
    assertCentered(left.centerY, left.viewH, "left dock centered");
    assertNinetyPercent(left.height, left.expectedV, "left dock height");
  });

  test("search action opens the global search modal", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page
      .locator("nav.vd-site-dock")
      .getByRole("button", { name: "Open global search" })
      .click();
    await expect(page.locator(".vd-global-search-modal.is-open")).toBeVisible();
  });

  test("brand mark spins on hover and spins fast while morphing", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();
    const spin = brand.locator(".vd3-mark-spin").first();

    const brandAnimId = async () =>
      spin.evaluate((el) => {
        const anim = el
          .getAnimations()
          .find(
            (a) =>
              a.id === "vd-site-dock-brand-spin" ||
              a.id === "vd-site-dock-brand-settle",
          );
        const timing = anim?.effect?.getTiming();
        return {
          id: anim?.id ?? "",
          playState: anim?.playState ?? "idle",
          durationMs: Number.parseFloat(String(timing?.duration ?? "")),
        };
      });

    expect((await brandAnimId()).id).toBe("");

    await brand.hover();
    await expect
      .poll(async () => (await brandAnimId()).id)
      .toBe("vd-site-dock-brand-spin");
    // Accumulate some rotation so leave must coast instead of already-upright snap.
    await page.waitForTimeout(500);

    // Leave hover: settle continues forward instead of freezing mid-angle.
    await page.mouse.move(0, 0);
    await expect
      .poll(async () => (await brandAnimId()).id)
      .toBe("vd-site-dock-brand-settle");
    await expect
      .poll(async () => (await brandAnimId()).id, { timeout: 3000 })
      .toBe("");

    await expect(dock).not.toHaveClass(/is-morphing/, { timeout: 5000 });
    await brand.locator(".vd-site-dock-brand-mark").click({ force: true });
    await expect(dock).toHaveClass(/is-morphing/, { timeout: 2000 });

    const morphSpin = await brandAnimId();
    expect(morphSpin.id).toBe("vd-site-dock-brand-spin");
    expect(morphSpin.playState).toBe("running");
    // Fast morph target is 0.9s; allow a little tolerance while transitioning.
    expect(morphSpin.durationMs).toBeLessThan(2000);
    expect(morphSpin.durationMs).toBeGreaterThan(400);

    await expect(dock).not.toHaveClass(/is-morphing/, { timeout: 5000 });
    await expect
      .poll(async () => (await brandAnimId()).id, { timeout: 3000 })
      .toBe("vd-site-dock-brand-settle");
  });

  test("narrow brand click morphs top to bottom with square waypoint", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();

    await expect(dock).toHaveClass(/vd-dock-edge-top/);
    await expect(dock).not.toHaveClass(/is-morphing/, { timeout: 5000 });

    await dock.evaluate((element) => {
      const recordMorphState = () => {
        if (element.classList.contains("is-morphing")) {
          element.setAttribute("data-test-saw-morphing", "true");
        }
        if (element.classList.contains("is-square")) {
          element.setAttribute("data-test-saw-square", "true");
        }
        if (
          element.classList.contains("is-square") &&
          element.classList.contains("vd-dock-corner-bottom-left")
        ) {
          element.setAttribute("data-test-saw-travel", "true");
        }
      };
      new MutationObserver(recordMorphState).observe(element, {
        attributes: true,
        attributeFilter: ["class"],
      });
    });

    await brand.click({ force: true });
    await expect(dock).toHaveAttribute("data-test-saw-morphing", "true");
    await expect(dock).toHaveAttribute("data-test-saw-square", "true");
    await expect(dock).toHaveAttribute("data-test-saw-travel", "true", {
      timeout: 5000,
    });

    await expect(dock).toHaveClass(/vd-dock-edge-bottom/, { timeout: 5000 });
    await expect(dock).not.toHaveClass(/is-morphing/, { timeout: 5000 });
  });

  test("theme customizer unfolds dock studio and persists controls", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const trigger = dock.getByRole("button", {
      name: "Open theme customizer",
    });
    const studio = page.locator(".vd-theme-customizer-studio");

    await expect(studio).not.toHaveClass(/is-open/);
    await trigger.click();
    await expect(studio).toHaveClass(/is-open/);
    await expect(studio).toHaveClass(/size-full/);
    await expect(studio).toHaveClass(/fan-down/);
    await expect(
      studio.locator(
        '.vd-color-rosette.is-blade[aria-label="Primary color"] .vd-color-rosette-item',
      ),
    ).toHaveCount(24);
    await expect(
      studio.locator(
        '.vd-color-rosette.is-blade[aria-label="Neutral color"] .vd-color-rosette-item',
      ),
    ).toHaveCount(12);
    await expect(studio.getByRole("radio", { name: "Crimson" })).toBeVisible();

    await studio
      .getByRole("radio", { name: "Crimson" })
      .evaluate((option: HTMLElement) => option.click());
    await expect(page.locator("html")).toHaveAttribute(
      "data-primary",
      "crimson",
    );

    await page.keyboard.press("Escape");
    await expect(studio).not.toHaveClass(/is-open/);
  });

  test("dock studio direction follows dock edge", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const dock = page.locator("nav.vd-site-dock.vd-dock-fixed").first();
    const brand = dock.locator("button.vd-dock-brand").first();
    const trigger = dock.getByRole("button", {
      name: "Open theme customizer",
    });
    const studio = page.locator(".vd-theme-customizer-studio");

    const expectStudioDir = async (
      edge: "bottom" | "left" | "top" | "right",
      dir: "up" | "right" | "down" | "left",
    ) => {
      await expect(dock).toHaveClass(new RegExp(`vd-dock-edge-${edge}`));
      await trigger.click();
      await expect(studio).toHaveClass(new RegExp(`fan-${dir}`));
      await expect(studio).toHaveClass(/phase-morphed/);
      const surface = studio.locator(".vd-tc-studio-surface");
      const dockBox = await dock.boundingBox();
      const surfaceBox = await surface.boundingBox();
      const triggerBox = await trigger.boundingBox();
      expect(dockBox).toBeTruthy();
      expect(surfaceBox).toBeTruthy();
      expect(triggerBox).toBeTruthy();
      if (edge === "top" || edge === "bottom") {
        expect(
          Math.abs(
            surfaceBox!.x + surfaceBox!.width - (dockBox!.x + dockBox!.width),
          ),
        ).toBeLessThanOrEqual(2);
      } else {
        const triggerMid = triggerBox!.y + triggerBox!.height / 2;
        const dockMid = dockBox!.y + dockBox!.height / 2;
        const surfaceEdge =
          triggerMid > dockMid
            ? surfaceBox!.y + surfaceBox!.height
            : surfaceBox!.y;
        const dockEdge =
          triggerMid > dockMid ? dockBox!.y + dockBox!.height : dockBox!.y;
        expect(Math.abs(surfaceEdge - dockEdge)).toBeLessThanOrEqual(2);
      }
      await page.keyboard.press("Escape");
      await expect(studio).not.toHaveClass(/is-open/);
    };

    await expectStudioDir("top", "down");
    await cycleDockTo(dock, brand, "right");
    await expectStudioDir("right", "left");
    await cycleDockTo(dock, brand, "bottom");
    await expectStudioDir("bottom", "up");
    await cycleDockTo(dock, brand, "left");
    await expectStudioDir("left", "right");
  });
});
