## Review of kiso2 / k2shoumei (中2・三角形と四角形)

### 1. Summary
I looked at all 10 generators. I solved 20 instances by hand (2 seeds each, 80 items) and checked 400 more by script (40 seeds per generator, 1600 items). For the three text-answer generators (`para_cond`, `special`, `area`) I listed every form the generator can draw (15, 8 and 4) and checked each form by hand. **0 wrong answers.** Every 解説 line I read is arithmetically true, but one 解説 argues the wrong way round (row 1 below).

### 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WRONG (one 解説 line; the answer is right) | special (4) | every seed | The 解説 says 「$AC=BD$ は…対角線の長さが等しくなったことを表す。これは長方形の性質だから，長方形になる。」 It says the same for $AB=BC$ and $AC\perp BD$ (→ ひし形). "It is a property of X, so it is X" is the wrong direction of the argument, in the very unit that teaches 条件 vs 性質. The 【例】 also never shows the converse (AC=BD → 長方形, AC⊥BD → ひし形), so this item needs something the step does not teach. | Write it as a condition: 「平行四辺形で対角線の長さが等しいとき長方形になる」, or 「平行四辺形は対辺が等しいので AB=BC=CD=DA → 4 辺が等しいのでひし形」. Put that converse in the 例, or drop the AC=BD and AC⊥BD forms. |
| LEVEL (answer given away) | area | every seed (40/40) | Only the cm² number in (4) changes with the seed. (2) 「△DBC と，底辺□が共通の△□」 is the 【例】 pair △ABC=△DBC. (4) is the same 例 pair with a number. (3) 「△ABD と面積が等しい三角形」: the answer △ACD is printed in the text of (1). | Use the third pair △ABO=△DCO (the standard textbook item). Vary which pair each item uses, keep the 例 pair out of the items, and don't let one item's answer appear in another item's text. |
| FIGURE | area | every seed | The parallel arrows point opposite ways: 「<」 on AD and 「>」 on BC. O is labelled but no item uses it. | Make both arrowheads point the same way. Drop O, or use it in the △ABO=△DCO item. |
| FIGURE | iso_base, bisector, iso_apex | e.g. iso_base 31337 (4); iso_apex 31337 (4) | The shared triangle always has an apex of about 73–80°. The text goes up to ∠A=110° (iso_base, bisector), and up to 120° in iso_apex (base angle 30°, e.g. 「∠B=30°」 → 120°). A weak student sees an acute apex for an obtuse answer. `para_angle` handles this correctly: ∠B and ∠D are always 50–80° and ∠A is 100–130°. | Limit ∠A to about 30–88° and the base angle to 46–75°. |
| LEVEL | special | every seed | The step is too big. The ポイント has 3 sentences; together with the 例 the box is about 8 lines. (3) 「∠AOB の大きさ」 is the same item in all 40 seeds, and its answer (90°) is the ポイント text. (4) 「AB=BC → ひし形」 is the 例's 「AB=AD → ひし形」 with other letters. | Split into a properties step (diagonals, perimeter) and a conditions step, or cut the ポイント to 2 lines and drop (4). Give (3) some variation. |
| LEVEL | para_cond | 40/40 | The answers are always ○ for (3) and × for (4). The fill-ins (naming a condition: 対辺/対角/中点) do not lead to the ○× practice items. | Shuffle the ○/× order, or allow ○○ and ××. Add one ○× fill-in, e.g. 「…→ □（○・×）」. |
| WORDING / LAYOUT | para_cond | all | The ポイント 「2 組の対辺が平行／等しい，…，対角線が中点で交わる…」 runs to 3 lines on the sheet, with 「い」 alone on the last line. 「平行／等しい」 squeezes two conditions into one and drops それぞれ. | Write a short numbered list, ①…⑤, each with 「それぞれ」. |
| SCOPE | right_congr (2) | every seed | The fill-in asks 「△ABC ≡ △□」, but the 【例】 never shows the ≡ statement. | Add 「△PQR ≡ △STU」 to the 例. |
| WORDING | iso_base | all | The gloss 「底角（等しい辺のとなりの 2 つの角）」 also fits ∠A, which is next to both equal sides. | Write 「底辺の両はしの角」. |
| LEVEL | equilateral | 31337 (3); about 20/40 seeds | The title says 「辺の長さや角の大きさを求めましょう」 but no item asks for an angle (only 4 forms, all ×3 or ÷3). Items often reverse the 例: 「AB=8 cm → 周」 (the 例 has 24 → 8) or 「周 15 cm」 (the 例 has 5 → 15). (3) and (4) reverse each other in 12/40 seeds (e.g. 31338: AB=7 → 21 and 周 21 → 7). | Add one angle item, or drop 「角」 from the title. Keep items away from the 例's numbers and from each other. |
| LEVEL | bisector | e.g. hoshu_kiso2_shoumei_2 sheet shot (random seed, not given by the tool) | 「BC=14 → BD」 and 「BD=7 → BC」 on the same sheet: the answer of ③ is printed in ①. This happens in about 8/40 seeds. 31338 (1): BC=8 → BD reverses the 例's 「BD=4 → BC=8」, and BD=5 → BC reverses the 例's 「BC=10 → BD=5」. | Add a guard against the inverse pair and against the 例's numbers. |
| FIGURE | bisector | all | One arc spans the whole ∠A, with two dots. D has no right-angle mark, although the point says 垂直. | Draw a separate small mark for each half, and add the right-angle mark at D. |
| WORDING | para_side | all | Nothing in the text says what ABCD and O are; only the figure shows it. | Use 「右の平行四辺形 ABCD で，対角線の交点を O とします。」 |
| FIGURE | special, right_congr | all | Two lettered figures sit side by side, so labels of different shapes nearly touch: 「C B」 and 「D A」 in special, 「B F」 in right_congr. | Leave more gap, or use other letters for the second shape. |
| LAYOUT | equilateral, bisector, special | all | The 【例】 lines break in awkward places: 「周の長さが 24 / cm」, 「BD = 4 cm / のとき」, 「周は / 3 × 4 = 12 cm」. special's 例 says 「周は」 while its items say 「周の長さは」. | Use `\n` instead of `　　` between the two examples. Use one wording. |

