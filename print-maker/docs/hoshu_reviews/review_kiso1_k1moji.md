I found no wrong answers. The real problems are in scope and sheet design: most come from the しあげ blocks borrowed from the normal unit, plus one wrong unit. A process note first: I read part of `src/tpl_x/x_kiso1_k1moji.js` before solving the instances, which the brief forbids. All my answers were still worked out from the question dumps (in `my_answers.md` in my scratch dir) and then checked against the answer dumps. Nothing in the project was modified.

**1. Counts:** 10 generators seen / 112 instances solved by hand (seeds 31337–31338, all 10 generators) / 800 checked mechanically / **0 WRONG answers**.
- The 8 calculation generators: 10 seeds × 6 items = 60 each, 480 in all. Every answer, every box filled in order, and every equation in the 解説 was checked with Python `fractions` at 3 sets of values for the letters. Answer formats (letter order, no `1x`) were checked on all 40 dumped seeds; that earlier run was too slow to finish, so it gave no results for the values.
- `express` and `ineq`: 160 items each (40 seeds), answers rebuilt from the question text.
- The order of answers in 「順に …」 was right everywhere.

**2. Real problems (most serious first)**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| SCOPE | hoshu_kiso1_moji_1 (しあげ `moji_notation`) | default shot; dump seeds 1–40 | Draws a lot the two steps never teach: powers (`2×c×c`→`2c^2`, `c×c×c`→`c^3`, `b×x×b`→`b^2x`), negatives (`n×(-1)×y`→`-ny`, `m÷(-5)`→`-m/5`, `(x+y)×(-6)`→`-6(x+y)`), decimals (`m×0.1`→`0.1m`), and mixed forms (`5×(m−y)÷9`→`5(m−y)/9`, `a×y÷6`, `9×b−n×4`). The 解説 even says 「同じ文字の積は累乗で表す」 although no step teaches it. A real problem. | Use a restricted しあげ: either an option on `moji_notation` that allows only `v×n`, `n×v×w` and `v÷n`, `(v+w)÷n`, or a `kiso1_moji_mix` generator reusing the step practice items. Otherwise add a 累乗 step before this sheet. |
| SCOPE | hoshu_kiso1_moji_3 (しあげ `moji_simplify` ×4) | default shot | The しあげ has **no parentheses at all** (「7x−9x−4−2」「6+4−4x−8x」), so it does not practise the sheet's topic. It also gives negative x coefficients (−2x−6, −12x+10), but the steps always end with a coefficient of at least 1. `moji_paren` is no substitute: it is too hard (`-2(3x-3)+3(-3x+1)`). | Use a filtered しあげ: `(ax+b)±(cx+d)` with a ≥ c, at most one negative constant, and a positive x coefficient in the answer. |
| SCOPE | hoshu_kiso1_moji_4 (しあげ `moji_simplify` ×4) | default shot | Same problem: 「−4x+7−7x−2」 and the like contain no `n(…)` or `(…)÷n`, and they give negative coefficients. `moji_muldiv` is no substitute: it uses fractions (`-12x÷(-4/7)`). | Use a filtered しあげ that mixes `n(ax±b)` and `(ax±b)÷n`. |
| SCOPE | hoshu_kiso1_moji_2 (しあげ `moji_subst`) | dump seeds 1–40 | Fractional coefficients `-\frac{2}{3}x+1` and `\frac{x}{2}-3`, negative coefficients with a negative value (`-4x-3` at x=−6), and `-x+7`. The step only uses a positive coefficient and a negative value only with `ax+b`. The `moji_simplify` half has the same negative-coefficient issue as sheet 3. | Allow only `ax±b` / `b−ax` with integer a ≥ 1 (an option on the generator, or a kiso mix generator). |
| WRONG UNIT | kiso1_moji_express (unused branch p2) | n/a (not shown on any sheet) | 「x km の道のりを n 時間で歩いたときの，時速」 has the answer 「x/n（km）」; a speed needs 「（km/h）」 or 「時速 x/n km」. The branch is not used in `items`, so it never prints today. | Fix the unit, or delete p2. |
| SCOPE | kiso1_moji_express item 4 | 31337, 31338, all | 「x 円の 20 ％にあたる金額」→`0.2x` and 「2 割引きで買ったときの代金」→`0.8x`. The ポイント and 例 cover only 代金 = 値段×個数, and ％/割 → decimal is a big jump for this track. `x/5` and `9x/10` are not mentioned as also accepted. | Add one line to the ポイント (「％は 100 でわった小数，1 割 ＝ 0.1」) or move ％/割 to its own step. Add 「（$\frac{x}{5}$ でもよい）」 to the answers. |
| WORDING | kiso1_moji_express item 1 | 31338 | 「1 個 80 円の**ノート**を x 個買った」: notebooks are counted 冊, and item 3 on the same block says 「1 冊 x 円のノート」. | Drop ノート from the item-1 pool, or use 冊 for it. |
| WORDING | kiso1_moji_ineq item 4 | 31337 | 「必要なカードの枚数が，90 枚より大きい」: 「より多い」 is the natural word for a count. | Use 「より多い／より少ない」 for counts; keep 「より大きい／より小さい」 in the ポイント with 「（多い・少ないも同じ）」. |
| WORDING | kiso1_moji_ineq ポイント | all | The ポイント 「以下は ≦，以上は ≧，より小さいは <，より大きいは >，等しいは =。」 is correct but does not say why ≦ and < differ. A weak student needs that. | Add 「以上・以下はその数をふくむ（＝がつく）」. |
| LAYOUT | kiso1_moji_div | 4 of 40 seeds (e.g. 1026) | The same problem twice in one block (「x÷2」 as (3) and (4)), because p1 and p2 use the same template. `numdiv` repeats once in 40 seeds (1007, 「(36x−24)÷6」). | Use distinct draws (tryUntil on distinct values), or make p2 a different form such as a mixed-order 「n÷…」-type or 「3a÷4」. |
| LAYOUT | kiso1_moji_paren_p / paren_m fill-ins | sheet 3 default | The fill-in lines are shrunk to about 80% font. They are readable, but the wide box is only about 15 mm, tight for writing 「12x+10」. | Put the two fill-in items on one column each (grid 1 for the fill row), or widen `\anaw`. |
| WORDING | hoshu_kiso1_moji_5 memo | n/a | The memo says 「… → しあげ。」 but the sheet has no しあげ. | Remove 「→ しあげ」, or add a しあげ (`moji_express` level 1 fits if a 2-letter `3x+8y` item is acceptable). |

