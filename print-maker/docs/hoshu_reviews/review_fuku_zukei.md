# Review of `fuku_zukei` (Track K, 小学校の復習 図形: 面積・体積・角)

## 1. Summary
I looked at all 8 generators and found **0 wrong answers**. I solved about 170 items by hand: both seeds 31337 and 31338 of every step (the 31338 figure items only in the dump), plus all 12 items of each sheet in both views. A script checked 1,920 more items (40 seeds × 6 items × 8 steps, seeds 1–40):
- **Text items:** the answer recomputed from the text.
- **Polygon figures:** side lengths and angles taken from the drawing coordinates, compared with the answer.
- **Crossing-line figures:** the angle between the drawn lines, compared with the answer.
- **Everything:** the last 解説 line equals the answer; no answer has more than 2 decimals.

All of these passed. `check.cjs --unit fuku_zukei` ends with 「✓ まちがいなし」 (sheets 89–93 / 92–96 / 91–94 / 93–99 %).

## 2. Problems
| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| AMBIGUOUS | menseki_heiko (5), menseki_daikei (4)(6) | all seeds | The practice items do not name the shape: 「底辺 5 cm，高さ 3 cm」, 「対角線 10 cm と 6 cm」. On sheet 1 the same wording means a triangle in block 2. In the default shot, ⑤ 「底辺 7 cm，高さ 4 cm」 (parallelogram, 28 cm²) sits on the same page as ⑨, a triangle with 底辺 7, 高さ 4 (14 cm²). | Name the shape, as the 【例】 does: 「底辺 7 cm，高さ 4 cm の平行四辺形」, 「対角線が 10 cm と 6 cm のひし形」, 「…の台形」. |
| FIGURE | kaku_taicho (3) | 31337; sheet 4 ⑨ | The given angle has no arc of its own, and its label 「40°」 sits outside the drawing, past the ends of both segments. Its arc and the arc for x have the same radius, so they read as one semicircle marked x that crosses a line. A weak student cannot tell which angle is 40°. The figure is also very small. | Lengthen the lines. Put the 40° label inside its own wedge, with a smaller separate arc. Draw x's arc only in its own wedge. |
| WORDING (repeat) | kaku_taicho | 24 of seeds 1–40, e.g. 2, 3, 6, 11, 31337 | The same 「180 − a」 computation appears twice in one block. Items (1), (3), (5) and (6) all draw from only 7 values. Seed 2: (3) figure x+80=180 and (5) 「一直線上の 2 つの角 $x$ と $80^\circ$」. Seed 31337: (5) 「$x$ と $110^\circ$」 and (6) 「$110^\circ$ のとなりの角 $x$」, both 70°. | Draw the four supplement values together without replacement, or widen the pool (30°–150° in 10° steps, without 70° and 90°). |
| WORDING (= 【例】) | taiseki | 1, 2, 7, 22, 27, 29 | Six of the 40 seeds repeat the 【例】 box 3×5×4 = 60 cm³ in another order. Seed 1 (6): 「縦 3 cm，横 4 cm 高さ 5 cm」. Seeds 2, 27, 29: item (1) is a figure 4×5×3. The author's exclusion list does not cover this box. | Exclude the dimension set {3, 4, 5} in any order, and cube 4, from all items. |
| FIGURE | menseki_daikei (1)/(3) | sheet 2 answer-view shot | In a narrow trapezoid (上底 3, 下底 6, 高さ 6) the height label 「6 cm」 runs across the slanted right side. | Put the height label on the open side of the dashed line, or outside the shape, when the trapezoid is narrow. |
| LAYOUT | en_enshu, en_menseki practice items (sheets 2–3) | all | Practice items get 1 mm of space and fill-ins 0 mm. That leaves no room for 筆算 such as 81×3.14 = 254.34 or 18×3.14, and a weak 中学生 cannot do these in their head. | Give the circle blocks room for working (about 15 mm per item), or drop one practice item. If a calculator is allowed, add 「計算は余白で」 or 「電卓可」. |
| LAYOUT (answer view) | menseki_daikei; en_menseki radius items | sheet 2 x ①③⑤; sheet 3 x ①②⑤ | The one-line worked step is auto-shrunk to about half size and is hard to read: 「(3+6)×6÷2=9×6÷2=27　答えの単位は cm²」, 「9×9×3.14=81×3.14=254.34」. | Split it over two lines, as the diameter items already do, and move 「答えの単位は…」 to its own line. |
| WORDING (step size) | menseki_daikei (1) | all | The fill-in 「□×□÷2=□」 expects the sum 上底＋下底 in the first box. Only the answer key says so (「はじめの数は上底と下底の和」), and the 【例】 「$(4+8)\times 5\div 2=30$」 never writes out 12×5. | Use 「(□＋□)×□÷2＝□」 or 「□＋□＝□，□×□÷2＝□」. Write the 例 in full: 「(4+8)×5÷2＝12×5÷2＝60÷2＝30 cm²」. |
| FIGURE (minor) | kaku_sankaku (1)(3) | sheet 4 ③, ① | In ③ the labels 「74°」 and 「60°」 are stacked and almost touch, but 60° belongs to the bottom-left corner. In ① 「41°」 sits in the middle of the triangle, far from its corner. The answer only needs the sum, so it is unaffected. | Put each label nearer its own corner, and keep labels apart. |
| WORDING | kaku_taicho 【例】, (4) | all | The 【例】 「$x+70=180$ より …」 gives no situation; it does not say the two angles lie on a straight line. Item (4) 「$80^\circ$ の対頂角 $x$」 is just a copy of the given number, so the 【ポイント】 answers it. | Use 「一直線上の x と 70°：x＝180−70＝110」. Give (4) a figure, or replace it. |
| WORDING (key) | menseki_sankaku (2) | 31337 「順に 7，4，14」; sheet 1 x ⑧ 「順に 6，5，15」 | In a right triangle either leg can be the 底辺, but this key has no 順不同 note. The rhombus and cuboid keys do have one. | Add 「（はじめの 2 つは順不同）」. |
| WORDING (minor) | menseki_heiko | sheet 1 ③/⑥ | One block has the same product twice: a parallelogram 9×5 = 45 and a rectangle 縦 5 × 横 9 = 45. | Make the distinctness guard ignore the shape. |
| FIGURE (minor) | menseki_daikei (2) | all | The rhombus diagonal labels sit past the tips of the diagonals (「6 cm」 above, 「11 cm」 to the right), not along the dashed lines. | Put each label beside its own dashed diagonal. |
| WORDING (minor) | en_menseki 【例】 | all | The second example stops at the radius: 「直径 8 cm の円：半径は $8\div 2=4$ cm」. Unlike the circumference step, it never finishes the area. | Finish it: 「…4×4×3.14＝50.24 cm²」. |