### 3. Sheets
- I looked at all 5 sheets in the question view and at sheet 5 in the answer view.
- Each is 1 page with no clipping or overlap; `check.cjs` passes, fill 82–90%.
- The answer view is 2 pages for sheet 3 as well as sheet 5. The author's report mentions only sheet 5.
- Practice items have only one line plus the 答 box (7 mm), while every sheet leaves about 12–15% blank at the bottom. The practice items could have more room to write.
- Titles wrap to two lines on sheets 2–5; that is harmless.
- I would hand out sheets 1–4 after the small fixes. Sheet 5 needs the `area` and `special` fixes first.

### 4. What I could not check
- I did not take answer-view shots of sheets 1–4 (tool budget). I did read every 解説 in the 2-seed dumps of all 10 generators.
- `shot` picks a random seed when none is given, so the question and answer shots of a sheet show different numbers. I assume this is a feature of the tool, not of the sheet.
- I did not compare notation with the real `shoumei` unit, and I did not read the generator source.
- In the 40-seed script, the bisector and para_side duplicate counts include some reversals of the 例 as well as pairs inside a block, so they are upper bounds.

### 5. Judgement

**Is each step small enough for a weak student?**

| step | judgement |
|---|---|
| iso_base | Yes. |
| iso_apex | Yes. |
| bisector | Yes, but the 例 is 4 lines and does three things. |
| equilateral | Yes, almost too trivial. |
| right_congr | Yes, once the 例 shows ≡. |
| para_side | Yes. |
| para_angle | Yes; the best step of the part. |
| para_cond | Borderline: 5 conditions plus ○× with decoys in one step. |
| special | No: three shapes, properties and conditions in one step. |
| area | Small, but it has almost no content of its own because it repeats the 例. |

**The author's doubts:**

| doubt | verdict | why |
|---|---|---|
| Titles wrap to two lines | keep | They are readable. Sheet 1's title fits on one line. |
| ●-on-arc marks in bisector | change | Draw a separate mark for each half and add the right angle at D. |
| Figures not to scale | keep for para_angle; change for iso_base, iso_apex, bisector | In para_angle the values match acute/obtuse. In the triangle steps, an obtuse ∠A (up to 110–120°) is drawn acute; limit the ranges. |
| right_congr keeps ABC/DEF, other letters for 斜辺 | keep | But add ≡ to the 例. |
| para_cond is all text, long ポイント | change | Make the ポイント a numbered list and shuffle the ○/× order. |
| Sheet 5 answer view 2 pages, long 解説 in special | keep the 2 pages; change the 解説 | An answer key can be 2 pages. Fix the 「性質だから」 reasoning and shorten the ポイント. |
| area has only 4 types; (3) reverses (1) | change | (2) and (4) are the 例 itself; add △ABO=△DCO. |

**Where the author's report is wrong:**
- It lists ∠ADB items for `bisector` and 60° items for `equilateral`. Neither occurs in 40 seeds.
- It says only sheet 5's answer view is 2 pages; sheet 3's is too.

Everything is in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2shoumei/: my notes are notes.md, and the scripts are check.py, check2.py and check3.py.