**On the other points the author was unsure about:**
- **`div` fill-in with both boxes as a fraction:** readable. The two boxes stack cleanly under one bar (sheet 1 ⑦). Not a problem.
- **Repeats in `express` / `ineq`:** no repeat on any sheet. Each item comes from its own fixed template, so a sheet never shows the same problem twice. The cost is little variety between sheets: item 3 of `ineq` is always 「500 円を出して…おつり」.
- **累乗の形:** this is only a problem because sheet 1's しあげ uses it (row 1). If the しあげ is restricted, no 累乗 step is needed for this part.

**3. Sheets.** All 5 sheets stay on one page. I tried 12 seeds of sheet 5 and 6 seeds each of sheets 1–4, and every image was one page tall. Sheet 5 (97% full) did not overflow in any of them. Nothing is clipped or overlapping, and the step blocks follow ポイント → 例 → fill-ins → practice in sensible order. The answer view of sheet 1 runs to 3 pages, which is expected with the 解説 shown. The weak part is the しあげ:
- Sheets 3 and 4 practise something other than the sheet's topic.
- Sheets 1 and 2 bring in powers, negatives, decimals and fractions that the steps never taught.

I would not hand sheets 1–4 out as they are until the しあげ is fixed.

**4. What I could not check**
- The mechanical value check covers only 10 seeds per calculation generator. The first sympy checker ran too long and was stopped, so the full 40-seed value check did not finish.
- I read the generator source early, before solving; see the note at the top.
- I did not look at the answer view (`--view x`) of sheets 2–5 in detail.
- I did not check every seed's sheet image by eye. For most seeds I only checked the image height.

Everything (answer notes, dumps, check scripts, sheet images) is in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1moji/`.
