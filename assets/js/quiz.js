// quiz.js - session engine, option shuffling, scoring, mastery

export function shuffle(arr, rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Trộn phương án, giữ mapping đáp án đúng theo vị trí sau khi trộn (không dùng id gốc)
export function buildItem(question, shuffleOptions = true, rand = Math.random) {
  const pool = (question.options || []).slice();
  const shuffled = shuffleOptions ? shuffle(pool, rand) : pool;
  const letters = "ABCD";
  const options = shuffled.map((o, i) => ({ id: letters[i] || String.fromCharCode(65 + i), text: o.text }));
  const order = shuffled.map((o) => o.id);
  const correctIndices = order.reduce((acc, id, i) => ((question.correct_answer || []).includes(id) ? acc.concat(i) : acc), []);
  return {
    questionId: question.id,
    chapterId: question.chapter_id,
    topic: question.topic,
    type: question.type,
    multi: question.type === "MULTIPLE_CHOICE",
    difficulty: question.difficulty,
    content: question.content,
    options,
    correctIds: correctIndices.map((i) => options[i].id),
    correctIndices,
    explanation: question.explanation || "",
    sourceRefs: question.source_refs || [],
    verificationStatus: question.verification_status || "",
    selected: [],
    correct: null,
    flagged: false,
    // giữ id gốc để đối chiếu với ngân hàng
    originalCorrect: question.correct_answer || [],
  };
}

export function buildSession(questions, filters = {}, opts = {}) {
  const {
    count = 0,
    shuffleQuestions = true,
    shuffleOptions = true,
    immediate = true,
    mode = "practice",
  } = opts;
  let pool = (questions || []).filter((q) => {
    if (filters.chapter_id && q.chapter_id !== filters.chapter_id) return false;
    if (filters.topic && q.topic !== filters.topic) return false;
    if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
    if (filters.type && q.type !== filters.type) return false;
    if (filters.verification_status && q.verification_status !== filters.verification_status) return false;
    if (filters.bookmarksOnly && !filters.bookmarkSet?.has(q.id)) return false;
    if (filters.incorrectOnly && !filters.incorrectSet?.has(q.id)) return false;
    return true;
  });
  if (shuffleQuestions) pool = shuffle(pool);
  const selected = count && count > 0 ? pool.slice(0, count) : pool;
  const items = selected.map((q) => buildItem(q, shuffleOptions));
  return {
    id: `SES-${Date.now()}`,
    mode,
    startedAt: Date.now(),
    immediate,
    items,
    answers: items.map(() => null),
  };
}

export function selectAnswer(session, index, selectedIndex) {
  const items = session.items.slice();
  const sel = Array.isArray(selectedIndex) ? selectedIndex : [selectedIndex];
  if (items[index]) items[index].selected = sel;
  return { ...session, items };
}

export function isCorrectItem(item) {
  const sel = Array.isArray(item.selected) ? item.selected : [];
  if (!sel.length) return null;
  if (item.multi) {
    if (sel.length !== item.correctIndices.length) return false;
    const a = [...sel].sort((x, y) => x - y);
    const b = [...item.correctIndices].sort((x, y) => x - y);
    return a.every((v, i) => v === b[i]);
  }
  return sel.length === 1 && item.options[sel[0]] && item.options[sel[0]].id === item.correctIds[0];
}

export function gradeSession(session) {
  const items = session.items.map((it) => ({ ...it, correct: isCorrectItem(it) }));
  const answered = items.filter((i) => (Array.isArray(i.selected) ? i.selected.length > 0 : i.selected !== null && i.selected !== undefined)).length;
  const correct = items.filter((i) => i.correct === true).length;
  const incorrect = items.filter((i) => i.correct === false).length;
  const gradable = answered;
  return {
    items,
    answered,
    correct,
    incorrect,
    total: items.length,
    percent: gradable ? Math.round((correct / gradable) * 1000) / 10 : null,
  };
}

// Tiêu chí thành thạo theo yêu cầu: CORRECT >= INCORRECT
export function masteryFor(topicStats) {
  if (!topicStats || topicStats.total === 0) return "not_started";
  if (topicStats.correct >= topicStats.incorrect) return "mastered";
  return "needs_revision";
}

export function summarizeAttempt(session, graded, meta = {}) {
  return {
    id: `ATT-${session.startedAt}-${Math.random().toString(36).slice(2, 8)}`,
    mode: session.mode,
    startedAt: session.startedAt,
    finishedAt: Date.now(),
    meta: { ...meta, immediate: session.immediate },
    items: graded.items.map((i) => ({
      questionId: i.questionId,
      selected: i.selected,
      correct: i.correct,
      flagged: !!i.flagged,
    })),
  };
}

export function filterQuestions(questions, filters = {}) {
  return (questions || []).filter((q) => {
    if (filters.chapter_id && q.chapter_id !== filters.chapter_id) return false;
    if (filters.topic && q.topic !== filters.topic) return false;
    if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
    if (filters.type && q.type !== filters.type) return false;
    if (filters.verification_status && q.verification_status !== filters.verification_status) return false;
    return true;
  });
}

export function uniqueValues(questions, field) {
  return [...new Set((questions || []).map((q) => q[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
}
