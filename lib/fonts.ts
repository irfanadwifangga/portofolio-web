import { GeistSans } from "geist/font/sans";
import { Instrument_Serif } from "next/font/google";

// The editorial face, for the name in the hero and the section titles. Preloaded: it is above the fold.
const serif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-serif-src",
  display: "swap"
});

/** Class names that expose the font CSS variables; set on <html>. */
export const FONT_VARIABLES = `${GeistSans.variable} ${serif.variable}`;
