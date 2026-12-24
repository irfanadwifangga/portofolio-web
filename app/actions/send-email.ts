"use server";

import { headers } from "next/headers";
import nodemailer from "nodemailer";
import { validateContact, type ContactPayload } from "@/lib/contact-validation";
import { escapeHtml } from "@/lib/escape-html";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { SITE_HOST } from "@/lib/site";
import {
  refuseReason,
  TURNSTILE_ACTION,
  type TurnstileReply,
  type TurnstileRules
} from "@/lib/turnstile-verdict";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

interface SendEmailResult {
  ok: boolean;
  message: string;
}

/* -------------------------------------------------------------------------- */
/*  Spam check: Cloudflare Turnstile                                          */
/* -------------------------------------------------------------------------- */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** Cloudflare answers well within a second, and the visitor is waiting. */
const VERIFY_TIMEOUT_MS = 5_000;

const isDevelopment = process.env.NODE_ENV === "development";

const RULES: TurnstileRules = {
  hosts: new Set([SITE_HOST, `www.${SITE_HOST}`, ...(isDevelopment ? ["localhost", "127.0.0.1"] : [])]),
  action: TURNSTILE_ACTION,
  // Cloudflare's test keys let everyone through, so the live site refuses them.
  allowTestKeys: isDevelopment || process.env.VERCEL_ENV === "preview"
};

async function passesSpamCheck(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[turnstile] Missing TURNSTILE_SECRET_KEY");
    return false;
  }

  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS)
    });
    const reason = refuseReason((await response.json()) as TurnstileReply, RULES);
    if (reason) console.warn(`[turnstile] Refused: ${reason}`);
    return reason === null;
  } catch (err) {
    console.error("[turnstile] Network error:", err);
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/*  In-memory rate limiter — 1 email per IP per 60 s                          */
/* -------------------------------------------------------------------------- */

const recentSenders = new Map<string, number>();
const COOLDOWN_MS = 60_000;

function isRateLimited(ip: string): boolean {
  const last = recentSenders.get(ip);
  if (last && Date.now() - last < COOLDOWN_MS) return true;
  recentSenders.set(ip, Date.now());
  // Prevent the map from growing unbounded in long-running processes.
  if (recentSenders.size > 500) {
    const now = Date.now();
    for (const [k, v] of recentSenders) {
      if (now - v > COOLDOWN_MS) recentSenders.delete(k);
    }
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/*  Transporter                                                               */
/* -------------------------------------------------------------------------- */

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_PORT !== "587",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/* -------------------------------------------------------------------------- */
/*  Server Action                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Sends the contact form to the owner's inbox.
 *
 * `locale` picks the language of the message shown back to the visitor. It
 * comes from the client, so anything that is not a known locale falls back to
 * English. The email itself stays English and says which language the visitor
 * wrote from, so the owner knows how to reply.
 */
export async function sendEmail(
  locale: string,
  payload: ContactPayload,
  spamCheckToken: string,
  honeypot?: string
): Promise<SendEmailResult> {
  const lang = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const t = getDictionary(lang).contact.server;

  /* --- honeypot — silent rejection so bots think they succeeded --- */
  if (honeypot) {
    return { ok: true, message: t.sent };
  }

  /* --- env guard --- */
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error("[send-email] Missing SMTP_USER or SMTP_PASS");
    return { ok: false, message: t.notConfigured };
  }

  /* --- spam check --- */
  if (!spamCheckToken || !(await passesSpamCheck(spamCheckToken))) {
    return { ok: false, message: t.captchaFailed };
  }

  /* --- validation --- */
  const error = validateContact(payload);
  if (error) return { ok: false, message: t[error] };

  /* --- rate limit (best-effort, per server instance) --- */
  // Vercel overwrites these headers, so the visitor cannot choose the key. The
  // sender address is only the fallback for hosts that send neither.
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-real-ip") ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() ||
    payload.email;
  if (isRateLimited(ip)) {
    return { ok: false, message: t.rateLimited };
  }

  /* --- send --- */
  try {
    const transport = createTransport();
    const html = {
      name: escapeHtml(payload.name),
      email: escapeHtml(payload.email),
      subject: escapeHtml(payload.subject),
      body: escapeHtml(payload.body),
    };
    await transport.sendMail({
      from: { name: payload.name, address: process.env.SMTP_USER },
      replyTo: { name: payload.name, address: payload.email },
      to: process.env.CONTACT_RECIPIENT || process.env.SMTP_USER,
      subject: `[Portfolio] ${payload.subject}`,
      text: [
        `From: ${payload.name} <${payload.email}>`,
        `Subject: ${payload.subject}`,
        `Language: ${lang}`,
        "",
        payload.body,
      ].join("\n"),
      html: `
        <div style="font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 0;">
          <!-- Branding -->
          <p style="margin: 0 0 32px; font-family: monospace; font-size: 12px; color: #9ca3af; letter-spacing: 0.3px;">irfana.tech · contact form</p>

          <!-- Meta -->
          <p style="margin: 0; font-size: 15px; color: #111;">
            <strong>${html.name}</strong>
            <span style="color: #9ca3af;"> · </span>
            <a href="mailto:${html.email}" style="color: #6b7280; text-decoration: none;">${html.email}</a>
          </p>
          <p style="margin: 6px 0 0; font-size: 13px; color: #9ca3af;">${html.subject}</p>
          <p style="margin: 6px 0 0; font-size: 13px; color: #9ca3af;">Language: ${lang}</p>

          <!-- Divider -->
          <hr style="border: none; border-top: 1px solid #f0f0f0; margin: 24px 0;" />

          <!-- Body -->
          <div style="font-size: 14px; line-height: 1.75; color: #374151; white-space: pre-wrap;">${html.body}</div>

          <!-- Footer -->
          <hr style="border: none; border-top: 1px solid #f0f0f0; margin: 32px 0 16px;" />
          <p style="margin: 0; font-size: 11px; color: #c4c4c4;">${new Date().toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</p>
        </div>
      `,
    });

    return { ok: true, message: t.sent };
  } catch (err) {
    console.error("[send-email]", err);
    return { ok: false, message: t.failed };
  }
}
