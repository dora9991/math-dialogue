I found no wrong answers in this part. The serious problem is in the figures: in four of the eight steps the given angle is often labelled right next to the centre O, so it reads as an angle at O.

# Review: kiso3_k3enshu (中3・円), independent re-solve

## 1. Summary
8 generators seen / 72 items solved by hand (8 generators × 3 seeds × 3 items, my answers written down before looking), plus the 24 answered items in the 4 answer views / 360 items checked by script (30 seeds × 3 items each for `combine`, `iso_radius`, `diameter`, `converse`) / **0 WRONG answers**. Every 解説 line I read is true for its instance and ends at `a`. Fill-in answers (「順に …」) are in box order. `check.cjs` ends with 「✓ まちがいなし」.

## 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| FIGURE | `ins2cen`, `combine` (all 3 items, every seed I saw); `cen2ins` and `diameter` when the angle is narrow | 31337 (all 3 items); sheet 1 ④⑥; sheet 4 ④⑤⑥; `cen2ins` 31337 (1), sheet 1 ①; `diameter` 31337 (1), sheet 2 ④ | The label of the angle at the circumference (「51°」「73°」「55°」「53°」「50°」「38°」「56°」「51°」) sits on the bisector about 70 px from P. That is right beside the O dot and the 「O」 label, about 25–30 px from O, and far from the arc mark at P. It reads as ∠AOB, and that mix-up is exactly what these steps teach. The given angle, x, 「O」 and the dot crowd round the centre: `combine` 31337 (1) shows 「O」「53°」 next to the dot with 「x」 just left of it; `ins2cen` shows 「x」 at O. The same happens to the 「x」 label in `cen2ins` (sheet 1 ①: 「x」 and 「68°」 on either side of the dot), and to 「42°」/「45°」 in `diameter`. | Put angle labels a short fixed distance from the vertex (just past the arc mark), and in code keep every label at least about 0.8 unit away from O. |
| FIGURE | `same_arc` | 31337 (3); sheet 2 ①② | (3) 「53°」 for ∠AQB sits about 90 px from Q, on top of chord AB near B. Sheet 2 ②: 「71°」 (∠AQB) is drawn inside P's angle, right next to 「x」, so it reads as ∠APB = 71°. Sheet 2 ①: 「55°」 sits past the crossing chord PA. | Same fix: label near the vertex. |
| FIGURE (minor) | `converse` | 31337 (1)(2)(3); sheet 3 ④⑤⑥ | Labels sit outside their angles. 「84°」 sits between Q and P above the lines; sheet 3 ⑥ 「79°」 for P sits between P and Q, so which angle it means is unclear. | Place labels inside the angle, near the vertex. |
| FIGURE (minor) | `iso_radius`, `cen2ins` | 31337 | `iso_radius` (3): 「112°」 touches the O dot. `cen2ins` (1): 「x」 touches 「O」. Sheet 1 ①: the 「O」 label is cut off from its dot by chord PA. | Move the labels apart. |
| Item = 【例】 | `iso_radius` | 5011 | (2) 「∠OBA=35°」 gives ∠AOB = 110°, the same numbers as the 例 line 「∠OAB=35° のとき ∠AOB=180°−35°×2=110°」. | Exclude 35 for the base angle, and 100 for ∠AOB. |
| Near-duplicate | `diameter` | 5006, 5023, 31338 (items 1/2); 5017, 5020 (items 1/3) | The same right triangle with given and answer swapped. Example: (1) 「∠PBA=32°」 → 58 and (2) 「∠PAB=58°」 → 32. Item (2) also only ever draws 56/57/58 (30 seeds). | Keep the set {g, 90−g} different across items, and widen the range for (2). |
| Answer given away | `diameter` | all | Box 「∠APB=□°」 is followed on the next line by 「∠x=180°−90°−42°=□°」, which prints the first box's answer (90). | Write 「∠x=180°−□°−42°=□°」 and drop the separate ∠APB line. |
| Step design | all 8 | all | Each step has 2 fill-ins and only 1 practice item. The brief asks for 2 fill-ins + 4 practice, or 2–3 practice for long items. The two fill-ins give the same help (whole expression written, only results boxed), then the practice is a bare 「∠x を求めよ。」 with no step in between. `arc_ratio` (3) is always ×3; the fill-in only did ×2, and the 例 only shows ×2 (×3 is only in the ポイント). | Give less help in fill-in (2), e.g. 「∠x＝□°×□＝□°」. Add a 2nd practice item if space allows. |
| WORDING | all 8 | all | Practice item says 「∠x を求めよ。」 but the instruction is ていねい体 (「求めましょう」). | Write 「∠x を求めましょう。」. |
| WORDING (minor) | `converse` | all | 「63° と 63° は／等しいか → □」 does not name the angles, and the 例 never shows ○ used for 「等しい」. Fill-in (1) is the equal case (○○) and (2) the unequal case (××) in 33 of 33 seeds, so the pattern is predictable. | Write 「∠APB＝63°，∠AQB＝63°」 and randomise the order of the two cases. |
| WORDING (minor) | `same_arc` | all | ポイント says 「弧の同じ側の点」 but the 解説 says 「弦 AB の同じ側」. | Use 「弦 AB の同じ側」 in both. |
| Number choice (minor) | `iso_radius`, `combine` | 31337 (`iso_radius` (2)); 3 of 30 seeds (`combine` (2)) | `iso_radius` with 「∠OAB=45°」 gives boxes 「180°−90°=90°」 (both 90). `combine` with ∠OAB=45 gives x = 45, the same as the given angle. | Avoid 45. |
| LAYOUT (answer view) | all sheets | — | In `--view x` the formula line of each 解説 is shrunk to about half size in the narrow 3-column boxes (e.g. 「∠x = (180° − 92°) ÷ 2 = 88° ÷ 2 = 44°」). | Break the formula over two lines, or widen the 解説. |
| WORDING (minor) | sheet 3 | — | The printed title is 「弧の長さ・定理の逆」 while the sheet name is 「…円周角の定理の逆」. | Use 「円周角の定理の逆」 in the title. |

