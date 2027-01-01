#!/usr/bin/env python3
"""Classify external questions into the 21 curriculum topics (keyword rules + fallback)."""
import json
import re
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CUR = json.load(open(os.path.join(ROOT, "data/curriculum.json"), encoding="utf-8"))

# keyword rules per chapter: topic id -> list of keywords
RULES = {
    "CH01": {
        "T1": ["khái niệm", "định nghĩa", "nguồn cội", "sự ra đời", "tiền đề", "chủ nghĩa xã hội khoa học là", "học thuyết"],
        "T2": ["tư tưởng", "lịch sử tư tưởng", "mác", "ăngghen", "xô viết", "cần vương", "tranh", "cách mạng", "tư tưởng hồ chí minh", "biểu tượng"],
        "T3": ["đối tượng", "chức năng", "phương pháp", "ý nghĩa", "nghiên cứu", "hệ thống", "khoa học", "nhiệm vụ"],
    },
    "CH02": {
        "T1": ["giai cấp công nhân", "đặc điểm", "vai trò", "khái niệm", "định nghĩa", "tính chất", "vị trí"],
        "T2": ["sứ mệnh", "lịch sử", "vô sản", "cách mạng", "đấu tranh", "thế kỷ", "mục đích", "nhân danh"],
        "T3": ["liên minh", "nông dân", "trí thức", "hiện nay", "đa diện", "công nhân hiện đại", "công - nông - trí"],
    },
    "CH03": {
        "T1": ["khái niệm", "chủ nghĩa xã hội", "thời kỳ quá độ", "định nghĩa", "hình thái kinh tế - xã hội"],
        "T2": ["đặc điểm", "điều kiện", "mục đích", "yêu cầu", "nhiệm vụ"],
        "T3": ["đường lối", "cơ sở kinh tế", "việt nam", "đổi mới", "kinh tế", "môi trường", "quá độ"],
    },
    "CH04": {
        "T1": ["dân chủ", "quyền", "công dân", "bầu cử", "đại diện"],
        "T2": ["nhà nước", "pháp quyền", "xã hội chủ nghĩa", "chính quyền"],
        "T3": ["kiểm tra", "giám sát", "thực tiễn", "quyền công dân", "việt nam", "pháp luật"],
    },
    "CH05": {
        "T1": ["giai cấp", "tầng lớp", "cơ cấu xã hội", "cơ cấu", "địa vị"],
        "T2": ["liên minh", "trí thức", "tầng lớp", "công - nông - trí"],
        "T3": ["công hữu", "động lực", "bình đẳng", "việt nam", "sở hữu", "công hữu"],
    },
    "CH06": {
        "T1": ["dân tộc", "cộng đồng", "chính sách dân tộc", "55"],
        "T2": ["tôn giáo", "tín ngưỡng", "nhà nước", "tự do"],
        "T3": ["đại đoàn kết", "việt nam", "dân tộc", "tôn giáo"],
    },
    "CH07": {
        "T1": ["khái niệm", "chức năng", "vai trò", "gia đình"],
        "T2": ["mô hình", "vợ chồng", "cha mẹ", "pháp luật", "luật hôn nhân", "con cái"],
        "T3": ["thay đổi", "bạo lực", "xây dựng gia đình", "việt nam", "mô hình"],
    },
}


def topic_rules():
    out = {}
    for ch in CUR["chapters"]:
        cid = ch["id"]
        out[cid] = {t["id"]: t["title"] for t in ch["topics"]}
    return out


TOPIC_TITLES = topic_rules()


def classify(chapter_id, stem):
    text = stem.lower()
    rules = RULES.get(chapter_id, {})
    generic = {"khái niệm", "định nghĩa", "học thuyết", "giá trị", "quan hệ", "hệ thống", "vai trò", "chức năng", "đặc điểm"}
    best, bestscore = None, 0
    for tid, kws in rules.items():
        score = 0
        for k in kws:
            if k in text:
                score += 1 if k in generic else 3
        if score > bestscore:
            best, bestscore = tid, score
    if best and bestscore >= 3:
        return best, bestscore
    first = list(rules.keys())[0] if rules else None
    return first, 0


if __name__ == "__main__":
    p = json.load(open(os.path.join(HERE, "parsed_external.json"), encoding="utf-8"))
    from collections import Counter
    for src in ["source_450", "source_150"]:
        c = Counter(); fall = 0; total = 0
        for ch, v in p[src]["chapters"].items():
            for q in v["questions"]:
                total += 1
                tid, score = classify(ch, q["stem"])
                c[tid] += 1
                if score == 0:
                    fall += 1
        print(src, "total", total, "fallback", fall)
        print("  ", dict(c))
