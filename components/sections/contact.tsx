import { ContactForm } from "@/components/contact-form";
import { ContactLinks } from "@/components/contact-links";
import { ToastProvider } from "@/components/toast";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";

/** The end of the home page. With the footer it fills one screen. */
export function Contact({ locale }: { locale: Locale }) {
  const { contact, toast } = getDictionary(locale);

  return (
    <section
      id="contact"
      data-tone="closing"
      className="mt-section min-h-[calc(100svh-var(--spacing-footer))] pt-20 narrow:pt-12">
      <div className="wrap">
        <h2 data-arrives className="type-title">{contact.title}</h2>
        <div className="mt-9 grid grid-cols-2 gap-x-16 gap-y-12 narrow:grid-cols-1">
          <div>
            <p className="type-lead mb-7 max-w-[24em]">{contact.lead}</p>
            <ContactLinks locale={locale} />
          </div>
          <ToastProvider labels={toast}>
            <ContactForm locale={locale} copy={contact.form} />
          </ToastProvider>
        </div>
      </div>
    </section>
  );
}
