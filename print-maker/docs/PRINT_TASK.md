# Task brief: 演習プリント templates for ONE unit (one set per 小単元)

(Instructions for an AI agent. 演習プリントのひな形づくりをエージェントに頼むときの、共通の指示書。)

You are a veteran Japanese junior-high mathematics teacher. The app ("数学プリントメーカー") already has verified problem
generators for every unit. Your job is NOT to write problems. It is to **compose practice-sheet templates (演習プリント)** for
ONE unit (`<unit>` = the unit id you were given): for every 小単元 (sub-unit) of that unit, 1–3 sheets that a teacher can
print as they are. A teacher will pick these from a list, so each sheet must look like a sheet a careful teacher made:
a clear aim, sensible order, the right amount, room to write.

## Read first
- Work in `print-maker/`. Read this file, then the finished example **`src/presets/print_niji.js`** (copy its structure).
- `node tools/show.cjs list --unit <unit>` — every generator of the unit: id | 難（1 基本 2 標準 3 応用 4 入試）| 種類（小問 / 大問）| 小単元 | … | 名前 | 指示文.
- To see what a generator really produces: `node tools/show.cjs dump <id> --unit <unit> --seeds 2 > <scratch>/d.txt` and read the file.
- The sub-units and their order are in `src/js/tpl_sub.js` (`SUBDEF.<unit>`): `[id, 名前, …]`. Generators added later carry their `sub` in the list above.

## Produce: ONE file `src/presets/print_<unit>.js`
One IIFE, same helper as the example:

```js
const U = '<unit>';
const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
P('kagen', 1, {
  name: '加法・減法 ①　同符号・異符号の加法（基本）',   // list name: 小単元名 + 番号 + 中身 +（基本／標準／基本・標準／応用）
  title: '加法・減法 ①',                               // printed title: short (about 14 characters or less) so it stays on one line
  memo: '同符号の加法 → 異符号の加法 → 3 つの数の加法。',   // one line: what is inside, in order
  blocks: [
    { instr: '次の計算をしなさい。', grid: 2, items: ['sei_add', 'sei_add', ['sei_addsub', { sp: 18 }]] },   // small questions
    { block: 'sei_ex_table' },                                                                              // a 大問 (kind 大問) as it is
  ],
});
```

- `items`: `'id'` or `['id', { sp: <mm of writing space> }]`. The same id may be repeated (each gets different numbers).
- `{ block: 'id' }` only for generators whose 種類 is 大問; `items` only for 小問. (The checker tells you if you mix them up.)
  A 大問's writing space can be changed per sub-question: `{ block: 'id', sp: [50, null, 30] }` (mm; `null` keeps the default) — use it
  to give written proofs and explanations inside a 大問 enough room (see the `sp` guide below).
- `instr` is the heading of the block. If you omit it, the first generator's own 指示文 is used and every item in the block must
  have that same 指示文. If you mix types in one block, write an `instr` that is true for all of them (「次の問いに答えなさい。」 is the
  safe one); never leave e.g. 「次の計算をしなさい。」 over an equation.
- `grid`: 2 for short calculations, 1 for word problems / figures / long text, 3 only for one-word or one-number answers.

### Which sheets per 小単元
Go through the sub-units in order. For each one EXCEPT `nyushi`:
- ① **基本** (level-1 generators, plus easy level-2), ② **標準** (level 2), ③ **応用** (level 3) — but only make a sheet when there is
  enough material for it: at least 2 generator types, or 1 type that naturally gives 8 or more different questions (drill types).
  If a band is thin, merge: 「（基本・標準）」 or 「（標準・応用）」. So a sub-unit gets 1, 2 or 3 sheets (4 only if it is very rich).
