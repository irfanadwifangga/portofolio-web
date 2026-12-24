import type { ReactNode } from "react";
import { ExternalLink } from "@/components/external-link";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { CONTACT_EMAIL, CV_PATH, PROFILES } from "@/lib/site";

/** Every way to reach the owner, for the closing section of a page. */
export function ContactLinks({ locale, children }: { locale: Locale; children?: ReactNode }) {
  return (
    <div className="grid justify-items-start gap-6">
      <a href={`mailto:${CONTACT_EMAIL}`} className="type-heading">
        {CONTACT_EMAIL}
      </a>
      <div className="flex flex-wrap gap-3">
        {/* A page's main action, when it has one, comes first. */}
        {children}
        {PROFILES.map(({ label, href }) => (
          <ExternalLink key={href} href={href} locale={locale} className="pill-line">
            {label}
          </ExternalLink>
        ))}
        <a href={CV_PATH} download className="pill-line">
          {getDictionary(locale).common.downloadCv}
        </a>
      </div>
    </div>
  );
}
