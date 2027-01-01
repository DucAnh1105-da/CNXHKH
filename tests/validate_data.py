#!/usr/bin/env python3
"""Validate CNXHKH data files. Exit code 1 if any problem is found."""
import json
import os
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []
warnings = []


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


def check(cond, msg):
    if not cond:
        errors.append(msg)


cur = load("data/curriculum.json")
qs = load("data/questions/questions.json")["questions"]
videos = load("data/videos.json")["videos"]
sources = load("data/sources.json")["sources"]

chapter_ids = {c["id"] for c in cur["chapters"]}
source_ids = {s["id"] for s in sources}
valid_types = {"SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"}
valid_diff = {"EASY", "MEDIUM", "HARD", "ADVANCED"}
valid_levels = {"REMEMBER", "UNDERSTAND", "APPLY", "ANALYZE"}
valid_status = {"VERIFIED_OFFICIAL", "VERIFIED_TEXTBOOK", "VERIFIED_MULTI_SOURCE", "NEEDS_REVIEW", "UNVERIFIED", "CONFLICTED"}

check(len(qs) >= 74, f"expected at least 74 questions, found {len(qs)}")
ids = [q["id"] for q in qs]
check(len(ids) == len(set(ids)), "duplicate question ids")
check(len({q["content"] for q in qs}) == len(qs), "duplicate question contents")

backup_path = os.path.join(ROOT, "data/external/questions_before_external.json")
check(os.path.exists(backup_path), "missing backup of the original 74 questions")
if os.path.exists(backup_path):
    old = json.load(open(backup_path, encoding="utf-8"))["questions"]
    check(len(old) == 74, f"backup should contain 74 questions, found {len(old)}")
    old_ids = {q["id"] for q in old}
    cur_ids = {q["id"] for q in qs}
    check(old_ids <= cur_ids, f"missing original questions: {len(old_ids - cur_ids)}")

check(any(s["id"] == "SRC004" for s in sources), "missing SRC004 (450-question bank)")
check(any(s["id"] == "SRC005" for s in sources), "missing SRC005 (150-question bank)")
pending_path = os.path.join(ROOT, "data/external/pending_review_150.json")
check(os.path.exists(pending_path), "missing pending_review_150.json")
if os.path.exists(pending_path):
    pending = json.load(open(pending_path, encoding="utf-8"))["questions"]
    check(len(pending) == 150, f"pending should contain 150 questions, found {len(pending)}")
    check(all(len(q["correct_answer"]) == 0 for q in pending), "pending questions must not have answers")

for q in qs:
    if q["chapter_id"] not in chapter_ids:
        errors.append(f"{q['id']}: unknown chapter {q['chapter_id']}")
    if q["type"] not in valid_types:
        errors.append(f"{q['id']}: invalid type {q['type']}")
    if q["difficulty"] not in valid_diff:
        errors.append(f"{q['id']}: invalid difficulty")
    if q["cognitive_level"] not in valid_levels:
        errors.append(f"{q['id']}: invalid cognitive level")
    if q["verification_status"] not in valid_status:
        errors.append(f"{q['id']}: invalid verification status")
    if not q.get("topic"):
        errors.append(f"{q['id']}: empty topic")
    if not q.get("explanation") or len(q["explanation"].strip()) < 20:
        errors.append(f"{q['id']}: missing/short explanation")
    if not q.get("source_refs"):
        errors.append(f"{q['id']}: no source_refs")
    for src in q.get("source_refs", []):
        if src not in source_ids:
            errors.append(f"{q['id']}: unknown source {src}")
    opts = q.get("options") or []
    if len(opts) < 2:
        errors.append(f"{q['id']}: fewer than 2 options")
    opt_ids = {o["id"] for o in opts}
    if not q.get("correct_answer"):
        errors.append(f"{q['id']}: empty correct_answer")
    for a in q.get("correct_answer", []):
        if a not in opt_ids:
            errors.append(f"{q['id']}: correct answer {a} not in options")
    if q["type"] == "MULTIPLE_CHOICE" and len(q.get("correct_answer", [])) < 2:
        errors.append(f"{q['id']}: MULTIPLE_CHOICE with fewer than 2 correct answers")
    if q["type"] == "TRUE_FALSE" and len(opt_ids) != 2:
        errors.append(f"{q['id']}: TRUE_FALSE does not have TRUE/FALSE options")
    if q["type"] == "SINGLE_CHOICE" and len(q.get("correct_answer", [])) != 1:
        errors.append(f"{q['id']}: SINGLE_CHOICE does not have exactly 1 correct answer")
    if q["type"] == "SHORT_ANSWER" and len(q.get("correct_answer", [])) != 1:
        errors.append(f"{q['id']}: SHORT_ANSWER should have one reference answer")
    for o in opts:
        if not o.get("text") or not o["text"].strip():
            errors.append(f"{q['id']}: empty option text")

