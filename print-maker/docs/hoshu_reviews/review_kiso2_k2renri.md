# Review of kiso2_k2renri (基礎がため 中2・連立方程式)

The answer keys are right everywhere, but the word-problem step `kiso2_renri_word` has two templates that print a problem that is impossible or false, so it is not ready to hand out. The steps `both` and `dai1` also often repeat an item or reuse the 【例】's system.

**1. Counts.** I looked at all 10 generators.
- **By hand:** I solved 104 items (2 seeds × 10 generators, seeds 31337–31338) before reading the keys, plus about 30 items printed on the sheet images.
- **By script:** I checked 1,680 items: 30 seeds each (1000–1029), and 60 seeds for `word`. For each item the script solved the system with `fractions`, compared the answer key, filled the boxes with the key and checked every equation line of the boxes and the 解説 at the solution (about 20,400 lines). It also looked for repeated items and boxes right after a minus sign.
- **Wrong answers:** 0 wrong keys on items that can be solved. There are 2 WRONG templates in `kiso2_renri_word` (prices missing, and negative differences).

`check.cjs --unit kiso2_k2renri` ends with ✓ まちがいなし.

**2. Problems (most serious first)**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WRONG | word (1) | 31337, and all 24 of 24 入館 items in 60 seeds (e.g. s1000, s1007) | 「大人と 子どもが合わせて 9 人入館し，入館料の合計は 3600 円。」 The prices per person are never given, but the key is 「順に 9，600，300，3600」. The student cannot fill 「□x+□y=□」. The stray space after 「大人と」 shows where the price phrase was lost. | Restore it: 「大人 1 人 600 円，子ども 1 人 300 円で，…」 |
| WRONG | word (3) | 10 of 60: s1003, s1004, s1009, s1023, s1031, s1034, s1038, s1039, s1046 (negative difference), s1041 (zero) | 「大小 2 つの数があり，和が 20，差が -2 です。大きいほうの数を x…」, 「長いほうが短いほうより -2 cm 長くなりました」, 「父と子の年れいの和は 19 才，差は -3 才」 (father 8, child 11), 「差は 0 才」 | Draw so that x > y, with a difference of at least 1. |
| WRONG (not realistic) | word (3) 父と子 | 31338 and every 父と子 item | The sum is 10–28 才, so the father is a child: 「和は 16 才，差は 2 才」 gives 父 9 才・子 7 才; s1007 gives 父 7・子 3. | Use realistic ages (e.g. 父 38・子 10), or use 兄と弟 for small numbers. |
| AMBIGUOUS (repeat) | both | 31337 (1); 31338 (2), (5)/(6); 15 flags in 30 seeds (11 repeats inside the block, 4 equal to the 例) | (1) {3x+2y=13, 2x+3y=12} is the 例 with its rows swapped. The fill-ins come from only 6 systems ({2x+3y, 3x+2y} with right sides (7,8), (9,11), (12,13)), and the practice items draw from the same 6. (5) {2x+2y=8, 3x−3y=6} and (6) {2x+2y=8, −3x+3y=−6} are the same system. | Leave out the 例's right sides (12,13). Draw all 6 items together and reject repeats, comparing equations after dividing out common factors and fixing the sign, in any order. |
| AMBIGUOUS (repeat) | dai1 | 31337 (3)/(4) {y=2x, 3x+y=15} twice; 30 seeds: 7 repeats inside the block, 3 equal to the 例 {y=2x, x+y=9} (s1013, s1024, s1029) | The same system is printed twice, or the 例 is printed as an item. | Same repeat guard as above, and leave out the 例. |
| AMBIGUOUS (repeat, minor) | check / paren | check s1008 (3)=(4); paren s1018 (1)=(3) | Same system twice in one block. | Repeat guard. |
| WORDING (answer shown in 例) | frac (1) | 31338; 9 of 30 seeds | The top equation 「x/2+y/3=3」 is the 例's top equation, so the fill-in 「6，3，2，18」 can be copied from 「両辺に 6 をかける：3x+2y=18」. Fill-ins (1) and (2) also often share one fraction equation (31337: both x/3+y/2=3). | Leave out the 例's equation, and use a different top equation for each item. |
| WORDING | one (2), both (2) | every seed | The 解説 says 「y=2 を上の式に代入すると，x+3×2=10」, but the student only ever sees 「3x+9y=30」 as the top equation; the original x+3y=10 is never printed. | Print the original system first, or write 「もとの上の式 x+3y=10 に代入」. |
| LAYOUT | all 5 sheets | — | Each practice item (one full system to solve, 4–6 written lines) gets about 2 cm of space (余白 2–4 mm). Weak students cannot show their working. Sheets 1, 2 and 4 leave 10–14% of the page empty at the bottom. | Give the rows more space using that empty area, or use 3 practice items instead of 4 on the 6-item steps. |
| WORDING | word (4) | every seed | 「何を x，y とするかを決めて，式をつくりなさい。」 has no place to write what x and y are, and the story never says what is being asked, so the ポイント 「求めるものを x，y とおき」 has nothing to point at. | Add 「それぞれ 1 個の値段を求めます。」 and a line 「x：＿，y：＿」. |
| WORDING | word ポイント, word (3) 解説 | — | 「同じ大きさになる数量を 2 つ見つけて」 is unclear. The 解説 says 「求めるのは 2 つの数」 even for 父と子 and ひも. | 「等しい関係を 2 つ見つけて」; 「求めるのは父と子の年れい」. |
| WORDING (例 too thin) | check | — | The 例 shows only the case where both equations hold, but half of the items are ない. | Add to the ポイント: 「1 つでも成り立たなければ解ではない」. |
| WORDING | paren fill-in (2), dai2 fill-in | 31337 | The keys 「3x−3y=6」 and 「11x+3」 list no other accepted forms. The dai2 例 jumps from 「3x+4x−2=12」 straight to 「7x=14」, so it never shows the collected form (like 7x−2=12) that the box asks for. | Add 「（x−y=2 でもよい）」 and 「（2x+9x+3 でもよい）」, and add 「7x−2=12」 to the 例. |
| WORDING (minor) | frac, both, sub | — | frac: 「上の式に □ をかけると」 should say 両辺に. both: the ポイント 「係数を…そろえる」 should say 係数の絶対値, because items have −3x. sub: items such as 2x+3y=7 / 3x+3y=9 need 下−上, but the 例 only shows 上−下. | Small wording changes; add 「どちらからひいてもよい」 to sub. |
| LAYOUT (minor) | check fill-ins on sheet 1 | — | The text breaks badly: 「上の / 式」, 「（ある・ / ない）」. | Shorten to 「上の式：2×3+3×4=□」. |

