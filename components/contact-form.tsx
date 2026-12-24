"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { sendEmail } from "@/app/actions/send-email";
import { useToast } from "@/components/toast";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { useTurnstile } from "@/lib/use-turnstile";

const MAX_BODY = 2000;
/** From here on the form shows how much room is left. */
const COUNT_FROM = 1800;

const EMPTY = { name: "", email: "", subject: "", body: "" };

type Field = keyof typeof EMPTY;
type Errors = Partial<Record<Field, string>>;

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

/** Focus thickens the field's own line; the page's ring around it is too heavy here. */
const CONTROL =
  "min-h-13 w-full rounded-2xl border border-field bg-transparent px-4 py-3 -outline-offset-1 focus-visible:outline-2 aria-invalid:border-error";

export function ContactForm({
  locale,
  copy
}: {
  locale: Locale;
  copy: Dictionary["contact"]["form"];
}) {
  const toast = useToast();
  const { box, start, token, renew } = useTurnstile(SITE_KEY, locale);
  const [form, setForm] = React.useState(EMPTY);
  const [errors, setErrors] = React.useState<Errors>({});
  const [honeypot, setHoneypot] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const set = (field: Field) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: field === "body" ? value.slice(0, MAX_BODY) : value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  /** Shows what is missing and moves to the first of it. True when all is well. */
  const validateAll = (): boolean => {
    const next: Errors = {};
    if (!form.name.trim()) next.name = copy.errors.nameRequired;
    if (!form.email.trim()) next.email = copy.errors.emailRequired;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = copy.errors.emailInvalid;
    if (!form.subject.trim()) next.subject = copy.errors.subjectRequired;
    if (!form.body.trim()) next.body = copy.errors.bodyRequired;

    // In the page before the focus moves, so a screen reader reads them out.
    flushSync(() => setErrors(next));
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (sending || !validateAll()) return;
    setSending(true);
    try {
      const answer = await token();
      if ("refused" in answer) {
        toast(answer.refused === "click" ? copy.captchaClick : copy.captchaError);
        return;
      }
      const result = await sendEmail(locale, form, answer.token, honeypot).finally(renew);
      toast(result.message);
      if (!result.ok) return;
      setForm(EMPTY);
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } catch {
      toast(copy.unexpected);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      onFocus={start}
      noValidate
      className="grid grid-cols-2 content-start gap-4.5 max-sm:grid-cols-1">
      {/* Hidden from people; a simple bot fills it in and gives itself away. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <FormField label={copy.name} error={errors.name}>
        {(control) => (
          <input {...control} name="name" type="text" autoComplete="name" value={form.name} onChange={set("name")} />
        )}
      </FormField>
      <FormField label={copy.email} error={errors.email}>
        {(control) => (
          <input {...control} name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        )}
      </FormField>
      <FormField label={copy.subject} error={errors.subject} wide>
        {(control) => (
          <input {...control} name="subject" type="text" value={form.subject} onChange={set("subject")} />
        )}
      </FormField>
      <FormField
        label={copy.body}
        error={errors.body}
        hint={form.body.length >= COUNT_FROM ? `${form.body.length}/${MAX_BODY}` : undefined}
        wide>
        {(control) => (
          <textarea
            {...control}
            name="body"
            rows={5}
            value={form.body}
            onChange={set("body")}
            className={`${CONTROL} block resize-y`}
          />
        )}
      </FormField>

      {/* Empty, and without height, unless Cloudflare wants a click. */}
      <div ref={box} className="col-span-full" />

      <div className="col-span-full flex items-center gap-4">
        {/* Not `disabled`: that would drop the keyboard focus halfway. */}
        <button type="submit" aria-disabled={sending} className="pill aria-disabled:opacity-60">
          {sending ? copy.sending : sent ? copy.sent : copy.send}
        </button>
        <span className="text-sm text-muted narrow:hidden">{copy.shortcut}</span>
      </div>
    </form>
  );
}

interface ControlProps {
  id: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** A label, its control, and what is wrong with it underneath. */
function FormField({
  label,
  error,
  hint,
  wide = false,
  children
}: {
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: (control: ControlProps) => React.ReactNode;
}) {
  const id = React.useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div className={`grid content-start gap-1.5 ${wide ? "col-span-full" : ""}`}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children({
        id,
        className: CONTROL,
        "aria-invalid": Boolean(error),
        "aria-describedby": note ? noteId : undefined
      })}
      {note ? (
        <p id={noteId} className={`text-sm ${error ? "text-error" : "text-muted"}`}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
