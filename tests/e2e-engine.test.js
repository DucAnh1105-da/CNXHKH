import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSession, gradeSession } from "../assets/js/quiz.js";

const data = JSON.parse(fs.readFileSync(new URL("../data/questions/questions.json", import.meta.url), "utf8"));
const qs = data.questions;
const byId = new Map(qs.map((q) => [q.id, q]));

test("real data: full session with shuffled options grades 100% when all correct", () => {
  const session = buildSession(qs, {}, { count: qs.length, shuffleQuestions: true, shuffleOptions: true, mode: "practice" });
  assert.equal(session.items.length, qs.length);
  session.items.forEach((it) => { it.selected = it.correctIndices.slice(); });
  const graded = gradeSession(session);
  assert.equal(graded.correct, qs.length);
  assert.equal(graded.incorrect, 0);
  assert.equal(graded.percent, 100);
});

test("real data: shuffled options map to the same correct texts as the bank", () => {
  const session = buildSession(qs, {}, { count: qs.length, shuffleQuestions: true, shuffleOptions: true });
  session.items.forEach((it) => {
    const original = byId.get(it.questionId);
    const correctTexts = new Set(original.options.filter((o) => original.correct_answer.includes(o.id)).map((o) => o.text));
    const shownCorrect = new Set(it.options.filter((o, i) => it.correctIndices.includes(i)).map((o) => o.text));
    assert.deepEqual([...shownCorrect].sort(), [...correctTexts].sort(), `mismatch at ${it.questionId}`);
  });
});

test("real data: unanswered items are not counted as correct", () => {
  const session = buildSession(qs, {}, { count: 20, shuffleQuestions: false, shuffleOptions: false });
  const graded = gradeSession(session);
  assert.equal(graded.correct, 0);
  assert.equal(graded.answered, 0);
  assert.equal(graded.percent, null);
});

test("real data: partially correct multiple choice is marked wrong", () => {
  const multi = qs.find((q) => q.type === "MULTIPLE_CHOICE");
  assert.ok(multi, "must contain a MULTIPLE_CHOICE question");
  const session = buildSession([multi], {}, { count: 1, shuffleQuestions: false, shuffleOptions: false });
  const item = session.items[0];
  assert.equal(item.multi, true);
  item.selected = [item.correctIndices[0]];
  assert.equal(gradeSession(session).correct, 0);
  item.selected = item.correctIndices.slice();
  assert.equal(gradeSession(session).correct, 1);
});

test("real data: every type is present and every correct answer exists", () => {
  const types = new Set(qs.map((q) => q.type));
  for (const t of ["SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_BLANK"]) {
    assert.ok(types.has(t), `missing type ${t}`);
  }
  for (const q of qs.filter((item) => item.type === "SHORT_ANSWER")) {
    assert.equal(q.options.length, 0, `${q.id}: short-answer items must not be multiple-choice questions`);
  }
  for (const q of qs) {
    for (const a of q.correct_answer) {
      assert.ok(q.options.some((o) => o.id === a), `${q.id}: answer ${a} missing`);
    }
  }
});

test("integration: original 74 preserved, 389 external audited, 16 repair, 150 pending separate", () => {
  const backup = JSON.parse(fs.readFileSync(new URL("../data/external/questions_before_external.json", import.meta.url), "utf8"));
  const oldIds = new Set(backup.questions.map((q) => q.id));
  for (const id of oldIds) assert.ok(byId.has(id), `missing original question ${id}`);
  assert.equal(oldIds.size, 74);

  const ids = qs.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate ids");
  const contents = qs.map((q) => q.content);
  assert.equal(new Set(contents).size, contents.length, "duplicate contents");

  const external = qs.filter((q) => q.source_meta && q.source_meta.file === "nganhang_450.pdf");
  assert.equal(external.length, 389);
  for (const q of external) {
    assert.ok(["VERIFIED_TEXTBOOK", "VERIFIED_MULTI_SOURCE", "VERIFIED_OFFICIAL"].includes(q.verification_status), `${q.id}: imported question has not completed source verification`);
    assert.ok(q.source_refs?.length, `${q.id}: missing verification source`);
    assert.ok(q.correct_answer.length >= 1, `${q.id}: missing answer`);
    for (const a of q.correct_answer) assert.ok(q.options.some((o) => o.id === a), `${q.id}: answer missing`);
  }

  const repair = JSON.parse(fs.readFileSync(new URL("../data/external/repair_needed_450.json", import.meta.url), "utf8"));
  assert.equal(repair.questions.length, 16);
  assert.ok(!qs.some((q) => repair.questions.some((r) => r.id === q.id)), "repair question leaked into active bank");

  const pending = JSON.parse(fs.readFileSync(new URL("../data/external/pending_review_150.json", import.meta.url), "utf8"));
  assert.equal(pending.questions.length, 150);
  assert.ok(pending.questions.every((q) => q.correct_answer.length === 0), "pending must not have answers");
  assert.ok(!qs.some((q) => q.source_meta && q.source_meta.file === "tuyentap_150.pdf"), "pending leaked into active bank");
});
