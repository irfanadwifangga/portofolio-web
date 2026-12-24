import { homeCardAlt, renderHomeCard } from "@/lib/og";

export const alt = homeCardAlt("id");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderHomeCard("id");
}
