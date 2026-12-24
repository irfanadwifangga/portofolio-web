import type { Metadata } from "next";
import { CaseStudyPage } from "@/components/case-study";
import { caseStudies } from "@/lib/content";
import { caseStudyMetadata } from "@/lib/i18n/metadata";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Any other address answers with the 404 page. */
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return caseStudyMetadata("id", (await params).slug);
}

export default async function IndonesianCaseStudy({ params }: Props) {
  return <CaseStudyPage locale="id" slug={(await params).slug} />;
}
