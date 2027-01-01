# Phase 1 — Academic audit and corrections

Repository: `DucAnh1105-da/CNXHKH`
Audit branch: `audit/phase-1-academic-corrections`
Baseline: `main` at `5a2bcfa67c19e4bcce3064265c6bb3d8a48cea45`

## Scope and evidence

This is an initial evidence-based pass, not a claim that all seven chapters or all questions have been fully verified. The course textbook identified as SRC001 is referenced by the repository but was not present in the accessible project files during this pass. Therefore, SRC001-based claims must not be marked as independently re-checked until the actual textbook or authoritative course material is available.

Supplementary official sources added:
- SRC006 — report hosted by the Committee for Ethnic Minority Affairs; supports the fact that Viet Nam has 54 ethnic groups, including 53 ethnic-minority groups.
- SRC007 — Government Portal copy of the 2013 Constitution, Article 24; supports freedom of belief and religion, equality of religions before law, and the State's duty to respect and protect that freedom.

## Corrections applied

### CH06 — Ethnic groups and religion

File: `data/theory/CH06.json`

1. Replaced the incorrect count "55 dân tộc" with "54 dân tộc" wherever it appeared in the chapter's teaching content, key points, summary and exam-preparation facts.
2. Replaced the malformed statement "Nhà nước ... không tuyên thệ với tôn giáo nào" with wording aligned to Article 24 of the Constitution: people have freedom of belief and religion, may follow or not follow a religion, religions are equal before the law, and the State respects and protects this freedom.
3. Added SRC006 and SRC007 to the chapter's source list.
4. Added the two supplementary sources to `data/sources.json`.

## Issues requiring further review — not silently rewritten

The first pass found wording that needs comparison against the exact 2019 textbook and course outline. These are review flags, not confirmed errors:

- CH01: historical classification and phrasing of early socialist thinkers; clarify the distinctions among utopian socialism, critical-utopian socialism and the communist movement.
- CH02: definitions and descriptions of the working class are too compressed in places (for example, "giai cấp lớn lao động"); check terminology and avoid treating occupational examples as universal definitions.
- CH03: the definition of socialism and the proposed start/end point of the transition period need exact textbook wording and careful qualification.
- CH04: definitions of socialist democracy, the socialist state and the rule-of-law state need source-level verification; avoid presenting broad paraphrases as formal definitions.
- CH05: claims such as "công hữu chủ yếu" and the characterization of class structure should be checked against the textbook and current official documents.
- CH07: family classifications and the list of family functions need checking against the course's prescribed framework and the Marriage and Family Law.

## Question-bank status

The repository currently distinguishes 74 questions marked `VERIFIED_TEXTBOOK` from 389 imported questions marked `NEEDS_REVIEW`. This audit did not upgrade any question's verification status. A question must only be marked verified after checking its stem, every option, correct answer, explanation, chapter/topic mapping and source evidence. Questions without sufficient evidence remain `NEEDS_REVIEW`; contradictions should be recorded separately.

## Video mapping

The earlier structural audit identified mismatches between `data/curriculum.json` and `data/videos.json`, including VIDEO002 and several CH06 records. No video metadata or playlist order was changed in this academic-correction commit. These will be handled in a dedicated mapping audit so that video identity, original playlist order and topic assignment remain traceable.

## Validation and limitations

- JSON was parsed and rewritten for the modified chapter and source registry.
- The corrected CH06 file was re-fetched from the audit branch and searched for the old "55 dân tộc" and "không tuyên thệ" wording before the final wording update.
- No full automated test suite was executed as part of this commit.
- No production deployment or merge to `main` was performed.

## Next required evidence

To complete academic verification reliably, obtain the exact prescribed 2019 textbook/course material used for the course, then audit every section in CH01–CH07 and every question in the 389-question review set. Do not infer missing textbook content or manufacture page citations.
