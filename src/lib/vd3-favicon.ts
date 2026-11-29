import {
  installThemeFavicon,
  sanitizeFaviconColor,
  toSvgDataUrl,
  type ThemeFaviconOptions,
  type ThemeFaviconPalette,
} from "@vanduo-oss/vd3";

export const VD3_FAVICON_FALLBACK = {
  outer: "#bbfff8",
  innerLight: "#56d4ca",
  innerDark: "#176e69",
  ring: "#8bcfcb",
  stroke: "#e9fffc",
} as const;

export const sanitizeCssColor = sanitizeFaviconColor;

export function buildVd3FaviconSvg(
  outer: string,
  innerLight: string,
  innerDark: string,
  ring: string = VD3_FAVICON_FALLBACK.ring,
  stroke: string = VD3_FAVICON_FALLBACK.stroke,
): string {
  const safeOuter = sanitizeCssColor(outer) || VD3_FAVICON_FALLBACK.outer;
  const safeMid =
    sanitizeCssColor(innerLight) || VD3_FAVICON_FALLBACK.innerLight;
  const safeDark =
    sanitizeCssColor(innerDark) || VD3_FAVICON_FALLBACK.innerDark;
  const safeRing = sanitizeCssColor(ring) || VD3_FAVICON_FALLBACK.ring;
  const safeStroke = sanitizeCssColor(stroke) || VD3_FAVICON_FALLBACK.stroke;

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 204 204" fill="none">',
    `<circle cx="102" cy="102" r="77.3314" stroke="${safeRing}" stroke-width="2.2"/>`,
    `<circle cx="101.998" cy="142.289" r="24.444" fill="${safeOuter}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="67.1078" cy="81.855" r="24.444" fill="${safeOuter}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="136.891" cy="81.855" r="24.444" fill="${safeOuter}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="83.5283" cy="112.665" r="14.9641" fill="${safeMid}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="101.999" cy="80.6703" r="14.9641" fill="${safeMid}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="120.472" cy="112.665" r="14.9641" fill="${safeMid}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="101.999" cy="123.33" r="8.64418" fill="${safeDark}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="83.5268" cy="91.335" r="8.64418" fill="${safeDark}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    `<circle cx="120.472" cy="91.335" r="8.64418" fill="${safeDark}" stroke="${safeStroke}" stroke-width="1.8"/>`,
    "</svg>",
  ].join("");
}

export function vd3FaviconDataUrl(
  outer: string,
  innerLight: string,
  innerDark: string,
): string {
  return toSvgDataUrl(buildVd3FaviconSvg(outer, innerLight, innerDark));
}

export const vd3FaviconOptions: ThemeFaviconOptions = {
  renderSvg: (palette: ThemeFaviconPalette) =>
    buildVd3FaviconSvg(
      palette.light,
      palette.mid,
      palette.dark,
      palette.ring,
      palette.stroke,
    ),
};

export function installVd3Favicon(doc: Document = document): () => void {
  return installThemeFavicon({
    ...vd3FaviconOptions,
    document: doc,
  });
}
