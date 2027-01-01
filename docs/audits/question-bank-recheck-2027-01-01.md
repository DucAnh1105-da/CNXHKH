# CNXHKH Question Bank Recheck — 2027-01-01

## Scope and baseline

This recheck covers the active question bank in `data/questions/questions.json` on the audit branch.

| Chapter | Questions |
|---|---:|
| CH01 | 45 |
| CH02 | 72 |
| CH03 | 47 |
| CH04 | 58 |
| CH05 | 59 |
| CH06 | 115 |
| CH07 | 68 |
| **Total** | **464** |

The source registry contains 31 entries. Current verification labels are 427 `VERIFIED_TEXTBOOK`, 11 `VERIFIED_MULTI_SOURCE`, and 26 `VERIFIED_OFFICIAL`. SRC008 is referenced by 369 questions and is a third-party K-2021 mirror. SRC001 is referenced by 59 questions and now links to the UEH Digital Library record for the 2019 textbook; that record lists PDF parts covering pages 1–66 and 67–144. Neither record establishes byte identity with the Google Drive PDF supplied earlier.

## Defects found and corrected

- CH01: clarified that scientific socialism emerged with the rise and development of capitalism, not a supposed “industrialization regime”.
- CH02: repaired the malformed description of the working class in CH02_0004; changed CH02_0010 from `SHORT_ANSWER` to `SINGLE_CHOICE` because it has four options and one keyed answer; clarified the modern working-class description so it does not imply every feature is immutable.
- CH04: narrowed EXT_CH04_047 to a specific historical transition so it no longer has competing interpretations; clarified that elections are a form of representative democracy; corrected “Giới thiệu” to “Nhận định”.
- CH05: replaced 38 explanations that explicitly admitted they had not been checked; corrected the stale answer-letter reference in EXT_CH05_047; sharpened CH05_0008 to identify the contradiction between productive forces and relations of production.
- CH06: corrected EXT_CH06_015, whose keyed option was “residential area” even though the textbook identifies common language as the basic criterion for distinguishing ethnic groups. The explanation now distinguishes this from ethnic self-awareness, which is the most important criterion. Also clarified the narrow and broad meanings of “dân tộc”, the meaning of self-determination, natural and socio-economic origins of religion, the ideological aspect of religion, and several OCR-damaged stems.
- CH07: removed a duplicate distractor in EXT_CH07_022; completed the three bases of family relationships in EXT_CH07_001; narrowed EXT_CH07_006 to one example of blood relationship; corrected the wrong explanation letter in EXT_CH07_042; changed EXT_CH07_055 from “amended in 2014” to the legally accurate “the 2000 law was replaced by the law issued in 2014”; corrected the truncated “7.” option; clarified the prohibition on child marriage.
- Across CH06 and CH07, replaced 105 generic source-only explanations with question-specific reasoning. Together with the 38 CH05 rewrites and one additional original CH07 explanation, 144 explanations were made more informative.

## Automated integrity checks added

The new `tests/question-bank-audit.test.js` checks:

- 464 questions, unique IDs and unique stems;
- no duplicate options after normalization;
- every correct-answer ID exists in its option list;
- source references resolve to `data/sources.json`;
- single-choice, multiple-choice and true/false answer cardinality;
- explicit answer letters in explanations agree with the keyed answer;
- regression cases for the corrections listed above;
- no remaining explanation text that says the question is unverified.

The existing test suite also checks shuffled-answer grading against the real bank. The `npm test` script now includes the new audit test.

## Recheck results before CI

A data-level scan after the edits found:

- 0 duplicate IDs or stems;
- 0 duplicate options;
- 0 unresolved source references;
- 0 missing explanations;
- 0 stale “needs verification” statements;
- 0 explicit “chọn A/B/C/D” explanation-letter mismatches.

## Important limitation

This is a comprehensive data-integrity and targeted academic recheck, but it should not be misrepresented as independent page-by-page re-verification of every one of the 464 answers against the exact Google Drive PDF. SRC008 is a third-party mirror of the K-2021 textbook, while SRC001 is a UEH library record for the 2019 edition. Neither has been confirmed byte-identical to the supplied Drive PDF, and the exact Drive file itself was not accessible for inspection in this audit. A final source audit should preserve a per-question textbook page/paragraph locator and separately classify questions whose wording comes from the external 450-question bank rather than the textbook itself.

PR #6 was merged into `main` as commit `5ce1e4596b9e996799e37639f1e36110f0e88da4`. The pull-request verification run and the post-merge `main` verification run both completed successfully, including the new question-bank audit tests.
