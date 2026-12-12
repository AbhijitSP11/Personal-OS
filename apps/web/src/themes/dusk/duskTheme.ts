// Personal OS theme: Hallmark's "Dusk" material (usehallmark.com/themes/dusk)
// mapped onto Astryx tokens, app scope. Per Hallmark's app-screen rules the
// theme lends palette, faces and radius only; layout comes from Astryx.
// Dark-only by design (BRD §12: dark-first).
import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

export const colorModes = ["dark"];

// Dusk tokens, converted from OKLCH (see docs/DESIGN.md).
const paper = "#0e1017"; // page, oklch(17.5% .014 268)
const paper2 = "#151820"; // panels and sidebar
const paper3 = "#1e212a"; // cards, popovers
const ink = "#f4f1ed";
const ink2 = "#caced4";
const muted = "#999fa9";
const rule = "#2a2e36";
const accent = "#a0b0f4"; // periwinkle signal
const accentInk = "#0f1223";

export const duskTheme = defineTheme({
  name: "dusk",
  extends: neutralTheme,
  palette: themePalette({
    accent,
    neutral: "#5d6170",
    recipe: "astryx-oklch-v2",
  }),
  typography: {
    scale: { base: 14, ratio: 1.15 },
    // Self-hosted via @fontsource-variable, imported in app/globals.css.
    body: { family: "Wix Madefor Text Variable", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
    heading: {
      family: "Wix Madefor Display Variable",
      fallbacks: "ui-sans-serif, system-ui, sans-serif",
      weight: "500",
    },
  },
  radius: { base: 6, multiplier: 1 },
  tokens: {
    "--color-background-body": [paper, paper],
    "--color-background-surface": [paper2, paper2],
    "--color-background-card": [paper3, paper3],
    "--color-background-popover": [paper3, paper3],
    "--color-text-primary": [ink, ink],
    "--color-text-secondary": [ink2, ink2],
    "--color-icon-secondary": [muted, muted],
    "--color-border": [rule, rule],
    "--color-accent": [accent, accent],
    "--color-on-accent": [accentInk, accentInk],
  },
});
