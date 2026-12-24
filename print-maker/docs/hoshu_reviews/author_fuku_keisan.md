I wrote 8 step generators and 4 one-page sheets for `fuku_keisan`, and `check.cjs` ends with 「✓ まちがいなし」. I did not re-solve instances with a Python exact-decimal script, so the independent re-solving was done by hand and through the checks inside `gen`.

Files:
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_fuku_keisan.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_fuku_keisan.js`

All 8 generators are `kind: 'block'`, level 1, `grid: 2`, not `fixed`. Each has 2 fill-in items and 4 practice items. I ran `check.cjs` from `/home/user/math-dialogue`, since `tools/` lives under `print-maker/` and the shell is not allowed to `cd`.

| id | what it teaches |
|---|---|
| `fuku_keisan_amari` | 2-digit ÷ 1-digit with a remainder (3–9), found with the 九九 table |
| `fuku_keisan_kake` | 2-digit × 1-digit and 2-digit × 2-digit, split by place (the multiplier tens digit is 1–3) |
| `fuku_keisan_wari` | ÷ 1-digit with a 2-digit quotient, exact, split as 120+36 |
| `fuku_keisan_tashi` | decimal addition and subtraction with 1–2 places, padding with 0 (e.g. 3.4 → 3.40) |
| `fuku_keisan_idou` | ×10, ×100, ÷10, ÷100 by moving the decimal point, including zero-filling |
| `fuku_keisan_shosu` | one-place decimal × integer and ÷ integer, via the ×10 / ÷10 trick |
| `fuku_keisan_junjo` | order of operations: ×÷ before +−, brackets first |
| `fuku_keisan_gyaku` | solving □ in □+a=b, □−a=b, □×a=b, □÷a=b |

Sheets (sheet fill % is the last-page fill from `check.cjs`; the check reports 1 page each, 12 problems):

| sheet id | name | steps | fill |
|---|---|---|---|
| `hoshu_fuku_keisan_1` | 整数と小数の計算 ①　あまりのあるわり算とかけ算 | amari, kake | 82% |
| `hoshu_fuku_keisan_2` | 整数と小数の計算 ②　わり算と小数のたし算・ひき算 | wari, tashi | 89% |
| `hoshu_fuku_keisan_3` | 整数と小数の計算 ③　小数点の移動と小数のかけ算・わり算 | idou, shosu | 80% |
| `hoshu_fuku_keisan_4` | 整数と小数の計算 ④　計算の順序と□を求める計算 | junjo, gyaku | 79% |

Verification:
- **Self-checks in `gen`:** each step checks its answers against an independent calculation (`chkEq`, `chkOk`, exact fractions). Over the 200 seeds in `check.cjs` there are no errors or warnings, and no practice item equals a 例 or another item of its block.
- **Re-solved by hand:** about 40 printed instances across all 8 steps, from dumps of 2–4 seeds, with `e` read line by line. I found no mismatches.
- **Images viewed:**
  - question view of sheets 1–4;
  - answer view of sheets 1 and 3 (it prints on 2 pages, as expected);
  - not looked at: the answer view of sheets 2 and 4, and the question view of sheet 3 after the title and fill-in wording were shortened.
- **Edits after the first images:** I made practice spacing roomier (fill went from 72–78% to 79–89%), shortened the sheet titles to avoid wrapping, and changed the amari 例 and the idou fill-in wording.
- **`show.cjs presets`:** not run.

Not sure about:
- **Sheet 3 title:** I shortened it to 「整数と小数の計算 ③　小数点の移動など」 but did not re-view the image to confirm it no longer wraps. 「など」 is a compromise.
- **Fill %:** sheets 3 and 4 are at 79–80%, a bit below the 80–100% target, with some white space at the bottom.
- **Division wording (`wari`):** the 例 splits the number as 156 = 120 + 36 using the ポイント wording 「わる数の 10 倍，20 倍…の大きい部分」. A weak student may still not know where to split in the practice items; the 解説 spells out each split.
- **Compressed 九九 step:** the brief's 九九 item is covered only as the あまり step, not as a separate drill.
- **`gyaku` forms:** I only use □ in the first position (□+a, □−a, □×a, □÷a), not forms like a−□ or a÷□. The 例 shows only + and ×; − and ÷ appear in the fill-ins and the ポイント text.
- **Rule for ÷ in `shosu`:** the ÷ 例 uses a 1-place dividend with the same ×10 trick. Items like 0.6÷3=0.2 are allowed, with 2 or more digits before the point.
- **`tashi` fills:** both fill-ins use a 1-place and a 2-place number, and the answer boxes expect 4.60 / 7.30 style (trailing zero written) for the padded value.
- **9 skills in 8 steps:** I merged 2×1 and 2×2 multiplication into one step (the 例 shows both forms), and ×整数 with ÷整数 into one step, to keep to 8 steps.
- **Wording of the amari 例:** it now reads 「$23\div 4$ は，$4\times 5=20$，…」; I did not re-view the final rendering of this wording.
