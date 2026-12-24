import type { Localized } from "@/lib/i18n/locales";

export interface TechGroup {
  category: Localized<string>;
  items: string[];
}

/** Only what a project on this site, or the day job, actually uses. */
export const techGroups: TechGroup[] = [
  {
    category: { en: "Languages", id: "Bahasa pemrograman" },
    items: ["TypeScript", "JavaScript", "Python", "Go", "Java", "C#"]
  },
  {
    category: { en: "Frontend", id: "Frontend" },
    items: ["Next.js", "React", "Astro", "Vite", "Tailwind CSS"]
  },
  {
    category: { en: "Backend", id: "Backend" },
    items: ["Node.js", "Express"]
  },
  {
    category: { en: "Databases", id: "Basis data" },
    items: ["PostgreSQL", "Prisma", "Supabase", "SQLite"]
  },
  {
    category: { en: "Tools", id: "Tools" },
    items: ["Git", "GitHub Actions", "Docker", "Vercel", "AWS", "Google Cloud", "Postman"]
  },
  {
    category: { en: "At work", id: "Di kantor" },
    items: ["Business Central", "Power Automate"]
  }
];
