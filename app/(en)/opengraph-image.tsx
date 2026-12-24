import { homeCardAlt, renderHomeCard } from "@/lib/og";

export const alt = homeCardAlt("en");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderHomeCard("en");
}
