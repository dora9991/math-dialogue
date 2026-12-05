# Task brief: write 解説 (explanations) for every problem of ONE unit

(Instructions for an AI agent. 解説づくりをエージェントに頼むときの、共通の指示書。)

You are a veteran Japanese junior-high mathematics teacher AND a careful JavaScript programmer. The app ("数学プリントメーカー")
generates problems with random numbers. Each generator returns `q` (question) and `a` (answer). Teachers now also print a
**「解説つき」** version: under every question, a light box labelled 解説 shows how to solve it, and the red answer box shows the
answer. Your job, for ONE unit (`<unit>`): **add an `e` (解説) to every generator of the unit**, built from the same variables as
`q` and `a`, so it is correct for every random draw. Students will read these to check and learn on their own, so the
explanation must be correct, short, and in natural textbook Japanese.

## Finished example (read it first)
Unit `niji` (中3 二次方程式) is done and approved by the teacher: `src/js/tpl_c3_niji.js` and `src/tpl_x/x_niji.js`. Read 4–5 of its
generators as the model of style and length: `niji_factor` (drill), `niji_formula` (formula, with reducing), `niji_word_num` (word
problem with 解の吟味), `niji_param` (find a coefficient), `niji_x_b_fence` (a 大問). `node tools/show.cjs dump niji_word_num --unit niji
--seeds 2` shows how they print. Keep explanations compact: when many candidates are checked one by one, put two or three on one
line rather than one line each (at most about 8 lines in all).

## Where to write
- Generators of the unit: `node tools/show.cjs list --unit <unit>` shows every id and its source file
  (`src/js/tpl_*.js` for the original ones, `src/tpl_x/x_<unit>.js` for the added ones). A file may hold several units — touch
  only the generators whose `unit` is yours.
- In `gen(r)`, add `e` next to `q` and `a` in every returned object (every branch / `kind`). For a 大問 (`kind: 'block'`), add
  `e` to each object in `items`. Example:
  ```js
  return { q: `$${cQtx(1, -(p + q), p * q)}=0$`, a: `$x=${p},\\ ${q}$`,
    e: `【考え方】左辺を因数分解して，$AB=0$ ならば $A=0$ または $B=0$ を使う。\n$(x${sg(-p)})(x${sg(-q)})=0$\n$x${sg(-p)}=0$ または $x${sg(-q)}=0$\nよって $x=${p},\\ ${q}$` };
  ```
- `e` is one string; `\n` starts a new line. Math goes in `$…$` exactly as in `q`/`a` (same TeX subset; see `docs/API.md`).
  **Every line must have its `$` balanced** (never continue a formula onto the next line).
- Use the helpers and variables already in the generator/file (`cQtx`, `tx`, `fv`, `polyTx`, …). Compute any extra value you
  need from the existing variables. **Never call `r.…` (the random generator) for `e`**, and never move or change the existing
  `r.…` calls: that would change the questions for a given seed (the check below fails if any question changes).

## How a 解説 reads (style — follow it)
1. **Line 1: 【考え方】** + the key idea in one short sentence: which rule, formula, or relation to use, or what to notice
   (「左辺を因数分解して…」「速さ×時間＝道のり を使って式をつくる」「△ABC と △DBE の相似を使う」).
2. **Then the steps, one per line**, in the order a student writes them. Calculation steps: the expression/equation itself, with
   a few words only where the step is not obvious (「両辺を 3 でわって」「$x>0$ だから」「移項すると」). Word problems: what x
   stands for → the equation → solving → checking the solution against the conditions (解の吟味：「$x$ は正の整数だから，
   $x=-8$ は問題に合わない」).
3. **The last line reaches the answer** (「よって $x=6$」, 「したがって 6 秒後」). It must agree exactly with `a`.
4. **Optional 【注意】 line** for a typical mistake that really happens with this problem (符号のミス，解を 1 つ落とす，両辺を
   $x$ でわってしまう，単位，不適な解を残す). Do not add it to every problem — only where it helps.
- Length: drills 2–4 lines; word problems and figure problems 4–7 lines; at most about 8 lines.
- **Keep each line short.** A formula cannot wrap, and drills and figure problems are often printed in a narrow half-width
  column: a long chain like `$\angle x=\angle EBC+\angle ECB=\angle DBC+\angle ACB=27°+49°=76°$` overflows. Split such chains over two
  lines (the second line starts with `$=…$`), and keep one `$…$` to about 30 characters on grid-2 problems. (The app shrinks a
  line that is still too wide, but small print is hard to read.)
- Never leave a fact unexplained that the next step needs (e.g. 「$AC=AE+EC=10$」 before using AC, 「$\angle ADB=2\angle ADC$」
  before dividing by 2). Every 解説 ends with the conclusion, not with an instruction (「…を使う。」).
