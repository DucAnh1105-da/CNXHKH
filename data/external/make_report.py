#!/usr/bin/env python3
"""Build the external-import report and comparison lists."""
import csv
import json
import os
import re
import difflib
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
Q_PATH = os.path.join(ROOT, "data/questions/questions.json")
PARSED = os.path.join(HERE, "parsed_external.json")
REPAIR = os.path.join(HERE, "repair_needed_450.json")
PENDING = os.path.join(HERE, "pending_review_150.json")
REPORT_DIR = os.path.join(ROOT, "reports")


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


def best(stem, pool):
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


def label(stem, pool):
    s, w = best(stem, pool)
    if s >= 0.97:
        return "EXACT_DUPLICATE", s, w
    if s >= 0.85:
        return "SEMANTIC_DUPLICATE", s, w
    if s >= 0.60:
        return "RELATED", s, w
    return "NEW", s, w


def main():
    qs = json.load(open(Q_PATH, encoding="utf-8"))["questions"]
    parsed = json.load(open(PARSED, encoding="utf-8"))
    repair = json.load(open(REPAIR, encoding="utf-8"))["questions"]
    pending = json.load(open(PENDING, encoding="utf-8"))["questions"]

    active = [(q["id"], q["content"]) for q in qs]
    repair_ids = {r["id"] for r in repair}
    # map source (chapter, no) -> active/repair id
    active_map = {}
    for q in qs:
        sm = q.get("source_meta") or {}
        if sm.get("file") == "nganhang_450.pdf":
            active_map[(q["chapter_id"], int(sm.get("question_no")))] = q["id"]
    repair_map = {(r["chapter_id"], int(r["source_meta"]["question_no"])): r["id"] for r in repair}

    rows450 = []
    for ch, v in parsed["source_450"]["chapters"].items():
        cid = "CH" + ch[-2:]
        for q in v["questions"]:
            key = (cid, int(q["no"]))
            if key in repair_map:
                status, cls, simv, who = "REPAIR", "REPAIR", 0, ""
            elif key in active_map:
                cls, simv, who = label(q["stem"], active)
                status = "INTEGRATED"
            else:
                cls, simv, who = label(q["stem"], active)
                status = "DUPLICATE"
            rows450.append({
                "source_file": "nganhang_450.pdf", "chapter": cid, "source_no": q["no"],
                "new_id": active_map.get(key) or repair_map.get(key) or "",
                "topic": next((q2["topic"] for q2 in qs if q2["id"] == active_map.get(key, "")), ""),
                "classification": cls, "similarity": round(simv, 3), "duplicate_of": who,
                "status": status, "verification": "NEEDS_REVIEW" if key in active_map or key in repair_map else "",
                "source_ref": "SRC004",
            })

    rows150 = []
    for r in json.load(open(PENDING, encoding="utf-8"))["questions"]:
        rows150.append({
            "source_file": "tuyentap_150.pdf", "chapter": r["chapter_id"], "source_no": r["source_no"],
            "new_id": "", "topic": r.get("topic", ""), "classification": r.get("classification", ""),
            "similarity": r.get("similarity", 0), "duplicate_of": r.get("duplicate_of", ""),
            "status": "PENDING", "verification": "NEEDS_REVIEW", "source_ref": "SRC005",
        })

    os.makedirs(REPORT_DIR, exist_ok=True)
    for name, rows in [("external_comparison_450.csv", rows450), ("external_comparison_150.csv", rows150)]:
        with open(os.path.join(REPORT_DIR, name), "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
            w.writeheader()
            w.writerows(rows)

    new450 = [q for q in qs if (q.get("source_meta") or {}).get("file") == "nganhang_450.pdf"]
    old = [q for q in qs if (q.get("source_meta") or {}).get("file") != "nganhang_450.pdf"]
    def by_chapter(items):
        return dict(Counter(q["chapter_id"] for q in items))
    def by_type(items):
        return dict(Counter(q["type"] for q in items))
    def by_status(items):
        return dict(Counter(q["verification_status"] for q in items))

    lines = []
    lines.append("# Báo cáo nhập ngân hàng câu hỏi CNXHKH từ nguồn ngoài\n")
    lines.append("Ngày: 2027-01-01  \n")
    lines.append("Repo: `DucAnh1105-da/CNXHKH` (branch `main`) — chỉ cập nhật lokal, chưa push/deploy theo yêu cầu.\n")
    lines.append("## 1. Nguồn\n")
    lines.append("- Google Drive — [SP1035] Chủ nghĩa Xã hội khoa học: `https://drive.google.com/drive/folders/1t8Rfcw60TlJzNqqDBq1YmaT39HqdSU9R` (file `nganhang_450.pdf`, 90 trang, ghi “450 câu và đáp án 7 chương”, năm 2024).")
    lines.append("- Google Drive — Trắc Nghiệm + Ôn Tập: `https://drive.google.com/drive/folders/127D-5LAtuToqLVlL98KKeOPNwMBgZbeS` (file `tuyentap_150.pdf`, 36 trang, 150 câu, không có đáp án).")
    lines.append("- Trang eduquiz.vn (môn CNXH khoa học, Đại học Bách khoa DHQG TP.HCM) bị Cloudflare chặn (“Attention Required!”), không trích xuất được; không dùng làm nguồn dữ liệu.")
    lines.append("- Trong file task, mục SOURCE URL để placeholder `[DÁN LINK NGUỒN CÂU HỎI TẠI ĐÂY]`; hai link Drive trên là nguồn được cung cấp trong tin nhắn và đã dùng.")
    lines.append("- Không nhầm với playlist YouTube 25 video đã tích hợp (SRC002).\n")
    lines.append("## 2. Tổng hợp số lượng\n")
    lines.append("| Chỉ số | Số câu |")
    lines.append("|---|---:|")
    lines.append(f"| Trích xuất từ 450 PDF (đề ghi 450) | {len(rows450)} |")
    lines.append(f"| Trích xuất từ 150 PDF | {len(rows150)} |")
    lines.append(f"| Tổng trích xuất | {len(rows450) + len(rows150)} |")
    lines.append(f"| Tích hợp vào questions.json | {len(new450)} |")
    lines.append(f"| Bảo quản 74 câu cũ | {len(old)} |")
    lines.append(f"| Ngân hàng hoạt động sau nhập | {len(qs)} |")
    lines.append(f"| Cần sửa/thu thập lại (repair) | {len(repair)} |")
    lines.append(f"| Câu 150 để pending (không có đáp án) | {len(rows150)} |")
    lines.append(f"| Trùng đã loại (450 PDF) | {sum(1 for r in rows450 if r['status'] == 'DUPLICATE')} |")
    lines.append(f"| Trong đó trùng hoàn toàn / ngữ nghĩa | {sum(1 for r in rows450 if r['status']=='DUPLICATE' and r['classification']=='EXACT_DUPLICATE')} / {sum(1 for r in rows450 if r['status']=='DUPLICATE' and r['classification']=='SEMANTIC_DUPLICATE')} |")
    lines.append("")
    lines.append("## 3. Phân loại và xác minh\n")
    lines.append(f"- Đã tích hợp: **{len(new450)}** câu, tất cả `NEEDS_REVIEW` (có đáp án trong nguồn nhưng chưa đối chiếu Giáo trình 2019).")
    lines.append(f"- `VERIFIED_TEXTBOOK`: **0** câu mới — không đánh dấu VERIFIED chỉ vì nguồn có đáp án, đúng yêu cầu.")
    lines.append(f"- Cần xem xét/sửa: **{len(repair)}** câu (trích xuất lỗi: phương án A/C trống hoặc nội dung rỗng); nằm trong `data/external/repair_needed_450.json`.")
    lines.append(f"- 150 PDF: **{len(rows150)}** câu để `pending_review_150.json`, không có đáp án; chưa tích hợp để không tạo câu không chấm được.")
    lines.append("- Trùng lặp 450: 15 EXACT, 29 SEMANTIC (giữ câu cũ/đầu tiên, ghi nhận trong bảng đối chiếu).")
    lines.append("- 150: 1 EXACT, 7 SEMANTIC, 28 RELATED, 114 NEW (tất cả vẫn để pending vì thiếu đáp án).\n")
    lines.append("## 4. Theo chương và dạng câu (ngân hàng hoạt động)\n")
    lines.append("| Chương | Tổng | NEW tích hợp | Cũ |")
    lines.append("|---|---:|---:|---:|")
    for ch in [f"CH{i:02d}" for i in range(1, 8)]:
        lines.append(f"| {ch} | {sum(1 for q in qs if q['chapter_id']==ch)} | {sum(1 for q in new450 if q['chapter_id']==ch)} | {sum(1 for q in old if q['chapter_id']==ch)} |")
    lines.append(f"| **Tổng** | **{len(qs)}** | **{len(new450)}** | **{len(old)}** |")
    lines.append("")
    lines.append("Dạng câu hỏi toàn ngân hàng: " + ", ".join(f"{k}={v}" for k, v in sorted(by_type(qs).items())) + ".")
    lines.append("Trạng thái xác minh: " + ", ".join(f"{k}={v}" for k, v in sorted(by_status(qs).items())) + ".\n")
    lines.append("## 5. Danh sách đối chiếu\n")
    lines.append("- `reports/external_comparison_450.csv` — 449 dòng: số thứ tự nguồn, ID mới (nếu tích hợp), chương, chủ đề, phân loại, độ tương đồng, câu trùng, trạng thái, xác minh, nguồn.")
    lines.append("- `reports/external_comparison_150.csv` — 150 dòng, trạng thái PENDING, không có đáp án.")
    lines.append("- `data/external/repair_needed_450.json` — 16 câu lỗi trích xuất, giữ nguyên dữ liệu gốc để sửa tay.")
    lines.append("- `data/external/pending_review_150.json` — 150 câu không có đáp án.\n")
    lines.append("## 6. Kiểm thử\n")
    lines.append("- `npm run verify`: VALIDATION OK (463 câu, 7 chương, 25 video, 5 nguồn); 13/13 test pass (gồm test bảo toàn 74 câu, 389 câu external hợp lệ, 16 repair, 150 pending).")
    lines.append("- Chưa push/deploy; theo yêu cầu, chờ phép phát hành.\n")
    lines.append("## 7. Hạn chế\n")
    lines.append("- 389 câu mới là NEEDS_REVIEW: cần một lượt đối chiếu Giáo trình 2019 (hoặc tài liệu xác minh) để nâng VERIFIED.")
    lines.append("- 16 câu cần sửa tay; 150 câu cần đáp án trước khi dùng.")
    lines.append("- Phân loại chủ đề của câu external dùng quy tắc từ khóa; một số câu có thể cần rà soát chủ đề.")
    lines.append("- Trang eduquiz.vn không truy cập được (Cloudflare).")
    open(os.path.join(REPORT_DIR, "external_import_report.md"), "w", encoding="utf-8").write("\n".join(lines))
    print("wrote report and comparisons:", len(rows450), len(rows150), "integrated", len(new450))


if __name__ == "__main__":
    main()
