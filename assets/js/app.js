import { loadState, saveState, defaultState, resetState, recordAttempt, setCompletedTopic, setCompletedVideo, setLastTheory, setBookmark, updateSettings, topicStats, overallStats, exportData, importData, toggleItem } from "./store.js";
import { buildSession, gradeSession, selectAnswer, summarizeAttempt, filterQuestions, uniqueValues, shuffle, isCorrectItem } from "./quiz.js";

const app = document.getElementById("view");
const pageTitle = document.getElementById("page-title");
const topProgress = document.getElementById("top-progress");
const sidebarProgress = document.getElementById("sidebar-progress");

let state = loadState();
let data = { curriculum: null, questions: [], videos: [], sources: [] };
let session = null; // { id, mode, items, index, startedAt, immediate, exam, size, timerMin }
let timerId = null;
let examSubmitted = false;
const theorySearch = { _t: null };

const q = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (x) => (x === null || x === undefined ? "—" : `${Math.round(x)}%`);
const pct1 = (x) => (x === null || x === undefined ? "—" : `${Math.round(x * 10) / 10}%`);
const chapter = (id) => data.curriculum?.chapters.find((c) => c.id === id);
const chapterQuestions = (id) => data.questions.filter((x) => x.chapter_id === id);
const topicKey = (qObj) => `${qObj.chapter_id}:${qObj.topic}`;
const videoById = (id) => data.videos.find((v) => v.video_id === id);
const byId = (id) => data.questions.find((x) => x.id === id);
const normalizeSearch = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
const questionTypeLabel = (type) => ({ SINGLE_CHOICE: "Một đáp án", MULTIPLE_CHOICE: "Nhiều đáp án", TRUE_FALSE: "Đúng / sai", FILL_BLANK: "Điền khuyết", SHORT_ANSWER: "Tự luận ngắn" }[type] || type || "Chưa phân loại");
const difficultyLabel = (level) => ({ EASY: "Cơ bản", MEDIUM: "Trung bình", HARD: "Nâng cao", ADVANCED: "Chuyên sâu" }[level] || level || "Chưa phân loại");
const verificationLabel = (status) => ({ VERIFIED_TEXTBOOK: "Đã đối chiếu giáo trình", VERIFIED_MULTI_SOURCE: "Đã đối chiếu nhiều nguồn", VERIFIED_OFFICIAL: "Có nguồn chính thống", NEEDS_REVIEW: "Cần rà soát", UNVERIFIED: "Chưa xác minh", CONFLICTED: "Nguồn chưa thống nhất" }[status] || "Chưa có trạng thái");
const youtubeEmbedId = (url) => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1);
    if (parsed.hostname.includes("youtube.com")) return parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop();
  } catch {}
  return "";
};

function applyTheme(theme) {
  const activeTheme = theme === "dark" ? "dark" : "light";
  document.body.dataset.theme = activeTheme;
  document.documentElement.style.colorScheme = activeTheme;
  const toggle = q("theme-toggle");
  if (toggle) {
    toggle.textContent = activeTheme === "dark" ? "Chế độ sáng" : "Chế độ tối";
    toggle.setAttribute("aria-pressed", String(activeTheme === "dark"));
  }
}

