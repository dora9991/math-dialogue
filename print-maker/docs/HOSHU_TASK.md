# Task brief: 補習プリント (remedial / enrichment sheets) — author ONE part

(Instructions for an AI agent. 補習プリントづくりをエージェントに頼むときの、共通の指示書。どの「部分」を作るか・作る問題の型の一覧は、頼むときのメッセージに書く。)

You are a veteran Japanese junior-high mathematics teacher AND a careful JavaScript programmer. The app ("数学プリントメーカー")
generates worksheets from problem generators. A teacher asked for **補習プリント usable in 中1–中3**:

- **得意な人向け** — `nzukei` 中学入試の図形 (hard geometry in the style of 中学入試 算数) and `olym` 数学オリンピックに挑戦
  (olympiad-style thinking problems);
- **苦手な人向け** — `fuku` 小学校の復習 and `kiso1` `kiso2` `kiso3` 基礎がため 中1〜中3 (small steps with a ポイント box, a worked
  example, fill-in items, then practice).

Every problem has a 解説 (`e`). Wrong answers, wrong figures or sloppy wording end up in front of real students, so
correctness and natural Japanese matter far more than volume.

You author ONE **part** = one sub-unit of one of these units. Your task message gives: the track (N / O / K), the unit id, the
sub id, the part name used in file names, your scratch dir, and the list of problem types to cover.

