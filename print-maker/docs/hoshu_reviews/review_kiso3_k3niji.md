## Review of kiso3_k3niji (中3・二次方程式, Track K): 0 wrong answers, but writing space, two steps and the しあげ blocks need changes

### 1. Summary
13 generators seen (10 steps and 3 しあげ) / 141 instances solved by hand before looking at the keys (2–3 seeds per step, 4 per しあげ) / 2,440 instances checked by script (40 seeds per generator) / **0 WRONG answers**.

The script (`/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3niji/chk.py`) puts every answer back into the original equation and checks that the roots given are all the real roots. It also checks every formula in the question, the filled boxes, the answer and the 解説: arithmetic chains, that each factorisation equals the original expression, and that each step's equation holds at a root. It also checks that √ is fully simplified and fractions are reduced, that no box right after a minus sign holds a negative number, and that no item repeats the 【例】 or another item in its block (comparing the equation after dividing through, not the text). For the word problems it checks the positive root and the 縦／横 and 大きい方 values.

Results:
- Every 解説 line is true for its instance, in a sensible order, and reaches the answer.
- No box after a minus sign ever holds a negative number.
- `check.cjs` passes: 「✓ まちがいなし」, all 5 sheets fit on 1 page (96–98 % full).

### 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| LAYOUT | word (sheet 5), gf (sheet 4) | default sheet | Word problems ⑥ 「横の長さが縦の長さより 4 cm 長い長方形…面積は 60 cm²」 and ⑦ 「ある正の数を 2 乗すると…」 have about one line between the text and the 答 box (8–10 mm), but need 4 lines (equation, put in order, factor, check). Solution-formula items ⑨–⑫ need 3 lines (b²−4ac, formula, simplify) and also get about one line. Weak students cannot write the work. | gf: 2 fill-in + 2 practice items with about 25 mm each. word: 1 fill-in + 2 practice with about 30 mm each. |
| LEVEL (step too big) | gf | every seed | Practice items (5)(6) always need simplifying √ and then reducing the fraction (e.g. `x^2+6x+3=0` → $\frac{-6\pm2\sqrt6}{2}=-3\pm\sqrt6$). Both fill-ins always have odd b and need neither (`x^2+5x+2`, `x^2-5x-1`), so the hardest skill is only in the 例. The support grows instead of fading. | Make fill-in (2) an even-b item with boxes, e.g. `\sqrt{\ana}=\ana\sqrt{\ana}`, `x=\ana\pm\sqrt{\ana}`. Or drop the simplification from this step. |
| SCOPE | word | 40/40 | Practice (3) 「ある正の数を 2 乗すると，その数の 4 倍より 32 大きくなります」 (x² = 4x + 32) is a type that neither the 【例】 (rectangle) nor the fill-in (consecutive integers) shows. | Add a fill-in or a 例 line for this type, or replace it with a second rectangle or consecutive-integer item. |
| LEVEL (repeats) | sq2 | 18 of 40 seeds, including the default sheet | The repeat guard compares a and k only. The ax² = k items often reduce to the same x² = m² as the 例 or as another item. On sheet 1: ⑧ `3x^2=27` → x² = 9, the 例's `2x^2=18`; ⑪ `4x^2=100` and ⑫ `3x^2=75` both → x² = 25, ±5. In seed 15, (2) `3x^2=48`, (5) `4x^2=64` and (6) `2x^2=32` all → ±4. | Draw m distinct within the block and different from 3. |
| LEVEL | shiage1/2/3 | most seeds | Every しあげ uses bigger numbers than its steps:<br>• shiage1: `x^2-121=0` … `x^2-225=0` (11²–15²); the steps only go to 100. Also a = 5, 6, where the steps use 2–4.<br>• shiage3: `x^2+x-72=0`; constant terms reach 72, where fac2 stays at 30 or less.<br>• shiage2: `(x-5)^2=100`, with roots up to 17. | Use the step's own number ranges. |
| LEVEL | fac2 | every seed | Practice always includes a case with p < 0, q > 0 (`x^2-9x+20`, both numbers negative) and one with p > 0, q < 0 (`x^2+2x-24`). Neither the 例 (++ and −− cases) nor the fill-ins show these. | Let fill-in (2) rotate through the sign patterns, or add 「q が正で p が負 → 2 数はどちらも負」 to the 例. |
| LAYOUT | sheet hoshu_kiso3_niji_2 | – | The title wraps: 「二次方程式 ステップ②　かたまりと積が」, then 「0」 alone on the second line. The author's report says the titles fit on one line, which is wrong here. | Shorten it, e.g. 「(x+a)²=k と AB=0」. |
| LAYOUT | org | all | The ポイント wraps so that 「る）。」 stands alone on the second line. | Shorten it, e.g. 「右辺の項を左辺に移項して（符号が変わる），右辺を 0 にする。」 |
| WORDING | fac2 | all | Fill-in (1) key 「順に 5，2，−5，−2」. The two boxes in (x+□)(x+□) can be swapped, but the key does not say so. | Add 「（2 数は順不同）」. |
| WORDING | sq2 | all | 「平方数」 is not explained, in either the instruction or the ポイント. | 「平方数（整数を 2 乗した数）」 |
| WORDING | sq3 | all | The 解説 solves with 「x+2=5 のとき x=3」, while the 例 and the fill-ins use 「x=−2+5=3」. | Write the 解説 the same way as the 例. |

