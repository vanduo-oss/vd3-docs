import type { PaletteDef } from "@vanduo-oss/vd3";
import "./open-color.css";
import "./radix.css";
import "./catppuccin.css";

export const DOCS_PALETTE_OPTIONS: readonly PaletteDef[] = [
  {
    key: "fibonacci",
    name: "Fibonacci",
    description: "Golden-angle OKLCH palette — Vanduo's native default.",
  },
  {
    key: "open-color",
    name: "Open Color",
    description: "Classic Open Color scheme via the open-color package.",
  },
  {
    key: "radix",
    name: "Radix",
    description: "Radix UI perceptually balanced color scales.",
  },
  {
    key: "catppuccin",
    name: "Catppuccin",
    description: "Soothing pastel palette (Latte & Mocha accents).",
  },
];
