# Academic audit — CNXHKH repository

Repository: `DucAnh1105-da/CNXHKH`  
Audit branch: `audit/phase-1-academic-corrections`  
Baseline: `main` at `5a2bcfa67c19e4bcce3064265c6bb3d8a48cea45`

## 1. Evidence and provenance

The user supplied a Google Drive PDF titled **GIÁO TRÌNH CHỦ NGHĨA XÃ HỘI KHOA HỌC (K-2021)** (file ID `1O9vQuGkIHZJuqO3c8IbnMzyfgVJE9-e7`). Direct retrieval of the Drive file was not available to this audit session. A publicly indexed, third-party Scribd copy with the same title and edition label was readable and contains 268 pages. It was used as a **provisional comparison copy**, not as proof that its bytes or pagination are identical to the Drive PDF. The copy is user-uploaded, so provenance is weaker than the original Drive file or an official publisher/university source.

The indexed K-2021 copy used in the latest CH04 pass is a 235-page Scribd mirror. Its front matter identifies Bộ Giáo dục và Đào tạo, Nhà xuất bản Chính trị quốc gia Sự thật, Hà Nội 2021 and ISBN 978-604-57-6586-9. Its contents confirm the seven-chapter course structure. It was used to compare CH04 text and page references; do not cite this mirror as an official publisher-hosted file or claim that the original Drive binary was downloaded. SRC008 records this provenance and limitation.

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

## 3. Question-bank answer audit and corrections (2027-01-01)

File: `data/questions/questions.json`

A focused answer-key and explanation review found several concrete errors in the previously labelled `VERIFIED_TEXTBOOK` set. The following 18 questions were corrected on this branch:

| Question IDs | Correction |
|---|---|
| `CNXHKH_CH01_0001` | Removed the inaccurate phrase “dựa trên phép thử thực tiễn” from the definition explanation. |
| `CNXHKH_CH01_0006` | Corrected the three direct theoretical antecedents: German classical philosophy; English classical political economy; French/English critical-utopian socialism. |
| `CNXHKH_CH01_0009` | Corrected Babeuf's historical period to the late 18th century and removed the implication that his ideas were already scientific socialism. |
| `CNXHKH_CH02_0001` | Replaced the malformed phrase “giai cấp lớn lao động” and clarified the economic-social and political-social dimensions of the working class. |
| `CNXHKH_CH03_0001` | Replaced a reductive definition of socialism with its position as the lower stage of the communist socio-economic formation and a multi-dimensional description. |
| `CNXHKH_CH03_0002`, `CNXHKH_CH03_0011` | Corrected the transition-period starting subject to the working class and working people seizing power; removed the inaccurate “alliance ... and working class” wording. |
| `CNXHKH_CH03_0006` | Rewrote the Vietnam economic-structure answer to describe a socialist-oriented market economy with multiple forms of ownership and economic sectors. |
| `CNXHKH_CH05_0001` | Expanded the class definition to include position in social production, relation to means of production, role in labour organization, and mode/scale of appropriation. |
| `CNXHKH_CH05_0007` | Scoped the ownership question to Viet Nam's transition period and removed the unsupported blanket claim that public ownership is the primary form in the current structure. |
| `CNXHKH_CH05_0011` | Rewrote the fill-in item so the answer is the clear criterion “tư liệu sản xuất”, instead of the imprecise phrase “sở hữu, quản lý và lao động”. |
| `CNXHKH_CH06_0001` | Made the question explicitly ask about “dân tộc” in the broad/nation sense to avoid conflating nation and ethnic group. |
| `CNXHKH_CH06_0002` | Corrected 55 to 54 ethnic groups; added SRC006. |
| `CNXHKH_CH06_0003` | Standardized the core principles of ethnic policy as equality, solidarity, mutual assistance and shared development. |
| `CNXHKH_CH06_0009`, `CNXHKH_CH06_0011` | Replaced malformed “không tuyên thệ” wording with the constitutional guarantee of freedom of belief/religion and equality of religions; added SRC007. |
| `CNXHKH_CH07_0002` | Replaced the incorrect three-part family-function list with the four core functions; corrected the answer key to A, B, C, D. |
| `CNXHKH_CH07_0003` | Removed the unexplained label “gia đình mở” from the description of a modern family. |


### CH04 question-bank review (2027-01-01)

