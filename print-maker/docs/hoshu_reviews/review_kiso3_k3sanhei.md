I found 0 wrong answers in the part `kiso3_k3sanhei`. The main problems are an ambiguous `x cm` label in tall rectangles, very little writing space, and fill-in boxes whose answer is printed in the same item.

## 1. Summary
10 generators seen. 98 instances solved by hand (66 before looking at any answer, plus 30 answer-view items re-solved). 2,100 items checked mechanically (210 per generator: seeds 5000–5039 and 31337–31366, 3 items each). **0 WRONG answers.**

The script (`/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3sanhei/check.py`) checked these with 0 errors:
- every `=` chain in the question and 解説, worked out again;
- each answer against my own value and √ simplification;
- the 「順に …」 order;
- the integer-vs-√ type per step;
- no item equal to the 【例】 or to another item in the same block (numbers compared, order ignored);
- judge: every triple is a real triangle;
- coord: no negative coordinates;
- triangle, rectangle and grid shapes in proportion to the numbers in the 解説.

Forms the generators can draw:
- **set45:** leg→hypotenuse and k√2→leg only. Both are in the 【例】.
- **set30:** short→hypotenuse 52%, hypotenuse→short 33%, short→long 15%. Long→short (which would need dividing by √3) never appears.
- **rect:** 1/3 integer answers. **box:** 2/3 integer answers.

`check.cjs` ends 「✓ まちがいなし」.

## 2. Problems
| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| FIGURE / AMBIGUOUS | rect | every tall rectangle (たて > よこ): sheet 4 ④ 3×5, ⑥ 5×7; answer view ④ 4×5, ⑥ 4×7 | 「x cm」 is drawn on the left side of the rectangle, and the edge line runs through the 「x」. It reads as the length of the left side (= 5 or 7 cm), not of the diagonal. Wide rectangles (20×15, 8×6) put it correctly next to the diagonal. | Put the label beside the middle of the diagonal, offset into one of the two triangles. |
| LAYOUT | all 10 steps | all | Practice items get `余白3mm` (judge 16 mm): about one line under the figure for 「x²=…=…，x=…」. Sheets 1–4 leave 10–18% of the page empty at the bottom. | Raise practice `sp` (about 10 mm) on sheets 1–4. |
| WORDING (box answered by its own item) | hyp2, leg2, coord fill-ins | every seed | The first box is given away by the text after it: 「$x^2=3^2+3^2=\ana$，$x=\sqrt{18}=\anaw$」, 「$x^2=6^2-3^2=\ana$，$x=\sqrt{27}=$」. In coord, 「横 4−2=□　たて 7−2=□　$x^2=2^2+5^2=$□」 prints the first two boxes. The real intermediate step of simplifying (√50=√(25×2)) has no box. | 「$x=\sqrt{\ana}=\anaw$」, 「$\sqrt{50}=\sqrt{\ana\times 2}=\ana\sqrt{2}$」, coord 「$x^2=\ana^2+\ana^2$」. |
| FIGURE | box | all (sheet 5 ④ 4,4,2; answer view ④ 8,4,1) | Vertex and length labels are about 60% of text size. In flat boxes the diagonal AG runs through 「D」 and grazes 「F」. | Full-size labels; move D and F off AG. |
| FIGURE (minor) | set45 | sheet 3 ⑥ (hypotenuse 8√2) | 「8√2 cm」 touches the hypotenuse. The equal-length tick right before 「x cm」 reads like 「+ x cm」. | Move the label further from the line; separate the tick from the label. |
| WORDING | coord | all | The distance is called 「x」 while the ポイント says 「横の辺は x 座標の差」. Two meanings of x for a weak student. | Name the points A, B and ask for 「AB の長さ」. |
| WORDING | hyp2, leg2 ポイント | all | 「平方数」 is not explained. 「$x=\sqrt{x^2}$ と答える」 reads as an identity. | 「x² が 4，9，16 … のような数（平方数）にならないとき，x²=5 なら x=√5 と答える」. |
| WORDING (notation) | set30 | all | The 【例】 uses 「斜辺 6×2=12」, but the fill-in uses a ratio equation 「x:9=2:1，x=□」 (set45 uses ratios in both). | One form per step, e.g. 「x=9×\ana=\ana」. |
| WORDING (minor) | judge | e.g. 31337 (1) 4, 5, 7 | The fill-in is always the 「ならない」 case. Its first box 「4²+5²=41」 is word for word in the 【例】 (4, 5, 6). The answer key says 「直角三角形である／ではない」 to 「直角三角形ですか。」 and does not list はい／いいえ／なる／ならない as accepted. | Avoid (4, 5) in the fill-in; let the fill-in sometimes be 「なる」; name the accepted forms. |
| SCOPE (【例】 coverage) | rect, box | e.g. rect 4×7 → √65, box 2,2,3 → √17 | The 【例】 shows only an integer answer, but 2/3 (rect) and 1/3 (box) of the items need a √ answer. √ was taught on sheet 1, so this is minor. | Add a √ case to the 【例】 or a ポイント line. |
| LEVEL (minor) | hyp1, leg1 | e.g. 24, 7; 25, 20 | Squares up to 25²=625 without a calculator are heavy for weak students. | Prefer small triples; keep at most one 7-24-25 per block. |

