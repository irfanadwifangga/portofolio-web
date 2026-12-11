import { existsSync } from "node:fs";
import { join } from "node:path";
import DecryptedText from "@/components/decrypted-text";
import { CodeEditor } from "@/components/code-editor";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
// Go's default mark is white; GoMark swaps in its dark variant on the light theme.
import { Mark } from "@/lib/marks";
import { GoMark } from "@/lib/tech-icons";

/**
 * Rendered here, in a server component, so the four language marks reach the
 * browser as markup instead of dragging @thesvg/react into the hero's client
 * chunk. Each of those modules carries every variant of its icon.
 */
const LANG_ICONS = {
  typescript: <Mark id="typescript" width={14} height={14} />,
  javascript: <Mark id="javascript" width={14} height={14} />,
  java: <Mark id="java" width={14} height={14} className="light:brightness-90" />,
  python: <Mark id="python" width={14} height={14} />,
  go: <GoMark width={14} height={14} />,
  csharp: <Mark id="csharp" width={14} height={14} />
};

/** The button appears once this file is in public/. Checked at build time. */
const CV_PATH = "/Irfana-Dwi-Fangga-CV.pdf";

export function Hero({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).hero;
  const hasCv = existsSync(join(process.cwd(), "public", CV_PATH));

  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden pt-14">
      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            <DecryptedText
              text={t.role}
              speed={38}
              useOriginalCharsOnly={false}
              characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ01<>/_"
              parentClassName="tracking-[0.18em]"
              encryptedClassName="text-muted-2"
            />
          </p>
          <h1 className="mt-3 font-serif text-6xl leading-none tracking-tight sm:text-7xl">
            <DecryptedText
              text="Irfana D. F"
              speed={45}
              useOriginalCharsOnly
              encryptedClassName="text-muted-2"
            />
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            <DecryptedText
              text={t.lead}
              speed={5}
              useOriginalCharsOnly
              encryptedClassName="text-encrypted"
            />
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#deep-dives"
              className="rounded-md border border-transparent bg-foreground px-5 py-2.5 font-mono text-sm font-medium text-background transition-[background-color,transform] duration-150 ease-out hover:bg-[color-mix(in_srgb,var(--foreground)_82%,var(--background))] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:outline-none">
              <DecryptedText
                text={t.primaryCta}
                speed={30}
                useOriginalCharsOnly
                encryptedClassName="text-background/40"
              />
            </a>
            <a
              href="#contact"
              className="rounded-md border border-border bg-background hover:bg-surface-2 px-5 py-2.5 font-mono text-sm text-foreground transition-[background-color,border-color,transform] duration-150 ease-out hover:border-accent active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:outline-none">
              <DecryptedText
                text={t.secondaryCta}
                speed={30}
                useOriginalCharsOnly
                encryptedClassName="text-muted-2"
              />
            </a>
            {hasCv ? (
              <a
                href={CV_PATH}
                download
                className="rounded-md border border-border bg-background hover:bg-surface-2 px-5 py-2.5 font-mono text-sm text-foreground transition-[background-color,border-color,transform] duration-150 ease-out hover:border-accent active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:outline-none">
                {t.downloadCv}
              </a>
            ) : null}
          </div>
          <p className="mt-8 font-mono text-xs text-muted-2">
            <DecryptedText
              text={t.location}
              speed={22}
              useOriginalCharsOnly={false}
              characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·"
              encryptedClassName="text-encrypted"
            />
          </p>
        </div>

        <div className="flex min-w-0 justify-center lg:justify-end">
          <CodeEditor langIcons={LANG_ICONS} tabsLabel={t.editorTabs} />
        </div>
      </div>
    </section>
  );
}