All 4 figures I checked closely in the 【ポイント】 points you asked about were correct:
- **Scale:** proportions are true within about 3 %.
- **底辺 and 高さ:** the base is labelled, and the height is dashed with a right-angle mark at its foot.
- **Circles:** 直径 or 半径 in the text matches the line drawn, and every answer has at most 2 decimals.
- **Units:** cm² and cm³ are used correctly; m³ is never used.
- **Angles:** the drawn angles match the labels for all 120 triangle and quadrilateral figures and all 120 crossing-line figures.

## 3. Sheets
Each sheet is 1 page in the question view and 2 pages in the answer view. The order is sensible, and nothing is clipped or overlapping except the trapezoid label above.

Sheets 1–3 would go out as they are, apart from the missing working space for the 3.14 items.

**Sheet 4 (93–99 %)** fits on one page in both views and nothing overlaps. It is tight in two places:
- Fill-in ② (「□+□+□=□ / x=360−□=□」) is shrunk to smaller text and smaller boxes.
- The three-angle quadrilateral items have no room to work.

The crossing-line figure ⑨ is the worst element on the page.

## 4. Not checked
- The generator source, which I did not need because nothing mismatched.
- Figure-against-answer for circle and cuboid figures was checked by eye only, in 2 seeds plus the sheets. The script compared only the 解説 with the answer for those, because the figure data in the dump is cut off at 400 characters.
- The variety in the text items is low: the circle steps have 6 values per position and the cube has 5. I counted this but did not judge whether it matters.

## 5. Judgement

**Is each step small enough for a weak student?**
1. **長方形・平行四辺形:** Yes. Name the shape in the practice items.
2. **三角形:** Yes. The 「÷2」 and the intermediate 「40÷2」 are shown. Add 順不同 for right triangles.
3. **台形・ひし形:** The rhombus is fine. The trapezoid fill-in jumps one step, because the sum is hidden in the first box; split it.
4. **円周:** Yes. 「半径 6 → 直径 □」 is a good small step.
5. **円の面積:** The steps are fine, but the multiplication by 3.14 needs working space and a box for the intermediate 36×3.14. Also finish the 例.
6. **体積:** Yes. Remove the repeats of the 例.
7. **三角形・四角形の角:** Yes. 「x＝180−□＝□」 only uses x as a name for the unknown; it does not solve an equation, so it is within reach and still 小6 文字と式 style. A quadrilateral 例 would help.
8. **対頂角・一直線:** The step size is fine. Fix the 例's missing context, the repeated supplements, the item (3) figure, and the trivial item (4).

**The author's doubts:**
- **Sheets 2 and 3 answer views not re-checked; sheet 4 may spill onto a second page:** change. Both answer views are 2 pages as expected, but their worked lines shrink to unreadable size. Sheet 4 fits on 1 page, which `check.cjs` confirmed over 200 seeds, so that part can stay.
- **「対頂角 x=□°」 answer shown without °:** keep. The box is already followed by °, and the other fill-in keys are also bare numbers.
- **Trapezoid and rhombus figures checked in early seeds only:** change. A narrow trapezoid puts the height label across the slanted side, and the rhombus labels sit at the diagonal tips.
- **Hand-built cuboid and angle figures; labels said to be inside their angles; ⑨ tight:**
  - Keep the cuboids: they are true to scale and the labels are clear.
  - Change the angle figures. In step 8 item (3) the given angle's label is outside the drawing and its arc merges with x's, and on sheet 4 ③ two triangle labels nearly touch. So the claim that the labels are inside their angles does not hold for these.
- **Points show 0 on the sheets:** keep. The sheets are scored by 「できた数 ／ 12 問」, so points are not used.

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/fuku_zukei/:
- notes.md
- x.py
- check_out.txt
- s1.png, s2.png, s3.png, s4.png
- s1x.png, s2x.png, s3x.png, s4x.png
- crop_s2x.png, crop_s4.png