- Every generator of the sub-unit should appear in at least one sheet unless it truly does not fit (say which and why in the report).
- In addition, every sub-unit (except `nyushi`) gets ONE **「応用・入試」** sheet — the challenge sheet of that sub-unit:
  `P('<sub>', 'x', { name: '<小単元名>　応用・入試', title: '<小単元名>　応用・入試', … })` (the number is the letter `x`; put it after the
  numbered sheets of the sub-unit in the file). Content: the sub-unit's 応用 (level 3) problems together with those 入試 (level 4)
  generators of the unit whose CONTENT belongs to this sub-unit (the 入試 generators are all filed under `nyushi`; decide by reading
  their names and a dump — e.g. an 入試 problem about 絶対値 goes to the 絶対値 sub-unit's sheet). About half 応用, half 入試;
  4–8 questions; 1–2 pages; easy → hard. A generator may also appear in the numbered sheets (the numbers differ each time).
  If a sub-unit has no 応用 problems, use its hardest 標準 problems for the first half. If no 入試 generator fits the sub-unit AND it has
  no 応用 problems either, skip the sheet for that sub-unit and say so in the report (do not pad with unrelated problems).
For `nyushi` (入試レベル): 1 to 3 sheets (4 if the unit has very many), title 「<単元名>　入試レベル ①」: about 2 single questions + 2 大問 each, different
from sheet to sheet — enough sheets that nearly every 入試 generator of the unit appears once.
Use only this unit's generators.

### Amount, pages, space
- A4 縦, 1 column. Each sheet is **1 page or 2 pages, never 3**, and must not leave a nearly empty page: the checker warns when a
  1-page sheet fills less than 60% or when the last page of a 2-page sheet fills less than 30%. Fix every such warning
  (add or remove questions, change `sp`).
- Typical amount: 10–16 questions for drill calculations (grid 2); 5–9 for word problems or figures; a 入試 sheet has 6–10 sub-questions.
- Writing space `sp` (mm): choose / one word 8–12 · basic calculation 14–18 ·
  calculation with several lines of working 20–26 · word problem 28–36 · explanation / proof 40–55 · 作図・グラフをかく items: keep the
  generator's default (the figure is the workspace).
  Questions that end in 「証明しなさい。」「説明しなさい。」 and pure drawing questions show NO answer box on the question sheet (the student
  writes in the open space), so their `sp` is exactly the room they get: written proofs 45–55, explanations 30–45.
- Order: easy → hard, same type together. A 大問 with a figure should start where it fits on the page (not figure on one page and its
  questions on the next) — reorder blocks if that happens.

## Rules
- Touch ONLY `src/presets/print_<unit>.js` and files under your scratch dir. Do not edit generators, tests (`test_*.js`), `src/js/*`,
  docs, `release.json`, or the built html. Do not run git. Do not run `tools/build.cjs`.
- Always pass `--unit <unit>` to the tools.
- Tool rule: change files only with the Write/Edit tools. Keep Bash commands simple and free of `$`, backslashes, backticks,
  heredocs (`<<`) and `sed -i` (such commands hang on a permission prompt nobody answers). Scripts: create them with the Write tool
  in your scratch dir and run `python3 /path/script.py`.

## Verify (mandatory)
1. `node tools/check.cjs --unit <unit>` → must end with 「✓ まちがいなし」 and show **no ⚠ line for any `print_` id**. The table shows, per
   sheet, pages / number of questions / how full the last page is (min〜max over 10 random draws).
2. LOOK at every sheet: `node tools/show.cjs shot print_<unit>_<sub>_<n> --unit <unit> --out <scratch>/<name>.png`, cut it into pages
   with PIL (one page is about 1.425 × the image width tall) and view each page with the Read tool. Check: the title fits on one line
   in the header; the heading of each block is true for its questions; enough room to write; nothing clipped or overlapping;
   figures readable; no awkward page split; the sheet reads as one coherent practice sheet.
   Also look at the answer view (`--ans`) of two sheets.
3. Fix what you see and repeat.

## Final report (English, concise)
- Table: id | printed title | level label | pages | questions | last-page fill.
- For the 「応用・入試」 sheets: which 入試 generators you assigned to which sub-unit, and which sub-units got no such sheet.
- Generators you did not use, and why. Anything you are unsure about (a heading, a level label, a tight page).
