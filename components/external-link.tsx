import type { ReactNode } from "react";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";

/** A link to another site. It opens in a new tab, and screen readers say so. */
export function ExternalLink({
  href,
  locale,
  className,
  children
}: {
  href: string;
  locale: Locale;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> {getDictionary(locale).common.newTab}</span>
    </a>
  );
}