function toast(msg) {
  const t = q("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2200);
}

function progressBar(value, cls = "blue") {
  return `<div class="progress ${cls}"><span style="width:${Math.max(0, Math.min(100, value || 0))}%"></span></div>`;
}

function masteryLabel(m) {
  return m === "mastered" ? "Đã thành thạo" : m === "needs_revision" ? "Cần ôn lại" : m === "in_progress" ? "Đang học" : "Chưa làm";
}
function masteryClass(m) {
  return m === "mastered" ? "good" : m === "needs_revision" ? "bad" : "warn";
}

function updateChrome() {
  const doneTopics = state.completedTopics.length;
  const totalTopics = data.curriculum?.chapters.reduce((s, c) => s + c.topics.length, 0) || 0;
  const doneVideos = state.completedVideos.length;
  const totalVideos = data.videos.filter((v) => v.type !== "quiz").length;
  const overall = Math.round(((doneTopics / Math.max(1, totalTopics)) * 0.6 + (doneVideos / Math.max(1, totalVideos)) * 0.4) * 100);
  topProgress.textContent = `${overall}% đã hoàn thành`;
  sidebarProgress.innerHTML = `<div class="small">Tiến độ học tập</div>${progressBar(overall)}<div class="small muted">${doneTopics}/${totalTopics} mục lý thuyết · ${doneVideos}/${totalVideos} video</div>`;
}

function route() {
  const hash = location.hash || "#/dashboard";
  const raw = hash.replace(/^#\/?/, "");
  const qi = raw.indexOf("?");
  const pathPart = qi === -1 ? raw : raw.slice(0, qi);
  const query = qi === -1 ? "" : raw.slice(qi + 1);
  const path = pathPart.split("/")[0];
  const sub = pathPart.split("/")[1] || "";
  const params = new URLSearchParams(query);
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === path));
  let html = "";
  let title = "Dashboard";
  switch (path) {
    case "theory": html = viewTheory(params); title = "Lý thuyết"; break;
    case "videos": html = viewVideos(params); title = "Giảng video"; break;
    case "bank": html = viewBank(params); title = "Ngân hàng câu hỏi"; break;
    case "practice": html = (sub === "session" && session && session.mode === "practice") ? practiceSessionHTML() : viewPractice(params); title = "Luyện tập"; break;
    case "exam": html = (sub === "session" && session && session.mode === "exam") ? examSessionHTML() : viewExam(params); title = "Thi thử"; break;
    case "mistakes": html = viewMistakes(); title = "Câu hỏi sai"; break;
    case "stats": html = viewStats(); title = "Thống kê"; break;
    case "bookmarks": html = viewBookmarks(); title = "Đánh dấu"; break;
    case "settings": html = viewSettings(); title = "Cài đặt"; break;
    default: html = viewDashboard(); title = "Dashboard";
  }
  app.innerHTML = html;
  pageTitle.textContent = title;
  closeMobileMenu();
  updateChrome();
  if (path === "exam") startExamTimer();
  if (path === "practice") startPracticeTimer();
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------------- DASHBOARD ---------------- */
function viewDashboard() {
  const stats = overallStats(state);
  const chapters = data.curriculum.chapters.map((c) => {
    const qs = chapterQuestions(c.id);
    const done = state.completedTopics.filter((t) => t.startsWith(`${c.id}:`)).length;
    const savedTopic = state.lastTheory?.chapterId === c.id ? c.topics.find((t) => t.id === state.lastTheory.topicId) : null;
    const nextTopic = savedTopic || c.topics.find((t) => !state.completedTopics.includes(`${c.id}:${t.id}`)) || c.topics[0];
    const nextLabel = state.completedTopics.includes(`${c.id}:${nextTopic.id}`) ? "Ôn lại" : "Học tiếp";
    return `<div class="card">
      <div class="card-header"><div><h4>${esc(c.title)}</h4><div class="small muted">${qs.length} câu hỏi · ${c.topics.length} mục lý thuyết</div></div>
      <a class="btn small" href="#/theory?chapter=${c.id}&topic=${encodeURIComponent(nextTopic.id)}">${nextLabel}</a></div>
      <div class="small muted">${done}/${c.topics.length} mục đã hoàn thành</div>
      ${progressBar((done / Math.max(1, c.topics.length)) * 100)}
    </div>`;
  }).join("");
  const recent = state.attempts.slice(0, 5).map((a) => `<li><b>${a.mode === "exam" ? "Thi" : "Luyện"}</b> — ${a.items.filter((i) => i.correct === true).length}/${a.items.length} đúng — ${new Date(a.finishedAt).toLocaleString("vi-VN")}</li>`).join("") || "<li class='muted'>Chưa có lượt làm nào.</li>";
  return `<div class="grid cols-4">
    <div class="card"><div class="small muted">Câu hỏi</div><div class="stat">${data.questions.length}</div><div class="small muted">${data.questions.filter((q) => q.verification_status === "VERIFIED_TEXTBOOK").length} câu có đối chiếu giáo trình · ${data.questions.filter((q) => q.verification_status === "NEEDS_REVIEW").length} câu cần rà soát</div></div>
    <div class="card"><div class="small muted">Lượt làm</div><div class="stat">${stats.attempts}</div><div class="small muted">${stats.questionsAnswered} câu đã trả lời</div></div>
    <div class="card"><div class="small muted">Độ chính xác</div><div class="stat">${stats.accuracy === null ? "—" : pct(stats.accuracy)}</div><div class="small muted">${stats.correct} đúng / ${stats.incorrect} sai</div></div>
    <div class="card"><div class="small muted">Thời gian học</div><div class="stat">${Math.round(stats.timeMs / 60000)} <span class="small">phút</span></div><div class="small muted">${stats.attempts} lượt</div></div>
  </div>
  <div class="grid cols-2" style="margin-top:14px">
    <div class="card"><h4>Chương</h4><div class="grid" style="gap:10px;margin-top:8px">${chapters}</div></div>
    <div class="grid" style="gap:14px">
      <div class="card"><h4>Lượt làm gần đây</h4><ul class="clean">${recent}</ul></div>
      <div class="card"><h4>Bắt đầu ngay</h4><div class="row">
        <a class="btn primary" href="#/practice">Luyện tập</a>
        <a class="btn" href="#/exam">Thi thử</a>
        <a class="btn" href="#/theory">Đọc lý thuyết</a>
      </div></div>
    </div>
  </div>`;
}

/* ---------------- THEORY ---------------- */
function viewTheory(params) {
  const chapters = data.curriculum.chapters;
  const requestedChapter = params.get("chapter") || chapters[0].id;
  const selected = chapter(requestedChapter) ? requestedChapter : chapters[0].id;
  const ch = chapter(selected);
  const queryParams = new URLSearchParams(location.hash.split("?")[1] || "");
  const savedTopic = state.lastTheory?.chapterId === selected ? ch.topics.find((t) => t.id === state.lastTheory.topicId) : null;
  const firstIncomplete = ch.topics.find((t) => !state.completedTopics.includes(`${selected}:${t.id}`));
  const topicId = queryParams.get("topic") || savedTopic?.id || firstIncomplete?.id || ch.topics[0].id;
  const topic = ch.topics.find((t) => t.id === topicId) || ch.topics[0];
  if (state.lastTheory?.chapterId !== selected || state.lastTheory?.topicId !== topic.id) {
    state = setLastTheory(state, selected, topic.id);
    saveState(state);
  }
  const theory = window.__theoryCache?.[selected] || null;
  if (!theory) {
    ensureTheory(selected).then(() => {
      const chap = new URLSearchParams(location.hash.split("?")[1] || "").get("chapter") || data.curriculum.chapters[0].id;
      if (chap === selected) route();
    }).catch((err) => toast("Lỗi tải lý thuyết: " + err.message));
  }
  const done = state.completedTopics.includes(`${selected}:${topic.id}`);
  const search = queryParams.get("q") || "";
  const filter = (s) => !search || (s || "").toLowerCase().includes(search.toLowerCase());

  const chaptersNav = chapters.map((c) => `<a class="toc ${c.id === selected ? "active" : ""}" href="#/theory?chapter=${c.id}"><span>${esc(c.title)}</span><span class="idx">${c.topics.length} mục</span></a>`).join("");
  const topicNav = ch.topics.map((t, i) => {
    const completed = state.completedTopics.includes(`${selected}:${t.id}`);
    return `<a class="toc ${t.id === topic.id ? "active" : ""}" href="#/theory?chapter=${selected}&topic=${encodeURIComponent(t.id)}" aria-current="${t.id === topic.id ? "page" : "false"}"><span><span class="topic-index">${i + 1}.</span> ${esc(t.title)}</span><span class="idx">${completed ? "✓" : "○"}</span></a>`;
  }).join("");
  const topicIndex = ch.topics.findIndex((t) => t.id === topic.id);
  const previousTopic = ch.topics[topicIndex - 1];
  const nextTopic = ch.topics[topicIndex + 1];
  const topicPager = `<div class="row between topic-pager">
    <a class="btn small" href="#/theory?chapter=${selected}&topic=${encodeURIComponent(previousTopic?.id || topic.id)}" ${previousTopic ? "" : "aria-disabled=\"true\""}>${previousTopic ? "← Chủ đề trước" : "Đầu chương"}</a>
    <span class="small muted">Chủ đề ${topicIndex + 1}/${ch.topics.length}</span>
    <a class="btn small primary" href="#/theory?chapter=${selected}&topic=${encodeURIComponent(nextTopic?.id || topic.id)}" ${nextTopic ? "" : "aria-disabled=\"true\""}>${nextTopic ? "Chủ đề tiếp →" : "Hết chương"}</a>
  </div>`;

  let body = `<div class="grid theory-layout" style="grid-template-columns:280px 1fr;gap:16px">
    <div><div class="card"><h4>Chương</h4><div class="toc">${chaptersNav}</div><h4 class="topic-nav-heading">Chủ đề trong chương</h4><div class="toc topic-nav">${topicNav}</div></div></div>
    <div>
      <div class="card">
        <div class="card-header"><div><h3>${esc(ch.title)}</h3><div class="small muted">${esc(ch.description)}</div></div>
        <span class="pill">${ch.topics.length} mục</span></div>
        <div class="row" style="margin-top:10px">
          <label class="field" style="flex:1;min-width:220px">Tìm trong lý thuyết<input class="input" id="theory-search" placeholder="Định nghĩa, quá độ, dân chủ..." value="${esc(search)}" /></label>
        </div>
        <div class="small muted" style="margin-top:8px">Mục tiêu: ${ch.objectives.map((o) => esc(o)).join(" · ")}</div>
      </div>
      <div class="card" style="margin-top:14px">
        <div class="card-header"><h4>${esc(topic.title)}</h4>
          <button class="btn small" data-action="complete-topic" data-chapter="${selected}" data-topic="${topic.id}">${done ? "Đã hoàn thành ✓" : "Đánh dấu hoàn thành"}</button>
        </div>
        <p class="small muted">Bài giảng: ${topic.video_ids?.length ? topic.video_ids.map((id) => { const video = videoById(id); return video ? `<a href="#/videos?chapter=${selected}&video=${id}">${esc(video.title)}</a>` : ""; }).filter(Boolean).join(" · ") : "Chưa có video liên kết cho mục này"}.</p>
        ${topicPager}
        ${theory ? theoryHTML(theory, topic, search) : `<div class="muted-center" style="padding:30px">Đang tải nội dung...</div>`}
        ${topicPager}
      </div>
    </div>
  </div>`;
  return `<div class="card" style="margin-bottom:14px"><h4>Tóm tắt chương</h4><p>${esc(ch.summary)}</p></div>${body}`;
}

async function ensureTheory(chId) {
  if (window.__theoryCache?.[chId]) return window.__theoryCache[chId];
  const res = await fetch(`data/theory/${chId}.json?_=${Date.now()}`);
  const json = await res.json();
  if (!json || !Array.isArray(json.topics) || json.topics.length === 0) throw new Error(`Nội dung lý thuyết ${chId} không hợp lệ`);
  if (!window.__theoryCache) window.__theoryCache = {};
  window.__theoryCache[chId] = json;
  return json;
}

function theoryHTML(theory, topic, search) {
  const topics = theory.topics.filter((t) => !topic.id || t.id === topic.id);
  return topics.map((t) => {
    const sections = t.sections.filter((s) => !search || `${t.title} ${s.title} ${s.content}`.toLowerCase().includes(search.toLowerCase()));
    if (search && sections.length === 0) return "";
    return `<details ${topic.id === t.id ? "open" : ""} style="margin-top:10px">
      <summary>${esc(t.title)}</summary>
      <div class="small muted">Video: ${t.video_ids?.length ? t.video_ids.join(", ") : "không có"}</div>
      ${sections.map((s) => `<div style="margin-top:10px"><b>${esc(s.title)}.</b> ${esc(s.content)}</div>`).join("")}
      <div style="margin-top:10px"><b>Điểm chính:</b> <ul class="clean">${t.key_points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="feedback bad" style="margin-top:8px"><b>Lỗi thường gặp:</b> <ul class="clean">${t.common_mistakes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="small" style="margin-top:8px"><b>Ôn thi:</b> ${esc(t.exam_notes)}</div>
    </details>`;
  }).join("") || `<p class="muted">Không tìm thấy nội dung phù hợp với “${esc(search)}”.</p>`;
}

/* ---------------- VIDEOS ---------------- */
function viewVideos(params) {
  const chapters = data.curriculum.chapters;
  const requestedChapter = params.get("chapter") || chapters[0].id;
  const selected = chapter(requestedChapter) ? requestedChapter : chapters[0].id;
  const ch = chapter(selected);
  const videos = data.videos.filter((v) => v.chapter_id === selected);
  const current = params.get("video") && videoById(params.get("video"))?.chapter_id === selected ? videoById(params.get("video")) : videos[0];
  const idx = videos.findIndex((v) => v.video_id === current?.video_id);
  const done = state.completedVideos.includes(current?.video_id);
  const chaptersNav = chapters.map((c) => `<a class="toc" href="#/videos?chapter=${c.id}"><span>${esc(c.title)}</span><span class="idx">${data.videos.filter((v) => v.chapter_id === c.id).length}</span></a>`).join("");
  return `<div class="grid video-layout" style="grid-template-columns:280px 1fr;gap:16px">
    <div class="card"><h4>Chương</h4><div class="toc">${chaptersNav}</div></div>
    <div>
      <div class="card">
        <div class="card-header"><div><h3>${esc(current?.title || "Chọn video")}</h3>
          <div class="small muted">${esc(current?.channel || "")} ${current?.duration ? "· " + esc(current.duration) : ""} · ${esc(current?.status || "")}</div></div>
          <div class="row">
            <button class="btn small" data-action="video-prev" ${idx <= 0 ? "disabled" : ""}>◀ Trước</button>
            <button class="btn small" data-action="video-next" ${idx < 0 || idx >= videos.length - 1 ? "disabled" : ""}>Sau ▶</button>
          </div>
        </div>
        ${current ? `<div class="video-wrap" style="margin-top:12px"><iframe src="https://www.youtube.com/embed/${esc(youtubeEmbedId(current.youtube_url))}?rel=0" title="${esc(current.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>
          <div class="video-meta"><span>Playlist #${current.playlist_order}</span><span>${esc(current.note || "")}</span>
          <button class="btn small" data-action="complete-video" data-id="${current.video_id}">${done ? "Đã xem ✓" : "Đánh dấu đã xem"}</button>
          <a class="btn small" href="${current.youtube_url}" target="_blank" rel="noopener">Mở trên YouTube</a></div>
          <div class="small muted" style="margin-top:10px">Mô tả: ${current.description ? esc(current.description) : "Chưa tải mô tả (không tự suy đoán)."}</div>
          <div style="margin-top:12px"><h4>Danh sách video (${videos.length})</h4>
            <div class="grid" style="gap:6px">${videos.map((v, i) => `<a class="btn small ${v.video_id === current?.video_id ? "primary" : ""}" href="#/videos?chapter=${selected}&video=${v.video_id}">${i + 1}. ${esc(v.title.slice(0, 90))}</a>`).join("")}</div>
          </div>` : `<p class="muted">Chương này chưa có video.</p>`}
      </div>
    </div>
  </div>`;
}

/* ---------------- QUESTION BANK ---------------- */
function viewBank(params) {
  const chapters = data.curriculum.chapters;
  const chapterId = params.get("chapter") || "ALL";
  const q = new URLSearchParams(location.hash.split("?")[1] || "");
  const filters = {
    chapter_id: chapterId === "ALL" ? "" : chapterId,
    topic: q.get("topic") || "",
    difficulty: q.get("difficulty") || "",
    type: q.get("type") || "",
    verification_status: q.get("verification_status") || "",
  };
  const pool = filterQuestions(data.questions, filters);
  const topics = [...new Set(pool.map((x) => x.topic))].sort((a, b) => a.localeCompare(b, "vi"));
  const opts = [
    `<option value="ALL" ${chapterId === "ALL" ? "selected" : ""}>Tất cả chương</option>` + chapters.map((c) => `<option value="${c.id}" ${chapterId === c.id ? "selected" : ""}>${esc(c.title)}</option>`).join("")
  ];
  const topicOpts = [`<option value="">Mọi chủ đề</option>`].concat(topics.map((t) => `<option value="${esc(t)}" ${filters.topic === t ? "selected" : ""}>${esc(t)}</option>`));
  const diffOpts = [`<option value="">Mọi mức độ</option>`, "EASY", "MEDIUM", "HARD", "ADVANCED"].map((d) => `<option value="${d}" ${filters.difficulty === d ? "selected" : ""}>${difficultyLabel(d)}</option>`).join("");
  const typeOpts = [`<option value="">Mọi loại</option>`, "SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"].map((t) => `<option value="${t}" ${filters.type === t ? "selected" : ""}>${questionTypeLabel(t)}</option>`).join("");
  const verOpts = [`<option value="">Mọi trạng thái</option>`, "VERIFIED_TEXTBOOK", "VERIFIED_MULTI_SOURCE", "VERIFIED_OFFICIAL", "NEEDS_REVIEW", "UNVERIFIED", "CONFLICTED"].map((t) => `<option value="${t}" ${filters.verification_status === t ? "selected" : ""}>${verificationLabel(t)}</option>`).join("");
  return `<div class="card">
    <div class="row between"><h4>Ngân hàng câu hỏi (<span id="bank-count" aria-live="polite">${pool.length}/${data.questions.length}</span>)</h4>
      <button class="btn small" data-action="shuffle-bank">🔀 Trộn thứ tự câu hỏi</button>
    </div>
    <div class="toolbar">
      <select class="input" data-filter="chapter_id">${opts.join("")}</select>
      <select class="input" data-filter="topic">${topicOpts.join("")}</select>
      <select class="input" data-filter="difficulty">${diffOpts}</select>
      <select class="input" data-filter="type">${typeOpts}</select>
      <select class="input" data-filter="verification_status">${verOpts}</select>
      <input class="input" id="bank-search" type="search" aria-label="Tìm trong ngân hàng câu hỏi" placeholder="Tìm câu hỏi, chủ đề, đáp án (có thể bỏ dấu)..." value="${esc(q.get("q") || "")}" />
    </div>
    <div class="small muted" style="margin-bottom:8px">Mức độ: ${["EASY", "MEDIUM", "HARD", "ADVANCED"].map((d) => `<span class="tag">${difficultyLabel(d)}</span>`).join("")}</div>
    <div id="bank-list">${renderBankList(pool)}</div>
  </div>`;
}

function renderBankList(pool) {
  if (!pool.length) return `<p class="muted-center">Không có câu hỏi phù hợp.</p>`;
  return pool.map((item) => `
    <div class="question" data-qid="${item.id}">
      <div class="q-head"><div><b>${esc(item.id)}</b> · ${esc(item.chapter_id)} · <span class="tag">${esc(questionTypeLabel(item.type))}</span><span class="tag">${esc(difficultyLabel(item.difficulty))}</span><span class="tag">${esc(verificationLabel(item.verification_status))}</span></div>
      <button class="btn small" data-action="toggle-bookmark" data-id="${item.id}">${state.bookmarks.includes(item.id) ? "✓ Đã đánh dấu" : "☆ Đánh dấu"}</button></div>
      <p>${esc(item.content)}</p>
      <div class="options">${item.options.map((o) => `<label class="option"><input type="radio" name="opt-${item.id}" value="${o.id}" disabled /> <span><b>${o.id}.</b> ${esc(o.text)}</span></label>`).join("")}</div>
      <details style="margin-top:10px"><summary>Xem đáp án và giải thích</summary>
        <p class="small"><b>Đáp án:</b> ${item.correct_answer.map((a) => esc(a)).join(", ")}</p>
        <p class="small"><b>Giải thích:</b> ${esc(item.explanation)}</p>
        <p class="small muted">Nguồn: ${item.source_refs.join(", ") || "—"}</p>
      </details>
    </div>`).join("");
}

/* ---------------- PRACTICE ---------------- */
function viewPractice(params) {
  if (session && session.mode === "practice") return practiceSessionHTML();
  const chapters = data.curriculum.chapters;
  const q = new URLSearchParams(location.hash.split("?")[1] || "");
  const preset = q.get("mode") || "chapter";
  return `<div class="grid cols-2">
    <div class="card"><h4>Cài đặt luyện tập</h4>
      <div class="grid" style="gap:10px;margin-top:10px">
        <label class="field">Chế độ<select id="p-mode">
          <option value="chapter" ${preset === "chapter" ? "selected" : ""}>Theo chương</option>
          <option value="topic" ${preset === "topic" ? "selected" : ""}>Theo chủ đề</option>
          <option value="difficulty" ${preset === "difficulty" ? "selected" : ""}>Theo độ khó</option>
          <option value="type" ${preset === "type" ? "selected" : ""}>Theo loại câu hỏi</option>
          <option value="random" ${preset === "random" ? "selected" : ""}>Ngẫu nhiên toàn bộ</option>
          <option value="incorrect" ${preset === "incorrect" ? "selected" : ""}>Chỉ câu từng sai</option>
          <option value="bookmarks" ${preset === "bookmarks" ? "selected" : ""}>Chỉ câu đã đánh dấu</option>
        </select></label>
        <label class="field">Chương<select id="p-chapter"><option value="">Tất cả</option>${chapters.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select></label>
        <label class="field">Chủ đề<select id="p-topic"><option value="">Tất cả chủ đề</option></select></label>
        <label class="field">Độ khó<select id="p-difficulty"><option value="">Tất cả</option>${["EASY", "MEDIUM", "HARD", "ADVANCED"].map((d) => `<option value="${d}">${d}</option>`).join("")}</select></label>
        <label class="field">Loại câu hỏi<select id="p-type"><option value="">Tất cả</option>${["SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"].map((t) => `<option value="${t}">${t}</option>`).join("")}</select></label>
        <label class="field">Số câu (0 = tất cả)<input id="p-count" class="input" type="number" min="0" value="10" /></label>
        <label class="field">Đồng hồ (phút, 0 = không)<input id="p-timer" class="input" type="number" min="0" value="${state.settings.timerMin || 0}" /></label>
        <label class="small"><input type="checkbox" id="p-immediate" ${state.settings.immediateFeedback ? "checked" : ""} /> Phản hồi ngay sau mỗi câu</label>
        <label class="small"><input type="checkbox" id="p-shuffle" ${state.settings.shuffleOptions ? "checked" : ""} /> Trộn phương án</label>
      </div>
      <button class="btn primary" style="margin-top:12px" data-action="start-practice">Bắt đầu luyện tập</button>
    </div>
    <div class="card"><h4>Hướng dẫn</h4>
      <ul class="clean">
        <li>Chọn chế độ, chương/mức độ/số câu, rồi bấm bắt đầu.</li>
        <li>Trộn phương án không làm đổi đáp án đúng (dùng id).</li>
        <li>Đáp án sai được lưu để luyện lại và thống kê.</li>
        <li>Có thể tắt đồng hồ để luyện không giới hạn.</li>
      </ul>
      <div class="pill" style="margin-top:10px">Mục tiêu thành thạo: đúng ≥ sai</div>
    </div>
  </div>`;
}

function practiceSessionHTML() {
  if (!session) return `<p class="muted-center">Chưa có buổi luyện tập. <a href="#/practice">Chọn cài đặt</a></p>`;
  const idx = session.index;
  const item = session.items[idx];
  if (!item) return `<div class="card">Kết thúc. <a class="btn" href="#/practice">Luyện lại</a></div>`;
  const graded = !!item.graded || session.finished || (session.immediate && !item.multi && (item.selected || []).length > 0);
  if (session.finished) return practiceReviewHTML();
  return `<div class="card">
    <div class="row between"><div><span class="pill">${esc(session.mode === "exam" ? "Thi" : "Luyện tập")}</span> <span class="pill">${idx + 1}/${session.items.length}</span>
    <span class="pill">${esc(item.chapterId)} · ${esc(item.difficulty)}</span></div>
    <div class="small muted">Đúng: ${session.items.slice(0, idx + 1).filter((_, i) => session.answers[i] !== null && isCorrectLocal(session.items[i])).length}</div></div>
    <div style="margin:10px 0">${progressBar(((idx + 1) / session.items.length) * 100)}</div>
    <p>${esc(item.content)}</p>
    <div class="options">
      ${item.options.map((o, i) => {
        let cls = "option";
        const isCorrectOpt = item.correctIndices.includes(i);
        const isSelected = item.selected.includes(i);
        if (graded) {
          if (isCorrectOpt) cls += " correct";
          else if (isSelected) cls += " wrong";
        }
        return `<label class="${cls}"><input type="${item.multi ? "checkbox" : "radio"}" name="ans" data-action="answer" data-index="${idx}" data-opt="${i}" ${graded ? "disabled" : ""} ${isSelected ? "checked" : ""} /> <span><b>${o.id}.</b> ${esc(o.text)}</span></label>`;
      }).join("")}
    </div>
    ${graded ? `<div class="feedback ${isCorrectLocal(item) ? "good" : "bad"}">${isCorrectLocal(item) ? "Đúng." : "Sai."} <span class="small">Đáp án: ${item.correctIds.join(", ")}</span><div class="exp">${esc(item.explanation)}</div></div>` : `<div class="small muted" style="margin-top:8px">${item.multi && session.immediate ? "Chọn đủ các phương án rồi bấm Chấm câu trả lời." : "Chọn phương án để xem kết luận " + (session.immediate ? "ngay" : "cuối bài") + "."}</div>`}
    ${item.multi && session.immediate && !graded ? `<button class="btn primary" style="margin-top:10px" data-action="grade-answer" ${(item.selected || []).length ? "" : "disabled"}>Chấm câu trả lời</button>` : ""}
    <div class="row between" style="margin-top:12px">
      <button class="btn" data-action="practice-prev" ${idx === 0 ? "disabled" : ""}>◀ Trước</button>
      <span class="small muted"><span id="practice-timer">${session.timerMin ? `Đồng hồ: ${fmtTime(session.endTime - Date.now())}` : "Không giới hạn"}</span></span>
      <button class="btn primary" data-action="practice-next" ${idx >= session.items.length - 1 ? "" : ""}>${idx >= session.items.length - 1 ? "Nộp bài" : "Sau ▶"}</button>
    </div>
  </div>`;
}

function isCorrectLocal(item) {
  return isCorrectItem(item);
}

function fmtTime(ms) {
  if (!ms || ms < 0) return "00:00";
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function practiceReviewHTML() {
  const graded = gradeSession({ ...session, items: session.items.map((it) => ({ ...it, correct: isCorrectLocal(it) })) });
  const reviewItems = graded.items.map((it, i) => ({ it, i })).filter(({ it }) => it.correct !== true);
  const unanswered = graded.items.filter((it) => !(it.selected || []).length).length;
  return `<div class="card">
    <h4>Kết quả luyện tập</h4>
    <div class="grid cols-4" style="margin-top:10px">
      <div class="card"><div class="small muted">Đúng / sai</div><div class="stat">${graded.correct}/${graded.incorrect}</div></div>
      <div class="card"><div class="small muted">Độ chính xác</div><div class="stat">${pct1(graded.percent)}</div></div>
      <div class="card"><div class="small muted">Số câu</div><div class="stat">${graded.total}</div></div>
      <div class="card"><div class="small muted">Thời gian</div><div class="stat">${fmtTime(Date.now() - session.startedAt)}</div></div>
    </div>
    <div class="row" style="margin-top:12px">
      <button class="btn primary" data-action="practice-again">Luyện lại</button>
      <a class="btn" href="#/mistakes">Xem danh sách câu sai</a>
      <a class="btn" href="#/bank">Về ngân hàng</a>
    </div>
    <h4 style="margin-top:16px">Câu cần xem lại (${reviewItems.length}) · ${unanswered} câu chưa trả lời</h4>
    ${reviewItems.length ? reviewItems.map(({ it }) => `<div class="question"><div class="row between"><b>${esc(it.questionId)}</b><span class="badge ${it.correct === false ? "bad" : "warn"}">${it.correct === false ? "Sai" : "Chưa trả lời"}</span></div><p>${esc(it.content)}</p><div class="options">${it.options.map((o, j) => { const ok = it.correctIndices.includes(j); const sel = (it.selected || []).includes(j); return `<label class="option ${ok ? "correct" : sel ? "wrong" : ""}"><input type="${it.multi ? "checkbox" : "radio"}" disabled ${sel ? "checked" : ""} /> <span><b>${o.id}.</b> ${esc(o.text)}</span></label>`; }).join("")}</div><p class="small">Đáp án: ${it.correctIds.join(", ")}. ${esc(it.explanation)}</p></div>`).join("") : `<p class="muted">Không có câu cần xem lại. Tuyệt vời!</p>`}
  </div>`;
}

/* ---------------- EXAM ---------------- */
function viewExam(params) {
  if (session && session.mode === "exam") return examSessionHTML();
  const q = new URLSearchParams(location.hash.split("?")[1] || "");
  return `<div class="card" style="max-width:720px"><h4>Thi thử</h4>
    <p class="small muted">Cấu hình bài thi: câu hỏi ngẫu nhiên, đồng hồ, đánh dấu để xem lại, tự động nộp khi hết giờ. Đáp án chỉ hiện sau khi nộp.</p>
    <div class="grid" style="gap:10px;margin-top:12px">
      <label class="field">Số câu<input id="e-size" class="input" type="number" min="5" max="${data.questions.length}" value="${state.settings.examSize || 20}" /></label>
      <label class="field">Thời gian (phút)<input id="e-timer" class="input" type="number" min="1" value="${state.settings.timerMin || 20}" /></label>
      <label class="field">Chương (không chọn = tất cả)<select id="e-chapter"><option value="">Tất cả</option>${data.curriculum.chapters.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select></label>
    </div>
    <button class="btn primary" style="margin-top:12px" data-action="start-exam">Bắt đầu thi</button>
  </div>`;
}

function examSessionHTML() {
  if (!session) return `<p class="muted-center">Chưa có bài thi.</p>`;
  const idx = session.index;
  const item = session.items[idx];
  if (!item) return `<p class="muted-center">Bài đã kết thúc.</p>`;
  if (session.finished) return examResultsHTML();
  const selected = session.answers[idx];
  return `<div class="exam-layout">
    <div class="card">
      <div class="row between"><div><span class="pill">Thi thử</span> <span class="pill">${idx + 1}/${session.items.length}</span> <span class="pill" id="exam-timer">${fmtTime(session.endTime - Date.now())}</span></div>
        <button class="btn danger small" data-action="submit-exam">Nộp bài</button></div>
      <div style="margin:10px 0">${progressBar(((idx + 1) / session.items.length) * 100)}</div>
      <p><b>${esc(item.content)}</b></p>
      <div class="options">${item.options.map((o, i) => `<label class="option"><input type="${item.multi ? "checkbox" : "radio"}" name="exam-opt" data-action="exam-answer" data-index="${idx}" data-opt="${i}" ${(item.selected || []).includes(i) ? "checked" : ""} /> <span><b>${o.id}.</b> ${esc(o.text)}</span></label>`).join("")}</div>
      <div class="row between" style="margin-top:12px">
        <button class="btn" data-action="exam-prev" ${idx === 0 ? "disabled" : ""}>◀ Trước</button>
        <button class="btn" data-action="exam-flag" data-index="${idx}">${session.items[idx].flagged ? "Đã đánh dấu" : "Đánh dấu xem lại"}</button>
        <button class="btn primary" data-action="exam-next" ${idx >= session.items.length - 1 ? "" : ""}>Sau ▶</button>
      </div>
    </div>
    <div class="card"><h4>Điều hướng</h4><div class="exam-nav" id="exam-nav">
      ${session.items.map((it, i) => `<button data-action="exam-go" data-index="${i}" class="${i === idx ? "answered" : ""} ${it.flagged ? "marked" : ""} ${(it.selected || []).length ? "has-answer" : ""}">${i + 1}</button>`).join("")}
    </div>
    <div class="small muted" style="margin-top:10px">Đánh dấu: vàng · Đúng: xanh · Sai: đỏ</div>
    <button class="btn danger small" style="margin-top:10px" data-action="submit-exam">Nộp bài</button>
    </div>
  </div>`;
}

function examResultsHTML() {
  const graded = gradeSession(session);
  const wrong = graded.items.map((it, i) => ({ it, i })).filter(({ it }) => it.correct !== true);
  return `<div class="card"><h4>Kết quả thi</h4>
    <div class="grid cols-4" style="margin-top:10px">
      <div class="card"><div class="small muted">Điểm</div><div class="stat">${pct1(graded.percent)}</div></div>
      <div class="card"><div class="small muted">Đúng / sai</div><div class="stat">${graded.correct}/${graded.incorrect}</div></div>
      <div class="card"><div class="small muted">Chưa trả lời</div><div class="stat">${graded.items.filter((i) => !(i.selected || []).length).length}</div></div>
      <div class="card"><div class="small muted">Thời gian</div><div class="stat">${fmtTime(Date.now() - session.startedAt)}</div></div>
    </div>
    <div class="row" style="margin-top:12px"><button class="btn primary" data-action="exam-again">Làm lại</button><a class="btn" href="#/stats">Thống kê</a></div>
    <h4 style="margin-top:16px">Chi tiết từng câu</h4>
    ${graded.items.map((it, i) => `<div class="question"><div class="row between"><b>Câu ${i + 1}</b> <span class="badge ${it.correct === true ? "good" : !(it.selected || []).length ? "warn" : "bad"}">${it.correct === true ? "Đúng" : !(it.selected || []).length ? "Chưa trả lời" : "Sai"}</span></div>
      <div class="options">${it.options.map((o, j) => { const ok = it.correctIndices.includes(j); const sel = (it.selected || []).includes(j); return `<label class="option ${ok ? "correct" : sel ? "wrong" : ""}"><input type="${it.multi ? "checkbox" : "radio"}" disabled ${sel ? "checked" : ""} /> <span><b>${o.id}.</b> ${esc(o.text)}</span></label>`; }).join("")}</div>
      <p class="small">Đáp án: ${it.correctIds.join(", ")} · ${esc(it.explanation)}</p></div>`).join("")}
  </div>`;
}

/* ---------------- MISTAKES / BOOKMARKS / STATS / SETTINGS ---------------- */
function incorrectIds() {
  const set = new Set();
  state.attempts.forEach((a) => (a.items || []).forEach((i) => { if (i.correct === false) set.add(i.questionId); }));
  return [...set];
}

function viewMistakes() {
  const ids = incorrectIds();
  const qs = ids.map(byId).filter(Boolean);
  return `<div class="card"><div class="row between"><h4>Câu hỏi sai (${qs.length})</h4>
    <button class="btn primary small" data-action="practice-incorrect" ${qs.length ? "" : "disabled"}>Luyện lại câu sai</button></div>
    <p class="small muted">Lặp lại câu từng sai; sau khi trả lời đúng, hệ thống ghi nhận để cập nhật thành thạo.</p></div>
    <div style="margin-top:14px">${qs.map((item) => `<div class="question"><div class="q-head"><b>${esc(item.id)}</b><span class="tag">${esc(item.difficulty)}</span></div>
      <p>${esc(item.content)}</p><div class="options">${item.options.map((o) => `<label class="option"><input type="radio" disabled /> <span><b>${o.id}.</b> ${esc(o.text)}</span></label>`).join("")}</div>
      <p class="small"><b>Đáp án:</b> ${item.correct_answer.join(", ")} · ${esc(item.explanation)}</p></div>`).join("") || `<p class="muted-center">Chưa có câu hỏi sai.</p>`}</div>`;
}

function viewBookmarks() {
  const qs = state.bookmarks.map(byId).filter(Boolean);
  return `<div class="card"><h4>Câu hỏi đã đánh dấu (${qs.length})</h4></div>
  <div style="margin-top:14px">${qs.map((item) => `<div class="question"><div class="q-head"><b>${esc(item.id)}</b><button class="btn small" data-action="toggle-bookmark" data-id="${item.id}">Bỏ đánh dấu</button></div>
    <p>${esc(item.content)}</p><details><summary>Đáp án</summary><p class="small">Đáp án: ${item.correct_answer.join(", ")} · ${esc(item.explanation)}</p></details></div>`).join("") || `<p class="muted-center">Chưa có câu hỏi nào được đánh dấu.</p>`}</div>`;
}

function viewStats() {
  const stats = overallStats(state);
  const ts = topicStats(state, Object.fromEntries(data.questions.map((x) => [x.id, x])));
  const chapterRows = data.curriculum.chapters.map((c) => {
    const items = state.attempts.flatMap((a) => a.items || []).filter((i) => byId(i.questionId)?.chapter_id === c.id && (Array.isArray(i.selected) ? i.selected.length > 0 : i.selected !== null && i.selected !== undefined));
    const correct = items.filter((i) => i.correct === true).length;
    const total = items.length;
    return `<tr><td>${esc(c.id)}</td><td>${total}</td><td>${correct}</td><td>${total ? pct1((correct / total) * 100) : "—"}</td><td>${progressBar(total ? (correct / total) * 100 : 0)}</td></tr>`;
  }).join("");
  const masteryRows = ts.slice(0, 30).map((t) => `<tr><td>${esc(t.topicKey)}</td><td>${t.total}</td><td>${t.correct}</td><td>${t.incorrect}</td><td><span class="badge ${masteryClass(t.mastery)}">${masteryLabel(t.mastery)}</span></td></tr>`).join("") || "<tr><td colspan='5' class='muted'>Chưa có dữ liệu.</td></tr>";
  return `<div class="grid cols-4">
    <div class="card"><div class="small muted">Đúng / sai</div><div class="stat">${stats.correct}/${stats.incorrect}</div></div>
    <div class="card"><div class="small muted">Độ chính xác</div><div class="stat">${stats.accuracy === null ? "—" : pct(stats.accuracy)}</div></div>
    <div class="card"><div class="small muted">Câu đã làm</div><div class="stat">${stats.questionsAnswered}</div></div>
    <div class="card"><div class="small muted">Thời gian</div><div class="stat">${Math.round(stats.timeMs / 60000)} <span class="small">phút</span></div></div>
  </div>
  <div class="grid cols-2" style="margin-top:14px">
    <div class="card"><h4>Theo chương</h4><table><thead><tr><th>Chương</th><th>Câu đã trả lời</th><th>Đúng</th><th>Độ chính xác</th><th></th></tr></thead><tbody>${chapterRows}</tbody></table></div>
    <div class="card"><h4>Thành thạo theo chủ đề (đúng ≥ sai)</h4><table><thead><tr><th>Chủ đề</th><th>Tổng</th><th>Đúng</th><th>Sai</th><th>Trạng thái</th></tr></thead><tbody>${masteryRows}</tbody></table></div>
  </div>
  <div class="card" style="margin-top:14px"><h4>Đề xuất</h4><ul class="clean">${recommendations(stats, ts)}</ul></div>`;
}

function recommendations(stats, ts) {
  const out = [];
  if (stats.incorrect > 0) out.push(`Ôn lại ${stats.incorrect} câu đã sai (Mục Câu hỏi sai).`);
  const weak = ts.filter((t) => t.mastery === "needs_revision").slice(0, 3);
  if (weak.length) out.push(`Cần ôn: ${weak.map((w) => w.topicKey).join(", ")}`);
  const notStarted = data.curriculum.chapters.filter((c) => !state.completedTopics.some((t) => t.startsWith(`${c.id}:`)));
  if (notStarted.length) out.push(`Đọc thêm chương: ${notStarted.map((c) => c.id).join(", ")}.`);
  if (!out.length) out.push("Bạn đã rất tốt! Hãy thử thi thử với số câu nhiều hơn.");
  return out.map((x) => `<li>${esc(x)}</li>`).join("");
}

function viewSettings() {
  return `<div class="grid cols-2">
    <div class="card"><h4>Cài đặt</h4>
      <div class="grid" style="gap:10px;margin-top:10px">
        <label class="small"><input type="checkbox" id="set-theme" ${state.settings.theme === "dark" ? "checked" : ""} /> Chế độ tối</label>
        <label class="small"><input type="checkbox" id="set-immediate" ${state.settings.immediateFeedback ? "checked" : ""} /> Phản hồi ngay (luyện tập)</label>
        <label class="small"><input type="checkbox" id="set-shuffle" ${state.settings.shuffleOptions ? "checked" : ""} /> Mặc định trộn phương án</label>
        <label class="field">Thời gian thi (phút)<input id="set-timer" class="input" type="number" min="1" value="${state.settings.timerMin || 20}" /></label>
        <label class="field">Số câu thi mặc định<input id="set-size" class="input" type="number" min="5" max="${data.questions.length}" value="${state.settings.examSize || 20}" /></label>
      </div>
      <div class="row" style="margin-top:12px">
        <button class="btn primary small" data-action="save-settings">Lưu cài đặt</button>
        <button class="btn small" data-action="export">Xuất dữ liệu</button>
        <label class="btn small">Nhập dữ liệu<input type="file" id="import-file" accept="application/json" style="display:none" /></label>
        <button class="btn danger small" data-action="reset">Đặt lại tiến độ</button>
      </div>
    </div>
    <div class="card"><h4>Về ứng dụng</h4>
      <p class="small">CNXHKH — nền tảng học Chủ nghĩa xã hội khoa học. Dữ liệu lý thuyết và câu hỏi nằm trong <code>data/</code>; tiến độ lưu trong localStorage của trình duyệt.</p>
      <p class="small">Nguồn: Giáo trình CNXH khoa học (Bộ GD&ĐT, 2019), playlist YouTube được cung cấp, ngân hàng câu hỏi CNXHKH (${data.questions.length} câu).</p>
      <p class="small muted">Không dùng Google Sheets làm nguồn công khai; có thể đồng bộ sau này bằng Apps Script tách riêng.</p>
    </div>
  </div>`;
}

/* ---------------- TIMER ---------------- */
function startExamTimer() {
  clearInterval(timerId);
  if (!session || session.mode !== "exam" || session.finished) return;
  timerId = setInterval(() => {
    const el = q("exam-timer");
    if (el) el.textContent = fmtTime(session.endTime - Date.now());
    if (Date.now() >= session.endTime) {
      examSubmitted = true;
      finishExam();
    }
  }, 1000);
}

function startPracticeTimer() {
  clearInterval(timerId);
  if (!session || !session.timerMin || session.finished) return;
  timerId = setInterval(() => {
    const el = q("practice-timer");
    if (el) el.textContent = fmtTime(session.endTime - Date.now());
    if (Date.now() >= session.endTime) {
      session.answers = session.items.map((it, i) => session.answers[i] ?? null);
      finishPractice();
    }
  }, 1000);
}

/* ---------------- ACTIONS ---------------- */
async function closeMobileMenu() {
  q("sidebar")?.classList.remove("open");
  document.body.classList.remove("menu-open");
  q("menu-toggle")?.setAttribute("aria-expanded", "false");
}

function handleClick(e) {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  try {
    switch (action) {
      case "menu-toggle": {
        const opening = !q("sidebar")?.classList.contains("open");
        q("sidebar")?.classList.toggle("open", opening);
        document.body.classList.toggle("menu-open", opening);
        q("menu-toggle")?.setAttribute("aria-expanded", String(opening));
        break;
      }
      case "close-menu": {
        closeMobileMenu();
        break;
      }
      case "toggle-theme": {
        const nextTheme = state.settings.theme === "dark" ? "light" : "dark";
        state = updateSettings(state, { theme: nextTheme });
        saveState(state);
        applyTheme(nextTheme);
        break;
      }
      case "complete-topic": {
        state = setCompletedTopic(state, `${el.dataset.chapter}:${el.dataset.topic}`, !state.completedTopics.includes(`${el.dataset.chapter}:${el.dataset.topic}`));
        saveState(state);
        route();
        break;
      }
      case "complete-video": {
        state = setCompletedVideo(state, el.dataset.id, !state.completedVideos.includes(el.dataset.id));
        saveState(state);
        toast("Đã cập nhật trạng thái video");
        route();
        break;
      }
      case "video-prev":
      case "video-next": {
        const params = new URLSearchParams(location.hash.split("?")[1] || "");
        const chapterId = params.get("chapter") || data.curriculum.chapters[0].id;
        const list = data.videos.filter((v) => v.chapter_id === chapterId);
        let i = list.findIndex((v) => v.video_id === params.get("video"));
        i = action === "video-prev" ? i - 1 : i + 1;
        if (i < 0 || i >= list.length) return;
        location.hash = `#/videos?chapter=${chapterId}&video=${list[i].video_id}`;
        break;
      }
      case "toggle-bookmark": {
        state = setBookmark(state, el.dataset.id, !state.bookmarks.includes(el.dataset.id));
        saveState(state);
        toast(state.bookmarks.includes(el.dataset.id) ? "Đã bỏ đánh dấu" : "Đã đánh dấu");
        route();
        break;
      }
      case "shuffle-bank": {
        const list = document.getElementById("bank-list");
        if (list) {
          const cards = [...list.querySelectorAll(".question")];
          for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
          }
          cards.forEach((c) => list.appendChild(c));
        }
        break;
      }
      case "start-practice": {
        const mode = q("p-mode").value;
        const chapterId = q("p-chapter").value;
        const topicId = mode === "topic" ? (q("p-topic").value || "") : "";
        let pool = data.questions;
        if (mode === "topic") pool = pool.filter((x) => x.topic === topicId);
        if (mode === "incorrect") pool = pool.filter((x) => incorrectIds().includes(x.id));
        if (mode === "bookmarks") pool = pool.filter((x) => state.bookmarks.includes(x.id));
        if (!pool.length) {
          toast("Không có câu hỏi nào phù hợp với bộ lọc.");
          break;
        }
        const filters = {
          chapter_id: chapterId || "",
          topic: mode === "topic" ? topicId : "",
          difficulty: q("p-difficulty").value,
          type: q("p-type").value,
        };
        const count = Math.max(0, Number(q("p-count").value) || 0);
        const timerMin = Number(q("p-timer").value) || 0;
        session = {
          id: `SES-${Date.now()}`,
          mode: "practice",
          startedAt: Date.now(),
          index: 0,
          timerMin,
          immediate: q("p-immediate").checked,
          shuffleOptions: q("p-shuffle").checked,
          endTime: timerMin ? Date.now() + timerMin * 60000 : null,
        };
        const items = buildSession(pool, filters, { count, shuffleQuestions: true, shuffleOptions: session.shuffleOptions, mode: "practice" });
        session.items = items.items;
        session.answers = new Array(session.items.length).fill(null);
        session.endTime = timerMin ? Date.now() + timerMin * 60000 : null;
        saveState(state);
        location.hash = "#/practice/session";
        route();
        break;
      }
      case "practice-incorrect": {
        const filters = { chapter_id: "", difficulty: "", type: "" };
        session = {
          id: `SES-${Date.now()}`, mode: "practice", startedAt: Date.now(), index: 0,
          timerMin: 0, immediate: true, shuffleOptions: true, endTime: null,
          items: [],
          answers: [],
        };
        const items = buildSession(data.questions.filter((x) => incorrectIds().includes(x.id)), filters, { count: 0, shuffleQuestions: true, shuffleOptions: true, mode: "practice" });
        session.items = items.items;
        session.answers = new Array(session.items.length).fill(null);
        location.hash = "#/practice/session";
        route();
        break;
      }
      case "grade-answer": {
        if (!session || session.finished) return;
        const item = session.items[session.index];
        if (!item || !item.multi || !(item.selected || []).length) return;
        item.graded = true;
        route();
        break;
      }
      case "answer": {
        if (!session || session.finished) return;
        const idx = Number(el.dataset.index);
        const container = el.closest(".options");
        const checked = [...(container?.querySelectorAll("input:checked") || [])].map((x) => Number(x.dataset.opt));
        session.items[idx].selected = checked;
        session.answers[idx] = checked;
        if (session.immediate && !session.items[idx].multi) {
          route();
        } else {
          app.innerHTML = practiceSessionHTML();
          if (session.endTime) startPracticeTimer();
        }
        break;
      }
      case "practice-next":
      case "practice-prev": {
        if (!session) return;
        const delta = action === "practice-next" ? 1 : -1;
        const next = session.index + delta;
        if (next >= session.items.length) { finishPractice(); return; }
        if (next < 0) return;
        session.index = next;
        route();
        break;
      }
      case "practice-review": {
        route();
        break;
      }
      case "practice-again": {
        session = null;
        location.hash = "#/practice";
        break;
      }
      case "start-exam": {
        const size = Math.max(5, Number(q("e-size").value) || 20);
        const timerMin = Number(q("e-timer").value) || 20;
        const chapterId = q("e-chapter").value || "";
        const pool = chapterId ? data.questions.filter((x) => x.chapter_id === chapterId) : data.questions;
        const items = buildSession(pool, { chapter_id: chapterId }, { count: size, shuffleQuestions: true, shuffleOptions: state.settings.shuffleOptions, mode: "exam" });
        session = {
          id: `SES-${Date.now()}`, mode: "exam", startedAt: Date.now(), index: 0,
          items: items.items, answers: new Array(items.items.length).fill(null),
          timerMin, immediate: false, shuffleOptions: true,
          endTime: Date.now() + timerMin * 60000,
        };
        examSubmitted = false;
        location.hash = "#/exam/session";
        break;
      }
      case "exam-answer": {
        if (!session || examSubmitted || session.finished) return;
        const idx = Number(el.dataset.index);
        const container = el.closest(".options");
        const checked = [...(container?.querySelectorAll("input:checked") || [])].map((x) => Number(x.dataset.opt));
        session.items[idx].selected = checked;
        session.answers[idx] = checked;
        route();
        break;
      }
      case "exam-next":
      case "exam-prev": {
        if (!session) return;
        const next = session.index + (action === "exam-next" ? 1 : -1);
        if (next < 0 || next >= session.items.length) return;
        session.index = next;
        route();
        break;
      }
      case "exam-go": {
        if (!session) return;
        session.index = Number(el.dataset.index);
        route();
        break;
      }
      case "exam-flag": {
        if (!session) return;
        session.items[session.index].flagged = !session.items[session.index].flagged;
        route();
        break;
      }
      case "submit-exam": {
        if (!session || session.finished) return;
        if (!confirm("Nộp bài và chấm điểm? Không thể thay đổi đáp án.")) return;
        examSubmitted = true;
        finishExam();
        break;
      }
      case "exam-again": {
        session = null;
        examSubmitted = false;
        location.hash = "#/exam";
        break;
      }
      case "export": {
        const blob = new Blob([exportData(state)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "cnxkh-progress.json";
        a.click();
        URL.revokeObjectURL(a.href);
        toast("Đã xuất dữ liệu");
        break;
      }
      case "save-settings": {
        state = updateSettings(state, {
          theme: q("set-theme").checked ? "dark" : "light",
          immediateFeedback: q("set-immediate").checked,
          shuffleOptions: q("set-shuffle").checked,
          timerMin: Number(q("set-timer").value) || 20,
          examSize: Number(q("set-size").value) || 20,
        });
        saveState(state);
        applyTheme(state.settings.theme);
        toast("Đã lưu cài đặt");
        route();
        break;
      }
      case "reset": {
        if (!confirm("Đặt lại toàn bộ tiến độ, điểm và lịch sử? Không thể hoàn tác.")) return;
        state = resetState(state);
        saveState(state);
        session = null;
        location.hash = "#/dashboard";
        toast("Đã đặt lại");
        break;
      }
      case "practice-again":
        break;
      case "practice-review":
        break;
      default:
        break;
    }
  } catch (err) {
    console.error(err);
    toast("Có lỗi: " + err.message);
  }
}

function finishExam() {
  clearInterval(timerId);
  const graded = gradeSession(session);
  const attempt = summarizeAttempt(session, graded, { mode: "exam" });
  state = recordAttempt(state, attempt);
  saveState(state);
  session.finished = true;
  session.items.forEach((it, i) => { it.correct = graded.items[i].correct; });
  route();
}

function finishPractice() {
  clearInterval(timerId);
  const graded = gradeSession(session);
  const attempt = summarizeAttempt(session, graded, { mode: "practice" });
  state = recordAttempt(state, attempt);
  saveState(state);
  session.finished = true;
  session.items.forEach((it, i) => { it.correct = graded.items[i].correct; });
  route();
}

function bind() {
  document.addEventListener("click", handleClick);
  const fillTopics = () => {
    const sel = q("p-topic");
    if (!sel) return;
    const ch = q("p-chapter")?.value || "";
    const topics = [...new Set(data.questions.filter((x) => !ch || x.chapter_id === ch).map((x) => x.topic))].sort((a, b) => a.localeCompare(b, "vi"));
    sel.innerHTML = `<option value="">Tất cả chủ đề</option>` + topics.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
  };
  fillTopics();
  document.addEventListener("change", (e) => { if (e.target.id === "p-chapter") fillTopics(); });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "set-theme") {
      state = updateSettings(state, { theme: t.checked ? "dark" : "light" });
      saveState(state);
      applyTheme(state.settings.theme);
      toast(t.checked ? "Đã bật chế độ tối" : "Đã bật chế độ sáng");
      return;
    }
    if (t.matches("[data-filter]")) {
      const key = t.dataset.filter;
      const value = key === "chapter_id" && t.value === "ALL" ? "" : t.value;
      const url = new URL(location.href);
      const params = new URLSearchParams(location.hash.split("?")[1] || "");
      if (key === "chapter_id") params.set("chapter", t.value === "ALL" ? "" : t.value);
      else params.set(key.replace("_id", ""), value);
      const searchValue = q("bank-search")?.value || "";
      if (searchValue) params.set("q", searchValue);
      else params.delete("q");
      if (!params.get("topic") && key !== "topic") params.delete("topic");
      location.hash = `#/bank?${params.toString()}`;
    }
    if (t.id === "import-file") {
      const file = t.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { importData(String(reader.result)); toast("Đã nhập dữ liệu"); route(); }
        catch (err) { toast("Nhập thất bại: " + err.message); }
      };
      reader.readAsText(file);
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "bank-search") {
      const term = normalizeSearch(e.target.value);
      const filters = [...document.querySelectorAll("[data-filter]")].reduce((acc, el) => {
        const key = el.dataset.filter;
        acc[key] = key === "chapter_id" && el.value === "ALL" ? "" : el.value;
        return acc;
      }, {});
      const pool = filterQuestions(data.questions, filters).filter((item) => {
        const haystack = normalizeSearch([item.id, item.chapter_id, item.topic, item.content, ...item.options.map((o) => o.text)].join(" "));
        return !term || haystack.includes(term);
      });
      const list = q("bank-list");
      if (list) list.innerHTML = renderBankList(pool);
      const count = q("bank-count");
      if (count) count.textContent = `${pool.length}/${data.questions.length}`;
    }
    if (e.target.id === "theory-search") {
      const value = e.target.value;
      const params = new URLSearchParams(location.hash.split("?")[1] || "");
      params.set("q", value);
      history.replaceState(null, "", `#/theory?${params.toString()}`);
      clearTimeout(theorySearch._t);
      theorySearch._t = setTimeout(() => {
        route();
        const inp = q("theory-search");
        if (inp) { inp.value = value; inp.focus(); inp.setSelectionRange(value.length, value.length); }
      }, 250);
    }
  });
}

/* ---------------- BOOT ---------------- */
(async function boot() {
  try {
    const [cur, qData, vData, sData] = await Promise.all([
      fetch("data/curriculum.json").then((r) => r.json()),
      fetch("data/questions/questions.json").then((r) => r.json()),
      fetch("data/videos.json").then((r) => r.json()),
      fetch("data/sources.json").then((r) => r.json()),
    ]);
    data = { curriculum: cur, questions: qData.questions, videos: vData.videos, sources: sData.sources };
    applyTheme(state.settings.theme);
    bind();
    window.addEventListener("hashchange", route);
    route();
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="card"><h4>Không tải được dữ liệu</h4><p class="small">Kiểm tra đường dẫn <code>data/</code> và chạy bằng HTTP server (không mở trực tiếp file.html).</p><pre class="small">${esc(err.message)}</pre></div>`;
  }
})();
