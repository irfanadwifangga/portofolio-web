/**
 * English copy for every piece of interface text on the site.
 *
 * `Dictionary` is derived from this object and id.ts must satisfy it, so a key
 * added here without an Indonesian translation is a type error. The products,
 * case studies and experience live in lib/content.ts instead, with `{ en, id }`
 * on each text field.
 *
 * No `as const`: the type describes the shape, not the English wording.
 * Import-free, so tests and scripts can load it straight into Node.
 */
export const en = {
  meta: {
    title: "Irfana Dwi Fangga — Fullstack Developer",
    description:
      "Fullstack developer, backend-first — payment-critical systems, real-time integrations, and REST APIs. Next.js, TypeScript, Go, Prisma.",
    ogLocale: "en_US"
  },
  header: {
    label: "Main navigation",
    place: "Fullstack developer, Jakarta"
  },
  /** The links to each section, and the headings of those that have one. */
  sections: {
    projects: "Projects",
    experience: "Experience",
    stack: "Tech",
    contact: "Contact"
  },
  menu: {
    open: "Menu",
    close: "Close"
  },
  theme: {
    unknown: "Switch color theme",
    toLight: "Switch to light theme",
    toDark: "Switch to dark theme"
  },
  /** Names the other language, in that language. */
  language: {
    label: "Indonesia",
    switchLabel: "Switch to Indonesian"
  },
  toast: {
    region: "Notifications",
    dismiss: "Dismiss"
  },
  common: {
    newTab: "(opens in a new tab)",
    downloadCv: "Download CV"
  },
  hero: {
    role: "Fullstack Developer",
    lead: "I build stores, payroll and point-of-sale systems whose numbers add up. Backend is my focus.",
    contact: "Get in touch"
  },
  caseStudy: {
    problem: "The problem",
    approach: "How I solved it",
    result: "The result",
    about: "About the project",
    stack: "Tech",
    next: "Next: {title}",
    writeMessage: "Write a message",
    card: "Case study by {name}"
  },
  simulation: {
    title: "Try sending it again and again",
    lead: "This simulates one order in your browser, not the real system. Send the notification as often as you like.",
    received: "Notifications received",
    given: "Items given",
    log: "What happened to the last notifications",
    empty: "Nothing yet. Send the first notification.",
    granted: "Notification {n} is genuine, item given",
    stopped: "Notification {n} stopped, already PAID",
    rejected: "Notification {n} rejected, the signature does not match",
    send: "Send a payment notification",
    sendFake: "Send a fake one",
    newOrder: "Start a new order"
  },
  contact: {
    title: "Let's talk",
    lead: "I'm based in West Jakarta and open to remote freelance work, backend first.",
    form: {
      name: "Full name",
      email: "Email",
      subject: "Subject",
      body: "Message",
      errors: {
        nameRequired: "Name is required",
        emailRequired: "Email is required",
        emailInvalid: "Invalid email",
        subjectRequired: "Subject is required",
        bodyRequired: "Message is required"
      },
      sending: "Sending...",
      sent: "Sent!",
      send: "Send message",
      shortcut: "or press Ctrl + Enter",
      unexpected: "Something went wrong. Please try again.",
      captchaError: "The spam check did not load. Try again, or send an email instead.",
      captchaClick: "One more step: tick the box above the button, then send again."
    },
    server: {
      nameRequired: "Name is required.",
      nameTooLong: "Name is too long.",
      emailInvalid: "Please enter a valid email address.",
      emailTooLong: "Email address is too long.",
      subjectRequired: "Subject is required.",
      subjectTooLong: "Subject is too long.",
      bodyRequired: "Message is required.",
      bodyTooLong: "Message is too long (max 5 000 chars).",
      notConfigured: "Mail service is not configured.",
      captchaFailed: "The spam check failed. Try again, or send an email instead.",
      rateLimited: "You've sent a message recently. Please wait a minute.",
      sent: "Message sent! I'll get back to you soon.",
      failed: "Failed to send message. Please try again later."
    }
  },
  footer: {
    toTop: "Back to top"
  },
  notFound: {
    title: "Page not found — Irfana Dwi Fangga",
    message: "This page doesn't exist, or it moved.",
    home: "Back to home",
    contact: "Get in touch"
  }
};

export type Dictionary = typeof en;
