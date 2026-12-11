import type { ComponentType, SVGProps } from "react";
// Every icon draws from the page's mark sprite (lib/marks.tsx); the themed
// marks switch artwork on the light page.
import {
  AstroMark,
  GoMark,
  markIcon,
  PostmanMark,
  PowerAutomateMark,
  PrismaMark,
  ReactMark,
  TailwindMark,
  VercelMark
} from "@/lib/tech-icons";

import type { Localized } from "@/lib/i18n/locales";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export interface TechItem {
  name: string;
  Icon: IconType;
}

export interface TechGroup {
  category: Localized<string>;
  items: TechItem[];
}

/* Only what a project on this page, or the day job, actually uses. */
export const techGroups: TechGroup[] = [
  {
    category: { en: "Languages", id: "Bahasa pemrograman" },
    items: [
      { name: "TypeScript / JavaScript", Icon: markIcon("typescript") },
      { name: "Python", Icon: markIcon("python") },
      { name: "Go", Icon: GoMark },
      { name: "Java", Icon: markIcon("java") },
      { name: "C#", Icon: markIcon("csharp") }
    ]
  },
  {
    category: { en: "Frontend", id: "Frontend" },
    items: [
      { name: "Next.js", Icon: markIcon("nextjs") },
      { name: "React", Icon: ReactMark },
      { name: "Astro", Icon: AstroMark },
      { name: "Vite", Icon: markIcon("vite") },
      { name: "Tailwind CSS", Icon: TailwindMark }
    ]
  },
  {
    category: { en: "Backend", id: "Backend" },
    items: [
      { name: "Node.js", Icon: markIcon("nodejs") },
      { name: "Express", Icon: markIcon("express") }
    ]
  },
  {
    category: { en: "Database", id: "Basis data" },
    items: [
      { name: "PostgreSQL", Icon: markIcon("postgresql") },
      { name: "Prisma", Icon: PrismaMark },
      { name: "Supabase", Icon: markIcon("supabase") },
      { name: "SQLite", Icon: markIcon("sqlite") }
    ]
  },
  {
    category: { en: "Tools", id: "Tools" },
    items: [
      { name: "Git", Icon: markIcon("git") },
      { name: "GitHub Actions", Icon: markIcon("github-actions") },
      { name: "Docker", Icon: markIcon("docker") },
      { name: "Vercel", Icon: VercelMark },
      { name: "AWS", Icon: markIcon("aws") },
      { name: "Google Cloud", Icon: markIcon("google-cloud") },
      { name: "Postman", Icon: PostmanMark }
    ]
  },
  {
    category: { en: "At work", id: "Di kantor" },
    items: [
      { name: "Business Central", Icon: markIcon("business-central") },
      { name: "Power Automate", Icon: PowerAutomateMark }
    ]
  }
];

// Empty is a valid state: the section hides the Learning row rather than
// rendering a heading with nothing under it.
export const learningStack: TechItem[] = [];