# Theory files
theory_files = {}
for c in cur["chapters"]:
    path = f"data/theory/{c['id']}.json"
    check(os.path.exists(os.path.join(ROOT, path)), f"missing theory file {path}")
    if not os.path.exists(os.path.join(ROOT, path)):
        continue
    th = load(path)
    theory_files[c["id"]] = th
    check(th.get("chapter_id") == c["id"], f"{path}: chapter_id mismatch")
    check(len(th.get("topics", [])) == len(c["topics"]), f"{path}: topic count mismatch")
    for t in th.get("topics", []):
        check(len(t.get("sections", [])) >= 10, f"{path}:{t.get('id')}: fewer than 10 sections")
        for s in t.get("sections", []):
            check(bool(s.get("title") and s.get("content")), f"{path}:{t.get('id')}: empty section")
        check(bool(t.get("key_points")), f"{path}:{t.get('id')}: no key_points")
        check(bool(t.get("common_mistakes")), f"{path}:{t.get('id')}: no common_mistakes")
        check(bool(t.get("exam_notes")), f"{path}:{t.get('id')}: no exam_notes")

# Videos
check(len(videos) == 25, f"expected 25 videos, found {len(videos)}")
vids = [v["video_id"] for v in videos]
check(len(vids) == len(set(vids)), "duplicate video ids")
orders = [v["playlist_order"] for v in videos]
check(sorted(orders) == list(range(1, len(videos) + 1)), "playlist_order is not 1..N")
for v in videos:
    check(v["chapter_id"] in chapter_ids, f"{v['video_id']}: unknown chapter")
    check(v["youtube_url"].startswith("https://www.youtube.com/watch?v="), f"{v['video_id']}: invalid URL")
    vid = v["youtube_url"].split("v=")[-1]
    check(len(vid) == 11, f"{v['video_id']}: youtube id length != 11")
    check(bool(v.get("title")), f"{v['video_id']}: empty title")
    check(v.get("status") == "VERIFIED", f"{v['video_id']}: not verified")

# Cross-check video metadata against the canonical theory-topic mapping.
video_by_id = {v["video_id"]: v for v in videos}
topic_by_key = {}
for chapter_id, theory in theory_files.items():
    for topic in theory.get("topics", []):
        key = f"{chapter_id}_{topic.get('id')}"
        topic_by_key[key] = (chapter_id, topic.get("id"))
        refs = topic.get("video_ids", [])
        check(len(refs) == len(set(refs)), f"{chapter_id}/{topic.get('id')}: duplicate video_ids")
        for video_id in refs:
            check(video_id in video_by_id, f"{chapter_id}/{topic.get('id')}: unknown video {video_id}")
            if video_id in video_by_id:
                check(video_by_id[video_id].get("chapter_id") == chapter_id, f"{video_id}: chapter differs from theory topic")
                check(video_by_id[video_id].get("topic_id") == key, f"{video_id}: topic_id differs from theory topic {key}")

for video in videos:
    topic_key = video.get("topic_id")
    check(topic_key in topic_by_key, f"{video['video_id']}: unknown topic_id {topic_key}")
    if topic_key in topic_by_key:
        check(topic_by_key[topic_key][0] == video.get("chapter_id"), f"{video['video_id']}: topic belongs to a different chapter")
        theory = theory_files[video["chapter_id"]]
        topic = next((t for t in theory.get("topics", []) if f"{video['chapter_id']}_{t.get('id')}" == topic_key), None)
        if video.get("type") != "quiz":
            check(topic is not None and video["video_id"] in topic.get("video_ids", []), f"{video['video_id']}: missing reciprocal video reference in theory")

# Sources referenced
used = {s for q in qs for s in q.get("source_refs", [])}
check(used <= source_ids, f"missing sources: {used - source_ids}")

# Assets referenced by index.html
html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
for asset in ["assets/css/styles.css", "assets/js/app.js", "manifest.webmanifest"]:
    check(asset in html, f"index.html does not reference {asset}")
    check(os.path.exists(os.path.join(ROOT, asset)), f"missing asset {asset}")

print(f"questions={len(qs)} chapters={len(cur['chapters'])} videos={len(videos)} sources={len(sources)}")
print("by type:", dict(Counter(q["type"] for q in qs)))
print("by chapter:", dict(Counter(q["chapter_id"] for q in qs)))
print("status:", dict(Counter(q["verification_status"] for q in qs)))
if warnings:
    print("WARNINGS:")
    for w in warnings:
        print(" -", w)
if errors:
    print("ERRORS:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print("VALIDATION OK")
