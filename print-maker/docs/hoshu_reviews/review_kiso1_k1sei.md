1 generator family reviewed, no wrong answers. 10 generators seen / 120 instances solved by hand (2 seeds × 6 items × 10, all matched the key) / 1,800 instances checked mechanically (30 seeds × 6 items per generator; answers, and every chain in a fill-in with the box contents put in) / **0 WRONG answers**. I read every 解説 line for the 2 seeds: all are true and all reach the answer.

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING (real, recurring) | kiso1_sei_order item (2) | 31337, 1002, 1004 (15 of 30 seeds) | The fill-in is always `a−\ana=\ana`. Half the time the box must hold a negative number, so the student writes `7 − −18` («$7-3\times(-6)=7-\ana$», key «順に $-18$，$25$»). The 解説 then writes `7-(-18)`, which is not what the box shows. The same happens for `a−b÷c` (seed 1004: «$3-8\div(-2)=3-\ana$», key `−4`). | When b×c (or b÷c) is negative, print `a-(\ana)=a+\ana=\ana` (3 boxes, key 「順に −18，18，25」). This is exactly the "turn subtraction into addition" line the step should teach. When it is positive, keep `a−\ana`. |
| LEVEL | hoshu_kiso1_sei_5 しあげ (2),(4) | sheet default and answer view | It uses `sei_mixed1` (標準), not a basic problem. Examples: «$(-2-4)\div 2+(-8)\times(-4)$», «$(-3-(-7))\div 4+7\times(-2)$», «$(5-5)\div(-4)+(-6)\times 8$». These have nested brackets, 4 operations and 0÷negative, a big jump from the one-operation-plus-one-term step items. | Replace them with a basic order problem from the normal unit (2 operations, at most one bracket), or put a `kiso1_sei_order` item there. |
| SCOPE | hoshu_kiso1_sei_2 しあげ (3) | sheet default | «$1.2\ \square\ -0.5$»: decimals never appear in the steps (integers only). | Limit the しあげ pick to integers, or use another `sei_compare` variant. |
| LAYOUT/WORDING | hoshu_kiso1_sei_2 | sheet default | The しあげ repeats the steps word for word: ⑬ «絶対値が 6 である数をすべて答えなさい» = ② «絶対値が 6 の数は □ と □»; ⑯ «−8 の絶対値» = ① «−8 の絶対値は □». | Exclude values already used on the sheet, or reseed. |
| WORDING | kiso1_sei_paren | all | The answer key writes «$+3$», «$+5$», «$+12$», but the step's own 【例】 prints «$=4$». So notation is inconsistent within the step. | Print unsigned positive answers in paren (and in the しあげ of sheet 3) and accept both forms. Details under "Sign notation" below. |
| WORDING | kiso1_sei_paren | all | The 【例】 «$(-3)-(-5)+(+2)=-3+5+2=4$» skips the grouping step the ポイント names («正の数どうし，負の数どうしをまとめる»), which every 解説 uses. | Make the 例 `=-3+5+2=7-3=4` (or `=(5+2)+(-3)=4`). Shorten the ポイント to two lines: 「かっこをはずす：+(−3)→−3，−(−3)→+3」「正の数・負の数をそれぞれまとめて計算する」. |
| WORDING (minor) | kiso1_sei_paren fill-in (1)/(2) | all | Key «順に $-6-6+1$，$-11$» is correct and in box order. It is hard to grade only because the wide box holds an expression. | Optional: key 「順に（$-6-6+1$），$-11$」 or 「−6−6+1 と書けていれば可」. Not a real defect. |
| LEVEL (minor) | kiso1_sei_order practice | 1003, 1007, 1011, … (16 of 120 items) | Some items have no negative number at all: «$(9+8)\times 2$», «$5\times 5+8$», «$3\times 2+4$». These are elementary-school sums. | Make sure each practice item has at least one negative number. |
| WORDING (minor) | kiso1_sei_abs (2) | all | The key «順に $-3$，$3$» fixes an order the question does not ask for, so «3 と −3» could be marked wrong. Item (6) says «答えなさい» while the heading says «答えましょう». | Key 「$-3$，$3$（順不同）」; write (6) as 「…をすべて答えましょう」. |
| WORDING (minor) | kiso1_sei_power (2) | 4 of 30 seeds | The fill-in «$-3^{2}=-(3\times 3)=\ana$» is the 【例】 copied exactly. | Exclude base 3 / exponent 2 from fill-in (2). |

**The author's open points:**
- **Sheet order:** yes, a real problem, but small. Textbooks teach 絶対値・大小 before 加法, and the add_diff ポイント relies on «絶対値の大きいほう». Fix: swap sheets 1 and 2 (abs/compare becomes ステップ①).
- **paren ポイント:** dense. See the paren rows above.
- **Sign notation:**
  - Consistent within add_same, add_diff, sub, mul, div and power (all use «+10», «+4»), and within order (unsigned answers matching «=−7»).
  - Inconsistent only in paren.
  - Textbooks (東京書籍, 啓林館) keep «+» in the 加法・減法 and first 乗除 sections. They drop it once 「正の符号 + は省略できる」 is taught, which happens in the 項 / かっこのない式 section.
  - So paren, and everything after it (power, order), should print unsigned answers, and +9 / 9 should both be accepted.
- **order, positive product:** «$9-(-2)\times(-6)=9-12=-3$» needs no "turn into addition" line, because by this point 9−12 is ordinary 項 notation. Not a problem. The box after a minus sign *is* a problem (first table row).
- **No number line:** a real weakness for weak students in abs and compare. «右に 1 つ，左に 1 つ» and «0 からの距離» are hard to picture without one. Fix: add a small −10…10 number line to both ポイント boxes, marking −5 and 5 with distance-5 arrows, and −5 left of −3.

**Sheets:** all 5 fit on one page (question view), with nothing clipped or overlapping and the boxes aligned. The sheet 5 answer view runs to 3 pages, mostly empty, but that is only the answer view. The 8 mm work space under the 2-step order and しあげ items is tight but usable. Sheet 3's しあげ is only 2-term subtraction (`sei_sub`), so it never practises its second step, the かっこをはずして 3-term problems. Use a basic 加減混合 problem for 2 of the 4 slots. Sheets 1, 3 and 4 could be handed out as they are. Sheets 2 and 5 need the しあげ fixes above.

**Not checked:** I did not look at the answer view of sheets 1–4, only sheet 5. I did not check the しあげ pools of the normal unit (`sei_add`, `sei_compare`, `sei_mixed1`, …) beyond the instances printed on the sheets. I did not judge how the number line would look, since no figure exists.

Everything is in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1sei/`: my hand answers are in `my_answers.md`, the scripts are `check.py` and `stats.py`, and the sheet images are `s1.png`–`s5.png` and `s5x.png`.
