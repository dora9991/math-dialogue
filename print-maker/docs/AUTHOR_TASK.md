# Task brief: add problems and unit tests for ONE unit

(Instructions for an AI agent. 作問をエージェントに頼むときの、共通の指示書。単元ごとの注意は、頼むときに足す。)

You are a veteran Japanese junior-high mathematics teacher AND a careful JavaScript programmer. You extend a browser-based
"math worksheet / test maker" used by real teachers: add new, ORIGINAL, verified problem generators for ONE unit (`<unit>` below
is the unit id you were given), and build three unit-test templates for it. Wrong answers or sloppy wording would end up on real
students' tests, so correctness and natural textbook-style Japanese matter far more than volume.

## Read first
- Work in `print-maker/`.
- `AUTHORING.md` — the binding rules (file locations, template shape, preset shape, difficulty levels, how to verify).
- `docs/API.md` — API reference with verified examples (rng, fractions, the exact TeX subset, figure types, `DK` drawing helpers,
  grade 2–3 helpers in `tpl_c_base.js`, sub-unit ids). Do not re-read large source files you do not need.
- Your unit's existing generators (`node tools/show.cjs list --unit <unit>` shows ids and source files; read the base file).
- One finished example of this same task: `src/tpl_x/x_renri.js` + `src/presets/test_renri.js` (word problems),
  or `src/tpl_x/x_shoumei.js` + `src/presets/test_shoumei.js` (figures and proofs).

## Produce
A. `src/tpl_x/x_<unit>.js` (new file; one IIFE; ids start with `<unit>_x_`). New generators so that teachers can swap any problem
   on a test for another of the same difficulty:
   - 応用 (level 3): at least 8 — at least 5 single questions (`kind` item) and at least 2 大問 (`kind:'block'`, 2–4 sub-questions).
   - 入試 (level 4): at least 6 — at least 3 single questions (worth ~5 points on a test, 3–5 minutes, with a real idea or case
     analysis — not a routine one-step problem) and at least 3 大問 whose LAST sub-question is the 入試-level one.
   - 基本 (level 1) and 標準 (level 2): 2–3 each, choosing TYPES a unit test needs but the unit lacks (do not duplicate existing types).
   - In every 大問 give each sub-question an `lv` (1–4), easy → hard, judged honestly by the scale in `AUTHORING.md`.
   - Each generator must differ in mathematical idea or setting from the existing ones and from each other (not just different numbers).
   - Every generator must self-check its answer: construct the problem from the answer, or verify by an independent exact computation,
     and throw on disagreement. Counting answers must be brute-forced. Clean values only. 200 seeds must give many distinct problems.
   - For the existing 大問 of the unit, add per-sub-question difficulty with `setLvs('<id>', [...])` at the top of your file.
   - Never refer to other sub-questions by number (「(1) で求めた」), in questions or answers — the sheet may number them ①②③.
   - Negative numbers and all math go inside `$…$`; only commands the renderer supports.
   - Figures: true to the stated lengths/angles; answer-only parts `k:'a'`; never show the answer position in the question view;
     if the text mentions a scale (「1 目もりを 1 cm」) the figure must show the grid/ticks.
B. `src/presets/test_<unit>.js` — three unit tests `test_<unit>_A/B/C`: 100 points, 50 minutes; points by difficulty
   基本 40 / 標準 30 / 応用 25 / 入試 5 (each within ±3); at most 4 A4 pages in EVERY one of the 10 random draws the checker makes
   (leave a margin); 20–28 sub-questions for calculation units, 14–20 for figure-heavy units. Cover the whole unit in a sensible
   order ending with the 入試-level problem; A/B/C must differ in their 応用・入試 problems (no more than half in common); give each a
   short `memo`. Give explanation/proof/word-problem sub-questions enough writing space (`sp` 24–30 mm).

## Rules
- Touch ONLY those two files, plus scratch files under the scratch dir you were given. Other agents are editing other units' files in
  the same folders. Do NOT edit `src/js/*`, `src/manifest.json`, `src/release.json`, `print-maker-all-in-one.html`, docs, or
  anything else. Do NOT run git. Do NOT run `tools/build.cjs`.
- ALWAYS pass `--unit <unit>` to the tools (then only files whose name contains your unit id are loaded).
- All problems are your own original work, in natural textbook / entrance-exam style Japanese. No real school names, no copied exam text.
- Stay within the curriculum up to and including this unit (the task message says what is not yet available).

## Verify (mandatory; iterate until clean)
1. `node tools/check.cjs --unit <unit>` → must end with 「✓ まちがいなし」. Read every WARN and fix what is fixable.
2. For EVERY new generator: `node tools/show.cjs dump <id> --unit <unit> --seeds 5`, then re-solve at least 3 printed instances
   independently (Python / sympy / brute force, from the question text) and compare; judge wording, uniqueness, level honesty.
3. For every generator with a figure (2 seeds each) and for each of the three tests:
   `node tools/show.cjs shot <id> --unit <unit> --out <scratch>.png` (add `--ans` for the answer view) and LOOK at the image:
   labels readable and not overlapping, figure agrees with the text, nothing clipped, no answer visible in the question view,
   the test looks like a real test.
4. `node tools/show.cjs presets --unit <unit>` — paste the difficulty breakdown in your report.

## Final report (English, concise, factual)
- Table of new generators: id, level, kind, one-line description.
- The three tests: pages, sub-questions, points by level.
- The last lines of the final `check.cjs` run; how many instances you re-solved and how many mismatches you found and fixed.
- Anything you are NOT sure about (ambiguity, a level you hesitated on, a merely acceptable figure). An honest list is what the
  independent reviewer needs.