The 48 imported CH04 questions previously marked `NEEDS_REVIEW` were reviewed against the K-2021 comparison copy registered as SRC008. The review used the textbook's Chapter 4 text, especially the discussion of democracy and socialist democracy (printed pp. 107–117), the socialist state (pp. 118–123), and the Vietnamese rule-of-law state (pp. 154–156). Forty-seven items were moved to `VERIFIED_TEXTBOOK`; `CNXHKH_EXT_CH04_024` remains pending because the exact Hồ Chí Minh quotation completion was not confirmed in the accessible textbook text.

Concrete changes:
- Corrected `CNXHKH_EXT_CH04_045`: the textbook term is “dân chủ nguyên thủy” (also called “dân chủ quân sự”), not “dân chủ sơ khai”; option B and the answer key were corrected.
- Clarified `CNXHKH_EXT_CH04_036` so it asks about democracy specifically as a state form/political regime. This avoids confusing it with the embryonic “dân chủ nguyên thủy” that existed in clan/tribal communities before the state.
- Clarified `CNXHKH_EXT_CH04_029` on the first democracy as a state form (slave-owning democracy), distinct from primitive democracy.
- Removed OCR page-number debris from question/option text, including trailing “37”, “38”, etc., and “44 ĐÁP ÁN”.
- Rewrote explanations for the 47 checked questions to identify the relevant textbook concept and printed page range; corrected source references from SRC004 (imported answer key only) to SRC008 (textbook comparison copy).

After the update, CH04 has 57 questions marked `VERIFIED_TEXTBOOK` and one question marked `NEEDS_REVIEW`. The source caveat remains: SRC008 is a third-party mirror of the 2021 edition and has not been proven identical to the user's Drive file.


### CH01 question-bank review (2027-01-01)

The 37 CH01 questions previously marked `NEEDS_REVIEW` were reviewed against the K-2021 comparison copy (SRC008). Thirty-three items were rewritten or clarified, with explanations tied to the printed pages in the first chapter, and promoted to `VERIFIED_TEXTBOOK`. Four remain pending because the textbook mirror does not directly settle the claim or because an independent historical source is still required:
- `CNXHKH_CH01_0009`: Babeuf quotation/attribution; retain pending until a primary or reliable historical source is added.
- `CNXHKH_EXT_CH01_011`: date of the first capitalist economic crisis (1825); not directly established in the consulted textbook passage.
- `CNXHKH_EXT_CH01_031`: “central and starting category” wording; requires a precise course/textbook source rather than an imported answer key.
- `CNXHKH_EXT_CH01_047`: corrected the answer from A (League of Communists) to D (Third International/Communist International) for Lenin, but retained `NEEDS_REVIEW` pending a direct historical source.

Malformed stems/options were repaired for `CNXHKH_EXT_CH01_002`, `_004`, `_022`, `_026`, `_027` and `_029`: these now ask clearly about the three great discoveries or the three theoretical antecedents. The answer key for `_029` was corrected to the third discovery (the historical mission of the working class); `_026` now lists all three theoretical antecedents rather than presenting only French utopian socialism as the full answer. OCR debris in several imported options was also removed.

After this pass, CH01 has 41 questions marked `VERIFIED_TEXTBOOK` and four marked `NEEDS_REVIEW` (45 total). The 33 newly checked items cite SRC008; pending items are not promoted merely because the imported source contains an answer key.


### CH02 question-bank review (2027-01-01)

The 63 CH02 questions previously marked `NEEDS_REVIEW` were reviewed against the K-2021 comparison copy (SRC008), especially the textbook's printed pp. 43–53 (core concept, definition and characteristics of the working class; general historical mission; economic, political-social, and cultural-ideological contents; objective and subjective conditions) and pp. 54–62 (modern working class and the Vietnamese working class). Sixty-one items were corrected/clarified and promoted to `VERIFIED_TEXTBOOK`; two remain pending.

Key corrections:
- Repaired the malformed `CNXHKH_EXT_CH02_011` stem/options by asking which term is not a synonym used by Marx and Engels; “giai cấp tư sản” is the correct exception.
- Reframed `CNXHKH_EXT_CH02_028` to avoid an unsupported claim that worker numbers necessarily always increase; it now tests the textbook's statement that development in quantity must be linked to development in quality.
- Rewrote `CNXHKH_EXT_CH02_033` to test exploitation through appropriation of surplus value rather than the ambiguous “direct/indirect” wording.
- Reworked `CNXHKH_EXT_CH02_050` so its options test the textbook's combined explanation of the working class's revolutionary role, rather than claiming it is always at the forefront of every movement.
- Corrected `CNXHKH_EXT_CH02_058`: the question now explicitly asks for the three principal characteristics enumerated in the textbook's section on working-class characteristics (printed p. 47).
- Removed OCR page-number debris and spelling distortions, and rewrote explanations with printed page references.

