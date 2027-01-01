import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { topicStats, overallStats, recordAttempt } from "../assets/js/store.js";

const app = fs.readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../assets/css/styles.css", import.meta.url), "utf8");

test("mobile navigation exposes open and close controls and responsive layouts", () => {
  assert.match(html, /data-action="menu-toggle"/);
  assert.match(html, /data-action="close-menu"/);
  assert.match(app, /function closeMobileMenu\(\)/);
  assert.match(css, /body\.menu-open \.sidebar-backdrop/);
  assert.match(css, /\.theory-layout, \.video-layout/);
});

test("theory video links preserve the selected chapter and embed IDs robustly", () => {
  assert.match(app, /#\/videos\?chapter=\$\{selected\}&video=\$\{id\}/);
  assert.match(app, /youtubeEmbedId\(current\.youtube_url\)/);
});

test("multiple-choice practice requires an explicit grade action in immediate mode", () => {
  assert.match(app, /data-action="grade-answer"/);
  assert.match(app, /session\.immediate && !session\.items\[idx\]\.multi/);
  assert.match(app, /item\.graded = true/);
});

test("question-bank search covers questions, topics and answer options without accents", () => {
  assert.match(app, /e\.target\.id === "bank-search"/);
  assert.match(app, /normalizeSearch\(\[item\.id, item\.chapter_id, item\.topic, item\.content, \.\.\.item\.options\.map/);
});

test("unanswered items do not inflate answered counts or topic mastery", () => {
  const questions = { Q1: { chapter_id: "CH01", topic: "A" }, Q2: { chapter_id: "CH01", topic: "A" } };
  const state = { attempts: [{ items: [
    { questionId: "Q1", selected: [], correct: null },
    { questionId: "Q2", selected: [1], correct: true },
  ] }] };
  const stats = overallStats(state);
  assert.equal(stats.answered, 1);
  assert.equal(stats.questionsAnswered, 1);
  const mastery = topicStats(state, questions);
  assert.equal(mastery.length, 1);
  assert.equal(mastery[0].total, 1);
  assert.equal(mastery[0].mastery, "mastered");
});

test("recordAttempt prepends the new result without losing history", () => {
  const previous = { id: "old", finishedAt: 1 };
  const next = recordAttempt({ attempts: [previous] }, { id: "new", finishedAt: 2 });
  assert.deepEqual(next.attempts.map((item) => item.id), ["new", "old"]);
  assert.equal(next.lastPractice, 2);
});