**What is fine:** each 解説 names the letter it eliminates and why (「ここでは y を消す。y の係数が 2 と −2 で，たすと 0 になる」). In 1,320 instances of the solving steps, the eliminated letter really disappears every time. All solutions are integers. In the add, sub and one steps the values run from −6 to 6, with one negative value per seed. In both, dai2, paren and frac all values are positive and at most 12. No box sits right after a minus sign, and no box after × ever holds a negative number. Every word item gives exactly 2 equations, and the keys accept swapping the two equations and swapping x and y.

**3. Sheets.** All 5 sheets fit on 1 page (fill 86–99%). Nothing is clipped or overlapping, and the order follows teaching order. Problems:
- Writing space is far too small for solving systems (see table).
- The printed sheet 5 contains the broken 入館 item (⑤).
- Sheet 5 is the tightest (94–99%). Adding the prices adds a line of text there, so recheck the page fit after the fix.
- The answer view of sheet 5 came out as 3 pages, not 2 as the author says. That is harmless for a teacher's copy.
- On sheet 5's answer view, word items ⑥ and ⑧ both use えんぴつ/ノート, the same as the 例.

As is, I would not hand out sheet 5. The others would need more writing room.

**4. What I could not check.**
- I only looked at the answer view of sheet 5.
- I did not compare the wording with the real unit's notation (上の式/下の式 against ①②), because I did not dump `renri_kagen` or `renri_dainyu`.
- No しあげ was borrowed, so there was nothing to scope-check.
- I did not read the generator source, because nothing needed tracing back to it.

**5. Judgement**

*Steps*
- **check, add, sub, dai1, paren, frac:** small enough.
- **one:** small enough, because the fill-ins split it into "which equation, how many times" and then "add or subtract".
- **both:** small enough, but its fill-in pool is too small (see table).
- **dai2:** the biggest jump, since it adds brackets, multiplying into the brackets and a coefficient other than 1 all at once. The fill-ins carry it.
- **word:** small, but it only builds the equations. No step teaches solving a word problem and checking that the answer fits, which is what the real unit's basic word problem (`renri_word_price`) asks. Consider one fill-in that solves the system and checks the answer.

*Dropping しあげ and using 2 practice items:* acceptable.
- **check:** the skill is tiny.
- **word:** the brief allows 2–3 practice items.
- **paren, frac:** each practice item is a full solve.
- **しあげ:** level-1 originals do exist (`renri_check`, `renri_kagen`, `renri_dainyu`; I did not scope-check them), but they would not fit the page, and the `one` and `both` items already mix adding and subtracting.

The real constraint is writing room, not the item count. I would rather cut the 6-item steps to 3 practice items than re-split the steps. The 10-step split itself is fine.

*The author's doubts*
1. **Fewer practice items:** keep. Acceptable, as above.
2. **Little room for working:** change. This is the main usability problem, and there is free space at the bottom of sheets 1, 2 and 4.
3. **Tight pages:** keep, but recheck sheet 5 after the price text is added back.
4. **Fill-in layout wraps:** keep, but shorten the check fill-ins on sheet 1.
5. **Negative solutions:** keep. Negatives were taught in 中1. In 30 seeds they appear only in add, sub and one, not in dai2 or paren as the report says.
6. **Substitution 例 shows only y=…:** keep. Fill-in (2) of dai1 and dai2 shows the x=… form with boxes.
7. **Word-problem answer forms:** change. The accepted forms are fine, but the 入館 template has no prices, the sum/difference template prints negative differences, and item (4) has no place to write what x and y are.
8. **Check practice:** change, slightly. Add the "not a solution" case to the ポイント.
9. **Paren fill-in (2) equivalent forms:** change. List 「x−y=2 など同じ式でもよい」.

The author's statement 「All items in one block differ from each other and from the 【例】」 is false for both, dai1, check and paren.

My notes and the check script are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2renri/ (`notes.md`, `chk.py`).
