import { mount, RouterLinkStub, type VueWrapper } from "@vue/test-utils";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import ChangelogPage from "@/pages/changelog.vue";

function headerText(card: { find: (sel: string) => { text: () => string } }) {
  return card.find(".version-header").text();
}

describe("package changelog", () => {
  let wrapper: VueWrapper;

  beforeAll(() => {
    wrapper = mount(ChangelogPage, {
      global: { stubs: { RouterLink: RouterLinkStub } },
    });
  }, 15_000);

  afterAll(() => {
    wrapper?.unmount();
  });

  it("marks one Latest per column and Initial on vd3 1.0.0", () => {
    const columns = wrapper.findAll(".changelog-col");
    expect(columns).toHaveLength(3);

    const allVd3Cards = columns[0].findAll(".version-card");
    expect(allVd3Cards[0].attributes("id")).toBe("vd3-2-0-0");
    expect(headerText(allVd3Cards[0])).toContain("v2.0.0");
    expect(headerText(allVd3Cards[0])).toContain("December 2026");
    expect(allVd3Cards[0].text()).not.toContain("not published");
    expect(allVd3Cards[0].text()).not.toContain("release candidate");
    expect(headerText(allVd3Cards[0])).toContain("Latest");
    expect(allVd3Cards[0].text()).toContain("Fibonacci");
    expect(allVd3Cards[0].text()).toContain("VdFlexDeck");
    expect(allVd3Cards[0].text()).toContain("WaterField");
    expect(allVd3Cards[0].text()).toContain("useIconPack");
    const vd3Cards = allVd3Cards.slice(1);
    expect(vd3Cards[0].attributes("id")).toBe("vd3-1-9-5");
    expect(headerText(vd3Cards[0])).toContain("v1.9.5");
    expect(headerText(vd3Cards[0])).toContain("November 2026");
    expect(headerText(vd3Cards[0])).not.toContain("Latest");
    expect(vd3Cards[0].text()).toContain("studioMotion");
    expect(vd3Cards[0].text()).toContain("studioMotionSpeed");
    expect(vd3Cards[0].text()).toContain("spring");
    expect(vd3Cards[0].text()).toContain("oola-smoke");
    expect(vd3Cards[0].text()).toContain("persistStudioSize");
    expect(vd3Cards[0].text()).toContain("StudioGlass");
    expect(vd3Cards[0].text()).toContain("Four-edge dock positioning");
    expect(vd3Cards[0].text()).toContain("--tc-surface-max-w");
    expect(vd3Cards[0].text()).toContain("rgba(5, 7, 12, 0.18)");
    expect(vd3Cards[1].attributes("id")).toBe("vd3-1-9-4");
    expect(headerText(vd3Cards[1])).toContain("v1.9.4");
    expect(headerText(vd3Cards[1])).toContain("November 2026");
    expect(headerText(vd3Cards[1])).not.toContain("Latest");
    expect(vd3Cards[1].text()).toContain("Fibonacci");
    expect(vd3Cards[1].text()).toContain(".vd-surface-phi-radial");
    expect(vd3Cards[1].text()).toContain(".vd-glass-caustic");
    expect(vd3Cards[1].text()).toContain(".vd-glass-obsidian");
    expect(vd3Cards[1].text()).toContain("useSurface");
    expect(vd3Cards[1].text()).toContain("Theme Studio narrow layout");
    expect(vd3Cards[1].text()).toContain("neutral hover preview");
    expect(vd3Cards[1].text()).toContain("update:neutral");
    expect(vd3Cards[1].text()).toContain("select:neutral");
    expect(vd3Cards[2].attributes("id")).toBe("vd3-1-9-3");
    expect(headerText(vd3Cards[2])).toContain("v1.9.3");
    expect(headerText(vd3Cards[2])).toContain("November 2026");
    expect(headerText(vd3Cards[2])).not.toContain("Latest");
    expect(vd3Cards[2].text()).toContain("VdTabs");
    expect(vd3Cards[2].text()).toContain("#panel-");
    expect(vd3Cards[2].text()).toContain("VanduoVue");
    expect(vd3Cards[2].text()).toContain("VdSidenav");
    expect(vd3Cards[2].text()).toContain("VdChip");
    expect(vd3Cards[2].text()).toContain("VdCodeSnippet");
    expect(vd3Cards[3].attributes("id")).toBe("vd3-1-9-2");
    expect(headerText(vd3Cards[3])).toContain("v1.9.2");
    expect(headerText(vd3Cards[3])).toContain("November 2026");
    expect(headerText(vd3Cards[3])).not.toContain("Latest");
    expect(vd3Cards[3].text()).toContain("Golden Ratio");
    expect(vd3Cards[3].text()).toContain("VdModal");
    expect(vd3Cards[3].text()).toContain("stableHeight");
    expect(vd3Cards[4].attributes("id")).toBe("vd3-1-9-1");
    expect(headerText(vd3Cards[4])).toContain("v1.9.1");
    expect(headerText(vd3Cards[4])).toContain("November 2026");
    expect(headerText(vd3Cards[4])).not.toContain("Latest");
    expect(vd3Cards[4].text()).toContain("Fibonacci");
    expect(vd3Cards[4].text()).toContain("VdThemeCustomizer");
    expect(vd3Cards[4].text()).toContain("VdDock");
    expect(vd3Cards[5].attributes("id")).toBe("vd3-1-9-0");
    expect(headerText(vd3Cards[5])).toContain("v1.9.0");
    expect(headerText(vd3Cards[5])).toContain("November 2026");
    expect(headerText(vd3Cards[5])).not.toContain("Latest");
    expect(vd3Cards[5].text()).toContain("Fibonacci");
    expect(vd3Cards[5].text()).toContain("VdTransition");
    expect(vd3Cards[5].text()).toContain("VdExpandTransition");
    expect(vd3Cards[5].text()).toContain("useMotion");
    expect(vd3Cards[5].text()).toContain("377ms");
    expect(vd3Cards[5].text()).toContain("610ms");
    expect(vd3Cards[6].attributes("id")).toBe("vd3-1-8-2");
    expect(headerText(vd3Cards[6])).toContain("v1.8.2");
    expect(headerText(vd3Cards[6])).toContain("November 2026");
    expect(headerText(vd3Cards[6])).not.toContain("Latest");
    expect(vd3Cards[6].text()).toContain("fontOptions");
    expect(vd3Cards[6].text()).toContain("useDatepicker");
    expect(vd3Cards[6].text()).toContain(".vd-sidenav-body");
    expect(vd3Cards[6].text()).toContain("useWaypoint");
    expect(vd3Cards[7].attributes("id")).toBe("vd3-1-8-1");
    expect(headerText(vd3Cards[7])).toContain("v1.8.1");
    expect(headerText(vd3Cards[7])).toContain("November 2026");
    expect(headerText(vd3Cards[7])).not.toContain("Latest");
    expect(vd3Cards[7].text()).toContain("VdImageBox");
    expect(vd3Cards[7].text()).toContain("useDockBrandSpin");
    expect(vd3Cards[7].text()).toContain("@layer vd3");
    expect(vd3Cards[8].attributes("id")).toBe("vd3-1-8-0");
    expect(headerText(vd3Cards[8])).toContain("v1.8.0");
    expect(headerText(vd3Cards[8])).toContain("October 2026");
    expect(headerText(vd3Cards[8])).not.toContain("Latest");
    expect(vd3Cards[9].attributes("id")).toBe("vd3-1-7-6");
    expect(headerText(vd3Cards[9])).toContain("v1.7.6");
    expect(headerText(vd3Cards[9])).not.toContain("Latest");
    expect(vd3Cards[10].attributes("id")).toBe("vd3-1-7-5");
    expect(headerText(vd3Cards[10])).toContain("v1.7.5");
    expect(headerText(vd3Cards[10])).not.toContain("Latest");
    expect(headerText(vd3Cards[11])).toContain("v1.7.4");
    expect(headerText(vd3Cards[11])).not.toContain("Latest");
    expect(headerText(vd3Cards.at(-1)!)).toContain("v1.0.0");
    expect(headerText(vd3Cards.at(-1)!)).toContain("Initial");
    expect(
      allVd3Cards.filter((card) => headerText(card).includes("Latest")),
    ).toHaveLength(1);

    expect(columns[0].text()).not.toContain("@vanduo-oss/vd3-cbun");

    const chartsCards = columns[1].findAll(".version-card");
    expect(chartsCards[0].attributes("id")).toBe("charts-2-0-1");
    expect(headerText(chartsCards[0])).toContain("v2.0.1");
    expect(headerText(chartsCards[0])).toContain("December 2026");
    expect(chartsCards[0].text()).toContain("@vanduo-oss/vd3-charts");
    expect(chartsCards[0].text()).toContain("Published to npm as");
    expect(chartsCards[0].text()).not.toContain("vd3-charts@");
    expect(chartsCards[0].text()).not.toContain("not yet published to npm");
    expect(chartsCards[0].text()).not.toContain("release candidate");
    expect(headerText(chartsCards[0])).toContain("Latest");
    expect(chartsCards[0].text()).toContain("connectNulls: false");
    expect(chartsCards[0].text()).toContain("colorblind");
    expect(chartsCards[0].text()).toContain("No data");
    expect(chartsCards[1].attributes("id")).toBe("charts-2-0-0");
    expect(headerText(chartsCards[1])).toContain("v2.0.0");
    expect(headerText(chartsCards[1])).toContain("December 2026");
    expect(chartsCards[1].text()).not.toContain("not published");
    expect(chartsCards[1].text()).not.toContain("release candidate");
    expect(headerText(chartsCards[1])).not.toContain("Latest");
    expect(chartsCards[1].text()).toContain("registerChartType");
    expect(chartsCards[1].text()).toContain("useChart");
    expect(chartsCards[1].text()).toContain("canvas");
    expect(chartsCards[1].text()).toContain("toPNG()");
    expect(chartsCards[1].text()).toContain("colorblind");
    expect(chartsCards[1].text()).toContain("combo");
    expect(chartsCards[2].attributes("id")).toBe("charts-1-2-1");
    expect(headerText(chartsCards[2])).toContain("v1.2.1");
    expect(headerText(chartsCards[2])).toContain("November 2026");
    expect(headerText(chartsCards[2])).not.toContain("Latest");
    expect(chartsCards[2].text()).toContain("LineChart");
    expect(chartsCards[2].text()).toContain("AreaChart");
    expect(chartsCards[2].text()).toContain("clipPath");
    expect(chartsCards[2].text()).toContain("yIncludeZero");
    expect(chartsCards[2].text()).toContain("scaleTime");
    expect(chartsCards[2].text()).toContain("destroy()");
    expect(chartsCards[3].attributes("id")).toBe("charts-1-2-0");
    expect(headerText(chartsCards[3])).toContain("v1.2.0");
    expect(headerText(chartsCards[3])).toContain("November 2026");
    expect(headerText(chartsCards[3])).not.toContain("Latest");
    expect(chartsCards[3].text()).toContain("centerLabel");
    expect(chartsCards[3].text()).toContain("MutationObserver");
    expect(chartsCards[3].text()).toContain("xScale: 'band'");
    expect(chartsCards[3].text()).toContain("Multi-series area honors");
    expect(chartsCards[3].text()).toContain("Right-side legends reserve");
    expect(chartsCards[3].text()).toContain("coalesces");
    expect(chartsCards[3].text()).toContain("update()");
    expect(headerText(chartsCards[4])).toContain("v1.1.1");
    expect(headerText(chartsCards[4])).not.toContain("Latest");
    expect(headerText(chartsCards[5])).toContain("v1.1.0");
    expect(headerText(chartsCards[5])).not.toContain("Latest");
    expect(headerText(chartsCards[6])).toContain("v1.0.1");
    expect(headerText(chartsCards[6])).not.toContain("Latest");
    expect(headerText(chartsCards.at(-1)!)).toContain("v1.0.0");
    expect(headerText(chartsCards.at(-1)!)).toContain("Initial");
    expect(
      chartsCards.filter((card) => headerText(card).includes("Latest")),
    ).toHaveLength(1);
    expect(columns[1].text()).toContain("@vanduo-oss/vd3-charts");

    const flowchartCards = columns[2].findAll(".version-card");
    expect(flowchartCards[0].attributes("id")).toBe("flowchart-2-0-0");
    expect(headerText(flowchartCards[0])).toContain("v2.0.0");
    expect(headerText(flowchartCards[0])).toContain("December 2026");
    expect(flowchartCards[0].text()).not.toContain("not published");
    expect(flowchartCards[0].text()).not.toContain("release candidate");
    expect(headerText(flowchartCards[0])).toContain("Latest");
    expect(flowchartCards[0].text()).toContain("registerNodeType");
    expect(flowchartCards[0].text()).toContain("parentId");
    expect(flowchartCards[0].text()).toContain("importMermaid");
    expect(flowchartCards[0].text()).toContain("attachProvider");
    expect(flowchartCards[0].text()).toContain("layoutInWorker");
    expect(flowchartCards[0].text()).toContain("1.4.0");
    expect(flowchartCards[1].attributes("id")).toBe("flowchart-1-6-1");
    expect(headerText(flowchartCards[1])).toContain("v1.6.1");
    expect(headerText(flowchartCards[1])).toContain("November 2026");
    expect(headerText(flowchartCards[1])).not.toContain("Latest");
    expect(flowchartCards[1].text()).toContain("@history");
    expect(flowchartCards[1].text()).toContain("cutSelection()");
    expect(flowchartCards[1].text()).toContain("distributeNodes()");
    expect(flowchartCards[1].text()).toContain("exportSvg");
    expect(flowchartCards[1].text()).toContain("readonly: true");
    expect(flowchartCards[2].attributes("id")).toBe("flowchart-1-6-0");
    expect(headerText(flowchartCards[2])).toContain("v1.6.0");
    expect(headerText(flowchartCards[2])).toContain("November 2026");
    expect(headerText(flowchartCards[2])).not.toContain("Latest");
    expect(flowchartCards[2].text()).toContain("FLOWCHART_COLOR_PRESETS");
    expect(flowchartCards[2].text()).toContain("1.3.0");
    expect(flowchartCards[3].attributes("id")).toBe("flowchart-1-5-1");
    expect(headerText(flowchartCards[3])).toContain("v1.5.1");
    expect(headerText(flowchartCards[3])).toContain("November 2026");
    expect(headerText(flowchartCards[3])).not.toContain("Latest");
    expect(flowchartCards[3].text()).toContain("silhouette");
    expect(flowchartCards[3].text()).toContain("1.3.0");
    expect(flowchartCards[4].attributes("id")).toBe("flowchart-1-5-0");
    expect(headerText(flowchartCards[4])).toContain("v1.5.0");
    expect(headerText(flowchartCards[4])).toContain("October 2026");
    expect(headerText(flowchartCards[4])).not.toContain("Latest");
    expect(flowchartCards[4].text()).toContain("fitNode");
    expect(flowchartCards[4].text()).toContain("240,000");
    expect(headerText(flowchartCards[5])).toContain("v1.4.0");
    expect(headerText(flowchartCards[5])).not.toContain("Latest");
    expect(headerText(flowchartCards[6])).toContain("v1.3.0");
    expect(headerText(flowchartCards[6])).not.toContain("Latest");
    expect(headerText(flowchartCards[7])).toContain("v1.2.0");
    expect(headerText(flowchartCards[7])).not.toContain("Latest");
    expect(headerText(flowchartCards.at(-1)!)).toContain("v1.2.0");
    expect(headerText(flowchartCards.at(-1)!)).toContain("Initial");
    expect(
      flowchartCards.filter((card) => headerText(card).includes("Latest")),
    ).toHaveLength(1);
    expect(columns[2].text()).toContain("@vanduo-oss/vd3-flowchart");

    expect(
      wrapper.findAll(".changelog-col-title").map((t) => t.text()),
    ).toEqual([
      "@vanduo-oss/vd3",
      "@vanduo-oss/vd3-charts",
      "@vanduo-oss/vd3-flowchart",
    ]);
  });

  it("enforces uniform card structure, shipped Phosphor icons, unique IDs, and RouterLinks across all entries", () => {
    expect(wrapper.findAll(".ph-bold")).toHaveLength(0);

    const allCards = wrapper.findAll(".version-card");
    expect(allCards.length).toBeGreaterThanOrEqual(33);

    const seenIds = new Set<string>();
    for (const card of allCards) {
      const el = card.element;
      const id = el.getAttribute("id") ?? "";
      expect(id).toMatch(/^(vd3|charts|flowchart)-\d+-\d+-\d+(-initial)?$/);
      expect(seenIds.has(id)).toBe(false);
      seenIds.add(id);

      const header = el.querySelector(".version-header");
      expect(header).not.toBeNull();
      expect(header!.querySelector(".vd-icon")).not.toBeNull();
      expect(header!.textContent ?? "").toMatch(
        /(January|February|March|April|May|June|July|August|September|October|November|December) 202\d\b/,
      );

      const body = el.querySelector(".version-body");
      expect(body).not.toBeNull();
      expect(body!.querySelector("p.vd-text-muted")).not.toBeNull();

      const groups = body!.querySelectorAll(".change-group");
      expect(groups.length).toBeGreaterThanOrEqual(1);
      for (const group of groups) {
        expect(group.querySelector("h5")).not.toBeNull();
        expect(group.querySelector("ul.change-list")).not.toBeNull();
      }

      const allUls = body!.querySelectorAll("ul");
      expect(allUls.length).toBe(groups.length);
      for (const ul of allUls) {
        expect(ul.classList.contains("change-list")).toBe(true);
      }

      const allLis = body!.querySelectorAll("li");
      expect(allLis.length).toBeGreaterThanOrEqual(1);
      for (const li of allLis) {
        expect(li.classList.contains("change-item")).toBe(true);
        expect(li.querySelector(".vd-icon")).not.toBeNull();
        expect(li.querySelector("strong")).not.toBeNull();
        expect(li.querySelector("p")).not.toBeNull();
      }

      const links = card.findAllComponents(RouterLinkStub);
      expect(links.length).toBeGreaterThanOrEqual(1);
      for (const link of links) {
        expect(String(link.props("to"))).toMatch(/^\//);
      }
    }
  }, 15_000);
});
