#!/usr/bin/env python3
"""Integrate the external 450-question bank (with answer keys) into questions.json.

- Keeps all 74 existing questions.
- Skips exact/semantic duplicates of the 74 and internal exact duplicates.
- Marks new questions NEEDS_REVIEW (answer key from source; textbook verification pending).
- Writes the 150-question bank (no answer key) to a separate pending-review file.
"""
import json
import os
import re
import shutil
import difflib
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
Q_PATH = os.path.join(ROOT, "data/questions/questions.json")
SRC_PATH = os.path.join(ROOT, "data/sources.json")
MASTER_PATH = os.path.join(ROOT, "data/questions_master.json")
PARSED = os.path.join(HERE, "parsed_external.json")
BACKUP = os.path.join(HERE, "questions_before_external.json")
PENDING = os.path.join(HERE, "pending_review_150.json")
sys_path = os.path.join(HERE)
import sys
sys.path.insert(0, sys_path)
from classify_topics import classify, TOPIC_TITLES


def norm(s):
    s = s.lower()
    s = re.sub(r"[^0-9a-zA-ZÀ-ÿ\u00f0\u00f1 ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def toks(s):
    return set(re.findall(r"[0-9a-zA-ZÀ-ÿ\u00f0\u00f1]+", norm(s)))


def jac(a, b):
    A, B = toks(a), toks(b)
    return len(A & B) / len(A | B) if (A | B) else 0


def sim(a, b):
    return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()


def best_sim(stem, pool):
    bs, bw = 0.0, None
    for w, o in pool:
        j = jac(stem, o)
        if j > bs:
            bs, bw = j, o
    if bs >= 0.60 and bw is not None:
        s = sim(stem, bw)
        if s > bs:
            bs = s
    return bs, bw


def classify_sim(stem, pool):
    s, w = best_sim(stem, pool)
    if s >= 0.97:
        return "EXACT_DUPLICATE", s, w
    if s >= 0.85:
        return "SEMANTIC_DUPLICATE", s, w
    if s >= 0.60:
        return "RELATED", s, w
    return "NEW", s, w


def is_true_false(q):
    return len(q["options"]) == 2 and [o.lower() for o in q["options"]] == ["đúng", "sai"]


def main():
    data = json.load(open(Q_PATH, encoding="utf-8"))
    sources = json.load(open(SRC_PATH, encoding="utf-8"))["sources"]
    parsed = json.load(open(PARSED, encoding="utf-8"))

    # Backup the active bank before modifying it.
    if not os.path.exists(BACKUP):
        shutil.copy2(Q_PATH, BACKUP)

    old_questions = data["questions"]
    old_ids = {q["id"] for q in old_questions}
    pool = [(f"old:{q['id']}", q["content"]) for q in old_questions]

    # Source 450 records
    recs450 = []
    for ch, v in parsed["source_450"]["chapters"].items():
        cid = "CH" + ch[-2:]
        answers = {int(k): val for k, val in v["answers"].items()}
        for q in v["questions"]:
            ans = answers.get(q["no"])
            if not ans:
                continue
            opts = list(q["options"])
            if ch == "CH02" and q["no"] == 71:
                opts = ["kinh tế", "chính trị - xã hội", "văn hoá", "tư tưởng"]
            if is_true_false(q):
                opts = ["Đúng", "Sai"]
            recs450.append({"chapter_id": cid, "no": q["no"], "stem": q["stem"], "options": opts, "answer": ans})

    # De-duplicate 450 against old and within itself; integrate NEW and RELATED.
    new450, skipped = [], {"EXACT_DUPLICATE": 0, "SEMANTIC_DUPLICATE": 0, "RELATED": 0, "NEW": 0, "internal_exact": 0}
    seen_ids = set()
    for r in recs450:
        label, score, who = classify_sim(r["stem"], pool)
        if label in ("EXACT_DUPLICATE", "SEMANTIC_DUPLICATE"):
            skipped[label] += 1
            continue
        if label == "NEW":
            skipped["NEW"] += 1
        else:
            skipped["RELATED"] += 1
        # stable id
        base = f"CNXHKH_EXT_{r['chapter_id']}_{r['no']:03d}"
        qid = base
        n = 1
        while qid in seen_ids or qid in old_ids:
            n += 1
            qid = f"{base}_{n}"
        seen_ids.add(qid)
        tid, tscore = classify(r["chapter_id"], r["stem"])
        tf = is_true_false(r)
        opts = [{"id": chr(65 + i), "text": t} for i, t in enumerate(r["options"])]
        rec = {
            "id": qid,
            "chapter_id": r["chapter_id"],
            "topic": TOPIC_TITLES.get(r["chapter_id"], {}).get(tid, r["chapter_id"]),
            "type": "TRUE_FALSE" if tf else "SINGLE_CHOICE",
            "difficulty": "MEDIUM",
            "cognitive_level": "REMEMBER" if r["stem"].lower().startswith("điền") else "UNDERSTAND",
            "content": r["stem"],
            "options": opts,
            "correct_answer": [r["answer"]],
            "explanation": (f"Đáp án theo ngân hàng nguồn (SRC004, chương {r['chapter_id']}, câu {r['no']}): {r['answer']}. "
                           f"Câu hỏi chưa được đối chiếu Giáo trình CNXH khoa học (Bộ GD&ĐT, bản sửa chữa 2019) — cần xác minh."),
            "source_refs": ["SRC004"],
            "verification_status": "NEEDS_REVIEW",
            "tags": ["external", "nguồn:nganhang_450", "answer_key", f"topic:{tid}"] + (["topic_review"] if tscore == 0 else []),
            "status": "ACTIVE",
            "source_meta": {"file": "nganhang_450.pdf", "chapter": r["chapter_id"], "question_no": r["no"], "answer_key": True},
        }
        new450.append(rec)
        pool.append((qid, r["stem"]))

    # Source 150: no answer key -> pending review file (not active bank)
    recs150 = []
    for ch, v in parsed["source_150"]["chapters"].items():
        cid = "CH" + ch[-2:]
        for q in v["questions"]:
            recs150.append({"chapter_id": cid, "no": q["no"], "stem": q["stem"], "options": q["options"], "answer": None})
    pending150, skipped150 = [], {"EXACT_DUPLICATE": 0, "SEMANTIC_DUPLICATE": 0, "RELATED": 0, "NEW": 0}
    for r in recs150:
        label, score, who = classify_sim(r["stem"], pool)
        skipped150[label] += 1
        tid, tscore = classify(r["chapter_id"], r["stem"])
        pending150.append({
            "chapter_id": r["chapter_id"],
            "source_no": r["no"],
            "content": r["stem"],
            "options": [{"id": chr(65 + i), "text": t} for i, t in enumerate(r["options"])],
            "correct_answer": [],
            "answer_key": False,
            "verification_status": "NEEDS_REVIEW",
            "classification": label,
            "similarity": round(score, 3),
            "duplicate_of": who,
            "topic": TOPIC_TITLES.get(r["chapter_id"], {}).get(tid, r["chapter_id"]),
            "topic_keyword_score": tscore,
            "source_refs": ["SRC005"],
            "source_meta": {"file": "tuyentap_150.pdf", "chapter": r["chapter_id"], "question_no": r["no"]},
        })

    # Update active bank (append, preserve old order/ids)
    data["questions"].extend(new450)
    json.dump(data, open(Q_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # Sources: add SRC004/SRC005, do not touch SRC001-003
    existing = {s["id"] for s in sources}
    if "SRC004" not in existing:
        sources.append({
            "id": "SRC004",
            "title": "Ngân hàng câu hỏi trắc nghiệm 450 câu (Năm 2024) — Google Drive, thư mục [SP1035] Chủ nghĩa Xã hội khoa học",
            "type": "question_bank",
            "author": "Ngân hàng câu hỏi môn Chủ nghĩa xã hội khoa học (nguồn Google Drive do người dùng cung cấp)",
            "url": "https://drive.google.com/drive/folders/1t8Rfcw60TlJzNqqDBq1YmaT39HqdSU9R",
            "reliability": "MEDIUM",
            "notes": "449 câu trong file, có đáp án theo chương; 16 trùng nội dung trong nguồn và 1 trùng ngân hàng 74 đã được loại khỏi phần tích hợp. Trạng thái mới: NEEDS_REVIEW (chưa đối chiếu giáo trình 2019).",
        })
    if "SRC005" not in existing:
        sources.append({
            "id": "SRC005",
            "title": "Tuyển tập - 150 câu hỏi ngân hàng đề — Google Drive, thư mục Trắc Nghiệm + Ôn Tập",
            "type": "question_bank",
            "author": "Ngân hàng câu hỏi môn Chủ nghĩa xã hội khoa học (nguồn Google Drive do người dùng cung cấp)",
            "url": "https://drive.google.com/drive/folders/127D-5LAtuToqLVlL98KKeOPNwMBgZbeS",
            "reliability": "MEDIUM",
            "notes": "150 câu, không có đáp án; để trong pending_review_150.json, chưa tích hợp vào ngân hàng hoạt động.",
        })
    json.dump({"schema_version": "1.0", "sources": sources}, open(SRC_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # Pending review file for 150
    json.dump({
        "schema_version": "1.0",
        "source": "SRC005",
        "file": "tuyentap_150.pdf",
        "declared_total": 150,
        "parsed_total": len(recs150),
        "note": "Không có đáp án trong nguồn; chưa tích hợp vào questions.json. Cần đáp án/giáo trình trước khi dùng để chấm.",
        "questions": pending150,
    }, open(PENDING, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # Regenerate derived master export from the active bank
    master_items = []
    for q in data["questions"]:
        master_items.append({
            "question_id": q["id"],
            "subject_id": "CNXHKH",
            "chapter_id": q["chapter_id"],
            "topic": q["topic"],
            "question_type": q["type"],
            "difficulty": q["difficulty"],
            "cognitive_level": q["cognitive_level"],
            "content": q["content"],
            "options": q["options"],
            "correct_answer": q["correct_answer"],
            "explanation": q["explanation"],
            "source_refs": q["source_refs"],
            "verification_status": q["verification_status"],
            "duplicate_group": None,
            "tags": q.get("tags", []),
            "status": q.get("status", "ACTIVE"),
        })
    master = {
        "schema_version": "1.0",
        "subject": "CNXHKH",
        "generated_at": "2027-01-01T00:00:00+07:00",
        "derived_from": "data/questions/questions.json",
        "note": "Bản xuất có hệ thống từ ngân hàng hoạt động questions.json; không phải ngân hàng thứ hai.",
        "counts": {
            "total": len(master_items),
            "valid": len(master_items),
            "needs_review": sum(1 for q in master_items if q["verification_status"] == "NEEDS_REVIEW"),
            "by_chapter": dict(Counter(q["chapter_id"] for q in master_items)),
        },
        "questions": master_items,
        "sources": [s["id"] for s in sources],
    }
    json.dump(master, open(MASTER_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    print("Integrated 450 new:", len(new450))
    print("Skipped 450:", skipped)
    print("150 parsed:", len(recs150), "pending:", len(pending150), "skipped150:", skipped150)
    print("Active bank total:", len(data["questions"]))
    print("Old ids preserved:", old_ids <= {q["id"] for q in data["questions"]})
    print("By chapter:", dict(Counter(q["chapter_id"] for q in new450)))
    print("By type:", dict(Counter(q["type"] for q in new450)))
    print("Status:", dict(Counter(q["verification_status"] for q in new450)))


if __name__ == "__main__":
    main()
