import type { Locale } from "./locales";

/** `"2026-01"`: year, then a 1-based month. */
export type YearMonth = `${number}-${number}`;

/** A span of months. `end === start` is a single month. */
export interface Period {
  start: YearMonth;
  end: YearMonth | "present";
}

const MONTHS: Record<Locale, readonly string[]> = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ],
  id: [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ]
};

const WORDS: Record<Locale, { to: string; now: string }> = {
  en: { to: "to", now: "now" },
  id: { to: "sampai", now: "sekarang" }
};

function parts(value: YearMonth, locale: Locale): { month: string; year: string } {
  const [year, month] = value.split("-");
  const name = MONTHS[locale][Number(month) - 1];
  if (!name) throw new Error(`Invalid month in period: ${value}`);
  return { month: name, year };
}

/**
 * A period in words: "January 2026 to now", "Februari sampai Juni 2026", or a
 * single month. The year appears once when both months share it.
 */
export function formatPeriod(period: Period, locale: Locale): string {
  const start = parts(period.start, locale);
  const { to, now } = WORDS[locale];
  if (period.end === "present") return `${start.month} ${start.year} ${to} ${now}`;

  const end = parts(period.end, locale);
  if (period.end === period.start) return `${end.month} ${end.year}`;
  const from = start.year === end.year ? start.month : `${start.month} ${start.year}`;
  return `${from} ${to} ${end.month} ${end.year}`;
}