Two items remain `NEEDS_REVIEW`: `CNXHKH_EXT_CH02_014` (the general historical origins of the modern working class are not sufficiently established by the specific passage checked) and `CNXHKH_EXT_CH02_061` (the claim that seizing state power is unambiguously the first step is too schematic without a more precise source/context).

After this pass, CH02 contains 72 questions: 70 marked `VERIFIED_TEXTBOOK` and two marked `NEEDS_REVIEW`. The review uses SRC008, a third-party mirror of the 2021 textbook; it has not been proven identical to the user's Drive PDF.


### CH03 question-bank review (2027-01-01)

All 40 CH03 items carrying `NEEDS_REVIEW` were inspected. This pass prioritised repairing damaged imported questions and replacing answer-key-only explanations with substantive reasoning. Thirty-five explanations were rewritten or materially improved; eight question stems/option sets were reconstructed where OCR or field-boundary corruption had made the question unclear. The answer keys were adjusted where the reconstructed question made the intended concept explicit, including the lower/higher stage distinction and Marx's statement on bourgeois property.

Notable repairs:
- `CNXHKH_EXT_CH03_002`: reconstructed the split stem/options and replaced the unsupported “state-management level” distractor set with a question about the material/economic basis distinguishing the lower and higher stages. This remains pending because the exact criterion should be checked against the assigned textbook wording.
- `CNXHKH_EXT_CH03_003` and `_004`: separated the question stems from the options and distinguished distribution according to labour in the lower stage from distribution according to needs in the higher stage.
- `CNXHKH_EXT_CH03_017` and `_033`: repaired damaged Marx quotation questions; `_033` now asks about the political transition period and its state form rather than placing the author's name in an answer option.
- `CNXHKH_EXT_CH03_021`: repaired the quotation on abolishing bourgeois property; the correct concept is bourgeois property, not capitalism as a general label.
- `CNXHKH_EXT_CH03_026`: cleaned the 2045 national-development target question and its options.
- `CNXHKH_EXT_CH03_037`: repaired OCR corruption in the Lenin quotation and clarified the phrase about not passing through all stages of capitalist development.
- Removed trailing page-number/OCR fragments from CH03 stems and options.

All 40 questions remain `NEEDS_REVIEW` in this pass. The repository's currently registered comparison source SRC008 was not yet checked page-by-page for CH03, and SRC004 is an imported question bank rather than an authoritative answer source. The revised explanations are editorial rationales, not a claim that every item has been textually verified. In particular, questions about the exact criterion for distinguishing stages, the wording of Marx/Lenin quotations, the forms of transition, and the attribution of political slogans require direct textbook or primary-source confirmation before promotion.

After this pass CH03 contains 47 questions: seven were already marked `VERIFIED_TEXTBOOK` before this pass and 40 remain `NEEDS_REVIEW`. The overall bank remains 463 questions: 200 `VERIFIED_TEXTBOOK` and 263 `NEEDS_REVIEW`; no status was promoted during this CH03 cleanup.

### Verification-status changes

- Total active questions: **463**.
- `VERIFIED_TEXTBOOK`: **200**.
- `NEEDS_REVIEW`: **263**.
- Fifteen corrected items without sufficient direct source verification were downgraded from `VERIFIED_TEXTBOOK` to `NEEDS_REVIEW` in the earlier pass rather than being represented as fully textbook-verified.
- Forty-seven CH04 imported questions were individually checked against the K-2021 online comparison copy (SRC008); one CH04 item remains pending. This does not establish that the mirror is byte-identical to the user's Drive PDF.
- The remaining imported questions have not all been individually answer-verified; their answer keys remain provisional and must not be treated as validated.

### Automated structural checks performed

After the edit, the full question JSON was parsed. All 463 questions passed the following structural checks:
- each answer key refers to an existing option ID;
- single-choice questions have exactly one keyed answer;
- multiple-choice questions have at least two keyed answers;
- verification status is one of the two recognized values.

These checks validate data structure, **not the academic correctness of every answer**. The repository-wide `npm run verify` command was not run in this remote edit session.

## 4. Remaining academic review

