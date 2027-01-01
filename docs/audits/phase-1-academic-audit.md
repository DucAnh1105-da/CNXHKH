# Academic audit — CNXHKH repository

Repository: `DucAnh1105-da/CNXHKH`  
Audit branch: `audit/phase-1-academic-corrections`  
Baseline: `main` at `5a2bcfa67c19e4bcce3064265c6bb3d8a48cea45`

## 1. Evidence and provenance

The user supplied a Google Drive PDF titled **GIÁO TRÌNH CHỦ NGHĨA XÃ HỘI KHOA HỌC (K-2021)** (file ID `1O9vQuGkIHZJuqO3c8IbnMzyfgVJE9-e7`). Direct retrieval of the Drive file was not available to this audit session. A publicly indexed, third-party Scribd copy with the same title and edition label was readable and contains 268 pages. It was used as a **provisional comparison copy**, not as proof that its bytes or pagination are identical to the Drive PDF. The copy is user-uploaded, so provenance is weaker than the original Drive file or an official publisher/university source.

The indexed copy's table of contents confirms the seven-chapter course structure: introduction; historical mission of the working class; socialism and transition; socialist democracy and state; social-class structure and alliance; nation and religion; family. Its chapter text was used to identify specific topic coverage and definitions. Do not cite this mirror as an official edition or claim that the original Drive binary was downloaded.

Supplementary official sources already registered in `data/sources.json`:
- SRC006 — Committee for Ethnic Minority Affairs report; supports the count of 54 ethnic groups in Viet Nam.
- SRC007 — Government Portal copy of the 2013 Constitution, Article 24; supports freedom of belief and religion, equality of religions before law, and the State's duty to respect and protect that freedom.

## 2. Changes applied on this branch

### CH01 — Introduction
File: `data/theory/CH01.json`
- Added explicit learning coverage for the development of scientific socialism after its formation, including the later development associated with Lenin and its application in revolutionary practice.
- Refined the historical classification of early socialist thought. More and Campanella, Babeuf, and the three representative critical-utopian socialists Saint-Simon, Fourier and Owen are no longer presented as one undifferentiated group.
- Added the distinction between the 1848 formation milestone and subsequent theoretical and practical development.

### CH02 — Historical mission of the working class
File: `data/theory/CH02.json`
- Replaced the malformed and overly narrow definition “giai cấp lớn lao động” with a two-dimensional account: economic-social position in modern industrial production and political-social role.
- Removed the misplaced alliance topic from this chapter's scope and refocused its third topic on the contemporary working class and its historical mission in Viet Nam. The alliance is treated in CH05, consistent with the textbook's chapter structure.
- Updated the chapter summary and key concepts accordingly.

### CH03 — Socialism and the transition period
File: `data/theory/CH03.json`
- Clarified that socialism can be approached as a movement, theory and social system, and that in the socio-economic formation framework it is the lower stage of communism.
- Preserved the transition-period definition: it begins when the working class and working people take power and ends when socialism has been successfully built. This point was consistent with the comparison text and was **not** treated as an error.
- Rewrote the ownership statement so that the present Vietnamese transitional economy is not reduced to the formula “public ownership is the primary ownership”; the content now distinguishes theoretical characteristics from the actual multi-ownership, multi-sector economy.

### CH05 — Social-class structure and alliance
File: `data/theory/CH05.json`
- Replaced the abbreviated class definition with the fuller Marxist criteria: position in the system of social production, relation to means of production, role in organizing labour, and mode/scale of appropriation of social wealth.
- Clarified that multiple forms of ownership and economic sectors coexist during Viet Nam's transition; the chapter now warns against using “public ownership is primary” as a context-free description of the current ownership structure.
- Retained the worker–peasant–intellectual alliance in this chapter.

### CH06 — Nation and religion
File: `data/theory/CH06.json`
- Retained the earlier correction from 55 to **54** ethnic groups.
- Replaced the malformed religion statement with wording aligned to Article 24 of the 2013 Constitution.
- Distinguished “nation” in the broad national-community sense from “ethnic group” in the narrower ethnolinguistic sense, instead of conflating both meanings in one definition.

### CH07 — Family
File: `data/theory/CH07.json`
- Corrected the four core family functions to: reproduction of people; nurturing and education; economic organization and consumption; satisfaction of psychophysiological needs and maintenance of family affection.
- Removed “protection” as a substitute for the textbook's core four-function classification.
- Reworked family definition and classification wording; flagged unexplained labels such as “mở/đóng” and “con độc” rather than presenting them as settled textbook taxonomy.

## 3. Remaining academic review

- **CH04:** still requires a focused source-level review of definitions of socialist democracy, the socialist state and the socialist rule-of-law state. The current broad paraphrases should not be treated as formal textbook definitions.
- **CH01–CH07:** this is a targeted correction pass, not a line-by-line verification of every paragraph, formula, date, or assertion. The exact Drive PDF should be compared before declaring full edition-level verification.
- **Question bank:** current inventory is 463 questions: 74 labelled `VERIFIED_TEXTBOOK` and 389 labelled `NEEDS_REVIEW`. This pass did not upgrade any question's verification status and did not individually re-check all 463 stems, options, answer keys, explanations and topic mappings. The 74 existing labels are inherited metadata, not a new certification from this audit.
- **Videos:** previously identified curriculum/video mapping discrepancies (including VIDEO002 and CH06 records) remain outside this content correction. No video IDs or playlist order were changed.

## 4. Validation and deployment status

- Each changed chapter was parsed as JSON before it was written to the branch.
- GitHub contents API writes were completed sequentially on `audit/phase-1-academic-corrections`.
- The repository's `package.json` defines `npm run verify` as JavaScript syntax checks, Python data validation, and the Node test suite. That command was **not executed** in this remote GitHub-only pass; do not interpret JSON parse checks as a successful full test run.
- No production deployment was performed.
- No merge to `main` was performed.

## 5. Recommended next steps

1. Obtain or verify the exact Drive PDF (or an official HCMUT/course source) to establish edition identity and page references.
2. Complete the CH04 academic review and then re-read all seven chapters end-to-end.
3. Audit the 389 `NEEDS_REVIEW` questions individually; separately sample and revalidate the 74 inherited `VERIFIED_TEXTBOOK` entries. Do not bulk-promote statuses.
4. Run `npm run verify` in a repository checkout/CI environment and resolve any failures before merging.
5. Audit video-to-topic associations without reordering the source playlist.