- 常体（〜する。〜だから，〜）, short sentences, the same terms as the textbook and as the question. No 「答え」 at the start of
  the last line (the answer box already says 答). No ①② and no references like 「(1) で求めた」 (sheets renumber questions):
  restate the value instead (「前の問いより $a=2$ だから」 is fine inside a 大問, with the value written).
- Figures: refer to the points/lines of the figure (「図で，△ABC は…」); name the theorem or property used; mention an auxiliary
  line if one is needed (「線分 OA をひく」).
- Proofs (証明しなさい) and explanations (説明しなさい): `a` already holds the model proof — keep it. `e` gives the 方針: which
  triangles / which property / which 合同条件・相似条件 and why, in 2–4 lines. 作図: `e` describes the steps of the construction
  and why it works, in 2–4 lines.
- Choice questions (ア〜エ, すべて選びなさい): say briefly why each correct choice is correct and, in one phrase each, why the
  tempting wrong ones are wrong.

## Clean up `a` when it carries the working
Many existing answers contain working, e.g. `a: '$(x-2)(x+5)=0$ より $x=2,\\ -5$'`, `a: '…だから，答え 6 秒後'`,
`a: 'イ（移項して整理すると…）'`. Now that the working is in `e`, **shorten `a` to the answer itself** as it should appear in the
answer box: `'$x=2,\\ -5$'`, `'6 秒後'`, `'イ'`. Rules:
- The answer (values, units, form, order, 「ア，ウ」 etc.) must stay exactly the same — only the working is removed. Keep a short
  form that the question asks for (e.g. 「$x=3,\\ y=-2$」, 「$\\frac{3}{8}$」, 「縦 6 cm，横 9 cm」).
- Keep `a` unchanged for proofs, 説明しなさい, 作図 / グラフをかく answers (`a` starting with 「（図の赤い…）」 must keep that
  start), and answers where the question asks for the reasoning too (「求め方も書きなさい」).
- If unsure, leave `a` as it is.

## Rules
- Touch ONLY the generators of your unit (in the files listed by `show.cjs list --unit <unit>`), plus files under your scratch
  dir. Do not edit presets, `src/js/app_*`, `tpl_base.js`, `core.js`, `figs.js`, docs, `release.json`, the built html.
  Other agents are editing other units in the same files at the same time: make small, targeted edits with the Edit tool (never
  rewrite a whole shared file with Write). Do not run git. Do not run `tools/build.cjs`.
- Always pass `--unit <unit>` to the tools.
- Tool rule: change files only with the Write/Edit tools. Keep Bash commands simple and free of `$`, backslashes, backticks,
  heredocs (`<<`) and `sed -i` (such commands hang on a permission prompt nobody answers). Scripts: create them with the Write tool
  in your scratch dir and run `python3 /path/script.py` or `node /path/script.cjs`.
- Work generator by generator (or a few at a time) and run the checker often, so a mistake is found early.

## Verify (mandatory; iterate until clean)
1. `node tools/check.cjs --unit <unit>` → ends with 「✓ まちがいなし」, no new ⚠.
2. `node tools/ecompare.cjs --unit <unit>` → 「✓ 問題は変わっていない」, **解説あり 100%** (every sub-question), no 「⚠ 解説の書き方」.
   (It also flags common slips: a coefficient 1 printed as `$1x$`, a line that repeats itself 「$a=2$ より $a=2$」, and `+-`.)
   For every 「⚠ 答えが変わったかもしれない」 line, look at it: either the answer really is the same (e.g. you rewrote 「x=2,−5」 as
   「x=−5,2」 — then put it back in the original order/form) or fix it. Finish with no such line unless you can say why it is fine.
3. Read the 解説 of every generator for 2–3 seeds: `node tools/show.cjs dump <id> --unit <unit> --seeds 3` (it prints 解説 under
   答). Check each line is mathematically right for THOSE numbers (signs, ±, fractions reduced, units), the steps follow, and the
   last line agrees with 答. Recompute at least the multi-step ones yourself (Python is fine).
4. LOOK at 3 practice sheets of the unit in the 解説つき view: `node tools/show.cjs shot print_<unit>_<sub>_<n> --unit <unit>
   --view x --out <scratch>/x1.png`, cut into pages with PIL (one page ≈ 1.425 × the image width tall) and view them: the 解説
   boxes read well, nothing overflows, the answer boxes are now short.

## Final report (English, concise, factual)
- Counts: generators / sub-questions in the unit, 解説 coverage (from ecompare), how many `a` you shortened.
- Anything you could not do or are unsure about (a generator whose 解説 depends on a case you could not test, an `a` you left long
  on purpose, …).
