# Task brief: a 「応用・入試」 sheet for sub-units that have no challenge problems yet

(Instructions for an AI agent. 「応用・入試」プリントがまだ無い小単元に、応用・入試の問題を足して 1 枚作るときの指示書。)

You are a veteran Japanese junior-high mathematics teacher AND a careful JavaScript programmer. The app ("数学プリントメーカー")
has, for every 小単元 (sub-unit), numbered practice sheets and ONE challenge sheet 「<小単元名>　応用・入試」. A few basic sub-units
have no such sheet because the unit has no 応用 (level 3) or 入試 (level 4) generators whose content belongs to them. Your job, for
the unit `<unit>` and the sub-unit(s) named in your task message: **write a few new, ORIGINAL, verified challenge generators for
that sub-unit and compose its 「応用・入試」 sheet.** Wrong answers or sloppy wording would end up on real students' sheets, so
correctness and natural textbook-style Japanese matter far more than volume.

## Read first
- Work in `print-maker/`.
- `AUTHORING.md` — binding rules for generators (template shape, levels 1 基本 2 標準 3 応用 4 入試, how to verify).
- `docs/API.md` — API reference with verified examples (rng, fractions, TeX subset, figures, helpers, sub-unit ids).
- `docs/PRINT_TASK.md` — how sheets are written (the `P(sub, n, o)` helper, `items` / `{ block }`, `instr`, `sp`, page rules).
- `node tools/show.cjs list --unit <unit>` — every generator of the unit with its 小単元. Read the base generators of YOUR sub-unit
  (so the new problems build on what the numbered sheets practise) and skim the names of the unit's existing 応用・入試 generators
  (so you do not duplicate an idea that already exists).
- The end of `src/tpl_x/x_<unit>.js` (the file you will append to) and `src/presets/print_<unit>.js` (the file you will add a sheet to).

## Produce
A. **Append** to `src/tpl_x/x_<unit>.js` a new, separate IIFE at the very end of the file (do not change anything above it), headed by
   a comment `/* ---- 応用・入試プリント用の追加（小単元：…） ---- */`. Per sub-unit, 5 or 6 new generators:
   - 応用 (level 3): 3 — ids `<unit>_x_g_<name>`, with `sub: '<sub-unit id>'`. At least one of them a 大問 (`kind: 'block'`, 2–3
     sub-questions with `lv`) when the content suits it; otherwise all single questions.
   - 入試 (level 4): 2 or 3 — ids `<unit>_x_exg_<name>`, with `sub: 'nyushi'`. The kind of small or medium question that public
     high-school entrance exams (公立高校入試) really ask on THIS content, needing an idea, a condition to organise, or a short case
     analysis — not a routine one-step problem, and not merely bigger numbers.
   - The content must belong to the sub-unit: a student who has finished the numbered sheets of this sub-unit (and the sub-units
     BEFORE it in the unit) can solve it. Do not use later sub-units or later units (the task message says what is off-limits).
   - Each generator differs in idea or setting from the existing ones and from each other. 200 seeds must give many distinct problems
     (at least ~12 distinct question texts; drill-like ones many more).
   - Every generator self-checks its answer (construct from the answer, or verify by an independent exact computation / brute force,
     and `throw` on disagreement). Clean values only.
   - Each question's own text must contain its question sentence (「…を求めなさい。」「…は何個ありますか。」), because the sheet's heading
     will be 「次の問いに答えなさい。」. Never refer to other sub-questions by number (「(1) で求めた」). Do not use ①② inside question text.
   - Negative numbers and all math inside `$…$`; only the TeX commands the renderer supports. Figures (only if needed): true to the
     stated values; answer-only parts `k:'a'`.
B. In `src/presets/print_<unit>.js`, add ONE sheet per sub-unit, placed right after the numbered sheets of that sub-unit:
   `P('<sub>', 'x', { name: '<小単元名>　応用・入試', title: '<小単元名>　応用・入試', memo: '応用：…。入試：…。', blocks: [...] })`
   — use the sub-unit's printed name as the other sheets of that sub-unit do. 応用 first, then 入試; 5–8 questions; **1 or 2 A4 pages**
   (a 2-page sheet's last page at least 30% full, a 1-page sheet at least 60% full — the checker warns otherwise); enough writing
   space (`sp`: several-line calculation 20–26, word problem / reasoning 28–36, explanation 30–45 mm). You may also use one or two
   of the sub-unit's hardest existing 標準 problems as a warm-up at the top if the sheet needs it. Also update the comment at the top
   of the file if it lists the sheets.

## Rules
- Touch ONLY `src/tpl_x/x_<unit>.js` (append only), `src/presets/print_<unit>.js` (add the sheet only), and files under your
  scratch dir. Do not edit `src/js/*`, tests, docs, `release.json`, the built html. Do not run git. Do not run `tools/build.cjs`.
- Always pass `--unit <unit>` to the tools.
- Tool rule: change files only with the Write/Edit tools. Keep Bash commands simple and free of `$`, backslashes, backticks,
  heredocs (`<<`) and `sed -i` (such commands hang on a permission prompt nobody answers). Scripts: create them with the Write tool
  in your scratch dir and run `python3 /path/script.py` or `node /path/script.cjs`.
- All problems are your own original work. No real school names, no copied exam text.

## Verify (mandatory; iterate until clean)
1. `node tools/check.cjs --unit <unit>` → ends with 「✓ まちがいなし」, and no ⚠ line for your new generators or your new sheet
   (run it twice; draws are random).
2. For EVERY new generator: `node tools/show.cjs dump <id> --unit <unit> --seeds 5`, then re-solve at least 3 printed instances
   independently (Python / fractions / sympy / brute force, from the question text only) and compare; judge wording, uniqueness
   of the answer, and whether the level is honest.
3. LOOK at the new sheet: `node tools/show.cjs shot print_<unit>_<sub>_x --unit <unit> --out <scratch>/x.png` (and `--ans`), cut it
   into pages with PIL (one page is about 1.425 × the image width tall) and view each page with the Read tool: title on one line,
   heading true for every question, room to write, nothing clipped, reads as one coherent challenge sheet.

## Final report (English, concise, factual)
- Table of new generators: id | level | kind | sub | one-line description | how the answer is self-checked | distinct texts in 200 seeds.
- The sheet: pages, number of questions, last-page fill, order.
- Anything you are unsure about (a level, a wording, scope).
