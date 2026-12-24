import { Archivo } from "next/font/google";

// The only typeface on the site. Weight comes with every variable font; the
// width axis has to be asked for, and gives the headings their stretch.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
  // Next's own stand-in fits running text, but not wide headings. Ours is in
  // app/globals.css.
  adjustFontFallback: false,
  fallback: ["Archivo Stand-in"]
});

/** The class that exposes the font as a CSS variable; set on <html>. */
export const FONT_VARIABLES = archivo.variable;
