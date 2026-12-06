import type { Locale } from "@/i18n/locales";

/**
 * One chapter's citation, in a shape a reader can paste into a reference list.
 *
 * TAMU is the author; the date the chapter was last reviewed, and the date the
 * reader consulted it, are both part of the reference — the same two dates the
 * article page already shows.
 */
export function buildCitation(input: {
  title: string;
  url: string;
  reviewed: string;
  locale: Locale;
  archive: string;
  accessedLabel: string;
  accessed?: Date;
}) {
  const accessed = (input.accessed ?? new Date()).toISOString().slice(0, 10);
  if (input.locale === "ne") {
    return `TAMU। «${input.title}» ${input.archive}, ${input.reviewed}। ${input.url} (${input.accessedLabel} ${accessed})।`;
  }
  return `TAMU. “${input.title}.” ${input.archive}. Reviewed ${input.reviewed}. ${input.url} (${input.accessedLabel.toLowerCase()} ${accessed}).`;
}
