import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Turnstile, the contact form's spam check, is the only thing that comes from
 * another host. A new third-party script, image or embed must be added here
 * first, or the browser blocks it.
 *
 * 'unsafe-inline' for scripts is deliberate. Every page is prerendered and
 * carries dozens of inline scripts from Next, and a nonce exists only per
 * request, so using one would make every page dynamic and uncached.
 *
 * In development React needs eval for its error stacks, and Vercel Analytics
 * loads a debug script from its own host instead of /_vercel/insights.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

const nextConfig: NextConfig = {
  // Strict-Transport-Security is absent on purpose: Vercel already sends it, and
  // includeSubDomains from the www host would cover *.www only.
  headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
      }
    ];
  },
  // The case studies live under /work/, but have no list of their own.
  async redirects() {
    return [
      { source: "/work", destination: "/#projects", permanent: false },
      { source: "/id/work", destination: "/id#projects", permanent: false }
    ];
  },
  experimental: {
    // Enables app/global-not-found.tsx, the 404 page for every unmatched URL.
    // With two root layouts (app/(en), app/id) there is no single layout to
    // render a not-found.tsx inside, and a catch-all route calling notFound()
    // answered with Next's error shell: no lang, no theme script, wrong title.
    globalNotFound: true
  }
};

export default nextConfig;