## 3. Sheets
All 5 sheets are 1 page (fill 82–90%, sheet 5 up to 97%) with 2 steps each and no しあげ, so there is no borrowed-しあげ scope risk. Order is easy → hard, titles are consistent, and the memos match the content. Apart from the rectangle label, the figures are true to scale and readable. Practice items have too little working room, and sheets 1–4 have unused space at the bottom. In the answer view (2 pages), the 3-column 解説 boxes shrink formulas to about half size (e.g. 「x²=20²−12²=400−144=256」) and leave a stray 「。」 on its own line after 「x²=(斜辺)²−(ほかの辺)²」. A teacher can still use it, but it is cramped.

## 4. What I could not check
- `shot --seed` is ignored for sheets, so a sheet's question view and answer view are different random draws. I checked each view separately.
- The dump cuts the figure data at about 400 characters, so which side carries which label could not be checked by script. I checked that by eye on about 65 figure items; the script only checked side proportions.
- The cuboid's oblique depth was not checked by script.
- I did not read the generator source (no mismatch needed it).

## 5. Judgement
**Step size, step by step:**
- **hyp1:** small enough.
- **hyp2:** too big. It adds "answer with √" and "simplify √" together, and the fill-in is the harder simplifying case with no box for the factorisation. Add that box.
- **leg1:** small enough.
- **leg2:** same problem as hyp2.
- **judge:** small enough.
- **set45:** small enough. Both directions are in the 【例】.
- **set30:** the biggest step: find the short side from the angles, then 3 directions. It is acceptable because the 【例】 shows all 3.
- **rect:** almost nothing new beyond hyp1 and hyp2.
- **coord:** small, because the triangle is already drawn.
- **box:** small, because the formula is given.

**Author's doubts:**
- **Missing 二等辺三角形の高さ / 円すいの高さ:** change. Both are in the parts table and are standard 基本 problems.
- **Sheet fill (82% / 97%):** keep 1 page, but use the free space on sheets 1–4 for writing room.
- **1 fill-in + 2 practice, sp 3:** change the sp (see the table). On item count, see below.
- **Repeated answer values across items:** keep. Different triples with the same answer are fine, and there were no identical problems in 2,100 items.
- **Thin triangles come out small:** keep. Proportions are exact, and even 7:24 reads.
- **30°/60° angle texts are tight:** keep. They read well in every shot.
- **rect marks right angles on only two corners:** keep. But the 「x cm」 position must change.
- **Cuboid depth drawn at 0.8:** keep. An oblique view is not drawn to scale anyway.
- **Several → in the 判定 and 座標 【例】:** keep. They read fine in 2 lines.
- **解説 wraps in the answer view:** keep, as a minor issue. Optionally use 2 columns in the answer view.
- **「0点」 in check and presets:** keep. It is a tool display; the student sheet shows 「できた数／6問」.

**Covering both missing contents within 5 sheets:**
- Do not merge set45 and set30: weak students confuse 1:1:√2 with 1:2:√3.
- Merge leg1 and leg2 into one 「ほかの辺」 step. √ answers are already taught by hyp2; fill-in the integer case, practice one integer and one √.
- Replace rect with 「二等辺三角形の高さ」 (halve the base, then subtract). Move the rectangle diagonal into hyp1/hyp2 as one practice figure.
- Resulting 10 steps:

| Sheet | Steps |
|---|---|
| 1 | hyp1 + hyp2 |
| 2 | leg + judge |
| 3 | set45 + set30 |
| 4 | 二等辺三角形の高さ + coord |
| 5 | box + 円すいの高さ (radius and 母線 → height) |

**Is 3 items per step enough?** It is the minimum. It is enough for steps that reuse a known calculation (rect, coord, box, and the new 二等辺三角形 and 円すい steps). It is thin for steps with a new rule and several cases (hyp2/leg2 simplifying, set30 directions, judge yes/no). Add the missing boxes and the writing space. For judge, which has no figure, use 2 fill-ins (one なる, one ならない) + 2 practice.

Files are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3sanhei/`:
- `notes.md`
- `check.py`
- `crops.png`
- `s1.png` – `s5.png` and `s1x.png` – `s5x.png`
