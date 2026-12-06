import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const surfaces = readFileSync("src/pages/effects/Surfaces.vue", "utf8");
const glass = readFileSync("src/pages/effects/Glass.vue", "utf8");

const surfaceVariants = [
  "phi-radial",
  "golden-wave",
  "fib-lattice",
  "golden-prism",
  "phyllotaxis",
  "spiral",
  "vortex",
  "caustic",
];

describe("surfaces and glass docs contract", () => {
  it("shows the eight Fibonacci surfaces, phi steps, and useSurface", () => {
    for (const variant of surfaceVariants) {
      expect(surfaces).toContain(`vd-surface-${variant}`);
    }
    for (const step of [2, 3, 5, 8, 13]) {
      expect(surfaces).toContain(`vd-surface-stripe vd-surface-${step}`);
    }
    expect(surfaces).toContain("useSurface");
    expect(surfaces).toContain("data-surface-drift");
    expect(surfaces).toContain("data-surface-parallax");
    const script = surfaces.slice(0, surfaces.indexOf("</script>"));
    const motionAt = script.indexOf("const motionHtml");
    const afterMotion = script.indexOf("const tokens", motionAt);
    const liveScript = script.slice(0, motionAt) + script.slice(afterMotion);
    const call = "useSurface(driftRoot, { amplitude: 16, speed: 1 })";
    expect(liveScript).toContain(call);
    expect(liveScript).not.toContain("const motionHtml");
    expect(liveScript).toMatch(
      /import\s*\{[^}]*\buseSurface\b[^}]*\}\s*from\s*"@vanduo-oss\/vd3"/,
    );
    expect(script).toContain(call);
    const template = surfaces.slice(surfaces.indexOf("<template>"));
    const focalAt = template.indexOf("Focal drift");
    const liveCard = template.slice(
      focalAt,
      template.indexOf("<DocCodeSnippet", focalAt),
    );
    expect(liveCard).toContain('ref="driftRoot"');
    expect(liveCard).toContain("data-surface-drift");
    expect(liveCard).toContain("data-surface-parallax");
    expect(liveCard).toContain("vd-glass vd-glass-3 vd-glass-caustic");
    expect(liveCard).not.toContain("vd-glass-8");
    expect(surfaces).toContain("vd-glass-caustic");
    expect(surfaces).toContain("vd-glass-obsidian");
    expect(surfaces).toContain("--vd-golden-angle");
    expect(surfaces).toContain("137.508deg");
  });

  it("shows caustic and obsidian glass on the glass page", () => {
    expect(glass).toContain("vd-glass-8 vd-glass-caustic");
    expect(glass).toContain("vd-glass-13 vd-glass-obsidian");
    expect(glass).toContain("137.508deg");
    for (const variant of surfaceVariants) {
      expect(glass).toContain(`id: "${variant}"`);
    }
  });

  it("combines backdrop and strength controls in the Fibonacci explorer", () => {
    expect(glass).not.toContain("demo-glass-hero");
    expect(glass).not.toContain("Hero — live Surface + Glass");
    expect(glass).not.toContain("explorerStageClass");

    const explorerStart = glass.indexOf("Fibonacci strength explorer");
    const nextSection = glass.indexOf("Surfaces make glass sing");
    expect(explorerStart).toBeGreaterThan(-1);
    expect(nextSection).toBeGreaterThan(explorerStart);
    const explorer = glass.slice(explorerStart, nextSection);

    const controlsAt = explorer.indexOf('class="seemore-controls');
    const railAt = explorer.indexOf('class="seemore-step-rail');
    const stageAt = explorer.indexOf(':class="stageClass"');
    expect(controlsAt).toBeGreaterThan(-1);
    expect(railAt).toBeGreaterThan(controlsAt);
    expect(stageAt).toBeGreaterThan(railAt);
    expect(explorer).toContain('name="seemore-surface"');
    expect(explorer).toContain("@change=\"selectSurface(opt.id)\"");
    expect(glass).toContain(
      "vd-surface vd-surface-${surfaceVariant.value} vd-surface-5 seemore-stage",
    );
  });
});