## 3. Sheets
- **Question view:** all 4 sheets are 1 page with 2 steps each and no しあげ. 8 steps / 4 sheets matches HOSHU_PARTS (「k3enshu：4 枚・8 ステップ」). Nothing is clipped and no blocks overlap. Writing space is fine for these one-line calculations.
- **Fill:** 90–98%. Sheet 3 is tightest; sheets 1, 2 and 4 leave 10–15% blank at the bottom. The memos match the content.
- **Answer view:** every sheet runs to 2 pages, with block 2 pushed to page 2 and half of page 1 empty. Fine for a teacher key, but the formulas are tiny.
- **Small font:** the 3-line fill-ins of `diameter` and `combine` print smaller than the other items.
- **Verdict:** a teacher could hand these out once the angle labels no longer sit next to O. As they are, sheets 1 and 4 are likely to mislead a weak student.

## 4. What I could not check
- **Figures:** checked only by measuring pixels on the rendered figures (8 block shots + 8 sheet renders, about 48 figures). Angles agree within 1–2°. The figure data in `dump` is cut off, so I could not check figures by script over 30 seeds.
- **Script check:** done for 4 generators only. `cen2ins`, `ins2cen`, `same_arc` and `arc_ratio` (one ×2, ÷2, copy or ×k each) were checked by hand on 3 seeds plus the sheet renders.
- **Sheet vs its own key:** I rendered each sheet without `--seed`, so the question and answer views show different draws. I checked each on its own, not a sheet against its own key.
- **Generator source:** not read (no answer mismatch to trace), so the cause of the label placement is inferred from the images.

## 5. Judgement
**Is each step small enough for a weak student?**
- `cen2ins` (÷2): yes.
- `ins2cen` (×2): yes, once the labels are fixed.
- `same_arc`: yes, very small.
- `diameter`: yes; the fill-in carries the two facts.
- `arc_ratio`: yes, but the practice jumps to ×3.
- `converse`: yes.
- `iso_radius`: yes, though it has two directions in one step; the practice uses only one.
- `combine`: borderline. It chains two rules in two directions, has 3 boxes and only 1 practice item. It is acceptable as the last step only if fill-in (2) gives less help and the labels are fixed.

**The author's doubts:**
- Sheet 3 at 95–98% fill, answer view 2 pages: **keep.** It fits on one page with nothing clipped, and all four answer views are 2 pages anyway.
- Converse figure cluttered by crossing lines: **keep** the figure. The crossing is part of the configuration and readable. Only move the labels that sit outside their angles.
- Arc-only (sector) figure for `iso_radius`: **keep.** The tick marks on OA and OB show the equal radii clearly.
- 3-line fill-ins in small font (steps 4 and 8): **change.** Removing the redundant 「∠APB=□°」 line in `diameter` also fixes the given-away 90; tighten `combine` the same way.
- Narrowed angle ranges: **change, a little.** The narrow ranges (`diameter` (2) only 56–58, `combine` 50–58) cause the mirror duplicates found by the script. Widen them, and add the {g, 90−g} guard together with the label fix.
- Unused `void` placeholders in the generator file: **change when convenient.** Cosmetic, no effect on the sheets (I did not read the source).
- Not having looked at the final images or the answer view: I did. The label-next-to-O problem is real and should be fixed before the sheets are handed out.

Everything is in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3enshu/: my answers are in `notes.md`, the figure measurements in `figs.md`, the 30-seed check in `chk30.py`, and the renders are the `.png` files.
