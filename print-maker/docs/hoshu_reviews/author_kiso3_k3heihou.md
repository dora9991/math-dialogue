Part k3heihou is written. `node tools/check.cjs --unit kiso3_k3heihou --seeds 30` ends 「✓ まちがいなし」 with no warnings.

**Not as the brief asked:** every sheet is 2 steps only, with no しあげ block. With a しあげ, sheets 2–5 ran to 2 pages, and sheet 1 and sheet 3 sat at 94–100% fill on one page.

Files touched, besides scratch files:
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_kiso3_k3heihou.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_kiso3_k3heihou.js`

**Generators** (all `kiso3` / `heihou`, level 1, `kind: 'block'`, not `fixed`; each has 2 fill-ins + 4 practice items)

| id | content |
|---|---|
| `kiso3_heihou_root` | 平方根を求める (±整数, ±√a) |
| `kiso3_heihou_val` | √a の値, −√a, ±√a (根号を使わずに表す) |
| `kiso3_heihou_sq` | (√a)², (−√a)², √(n²), √((−n)²) |
| `kiso3_heihou_cmp` | 平方根の大小 (n と √m, √a と √b, マイナスつき) |
| `kiso3_heihou_muldiv` | √a×√b, √a÷√b (答えは √c か整数) |
| `kiso3_heihou_simp` | √n → a√b |
| `kiso3_heihou_rat` | 分母の有理化 (a/√b, 約分あり, √a/√b) |
| `kiso3_heihou_addsub` | 同じ √ の加減, √ の中を直してから加減 |
| `kiso3_heihou_dist` | √a(√a±p), √a(√b±c), 簡単にするもの |
| `kiso3_heihou_form` | (√a+p)(√a+q), (√a±p)², (√a+p)(√a−p) |

**Sheets** (`hoshu_kiso3_heihou_<n>`, `subtitle: '基礎がため 中3・平方根'`; fill % is the last page of `check.cjs`)

| sheet | name | pages | fill |
|---|---|---|---|
| 1 | 平方根 ステップ①　平方根と √ の値 | 1 | 87–90% |
| 2 | ステップ②　根号をはずす・大小 | 1 | 87% |
| 3 | ステップ③　乗除と a√b | 1 | 89% |
| 4 | ステップ④　有理化と加減 | 1 | 94% |
| 5 | ステップ⑤　分配法則と乗法公式 | 1 | 94% |

The answer view is also 1 page for every sheet. I looked at the question-view images of all 5 sheets and the answer view of sheet 2. The question-view images of sheets 1, 4 and 5 were from before the last `sp` changes.

I did not write any しあげ generators or set `units`. I did not dump the borrowed heihou generators with `--seeds 40`. `heihou_meaning` can draw fractions and heihou_compare/heihou_simplify draw forms the steps do not teach, so borrowing was not an option anyway.

**Re-solving:** I read dumps of all 10 generators at 2–3 seeds each, about 100 instances. I solved them by hand and checked each 解説 line and the last line against `a`. I found no wrong answers. Bugs I fixed on the way: a rational term cancelling to 0 in the 乗法公式, a fill-in box with answer 1, a mirror pair √7/√5 and √5/√7 in one block, and the same radicand repeating through a block. The generators have no numeric `chkEq` inside `gen`; the checking above was by reading, not by script.

**Not sure**
- Boxes inside a root, as in `√□`, draw a box taller than the overline. It is readable but not neat; it is used in sq, cmp, muldiv and dist fill-ins.
- Several steps have little variety per seed. The root and val pools are small, and in simp the two T4 items (f2 and p4) come from one pool of 6 numbers.
- Step 3 (sq) puts four forms in one step; I judged this acceptable.
- Step 4 (cmp) fill-in 2 teaches the negative case in one go. It may be too big for the weakest students.
- Step 10 (form) has three formulas in the ポイント plus a three-line 例. The 例 shows the mixed-sign (x+a)(x+b) form, and the 例 and ポイント are dense.
- Step 6's 注意 note, 「いちばん大きい平方数で分ける」, appears only when a smaller square factor exists; I read it but did not review its wording closely.
- Multiplication and division with coefficients (e.g. 3√2×2√5) are not covered. The reverse direction (a√b → √(…)) is not covered either.
- √a with a decimal or fraction radicand is not covered.
- Sheet 4's 解説 for the rationalize fill-in 2 hides the multiplier step; that step is printed, only the reduction is boxed.
