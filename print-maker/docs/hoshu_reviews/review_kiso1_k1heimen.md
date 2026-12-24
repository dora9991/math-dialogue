I found no wrong answers in `k1heimen`. The real problems are figures: the おうぎ形 figures can't be read on paper, the arc symbol in one answer box runs over the box edge, and the O label on the circle figures sits on the circle line.

# Review report: kiso1 / k1heimen (中1・平面図形, Track K)

**1. Summary.** 8 of 8 generators seen; 76 instances solved by hand (seeds 31337 and 31338, all items); 1140 instances checked by script (30 seeds per generator: 120–180 items each, see below); **0 WRONG answers**. `check.cjs --unit kiso1_k1heimen` ends ✓ まちがいなし.
- What the script checked: circum and area (radius vs diameter, π form, units), sector_arc and sector_area (formula, whole-number π, figure agrees with the text), line (picture type vs answer, ray start point vs letter order, end dots), symbol, angle (fill-in vs the last 解説 line), term.
- Figures looked at: line 16, angle 12, term 8, sector 10, in both question and answer views, plus all 4 sheets.

**2. Problems**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| FIGURE | sector_arc, sector_area | all (31337, 1003, sheet 4) | The figures are tiny. Labels such as 「8cm」「270°」「O」「A」「B」 come out about 1 mm high on B5, so they can't be read in print. A 6 cm sector is only about 7 mm across. On the fill-in items the figure is the only place the radius is shown in words. | Keep the label font size fixed when the figure is scaled, or draw the figure at about twice its size. Sheet 4 can take it if the figure sits beside the text. Drop the unused A and B labels. |
| FIGURE | symbol | 31337 (5) and sheet 1 ⑨, answer view | The answer 「$\arc{EF}$」: the ⌒ is drawn on top of the answer box's top border. | Add top padding inside the answer box (or a higher line box) for `\arc`. |
| WORDING | symbol, term | all | The 【ポイント】 says 「文字の上に ⌒ をのせて表す」, but the 【例】 「弧 AB は ⌒AB」, the term 例 「⌒AB は弧 AB」 and the 解説 「⌒EF と書く（⌒ は文字の上にのせる）」 all put ⌒ *beside* the letters. A weak student will copy what the example shows. | Use a real over-arc in the 例 and 解説 (fix the clipping by padding), or say 「例：AB の上に⌒」 and show it once properly. |
| FIGURE | term | 31338 (1), sheet 2 ⑤, 31337 (1) | The label 「O」 touches or sits on the circle line. The circles are small (about 14 mm across). In 31337 (2) the chord EF passes close to O, so it looks almost like a diameter. | Put the O label on the side away from the circle and the chord. Enlarge the circle a little. Keep chords away from the centre. |
| WORDING | term | all | All 4 items copy the 【ポイント】: (2) and (4) repeat the same definition sentence, and (4) is answered by the text of (2) or (1). 中心角 never appears in a figure, and no item asks for a name from the figure alone. | Make (4) 「図の太い部分の名前を答えなさい」 with the figure only, and add a sector figure with the 中心角 marked. |
| WORDING | angle | sheet 2 (③ 「∠AOB の頂点は」) | The question is the same as the 【例】 「∠AOB の頂点は O」, so the answer is printed on the sheet. | Leave AOB out of the letter sets for (3). |
| WORDING | angle, line | all | The answer key gives only one order. 「∠POR」 could also be ∠ROP, and 「直線 MN／線分 EF」 could also be NM／FE. A teacher marking needs this. Only 半直線 has a fixed order. | Add 「（∠ROP でもよい）」 and 「（直線 NM でもよい）」 to the answer or the 解説. |
| WORDING | line | all | Arrowheads are used to mean 「かぎりなくのびる」, but neither the 【ポイント】 nor the 【例】 says so, and the 例 has no picture at all. | Add 「矢印は，その向きにかぎりなくのびることを表す」 or small pictures in the 例. |
| WORDING | sheets 2, 4 | – | The memos promise content that isn't there. Sheet 2 says 「角の記号 ∠ と角の大きさ」, but no item asks about an angle's size. Sheet 4 says 「→ しあげ」, but sheet 4 has no しあげ block. | Fix the memos, or add the blocks. |
| FIGURE (minor) | angle | 31338 (1), 1000 (1) | Two of the rays are about 20–30° apart and short. They can be read, but it is tight for weak students. | Make the smallest gap between rays at least 35°. |

What checked out:
- **line:** the picture agreed with the answer in every case, both by eye and in all 120 items by script. For 半直線 the dotted start point is always the first letter, and 線分 always has dots at both ends.
- **angle:** the marked angle agrees with the letters on all 12 figures, including one marked angle that spans the middle ray (seed 1000, (2) ∠AOC).
- **circum / area:** radius and diameter are handled correctly, there are no odd diameters, and units are right. 「順に」 answers follow the order of the boxes, and no box gives away the answer of another box.
- **sector_arc / sector_area:** all answers are whole numbers times π, and the figure's angle and radius agree with the text in all 120 fill-in items. The angles used are only 60, 90, 120, 180 and 270.

**3. Sheets.** All 4 sheets are 1 page in the question view. The answer views run to 2 pages on sheets 1, 2 and 4, which is fine for a key. The order is a sensible ladder for a weak student: names and symbols → ∠ and circle words → 円周 and 円の面積 → おうぎ形. Each block goes fill-in first, then practice, in small steps. There is enough writing space.
- Sheet 4 can't be handed out as is because its figures can't be read.
- Sheet 3 (79 % full, no figures) would be better with one circle sketch with r and d marked.
- Sheets 1 and 2 are usable once the ⌒ and O-label fixes are made.

The missing 図形の移動 and 作図 are a real gap: both are core 中1 content and come up often on basic tests. I would add two steps:
- 「移動の名前（平行・回転・対称）」: name the move from a figure.
- 「垂直二等分線の作図」: fill in the steps of the construction, then draw it on a printed segment.

**4. What I could not check.**
- **Sheet keys against sheet questions:** `show.cjs shot <sheet>` draws new content every time and ignores `--seed`. With `--seed 5`, the question view and the answer view of sheet 2 showed different problems. So I could not use the tool to confirm that a sheet's answer key matches its own question page. I assume the app makes both views from one document, but I have not verified it.
- **The author's unused code:** I did not read the generator source, because I found no wrong answers to trace.

**5. Judgement on the author's points**
- **Arc in the 例 box / clipping:** change. The plain 「⌒AB」 contradicts the 【ポイント】, and `\arc` in the answer box still runs over the box border. Fix it with padding, not by switching to plain text.
- **Figure size:** change. Angle and line figures are fine. Term circles are borderline. The sector figures can't be read and must be enlarged, or their labels kept at full size.
- **Fill % (96 %):** keep. It doesn't matter.
- **O label overlap in term:** change. I saw it on 3 of the term figures I looked at.
- **Unused code (`nameQ`, `addQ`, `prac`):** keep. It doesn't show on the sheets; clean it up later.
- **Ray figures:** resolved. All 120 line items checked by script and 16 by eye agree with the answer, and the start point always comes first.
- **Dropped 移動 and 作図 steps, 8 steps instead of 10:** change. This is a real gap for the track; add the two steps above.

My notes and check script are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1heimen/ (notes.md, check.py), together with the screenshots.
