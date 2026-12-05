import { cases } from "./cases.js";

export const storageKey = "houqing.fieldnotes.v1";
export const blankBook = () => ({ version: 1, drafts: {}, entries: [] });
export const newDraft = () => ({
  step: 0,
  prior: 50,
  after: 50,
  picks: [],
  note: "",
});

export function posterior(prior, hit, falseAlarm) {
  const positive = prior * hit;
  const total = positive + (100 - prior) * falseAlarm;
  return total === 0 ? null : (100 * positive) / total;
}

export function matches(picks, expected) {
  return (
    picks.length === expected.length && expected.every((i) => picks.includes(i))
  );
}

function validDraft(item, d) {
  const pct = (n) => Number.isInteger(n) && n >= 0 && n <= 100;
  return (
    d &&
    Number.isInteger(d.step) &&
    d.step >= 0 &&
    d.step <= 3 &&
    pct(d.prior) &&
    pct(d.after) &&
    typeof d.note === "string" &&
    d.note.length <= 600 &&
    Array.isArray(d.picks) &&
    d.picks.every(
      (i) => Number.isInteger(i) && i >= 0 && i < item.options.length,
    ) &&
    new Set(d.picks).size === d.picks.length &&
    (item.mode === "multiple" || d.picks.length <= 1) &&
    (d.step < 2 || d.picks.length > 0)
  );
}

export function readBook(raw) {
  const book = blankBook();
  if (!raw) return book;
  const data = JSON.parse(raw);
  if (data?.version !== 1) return book;
  for (const item of cases) {
    const d = data.drafts?.[item.id];
    if (validDraft(item, d)) book.drafts[item.id] = d;
  }
  const ids = new Set();
  for (const e of Array.isArray(data.entries) ? data.entries : []) {
    const item = cases.find((c) => c.id === e?.caseId);
    if (
      item &&
      validDraft(item, e) &&
      e.step === 3 &&
      typeof e.id === "string" &&
      /^[a-z0-9-]{1,64}$/.test(e.id) &&
      !ids.has(e.id) &&
      Number.isFinite(Date.parse(e.date))
    ) {
      ids.add(e.id);
      book.entries.push(e);
    }
  }
  return book;
}
