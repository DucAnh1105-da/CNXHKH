import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const bank = JSON.parse(fs.readFileSync(new URL("../data/questions/questions.json", import.meta.url), "utf8"));
const sourceData = JSON.parse(fs.readFileSync(new URL("../data/sources.json", import.meta.url), "utf8"));
const questions = bank.questions;
const byId = new Map(questions.map((q) => [q.id, q]));
const sourceIds = new Set(sourceData.sources.map((s) => s.id));

test("question bank has unique IDs and stems, valid answers and resolvable sources", () => {
  assert.equal(questions.length, 464);
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  assert.equal(new Set(questions.map((q) => q.content)).size, questions.length);

  for (const q of questions) {
    const normalizedOptions = q.options.map((o) => o.text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim());
    assert.equal(new Set(normalizedOptions).size, normalizedOptions.length, q.id + ": duplicate options");
    assert.ok(q.content?.trim(), q.id + ": empty stem");
    assert.ok(q.explanation?.trim(), `${q.id}: missing explanation`);
    assert.ok(q.source_refs?.length, `${q.id}: missing source refs`);
    assert.ok(q.source_refs.every((ref) => sourceIds.has(ref)), `${q.id}: unresolved source ref`);
    assert.ok(q.correct_answer?.length, `${q.id}: missing correct answer`);
    for (const answer of q.correct_answer) {
      assert.ok(q.options.some((o) => o.id === answer), `${q.id}: answer ${answer} missing from options`);
    }
    if (q.type === "SINGLE_CHOICE") assert.equal(q.correct_answer.length, 1, `${q.id}: single choice must have one answer`);
    if (q.type === "MULTIPLE_CHOICE") assert.ok(q.correct_answer.length > 1, `${q.id}: multiple choice must have multiple answers`);
    if (q.type === "TRUE_FALSE") assert.equal(q.options.length, 2, `${q.id}: true/false must have two options`);
    if (q.type === "SHORT_ANSWER") assert.equal(q.options.length, 0, `${q.id}: short answer must not have multiple-choice options`);
  }
});

test("known academic and data-entry defects remain corrected", () => {
  const q02 = byId.get("CNXHKH_CH02_0004");
  assert.match(q02.options[0].text, /giai cấp lao động làm thuê/);
  assert.doesNotMatch(q02.options[0].text, /lớn lao động/);

  const q02Short = byId.get("CNXHKH_CH02_0010");
  assert.equal(q02Short.type, "SINGLE_CHOICE");
  assert.equal(q02Short.correct_answer.length, 1);

  assert.match(byId.get("CNXHKH_CH01_0011").content, /sự ra đời và phát triển của chủ nghĩa tư bản/);
  assert.match(byId.get("CNXHKH_CH02_0009").options[0].text, /vị trí cơ bản trong quan hệ sản xuất/);
  assert.match(byId.get("CNXHKH_CH05_0008").content, /mâu thuẫn giữa/);
  assert.deepEqual(byId.get("CNXHKH_CH05_0008").correct_answer, ["A"]);
  assert.match(byId.get("CNXHKH_CH04_0008").options[0].text, /dân chủ đại diện/);

  const q04 = byId.get("CNXHKH_EXT_CH04_047");
  assert.match(q04.content, /Sau khi chế độ chiếm hữu nô lệ tan rã/);
  assert.deepEqual(q04.correct_answer, ["B"]);

  const q05 = byId.get("CNXHKH_EXT_CH05_047");
  assert.deepEqual(q05.correct_answer, ["B"]);
  assert.match(q05.explanation, /đáp án là B/);

  const q06 = byId.get("CNXHKH_EXT_CH06_015");
  assert.equal(q06.options.find((o) => o.id === "A").text, "Cộng đồng về ngôn ngữ.");
  assert.deepEqual(q06.correct_answer, ["A"]);
  assert.match(q06.explanation, /ý thức tự giác tộc người là tiêu chí quan trọng nhất/);

  const q06Narrow = byId.get("CNXHKH_EXT_CH06_018");
  assert.match(q06Narrow.content, /nghĩa hẹp/);
  assert.match(q06Narrow.options.find((o) => o.id === "C").text, /ý thức tự giác tộc người, ngôn ngữ và văn hóa/);

  const q07 = byId.get("CNXHKH_EXT_CH07_055");
  assert.equal(q07.options.find((o) => o.id === "A").text, "2007.");
  assert.deepEqual(q07.correct_answer, ["C"]);

  const q07Marriage = byId.get("CNXHKH_CH07_0006");
  assert.match(q07Marriage.options[0].text, /không tảo hôn/);

  const q07Basis = byId.get("CNXHKH_EXT_CH07_001");
  assert.match(q07Basis.options.find((o) => o.id === "A").text, /hôn nhân, huyết thống và nuôi dưỡng/);
  const q07Blood = byId.get("CNXHKH_EXT_CH07_006");
  assert.match(q07Blood.content, /Một biểu hiện cơ bản/);
  const q07NoDuplicate = byId.get("CNXHKH_EXT_CH07_022");
  assert.notEqual(q07NoDuplicate.options.find((o) => o.id === "A").text, q07NoDuplicate.options.find((o) => o.id === "D").text);
  const q07Government = byId.get("CNXHKH_EXT_CH07_042");
  assert.deepEqual(q07Government.correct_answer, ["C"]);
  assert.match(q07Government.explanation, /chọn C/);

  for (const q of questions) {
    const mentioned = q.explanation.match(/chọn ([A-D])(?:\s|\()/i);
    if (mentioned && q.correct_answer.length === 1) {
      assert.ok(q.correct_answer.includes(mentioned[1].toUpperCase()), q.id + ": explanation points to a different option");
    }
  }

  assert.ok(!questions.some((q) => /chưa được đối chiếu|cần xác minh/i.test(q.explanation)));
  assert.ok(!questions.some((q) => q.options.some((o) => o.text.trim() === "7.")));
});
