import test from "node:test";
import assert from "node:assert/strict";
import { buildItem, buildSession, gradeSession, isCorrectItem, shuffle, selectAnswer } from "../assets/js/quiz.js";

const question = {
  id: "Q1",
  chapter_id: "CH01",
  topic: "Test topic",
  type: "SINGLE_CHOICE",
  difficulty: "EASY",
  content: "Câu hỏi?",
  options: [
    { id: "A", text: "Sai" },
    { id: "B", text: "Đúng" },
    { id: "C", text: "Không" },
  ],
  correct_answer: ["B"],
  explanation: "Giải thích",
  source_refs: ["SRC001"],
  verification_status: "VERIFIED_TEXTBOOK",
};

const multiQuestion = {
  ...question,
  id: "Q2",
  type: "MULTIPLE_CHOICE",
  options: [
    { id: "A", text: "1" },
    { id: "B", text: "2" },
    { id: "C", text: "3" },
    { id: "D", text: "4" },
  ],
  correct_answer: ["A", "C"],
};

test("shuffle returns a permutation and does not mutate the input", () => {
  const input = ["a", "b", "c", "d", "e"];
  const copy = input.slice();
  const out = shuffle(input, () => 0.5);
  assert.equal(out.length, input.length);
  assert.deepEqual([...out].sort(), [...input].sort());
  assert.deepEqual(input, copy);
});

test("buildItem maps the correct answer to the shuffled position", () => {
  for (let seed = 0; seed < 50; seed++) {
    const item = buildItem(question, true, () => ((seed * 0.37 + seed * 0.11) % 1));
    assert.equal(item.options.length, 3);
    const correctTexts = item.options.filter((o, i) => item.correctIndices.includes(i)).map((o) => o.text);
    assert.deepEqual(correctTexts, ["Đúng"]);
    assert.equal(isCorrectItem({ ...item, selected: item.correctIndices }), true);
    const wrongIndex = item.options.findIndex((o, i) => !item.correctIndices.includes(i));
    assert.equal(isCorrectItem({ ...item, selected: [wrongIndex] }), false);
  }
});

test("multiple choice requires the exact answer set", () => {
  const item = buildItem(multiQuestion, false);
  assert.equal(item.multi, true);
  assert.equal(isCorrectItem({ ...item, selected: item.correctIndices }), true);
  assert.equal(isCorrectItem({ ...item, selected: [item.correctIndices[0]] }), false);
  assert.equal(isCorrectItem({ ...item, selected: [...item.correctIndices, 3] }), false);
  assert.equal(isCorrectItem({ ...item, selected: [] }), null);
});

test("shuffled multiple choice still grades correctly", () => {
  for (let seed = 0; seed < 30; seed++) {
    const item = buildItem(multiQuestion, true, () => (seed % 100) / 100);
    assert.equal(isCorrectItem({ ...item, selected: item.correctIndices }), true);
    assert.equal(isCorrectItem({ ...item, selected: [item.correctIndices[0]] }), false);
  }
});

test("gradeSession computes correct, incorrect and percent", () => {
  const session = buildSession([question, multiQuestion], {}, { count: 2, shuffleQuestions: false, shuffleOptions: false });
  session.items[0].selected = [session.items[0].correctIndices[0]];
  session.items[1].selected = session.items[1].correctIndices;
  const graded = gradeSession(session);
  assert.equal(graded.correct, 2);
  assert.equal(graded.incorrect, 0);
  assert.equal(graded.percent, 100);

  session.items[1].selected = [session.items[1].correctIndices[0]];
  const partial = gradeSession(session);
  assert.equal(partial.correct, 1);
  assert.equal(partial.incorrect, 1);
  assert.equal(partial.percent, 50);
});

test("selectAnswer accepts an array of indices", () => {
  const session = buildSession([multiQuestion], {}, { count: 1, shuffleQuestions: false, shuffleOptions: false });
  const next = selectAnswer(session, 0, [0, 2]);
  assert.deepEqual(next.items[0].selected, [0, 2]);
});

test("buildSession filters and limits", () => {
  const pool = [question, multiQuestion, { ...question, id: "Q3", chapter_id: "CH02" }];
  const session = buildSession(pool, { chapter_id: "CH01" }, { count: 1, shuffleQuestions: false });
  assert.equal(session.items.length, 1);
  assert.equal(session.items[0].questionId, "Q1");
});