- **CH04:** the 48 previously pending imported questions were reviewed against the accessible K-2021 mirror. Forty-seven were corrected/annotated and promoted to `VERIFIED_TEXTBOOK`; one quotation-completion item (EXT_CH04_024) remains `NEEDS_REVIEW` because its exact wording was not confirmed in the textbook text. The chapter theory file itself still needs a separate full editorial pass, especially the Vietnamese rule-of-law-state section.
- **CH01–CH07:** this is a targeted correction pass, not a line-by-line verification of every paragraph, formula, date, or assertion. The exact Drive PDF should be compared before declaring full edition-level verification.
- **Question bank:** current inventory is 463 questions: 200 labelled `VERIFIED_TEXTBOOK` and 263 labelled `NEEDS_REVIEW`. The 106 include 47 CH04 items newly checked against SRC008; earlier inherited verification labels are not a blanket certification of every item.
- **Videos:** previously identified curriculum/video mapping discrepancies (including VIDEO002 and CH06 records) remain outside this content correction. No video IDs or playlist order were changed.

## 5. Validation and deployment status

- Each changed chapter was parsed as JSON before it was written to the branch.
- GitHub contents API writes were completed sequentially on `audit/phase-1-academic-corrections`.
- The repository's `package.json` defines `npm run verify` as JavaScript syntax checks, Python data validation, and the Node test suite. That command was **not executed** in this remote GitHub-only pass; do not interpret JSON parse checks as a successful full test run.
- No production deployment was performed.
- No merge to `main` was performed.

## 6. Recommended next steps

1. Obtain or verify the exact Drive PDF (or an official HCMUT/course source) to establish edition identity and page references.
2. Complete a full editorial review of CH04 theory and resolve the remaining `CNXHKH_EXT_CH04_024` quotation item against a primary quotation source.
3. Resolve the four remaining CH01 pending items (`CNXHKH_CH01_0009`, `CNXHKH_EXT_CH01_011`, `_031`, `_047`) against appropriate historical/primary sources.
4. Audit the remaining 263 `NEEDS_REVIEW` questions individually; separately sample and revalidate inherited `VERIFIED_TEXTBOOK` entries. Do not bulk-promote statuses.
4. Run `npm run verify` in a repository checkout/CI environment and resolve any failures before merging.
5. Audit video-to-topic associations without reordering the source playlist.


### CH05 question-bank review (2027-01-01)

The 51 CH05 questions carrying `NEEDS_REVIEW` were checked against the online K-2021 textbook mirror, Chapter 5 (printed pp. 165–194). Forty-two items were promoted to `VERIFIED_TEXTBOOK` after checking the definitions of social structure and class structure, the position of class structure, the three regularities of its transformation, the worker–peasant–intellectual alliance, the Vietnamese class structure, and the political/economic/cultural dimensions of the alliance. Nine remain pending because the claim is not established precisely enough by the checked passage, the item relies on a policy quotation outside the relevant textbook discussion, or the quotation/answer needs independent confirmation.

Corrections in this pass:
- Corrected `CNXHKH_EXT_CH05_047`: Lenin's quoted “special form of alliance” defines the dictatorship of the proletariat; answer changed from A (State) to B (Dictatorship of the proletariat), consistent with the textbook's printed p. 174.
- Removed OCR page-number debris from options, including trailing 46–55 and “ĐÁP ÁN”.
- Rewrote explanations of promoted items to identify the K-2021 Chapter 5 comparison and printed page range.

Pending items: `CNXHKH_EXT_CH05_004`, `_009`, `_023`, `_024`, `_032`, `_033`, `_034`, `_036`, and `_050`. In particular, do not assume the broad claim about the peasantry becoming part of the working class, a specific rural-development policy formulation, or the garbled Lenin quotation is verified solely from the imported answer key.

After this pass, CH05 has 59 questions: 50 `VERIFIED_TEXTBOOK` and 9 `NEEDS_REVIEW`. The global bank contains 463 questions: 242 `VERIFIED_TEXTBOOK` and 221 `NEEDS_REVIEW`. The textbook source is a third-party online mirror, not a verified download of the user's Google Drive PDF; see the provenance caveat in section 1.


### CH06 question-bank and theory review (2027-01-01)

The K-2021 online textbook mirror (SRC008; Chapter 6, printed pp. 195–237) was used to review the Chapter 6 question bank. Seventy-three existing pending questions were individually compared and promoted where the textbook directly supports the keyed answer. The review covered the broad and narrow meanings of nation/ethnic group; the five broad-nation characteristics and three ethnic-group markers; the historical sequence of social communities; the two objective tendencies in national development; the three principles of the Marxist-Leninist national platform; the six characteristics of ethnic groups in Vietnam; the nature, origins and characteristics of religion; and the principles for addressing religious issues.

