import test from "node:test";
import assert from "node:assert/strict";
import { cases } from "../public/cases.js";
import {
  blankBook,
  matches,
  newDraft,
  posterior,
  readBook,
} from "../public/model.js";

test("the ferry example contains 15 late and 20 on-time broadcasts per 100 trips", () => {
  assert.equal(posterior(20, 75, 25).toFixed(1), "42.9");
});
test("extreme priors, uninformative evidence and impossible observations", () => {
  assert.equal(posterior(0, 75, 25), 0);
  assert.equal(posterior(100, 75, 25), 100);
  assert.equal(posterior(42, 10, 10), 42);
  assert.equal(posterior(30, 0, 0), null);
});
test("all cases give defined results across the slider and have valid answer sets", () => {
  for (const c of cases) {
    for (let prior = 0; prior <= 100; prior++) {
      const p = posterior(prior, c.hit, c.falseAlarm);
      assert.ok(typeof p === "number" && p >= 0 && p <= 100);
    }
    assert.ok(c.correct.length && c.correct.every((i) => c.options[i]));
    assert.ok(matches([...c.correct].reverse(), c.correct));
    assert.equal(matches([], c.correct), false);
  }
});
test("resume all four steps including the untouched slider and an empty reflection", () => {
  for (let step = 0; step < 4; step++) {
    const book = blankBook();
    book.drafts.ferry = { ...newDraft(), step, picks: step > 0 ? [0] : [] };
    assert.deepEqual(readBook(JSON.stringify(book)), book);
  }
});
test("invalid drafts and duplicate entries are dropped while a complete previous entry survives", () => {
  const entry = {
    ...newDraft(),
    step: 3,
    picks: [0],
    id: "sample-id",
    caseId: "ferry",
    date: "2026-12-05",
  };
  const book = {
    version: 1,
    drafts: {
      ferry: { ...newDraft(), step: 3 },
      birds: { ...newDraft(), after: 101 },
    },
    entries: [null, entry, entry],
  };
  assert.deepEqual(readBook(JSON.stringify(book)), {
    version: 1,
    drafts: {},
    entries: [entry],
  });
});
