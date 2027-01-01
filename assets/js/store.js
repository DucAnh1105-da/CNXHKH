// store.js - state, localStorage persistence, migration, export/import
export const STATE_KEY = "cnxkh_state_v1";
export const DATA_VERSION = 1;

export const defaultState = () => ({
  version: DATA_VERSION,
  settings: { theme: "light", immediateFeedback: true, shuffleOptions: true, timerMin: 20, examSize: 20 },
  completedTopics: [],       // ["CH01:T1"]
  lastTheory: null,           // { chapterId, topicId, updatedAt }
  completedVideos: [],       // ["VIDEO001"]
  bookmarks: [],             // question ids
  attempts: [],              // {id, mode, startedAt, finishedAt, meta, items:[{questionId, selected, correct, flagged}]}
  lastPractice: null,
});

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

export function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    if (!isObj(parsed)) return base;
    // migrate: đảm bảo mọi trường tồn tại
    const merged = {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(isObj(parsed.settings) ? parsed.settings : {}) },
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      lastTheory: isObj(parsed.lastTheory) && typeof parsed.lastTheory.chapterId === "string" && typeof parsed.lastTheory.topicId === "string" ? parsed.lastTheory : null,
      completedVideos: Array.isArray(parsed.completedVideos) ? parsed.completedVideos : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    };
    return merged;
  } catch (e) {
    console.warn("Không đọc được localStorage, dùng mặc định:", e);
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    console.warn("Không lưu được:", e);
    return false;
  }
}

export function resetState(state) {
  const fresh = defaultState();
  if (state) saveState(fresh);
  return fresh;
}

export function recordAttempt(state, attempt) {
  const attempts = Array.isArray(state.attempts) ? state.attempts : [];
  return { ...state, attempts: [attempt, ...attempts].slice(0, 500), lastPractice: attempt.finishedAt };
}

export function toggleItem(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function setCompletedTopic(state, key, done) {
  return { ...state, completedTopics: done ? toggleItem(state.completedTopics, key) : state.completedTopics.filter((x) => x !== key) };
}

export function setLastTheory(state, chapterId, topicId) {
  return { ...state, lastTheory: { chapterId, topicId, updatedAt: Date.now() } };
}

export function setCompletedVideo(state, id, done) {
  return { ...state, completedVideos: done ? toggleItem(state.completedVideos, id) : state.completedVideos.filter((x) => x !== id) };
}

export function setBookmark(state, questionId, done) {
  return { ...state, bookmarks: done ? toggleItem(state.bookmarks, questionId) : state.bookmarks.filter((x) => x !== questionId) };
}

export function updateSettings(state, patch) {
  return { ...state, settings: { ...state.settings, ...patch } };
}

// Đếm đúng/sai theo topic từ các attempt
export function topicStats(state, questionLookup) {
  const acc = new Map(); // topicKey -> {correct, incorrect, total}
  const push = (topicKey, ok) => {
    const cur = acc.get(topicKey) || { correct: 0, incorrect: 0, total: 0 };
    cur.total += 1;
    if (ok === true) cur.correct += 1;
    else if (ok === false) cur.incorrect += 1;
    acc.set(topicKey, cur);
  };
  for (const a of state.attempts) {
    for (const it of a.items || []) {
      const q = questionLookup[it.questionId];
      if (!q) continue;
      if (it.correct !== true && it.correct !== false) continue;
      const key = `${q.chapter_id}:${q.topic}`;
      push(key, it.correct);
    }
  }
  const out = [];
  for (const [topicKey, v] of acc) {
    const mastered = v.total > 0 && v.correct >= v.incorrect;
    out.push({ topicKey, ...v, mastery: mastered ? "mastered" : v.incorrect > v.correct ? "needs_revision" : "in_progress" });
  }
  return out.sort((a, b) => a.topicKey.localeCompare(b.topicKey));
}

export function overallStats(state) {
  const attempts = state.attempts;
  const hasAnswer = (item) => Array.isArray(item.selected) ? item.selected.length > 0 : item.selected !== null && item.selected !== undefined;
  const answered = attempts.reduce((s, a) => s + (a.items || []).filter(hasAnswer).length, 0);
  const correct = attempts.reduce((s, a) => s + (a.items || []).filter((i) => i.correct === true).length, 0);
  const incorrect = attempts.reduce((s, a) => s + (a.items || []).filter((i) => i.correct === false).length, 0);
  const timeMs = attempts.reduce((s, a) => s + Math.max(0, (a.finishedAt || 0) - (a.startedAt || 0)), 0);
  return {
    attempts: attempts.length,
    answered,
    correct,
    incorrect,
    accuracy: answered ? Math.round((correct / answered) * 1000) / 10 : null,
    timeMs,
    questionsAnswered: new Set(attempts.flatMap((a) => (a.items || []).filter(hasAnswer).map((i) => i.questionId))).size,
  };
}

export function exportData(state) {
  return JSON.stringify({ app: "CNXHKH", version: DATA_VERSION, exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importData(text) {
  const parsed = JSON.parse(text);
  const candidate = parsed.state || parsed;
  if (!isObj(candidate)) throw new Error("Định dạng dữ liệu không hợp lệ");
  const base = loadState();
  const merged = { ...base, ...candidate, settings: { ...base.settings, ...(candidate.settings || {}) } };
  saveState(merged);
  return merged;
}