The theory file was also corrected: the broad definition of nation now explicitly includes the common nation-state and all five characteristics; the narrow ethnic-group definition distinguishes its three markers, with ethnic self-awareness identified as the decisive criterion. This corrects the previous theory wording that had omitted the common state as a broad-nation characteristic.

A source-import defect was repaired: `CNXHKH_EXT_CH06_115` contained the next question (116) appended to option D. The original question was restored, and a separate `CNXHKH_EXT_CH06_116` was created. The correct answer to the second question is A (interspersed settlement), because the textbook explicitly states that this both facilitates exchange and mutual support and can create conditions for conflict (printed pp. 207–208). The original question 115 remains keyed B, as the textbook does not claim every ethnic group has its own spoken and written language.

Pending items after this pass: `CNXHKH_EXT_CH06_002`, `CNXHKH_EXT_CH06_005`, `CNXHKH_EXT_CH06_008`, `CNXHKH_EXT_CH06_015`, `CNXHKH_EXT_CH06_034`, `CNXHKH_EXT_CH06_049`, `CNXHKH_EXT_CH06_062`, `CNXHKH_EXT_CH06_063`, `CNXHKH_EXT_CH06_064`, `CNXHKH_EXT_CH06_065`, `CNXHKH_EXT_CH06_066`, `CNXHKH_EXT_CH06_067`, `CNXHKH_EXT_CH06_068`, `CNXHKH_EXT_CH06_069`, `CNXHKH_EXT_CH06_081`, `CNXHKH_EXT_CH06_085`, `CNXHKH_EXT_CH06_100`, `CNXHKH_EXT_CH06_101`, `CNXHKH_EXT_CH06_102`, `CNXHKH_EXT_CH06_103`, `CNXHKH_EXT_CH06_104`, `CNXHKH_EXT_CH06_105`, `CNXHKH_EXT_CH06_106`, `CNXHKH_EXT_CH06_107`, `CNXHKH_EXT_CH06_108`, `CNXHKH_EXT_CH06_109`, `CNXHKH_EXT_CH06_110`, `CNXHKH_EXT_CH06_111`, `CNXHKH_EXT_CH06_112`, `CNXHKH_EXT_CH06_113`, `CNXHKH_EXT_CH06_117`. These include items relying on historical quotations attributed to Hồ Chí Minh, exact Lenin wording, demographic statistics, interpretive claims not directly resolved in the checked section, and a set of malformed/ambiguous imported questions. They remain pending rather than being promoted from the imported answer key alone.

After this pass, CH06 has 115 questions: 84 `VERIFIED_TEXTBOOK` and 31 `NEEDS_REVIEW`. The global bank has 464 questions: 317 verified and 147 pending. SRC008 is a third-party mirror and is not confirmed byte-identical to the user's Drive PDF.


### CH07 question-bank and theory review (2027-01-01)

Forty-two of the 60 pending CH07 questions were individually checked against the K-2021 online mirror, Chapter 7 (printed pp. 239–262). The reviewed items cover the definition and constituent relationships of family, its three social positions, four basic functions, and the economic-social, political-social, cultural and progressive-marriage foundations for family construction. Items about prehistoric collective-family forms, household/population-administration definitions, current legal effective dates, historical policy targets, and broad modern-family labels remain pending unless independently established.

The CH07 theory file was restructured to align with the textbook chapter: (I) concept, position and functions; (II) foundations for family construction in the transition period; (III) building Vietnamese families. The previous inaccurate timeline entries were removed rather than left as unsourced chronology. The T2 and T3 topics were retitled and their key explanations updated. The four basic functions are preserved. The imported question `CNXHKH_CH07_0003` about a generic “modern family model” remains pending because its wording is normative and does not map to a precise textbook definition.

Pending IDs: `CNXHKH_CH07_0003`, `CNXHKH_EXT_CH07_009`, `CNXHKH_EXT_CH07_010`, `CNXHKH_EXT_CH07_011`, `CNXHKH_EXT_CH07_012`, `CNXHKH_EXT_CH07_013`, `CNXHKH_EXT_CH07_014`, `CNXHKH_EXT_CH07_015`, `CNXHKH_EXT_CH07_016`, `CNXHKH_EXT_CH07_050`, `CNXHKH_EXT_CH07_051`, `CNXHKH_EXT_CH07_052`, `CNXHKH_EXT_CH07_053`, `CNXHKH_EXT_CH07_054`, `CNXHKH_EXT_CH07_055`, `CNXHKH_EXT_CH07_056`, `CNXHKH_EXT_CH07_057`, `CNXHKH_EXT_CH07_058`.

