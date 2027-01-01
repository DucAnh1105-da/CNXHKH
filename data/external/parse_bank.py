#!/usr/bin/env python3
"""Parse the external question-bank PDFs into JSON records.

Source 1: nganhang_450.pdf — 449 MCQ with per-chapter answer keys (title says 450).
Source 2: tuyentap_150.pdf — ~150 MCQ, no answer key.
"""
import json
import re
import os

import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
PDF450 = os.path.join(HERE, "nganhang_450.pdf")
PDF150 = os.path.join(HERE, "tuyentap_150.pdf")


def pdf_text(path):
    doc = pymupdf.open(path)
    return "\n".join(re.sub(r"\s+", " ", doc[i].get_text()) for i in range(doc.page_count))


def parse_questions(qtext):
    blocks = re.split(r"Câu\s+(\d+)\s*:", qtext)
    out = []
    for i in range(1, len(blocks) - 1, 2):
        num = int(blocks[i])
        body = blocks[i + 1]
        ms = list(re.finditer(r"([A-D])\.\s*", body))[:4]
        if len(ms) >= 2:
            opts = [body[ms[j].end():ms[j + 1].start()].strip() for j in range(len(ms) - 1)]
            opts.append(body[ms[-1].end():].strip())
            stem = body[:ms[0].start()].strip(" :")
        else:
            opts = []
            stem = body.strip(" :")
        out.append({"no": num, "stem": re.sub(r"\s+", " ", stem).strip(), "options": [re.sub(r"\s+", " ", o).strip() for o in opts]})
    return out


def parse_answers(ktext):
    return {int(n): l.upper() for n, l in re.findall(r"Câu\s+(\d+)\s+([A-D])\b", ktext, re.I)}


def main():
    result = {"source_450": {"file": "nganhang_450.pdf", "declared": 450, "chapters": {}},
              "source_150": {"file": "tuyentap_150.pdf", "declared": 150, "chapters": {}}}

    full = pdf_text(PDF450)
    heads = {1: 111, 2: 13633, 3: 33746, 4: 50059, 5: 61552, 6: 78646, 7: 113398}
    keys = {1: 13172, 2: 33067, 3: 49605, 4: 61098, 5: 78188, 6: 112319, 7: 128834}
    order = [1, 2, 3, 4, 5, 6, 7]
    total450 = 0
    for idx, ch in enumerate(order):
        next_head = heads[order[idx + 1]] if idx + 1 < len(order) else len(full)
        qs = parse_questions(full[heads[ch]:keys[ch]])
        ans = parse_answers(full[keys[ch]:next_head])
        missing = [q["no"] for q in qs if q["no"] not in ans]
        bad = [q["no"] for q in qs if len(q["options"]) != 4]
        result["source_450"]["chapters"][f"CH0{ch}"] = {"questions": qs, "answers": ans, "missing_answers": missing, "bad_option_counts": bad}
        total450 += len(qs)
        print(f"450 CH0{ch}: q={len(qs)} answers={len(ans)} missing={len(missing)} badopts={len(bad)}")
    result["source_450"]["total"] = total450
    print("450 parsed total:", total450)

    full150 = pdf_text(PDF150)
    # chapter headings (Ch7 heading has no colon in this file)
    heads150 = []
    for m in re.finditer(r"CHƯƠNG\s+(\d)", full150, re.I):
        n = int(m.group(1))
        if not heads150 or heads150[-1][1] != n:
            heads150.append((m.start(), n))
    # dedupe repeated mentions of the same chapter near the start
    dedup = []
    for pos, n in heads150:
        if not dedup or dedup[-1][1] != n or pos - dedup[-1][0] > 2000:
            dedup.append((pos, n))
    heads150 = dedup
    print("150 headings:", heads150)
    total150 = 0
    for idx, (pos, ch) in enumerate(heads150):
        end = heads150[idx + 1][0] if idx + 1 < len(heads150) else len(full150)
        qs = parse_questions(full150[pos:end])
        result["source_150"]["chapters"][f"CH0{ch}"] = {"questions": qs, "answers": {}, "missing_answers": [q["no"] for q in qs], "bad_option_counts": [q["no"] for q in qs if len(q["options"]) != 4]}
        total150 += len(qs)
        print(f"150 CH0{ch}: q={len(qs)} badopts={len([q for q in qs if len(q['options']) != 4])}")
    result["source_150"]["total"] = total150
    print("150 parsed total:", total150)

    outpath = os.path.join(HERE, "parsed_external.json")
    with open(outpath, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
    print("wrote", outpath)


if __name__ == "__main__":
    main()