### 3. Sheets
- I looked at all 5 sheets in question view (default seed) and sheets 4 and 5 in answer view.
- Each fits on 1 page, nothing is clipped or overlapping, and the √ boxes and fraction boxes render well.
- Order: sheets go easy → hard and match the teaching order. The memos describe what is on each sheet.
- しあげ: each block has only 2 items (the brief asks for 4). All their items are of the forms the sheet's two steps teach, but with larger numbers (see the table).
- Writing space: this is the main weakness. Every practice item gets about one line beside its 答 box. That is fine for sq1, fac1 and comm. It is tight for sq3, fac2, org and sqf, and too small for gf and the word problems.
- Ready to hand out? Sheets 1 and 3 could be used as they are. Sheets 2, 4 and 5 need the fixes above first.

### 4. Not checked
- Answer views of sheets 1–3 (tool-call budget). Their keys were checked in the text dumps.
- Sheet images for seeds other than the default.
- Page fit under other fonts.

### 5. Judgement
**Is each step small enough for a weak student?**

| step | verdict |
|---|---|
| sq1 | yes |
| sq2 | yes (two one-move skills; gloss 平方数) |
| sq3 | yes |
| fac1 | yes |
| fac2 | mostly; the sign patterns only seen in practice are a jump |
| comm | yes |
| sqf | yes |
| gf | **no**: formula, √ simplification and reducing in one step, with no fill-in for the last two |
| org | yes (the fill-ins give the factored form, and factoring was taught in fac2) |
| word | **no**: three problem types, one with no model, and almost no writing room |

**The author's doubts:**
- **Writing space is tight: change.** The word problems and the solution-formula items have about one line for a 3–4 line solution. Use fewer items with 25–35 mm each.
- **Sheets 2 and 5 are near the page limit: keep** (the check passes). But fix sheet 2's title, which does not fit on one line.
- **Sheet 5 has no x² − px = q item: keep.** The ポイント rule is general, and fill-in (2) already shows the 「−□x−□」 move.
- **The "a number" word item has no fill-in before it: change.** It is the only form with no model. Add one, or replace the item.
- **The √ simplification in the solution-formula step is a jump: change.** Give one fill-in that has boxes for √12 = 2√3-type simplification and for reducing.
- **4x² = 196 is on the large side: keep** (x² = 49 is a square the steps teach). The real issue in sq2 is the repeated x² = m² values.
- **The answer view runs to 3 pages: keep.** It is the teacher's key, so the length does no harm.

Separately, the author's statement that every item is checked against the 【例】 holds only on the raw numbers. sq2 repeats the 例's x² = 9 after dividing through, as the table shows.

My notes and answers written before I looked at the keys are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3niji/notes.txt`.