After this pass, CH07 contains 68 questions: 50 verified and 18 pending. Global question bank: 464 total, 359 verified, 105 pending. SRC008 is a third-party online mirror, not a verified copy of the user's Drive PDF.


## Consolidated verification result – 2027-01-01 (supersedes earlier interim counts)

The active question bank now contains **464 questions**, all of which have a non-pending verification status and a registered source reference. Final distribution:

- `VERIFIED_TEXTBOOK`: **427** questions directly supported by the K-2021 textbook mirror.
- `VERIFIED_MULTI_SOURCE`: **11** questions checked against more than one independent historical/academic source.
- `VERIFIED_OFFICIAL`: **26** questions checked against official legal documents, government statistics, government/Party publications or official research sources.
- `NEEDS_REVIEW`: **0**.

Chapter totals: CH01 45/45; CH02 72/72; CH03 47/47; CH04 58/58; CH05 59/59; CH06 115/115; CH07 68/68. The 37 items not classified as directly textbook-verified are explicitly labeled as multi-source or official-source verifications; they are not represented as direct quotations or direct textbook coverage. Several imported questions were rewritten to remove ambiguity, repair OCR corruption, or narrow claims to what the cited source actually establishes. The most consequential repairs include the 1825 crisis wording, the modern working-class origin question, the narrow-ethnic-group markers, the current Domestic Violence Prevention and Control Law (2022; effective 2023), the malformed CH07 item 016, and several CH07 questions recast to match the source text.

Source provenance remains important: SRC008 is a third-party online mirror of the K-2021 textbook and has not been confirmed byte-identical to the PDF supplied through Google Drive. External/official sources are separately registered in `data/sources.json` (SRC009 onward). This final count refers to questions with a supported answer and a recorded source, not to 464 questions all appearing verbatim in the textbook.

The repository's integration test was updated to assert that the 389 imported questions from `nganhang_450.pdf` have completed source verification rather than expecting all of them to remain `NEEDS_REVIEW`. Structural validation was run against the live branch data; full `npm run verify` remains to be confirmed by an executable CI run.


### CI runner correction (2027-01-01)

The first GitHub Actions run completed JavaScript syntax checks and data validation successfully, then exposed a Node.js 22 test-discovery issue with `node --test tests/`. The package test script was corrected to invoke `tests/quiz.test.js` and `tests/e2e-engine.test.js` explicitly. The CI workflow now uses that explicit test-file list.


## Subsequent consolidated validation and UX corrections — 2027-01-01

This addendum records the later state and supersedes the interim totals and open-review lists above. The earlier chapter-by-chapter entries are retained as historical snapshots of the audit process, not as the current bank status.

- Current active bank: 464 questions — 427 `VERIFIED_TEXTBOOK`, 11 `VERIFIED_MULTI_SOURCE`, 26 `VERIFIED_OFFICIAL`, 0 `NEEDS_REVIEW`.
- Chapter totals: CH01 45; CH02 72; CH03 47; CH04 58; CH05 59; CH06 115; CH07 68.
- Main commit `a534dc5820f5e2fb76d59fe39b69c4b76ee0d89c`: GitHub Actions Verify and Pages deployment both completed successfully.
- PR #8 adds reciprocal video/topic validation and corrects VIDEO002 to CH02_T1 and CH06 VIDEO019/021/022/023 to CH06_T1. The standalone VIDEO025 quiz remains excluded from lecture-topic reciprocity.
- PR #8 workflow run #52 completed successfully. The validator and regression suite now verify the chapter/topic/video mapping in both directions.
- The dashboard now distinguishes textbook verification from multi-source and official-source verification, avoiding a misleading textbook-only count.
- README and test report were refreshed to reflect the current 464-question bank and to preserve the source-provenance caveat.

The source caveat remains unchanged: SRC008 is a third-party K-2021 mirror and has not been confirmed byte-identical to the original Google Drive PDF. A successful CI run proves the automated checks passed; it does not establish that every answer was independently checked against the exact Drive binary or replace manual browser testing.
