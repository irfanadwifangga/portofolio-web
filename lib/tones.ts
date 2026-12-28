import type { ProjectId } from "@/lib/content";

/**
 * Each product's colour, and the colour of text on it, for the social cards.
 *
 * The card generator cannot read CSS, so this repeats the [data-tone] blocks of
 * app/globals.css. tests/tokens.test.mjs keeps the two the same.
 */
export const TONES: Record<ProjectId, { background: string; foreground: string }> = {
  seria: { background: "#7ccdd6", foreground: "#000000" },
  "seria-store": { background: "#ff9a08", foreground: "#000000" },
  "seria-cms": { background: "#6b3412", foreground: "#ffffff" },
  "gm-workspace": { background: "#612cbc", foreground: "#ffffff" },
  rstpos: { background: "#d90e27", foreground: "#ffffff" },
  kaseto: { background: "#aabdee", foreground: "#000000" }
};