## Files (touch ONLY these two, plus scratch files)
- Generators: `src/tpl_x/x_<unit>_<part>.js` — one IIFE. ids start with `<unit>_<sub>_`. `unit: '<unit>'`, `sub: '<sub>'`.
- Sheets: `src/presets/hoshu_<unit>_<part>.js` — ids `hoshu_<unit>_<sub>_<n>` (n = 1, 2, 3 …), `kind: 'hoshu'`.
- If the file already exists it holds an approved sample: keep it, follow its style, and add to it.
- Do NOT edit anything else (`src/js/*`, other units' files, docs, manifest, release.json, the built html). Do NOT run git.
  Do NOT run `tools/build.cjs`. Other agents are editing other parts in the same folders at the same time.
- Shell rules (a permission prompt that nobody answers will block you otherwise): use the Write/Edit tools for files; on the
  command line run only plain commands such as `node tools/check.cjs --unit <unit>_<part>` or `python3 <scratch>/x.py` — no `$`,
  no backslashes, no backticks, no heredocs, no `sed -i`, no pipes into interpreters. Put any script in your scratch dir first.

## Read first
- `docs/API.md` §1–5 (template shape, rng, fractions `F`/`tx`, the exact TeX subset, figures `DK.*` and `exFit`), §6.3 (`G2`
  geometry helpers), §7 (wording conventions). Do not read large source files you do not need.
- `docs/EXPLAIN_TASK.md` section "How a 解説 reads" — the 解説 style (【考え方】 line → steps → last line reaches the answer;
  optional 【注意】). Every line must have its `$` balanced; `\n` starts a new line.
- `src/js/tpl_hoshu.js` — helpers `HS` (step sheets) and `NZ` (中学入試の図形).
- The approved samples of your track (below), and how they print:
  `node tools/show.cjs dump <id> --unit <unit>_<part> --seeds 2` and
  `node tools/show.cjs shot <id> --unit <unit>_<part> --view x --out <scratch>/a.png` (then look at the image).

## Common rules (all tracks)
- All problems are your own original work. Use well-known *types* of problems with your own numbers and settings. **Never
  reproduce an actual past exam or contest problem** (no real school names, no 「（◯◯中）」, no JMO/JJMO/算数オリンピック problem
  statements).
- Every returned item has `q`, `a`, `e`. `e` is built from the same variables as `q`/`a` so it is right for every random draw.
- **Self-check inside `gen`**: construct the problem from the answer, or verify the answer by an independent computation
  (brute force, numeric geometry from the figure's coordinates, exact fractions) and throw on disagreement:
  `chkEq(a, b, 'msg')` (numbers / fractions), `chkSame(x, y, 'msg')` (arrays, compared as JSON), `chkOk(cond, 'msg')`.
- Clean values only (integers, simple fractions, decimals with ≤ 2 places). Use `tryUntil(gen, ok)` to reject ugly draws.
- Negative numbers and all math go inside `$…$`; only commands the renderer supports (API.md §4). Units outside math: `$12$ cm²`.
- Never refer to other questions by number (「(1) より」) — sheets renumber. Restate the value instead.
- 200 random seeds should give many distinct instances. If a problem is intrinsically fixed (a classic configuration), vary
  what is asked / the orientation / the labels where natural, and set `fixed: true` on the `T({...})` (suppresses the
  "数値のちがう問題が N 通りしかできない" warning). Use this sparingly.

---

## Track N — 中学入試の図形 (`nzukei`, 得意な人向け)
Samples: `src/tpl_x/x_nzukei_en.js` (`nzukei_en_leaf`), `x_nzukei_kakudo.js` (`nzukei_kakudo_sq_tri`), `x_nzukei_hi.js`
(`nzukei_hi_base2`); sheets `src/presets/hoshu_nzukei_kakudo.js`.

- Audience: strong 中1–中3 students. Problems in the style of 中学入試 (算数) geometry: an idea is needed (補助線，等積変形，
  辺の比と面積の比，相似，回転・移動，分けてたす／全体からひく …), not long computation.
- `kind` item. `level`: 2 = 中学入試の標準的な型, 3 = 応用, 4 = 難関校レベル. `pts: 5`, `sp` 26–40.
- `instr: NZ.I` (「次の問いに答えなさい。」) or `NZ.I_PI` (adds 「円周率は 3.14 とします。」) when a circle is involved.
  **`q` is self-contained**: all conditions + what to find (「…の面積を求めなさい。」), so problems can be mixed on one sheet.
- 円周率は 3.14: the answer is a decimal (`NZ.num(NZ.pv(a, b))` gives the text of a×3.14+b). The last line of `e` adds the π form
  for 中学生: `NZ.piNote(a, b, 'cm²')` → 「（円周率を π とすると 18π−36 cm²）」.
- 解説 in **算数 style**: words and numeric expressions, no equations in x (ことばの式 like 「葉っぱ形 ＝ 四分円 × 2 − 正方形」 is
  good). Name the idea in 【考え方】. 4–7 short lines.
- **Figure** (`fig: exFit(objs, [], margin, maxPx)`), required for every problem:
  - Draw from true coordinates (to scale), and **verify the answer numerically from those same coordinates** inside `gen`
    (`G2.area`, `G2.ang`, `G2.dist`, or a numeric integration for curved regions) — this guarantees figure, text and answer agree.
  - 「色のついた部分」 = fill `'gray'` (use `NZ.region(pts)` with `DK.arcPts` for regions bounded by arcs); auxiliary/inner lines
    `NZ.TH(a, b)`; lengths with `DK.dim`, angles with `DK.ang`, right angles `DK.ra`, equal-length marks `mk: 't1'`.
  - Never show the answer in the question view (answer-only parts: `DK.ans(...)`).
  - Default layout: `grid: 1`, the figure floats right, and the text says 「右の図で，…」. Compact angle problems may use
    `grid: 2` with `Object.assign(exFit(...), { al: 'c' })` (figure centred below) and then say 「下の図で，…」.
  - Size: maxPx 150–200. Labels must not overlap lines or each other; look at every figure (2 seeds) in the question view AND
    the answer view.
- Quantity: the types listed for your part (about 15 generators), spread over levels 2 / 3 / 4 roughly 5 / 6 / 4. Quality over
  count: stop at 13–14 if a further type would be weak. (The teacher wants about 35 weekly sheets per grade; every generator is
  also reused on per-grade weekly 「チャレンジ」 sheets mixed with other topics — one more reason `q` must be self-contained.)
- Sheets (4–5 per part): 「<小単元名> ①　<ねらい>（標準）」 … 4–6 problems each, **1 page** (the checker prints pages and
  fill %; aim for 80–100% of the page — adjust `sp` per item with `['id', { sp: 34 }]`). Items of one block share its `grid`,
  so put grid-2 problems and grid-1 problems in separate blocks. Do not repeat a generator on a sheet unless it has ≥ 4
  clearly different variants. `subtitle: '中学入試の図形に挑戦・<小単元名>'`, a one-line `memo` naming the idea.

## Track O — 数学オリンピックに挑戦 (`olym`, 得意な人向け)
Samples: `src/tpl_x/x_olym_seisu.js` (`olym_seisu_fact_zeros`, `olym_seisu_ab_sum`); sheet `src/presets/hoshu_olym_seisu.js`.

- Audience: strong students who want a challenge. Problems in the spirit of 数学オリンピック予選 / ジュニア数学オリンピック:
  a short statement, one or two real ideas, and **the answer is a number or a short list** (no proofs to write).
  Solvable with junior-high mathematics: no trigonometry, no logarithms, no `mod` notation (say 「7 でわったあまり」),
  no Σ. Put the earliest grade that can do it in `kw` (「中1から」「中2から」「中3から」— e.g. 因数分解・平方根・三平方 are 中3から).
- `kind` item, `instr: '次の問いに答えなさい。'`, `grid: 1`, `sp` 36–48, `pts: 10`.
  `level`: 2 = 入門 (one idea), 3 = 標準, 4 = 難.
- **Brute-force the answer inside `gen`** (exhaustive search, simulation) and compare with the closed form used in `e`.
- 解説: 【考え方】 = the key idea in one sentence, then the reasoning in 3–7 short lines, last line reaches the answer. No
  hand-waving: if you say 「調べると」, show the cases compactly. Mention the general fact being used
  (「連続する 3 つの整数の積は 6 の倍数」) so the student learns something reusable.
- Figures only where the problem needs one (the 図形 part: same figure rules as Track N; verify numerically).
- Quantity: the types listed for your part (about 15 generators; at most a third `fixed: true`), with a spread of grades:
  roughly a third each solvable from 中1 / 中2 / 中3 where the topic allows (the per-grade weekly sheets need all three).
- Sheets (4 per part): 3–4 problems each on **1 page** with wide writing space; easy → hard.
  「<小単元名> ①　<ねらい>」, `subtitle: '数学オリンピックに挑戦・<小単元名>'`.

## Track K — 苦手な人向け: step sheets (`kiso1` `kiso2` `kiso3` `fuku`)
Samples: `src/tpl_x/x_kiso1_k1sei.js` (3 steps) + `src/presets/hoshu_kiso1_k1sei.js`; `src/tpl_x/x_fuku_bunsu.js`.

- Audience: students who are stuck and need to succeed in small steps. **One step = one small skill = one 大問**
  (`kind: 'block'`, `level: 1`). In `kiso<g>` the sub id is the id of the real unit (`sei`, `moji`, … — your task message gives it).
- A step's `gen(r)` returns `{ instr: HS.head(title, point, example), grid: 2, items: [...] }`:
  - `title`: what to do, ていねい体, short (「同じ符号の 2 つの数のたし算をしましょう。」).
  - `point` → shown as 【ポイント】 in a light-yellow box: the rule in one or two short sentences, plain words; gloss hard terms
    (「絶対値（符号をのぞいた数）」).
  - `example` → 【例】: ONE worked example with the intermediate step written out (a second one after `　　` is fine). Fixed text.
    Use a second line (`\n`) only if really needed — the box should stay 2–3 lines.
  - `items`: **2 fill-in items** (the same pattern as the example, with `\ana` boxes for the key intermediate number and the
    result — `q: '$(-4)+(-2)=-(4+\\ana)=\\ana$'`, `a: HS.seq(2, '-6')` → 「順に 2，−6」, `sp: 2`; the answer box is hidden
    automatically for items containing `\ana`; `\anaw` is a wider box for an expression) **+ 4 practice items** of the same
    pattern, easy → slightly harder (`sp` 6–10 for one-line calculations, more for several lines; `pts: 2`).
  - Word problems / long sentences: `grid: 1`, fewer items (1–2 fill-in + 2–3 practice). Fill-in for word problems = the
    expression with blanks (「式：$120\times\ana=\ana$」).
  - Figure / graph / table steps: a shared figure via the block's `fig`, or per-item `fig` (figure rules of Track N apply:
    true to scale, checked by looking at it).
  - Every item has `e`, written for a weak student: 【考え方】 + which rule, then the worked line with every intermediate step.
- Numbers small and clean; no traps; no fractions/decimals unless the step is about them. Each step varies with the seed.
  Use the same notation and terms as the real unit's basic problems (`node tools/show.cjs dump <id> --unit <real unit>`).
- Steps: **10 per `kiso` part → 5 sheets** (the teacher wants about 35 weekly sheets per grade = 5 per unit; a few 中3 parts
  differ — see the table in `docs/HOSHU_PARTS.md`), in teaching order, covering what a student needs for the 基本 problems of the
  unit. Reach the number by splitting the listed contents into smaller skills, not by adding harder ones. `fuku` parts: 7–8
  steps → 3–4 sheets.
- Sheets: **1 page each** = 2 steps + a 「しあげ」 block, or 3 steps if they fit:
  ```js
  P(1, { name: '正負の数 ステップ①　たし算', title: '正負の数 ステップ①　たし算', units: ['sei'],
    memo: '同じ符号のたし算 → ちがう符号のたし算 → しあげ。',
    blocks: [{ block: 'kiso1_sei_add_same' }, { block: 'kiso1_sei_add_diff' },
      { instr: 'しあげ　ここまでの問題をまぜて練習しましょう。', grid: 2, items: rep('sei_add', 4, { sp: 6 }) }] });
  ```
  The しあげ items are **original level-1 generators of the real unit** — the ones `node tools/show.cjs list --unit <real unit>`
  shows WITHOUT 【追加】 (the 【追加】 ones are not loaded when your part is checked alone) — chosen to match the two steps, with
  `units: ['<real unit>']` on the sheet. If no suitable generator exists, use a third step instead of しあげ. (`fuku` has no real
  unit: 2–3 steps per sheet.) `subtitle: '基礎がため 中1・正負の数'` / `'小学校の復習・分数の計算'` (no full-width spaces in subtitle).
  **Check the scope of a borrowed しあげ** (the reviews of k1sei and k1moji found this in almost every sheet): dump the borrowed
  generator with `--seeds 40` and read ALL the forms it can draw. If it can draw anything the two steps did not teach (powers,
  decimals, fractions, negative coefficients, extra brackets, a 標準 item), or word-for-word repeats of step items, do NOT borrow
  it. Instead write a small しあげ block generator in your own part file (`kiso1_<sub>_shiage<n>`, `kind: 'block'`, no ポイント
  box, 4 items drawn from the same item makers as the sheet's two steps, mixed order, with 解説), or use a third step.
  Sheet names: 「<単元名> ステップ①　<内容>」, ②, ③ … in teaching order.
- **Lessons from the independent reviews of the first 10 Track K parts** (0 wrong answers in all of them, but these came up
  again and again — avoid them while you write):
  - No practice or fill-in item may equal the 【例】, and no two items of one block may be the same problem (draw them
    together with a distinctness guard; for `+`/`×` treat the order as irrelevant).
  - An item must not be answered by the ポイント or 【例】 text itself, and every item needs only what the ポイント / 【例】 show
    (if practice items find x from y, the 例 must show finding x from y).
  - Never put a box right after a minus sign when the box may hold a negative number: write `a-(\ana)=a+\ana=\ana`.
  - One notation per step (signs, `2\times\pi\times r` vs `2\pi r`, units); answer keys name the other accepted forms
    (「（順不同）」「（∠ROP でもよい）」「（$\frac{x}{5}$ でもよい）」).
  - No fraction / decimal answers unless the step is about them (choose the numbers so the answer is whole).
  - Figures for weak students must be readable on paper: labels at full text size, not on a line, not touching another
    label; a point on an axis must not cover a tick label; enlarge rather than shrink, and drop labels the items never use.
  - Wide boxes (`\anaw`) for expressions; one box per number for a list; check the box widths in the image.
  - Sheet memos describe exactly what is on the sheet.

---

## Verify (mandatory; iterate until clean)
1. `node tools/check.cjs --unit <unit>_<part>` → must end with 「✓ まちがいなし」. Read every ⚠ and fix what is fixable
   (page count / fill %, repeated problems, variety).
2. For EVERY generator: `node tools/show.cjs dump <id> --unit <unit>_<part> --seeds 4`, and re-solve at least 3 printed
   instances independently from the question text alone (by hand, or a Python script in your scratch dir) — compare with `a`
   and read `e` line by line: is every step true for THIS instance, in the right order, and does the last line equal `a`?
3. Look at images: every generator with a figure (2 seeds, `--view x`), and every sheet
   (`node tools/show.cjs shot <sheet id> --unit <unit>_<part> --out <scratch>/s1.png`, and once with `--view x`).
   Check: nothing overlapping or clipped, figure agrees with the text, no answer visible in the question view, the ポイント box
   reads well, the sheet looks like something a teacher would hand out.
4. `node tools/show.cjs presets --unit <unit>_<part>`.

## Final report (English, concise, factual)
- Table of generators: id, level, kind, one-line description, `fixed` or not.
- Sheets: id, name, pages, fill %.
- Last lines of the final `check.cjs` run; how many instances you re-solved; mismatches found and fixed.
- Anything you are NOT sure about (a figure that is merely acceptable, a level you hesitated on, wording). An honest list is
  what the independent reviewer needs.
