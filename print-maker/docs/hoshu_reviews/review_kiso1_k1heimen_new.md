## Review: kiso1_k1heimen, steps `idou` and `sakuzu`, plus sheets 5 and 2

**1. Summary:** I looked at 2 generators. I solved 24 items by hand: 3 seeds × 4 items for each generator, all from the printed text and from figure coordinates measured on the images. I checked 480 more items with a script: 60 seeds × 4 items × 2 generators. **0 wrong answers.**

The script checks were these:
- **`idou`:** every figure's movement is worked out from the vertex coordinates. A translation has the same shift for all three vertices. A rotation keeps orientation and has a centre that is the same distance from each vertex and its image. A reflection reverses orientation, and its axis is the perpendicular bisector of AA′, BB′ and CC′. For each figure item I confirmed the movement matches the answer, the two triangles are congruent, the centre O is drawn as a dot, and the axis ℓ is drawn on the true axis. Rotation angles that occur: 90° (14 times), 180° (11) and 270° (15).
- **`sakuzu`:** in the answer figure, the arcs are centred at the two end points, all have the same radius, and the radius is more than half the segment. The red line passes through both intersection points. Every seed passed.

Every figure shows the movement its answer names. Each item has exactly one right answer: the two text items always use two different movements, and so do the two figure items.

**2. Problems found**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING (repeats the example) | kiso1_heimen_idou | 31338, 31339 and 40 of 60 seeds | The text item 「△ABC を，直線 ℓ を折り目にして，折り返した。この移動は □ 移動。」 is almost the same as the 【例】 「△ABC を直線 ℓ で折り返して … → 対称移動」. The other text items are answered by matching a keyword in the ポイント (「回転移動（点 O を中心に回す）」). | Use only 平行 and 回転 for the two text items, because 対称 is already the 例, and keep all three movements for the figure items. Or change the figure (四角形 ABCD) and the wording. |
| WORDING (repeats the example) | kiso1_heimen_sakuzu | 31337 (8 of 60 seeds use 線分 AB) | Item (1) 「線分 $AB$ の垂直二等分線。① 点 □，□ を中心として，□ 半径の円をかく。② 2 つの □ を通る直線をひく。」 is the 【例】 word for word. In the other seeds it is the 例 with the letters changed. | Take AB out of the letter pool. Better: ask for the order of the steps (ア／イ), or for the letters only, so the student is not just copying the box above. |
| WORDING (answered by the ポイント) | kiso1_heimen_sakuzu | all seeds | Item (2) 「線分の □（まん中の点）を通り，線分と □ に交わる直線」 can be copied from the ポイント 「線分の中点（まん中の点）を通り，線分に垂直な直線」. | Ask something the student can check instead, e.g. 「垂直二等分線と EF の交点を M とすると EM＝□M，交わる角は □°」. |
| SCOPE (rule missing from 例) | kiso1_heimen_sakuzu | all seeds | The drawing items (3) and (4) need the rule 「半径は線分の半分より長くする」, but it appears only in the 解説. The question page (ポイント and 例) never says it, so a weak student can choose a radius that is too small and get no intersection. | Add 「（線分の半分より長い半径）」 to the 例. |
| FIGURE (segment too short) | kiso1_heimen_sakuzu | all seeds | The segment is always 5 units at u = 16–17, which is about 21–22 mm on A4. That is small for a weak student using a compass. The cell has about 85 × 55 mm of free space. | Make the segment about 4 cm long. |
| FIGURE (crowded labels) | kiso1_heimen_idou | 31338 (3), 31339 (4), 1315 (4), sheet-5 instance item (4) | When the two triangles are close (gap of about 8 mm), labels of different triangles sit next to each other in the gap: 「B」 and 「A′」 stacked under the arrow, or 「A′」 right beside the side CA of the original triangle. A student can easily read a label as belonging to the wrong triangle. | Make the shift or rotation distance larger, or place the labels on the outer side of each triangle. |
| FIGURE (figure too small) | kiso1_heimen_idou | 1021 (4) | The 180° rotation figure is very small (about 36 mm wide). The labels O, A and A′ are bunched around the centre, and the cell has plenty of empty space. | Make this figure larger. |
| WORDING (answer key) | kiso1_heimen_sakuzu | all seeds | The key 「順に A，B，等しい，交点」 does not say the two letters may be in either order or name other accepted words. Item (2) accepts only 垂直. | Add 「（A，B は順不同／同じ でもよい）」 and 「（直角 でもよい）」. |
| WORDING (definition) | kiso1_heimen_idou | all seeds | The ポイント says 「形を変えずに動かすこと」. 中1 textbooks say 「形と大きさを変えずに」. | Change it to 「形も大きさも変えずに」. |
| WORDING (answer key) | kiso1_heimen_idou | 1021 and other 180° seeds | A 180° rotation is called 点対称移動 in textbooks. The key accepts only 回転. | Add 「（180° の回転移動は点対称移動ともいう）」 to the 解説. |
| WORDING (minor) | kiso1_heimen_idou | all seeds | The ポイント writes $O$ and $\ell$ in the math font, while the 例 and the items use plain O and ℓ, so the two look different. The 平行 解説 argues from what is missing (「点 O も直線 ℓ もなく」) rather than from the movement itself. | Use one font. For 平行, say 「どの頂点も同じ向きに同じ長さだけずれている」. |

The terms used are correct as in 中1 textbooks: 平行移動・回転移動・対称移動・回転の中心・対称の軸. 「回転の中心」 appears only in the 解説, which is acceptable. The construction steps are in the right order and are correct. The answer figure shows the usual arc marks and the red line, and with 「垂直二等分線（図の赤い直線）」 as the key a teacher can mark the drawing items.

**3. Sheets**
- **`hoshu_kiso1_heimen_5`:** one page in the question view (95–98% full), two pages in the answer view. Nothing is clipped or overlapping. There is good writing and compass space, and the memo describes the sheet correctly. The only weak points are the crowded labels in the translation figure and the short segments listed above. One point on order: in most 中1 textbooks 移動 and 作図 come before おうぎ形, and here they are step ⑤, after おうぎ形 in step ④. Worth a thought, but it is not an error.
- **`hoshu_kiso1_heimen_2`:** one page in the seed I viewed, with about 9 mm left above the page number. The answer view is two pages, which is normal. Nothing is cramped or overlapping. It renders in a different style from sheet 5: no black 1/2 step badges, and the items are numbered ①–⑧ straight through. That may be the app compressing the layout to make it fit; I did not find the cause. At 98–100% fill there is no safety margin. A different font or browser print engine on the teacher's machine could push the last row onto a second page. I suggest freeing about 1 cm, for example from the blank space under the circle figures of items ⑤ and ⑥.

**4. What I could not check**
- Real printing (a browser's print dialog and printer). Fill and page count come from `check.cjs` (200 seeds per problem) and from one random seed per sheet view.
- Whether the arc pieces in the answer figure actually pass over the intersection points. I checked this by hand for one seed only; the script checked arc centres, radius and the line for all seeds.
- I did not write my `sakuzu` fill-in answers into the note file before viewing the answer image (I worked them out first but viewed both shots together). The `idou` answers were written down first.
- I did not look for where the different layout of sheet 2 comes from.

My notes and scripts are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1heimen_new/ (`notes.md`, `gen.cjs`, `chk.py`, `gen.json`, plus the PNG images).
