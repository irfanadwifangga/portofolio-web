import { caseStudies } from "@/lib/content";
import { caseStudyCardAlt, renderCaseStudyCard } from "@/lib/og";

export const alt = caseStudyCardAlt("en");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Without this the card would be drawn again for every request.
export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  return renderCaseStudyCard("en", (await params).slug);
}
