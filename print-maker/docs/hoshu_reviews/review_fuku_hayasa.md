# Review: fuku_hayasa (速さ・単位・平均, Track K)

## 1. Summary
I looked at all 8 generators and solved 24 blocks by hand (3 seeds each, 117 items) before comparing. I also checked the 39 answers on the 4 answer-view sheet images. A script then re-solved 3120 items mechanically, 80 seeds per generator. It parses each question on its own, converts units with `fractions`, checks every `a=b=c` chain and あまり line in the answers and 解説, and looks for repeats inside a block and against the 【例】.

**WRONG answers: 0.** Every 解説 line is true and ends at the answer. `check.cjs --unit fuku_hayasa` ends with 「✓ まちがいなし」.

The real problems are repeats: items that are the 【例】 (or the 【例】 backwards), and items in one block that are the same conversion in reverse. The cause is the distinctness guards in `src/tpl_x/x_fuku_hayasa.js`, which check the wrong values.

## 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING (repeat) | henkan | 31338, 5000, 5004 … | About half of all blocks are affected. 47 items in 80 blocks are the 【例】 backwards, so the answer is printed in the 例: 「時速 12 km ＝ 分速 □ m」 (例: 分速 200 m ＝ 時速 12 km) and 「分速 300 m ＝ 時速 □ km」 (例: 時速 18 km ＝ 分速 300 m). Seed 31338 has both, as items (1) and (2); the sheet-3 image shows ⑪ 分速 300 m. There are also 42 reverse pairs inside one block, e.g. 31337 (3)「時速 21 km ＝ 分速 □ m」 and (5)「分速 350 m ＝ 時速 □ km」. | The guard excludes k=18 and v=200, which are not in the pools anyway. Exclude k=12 and v=300 instead, and reject a block where any 分速 value equals 時速 k×1000÷60 of another item. |
| WORDING (repeat) | jikan | 5022, 5029, 5037 | The 【例】 itself is repeated: 5022 (3)「2 時間 15 分 ＝ □ 分」. In the same block, (1)「1 時間 30 分 ＝ … 分」 gives 90 分, which the 例 shows (1.5 時間 ＝ 90 分). Reversed 例 values (2 時間 10 分 → 130 分, 135 分 → 2 時間 15 分) come up too: 23 items in 80 blocks. There are 10 same-amount pairs in one block, e.g. 31338 (4)「150 分 ＝ □ 時間 □ 分」 and (5)「2.5 時間 ＝ □ 分」, or 5039 「210 分」 in both (4) and (6). | Exclude totals 90, 130 and 135 from every item, and make all six amounts in minutes different. The author's note says repeats of the 例 are excluded, but only 1.5 時間 and 90 分 are. |
| WORDING (repeat) | menseki | many | 25 items in 80 blocks are the 例 backwards: 「3 L ＝ □ cm³」 (例: 3000 cm³ ＝ 3 L) and 「40000 cm² ＝ □ m²」 (例: 4 m² ＝ 40000 cm²). | The guard checks p3 and p4 but not p1 and p2. Add `p1.b!==4 && p2.b!==3`. |
| WORDING (repeat) | tani | 31337 | Seed 31337 has (2)「800 cm ＝ 800÷100＝□ m」 and (5)「8 m ＝ □ cm」. Over 80 blocks: 8 such reverse pairs, and 14 items that are the 例 backwards (「300 cm ＝ □ m」, 「2 kg ＝ □ g」). | Make the guard key family + number regardless of direction. Also exclude m with 3 and kg with 2 in both directions. |
| WORDING (realism) | speed / dist / time | 31337; sheet-2 answer view | About half of the walking items use 分速 120–250 m with 「歩きました／歩きます」, e.g. 「ひろしさんが 2000 m を 10 分で歩きました」 (分速 200 m) and 「ゆいさんが 1250 m の道のりを分速 250 m で歩きます」. That is running speed. | Keep walking at 分速 60–90 m. Write 「走りました」 (or use 自転車) for 100–250. |
| LEVEL (step size) | jikan | 31339, 5022 | Items with two decimal places, 0.25 / 0.75 / 1.25 時間 ⇄ 15 / 45 / 75 分, make up about half of the decimal items. The 例 shows only 1.5, and there is no fill-in for the decimal conversions. The ポイント has 4 sentences and the 例 4 conversions, so the box takes 4 lines. | Use only x.5 values, or add a fill-in 「$0.75\times 60=\ana$」 with a 0.25 case in the 例. Better: split into two steps (時間と分 / 小数の時間). |
| LEVEL | tani | 31337, 31339 | 89 of 240 conversions to the bigger unit have answers like 「4500 mL ＝ □ L」 → 4.5 or 「250 cm ＝ □ m」 → 2.5. The 例 shows only whole results. | Add 「2500 mL ＝ 2500÷1000＝2.5 L」 to the 例, or keep these answers whole. |
| WORDING | heikin | every block | In the fill-in 「$(36+37+32+31)\div\ana=\ana\div 4=\ana$」, the printed 「÷ 4」 gives away the first box. | Use 「…÷□＝□÷□＝□」, or ask 「個数は □ 個」 separately. |
| WORDING | menseki | every block | Item (7) 「400 mL ＝ □ cm³」 is answered directly by the ポイント 「1 mL ＝ 1 cm³」. | Replace it with a two-box item, 「2 L ＝ □ mL ＝ □ cm³」, or drop it (6 items fit grid 2 evenly). |
| WORDING | henkan | every block | The 例 「秒速 4 m ＝ 分速 240 m」 leaves out the ×60 step that the ポイント describes. | Write 「秒速 $4$ m ＝ 分速 $4\times 60=240$ m」. |
| LAYOUT | henkan on sheet 3 | sheet image | In fill-in 「分速 450 m ＝ 時速 □ m ＝ 時速 □」, the 「km」 wraps onto the next line, away from its box. | Give the two fill-ins full width, or shorten the line. |
| WORDING | time | 31339 and 12 more of 80 | The same name appears twice in one block (ひろしさん in (2) and (4); ゆいさん twice on the sheet-2 answer view). | Draw names without replacement. |
| SCOPE (coverage, optional) | part | – | Not covered: mm, t, dL, kL, a, ha, km², m³, 分速 → 秒速, and 合計 ＝ 平均 × 個数. `HOSHU_PARTS` names only the categories, so this is not an error. | Optional extra step, e.g. 平均から合計, if the teacher wants it. |
| WORDING (trivial) | heikin | all | Spacing: 「140 cmでした」 next to 「何 cm ですか」. | Make the spacing the same. |

## 3. Sheets
- All 4 sheets are 1 page in the question view, with fill of 81%, 90%, 70–72% and 89%. With 解説 (`--view x`) each runs to 2 pages, which is fine for a teacher's copy.
- Order and memos fit the content. Sheet 2's printed title 「時間と分」 leaves out the 時間を求める half; the sheet name has it.
- Writing space for the one-line word problems is enough, about one line plus the 答 box.
- Sheets 1 and 3 have 17–28% empty at the bottom. That is room for the missing second practice item in the speed and dist steps, which have only 1 practice item each and always use 時速.
- No overlap or clipping, apart from the 「km」 wrap on sheet 3.
- A teacher would hand them out after the repeat fixes and the walking speeds are corrected.

## 4. What I could not check
- There are no figures in this part, so there was nothing to check there.
- Sheet shots draw their own seed: `--seed` and `--view x` gave different instances from the dump. I checked the instances that appeared on the images, not a fixed seed of each sheet.
- I counted the 「秒速 5 m ＝ 分速 □ m」 hits (same speed as 時速 18 km) as harmless and left them out of the counts above.

## 5. Judgement

**Step size, per step:**
- **speed:** small enough. Two fill-ins (divisor, then quotient), then one blank 式. Only one unaided practice item, though.
- **dist:** small enough, same remark.
- **time:** small enough. All answers are whole hours or minutes.
- **jikan:** not small enough. Four different conversions in one step, a 4-line ポイント/例 box, and two-decimal hours with no fill-in and no 例. Split it, or keep only x.5 values.
- **henkan:** mostly small enough. The fill-ins build 時速→分速 and 分速→時速 through m, but the 秒速 item has no worked step in the 例.
- **tani:** small enough for whole answers. The .5 answers are a jump the 例 does not show.
- **menseki:** small enough. The reverse directions are not in the 例, but the ポイント gives both relations.
- **heikin:** small enough, apart from the give-away box in fill-in (2).

**The author's doubts:**
1. Word steps have only 3 items and the practice item is always 時速 — **change.** Use 1 fill-in + 2 practice (one 時速, one 分速), as the brief allows. Sheet 1 has about 17% free space.
2. Sheets 2 and 4 run to 2 pages in the answer view — **keep.** With 解説, all four sheets are 2 pages, which is normal for the teacher's view. The question views are all 1 page.
3. 「km」 wraps on sheet 3 — **change.** A weak student may not see that the unit belongs to the box.
4. Five numbers make a long line in 平均 — **keep.** It fits on one line in the images.
5. Seven items, and mL ＝ cm³ is trivial — **change.** The item is answered by the ポイント; replace it with 「□ L ＝ □ mL ＝ □ cm³」 or drop it for an even 6.
6. 「順に …」 in the answer key — **keep.** It is the Track K convention, and the order matched the boxes in every instance checked.
7. Contexts (読書時間, みかん 80–140 g) — **keep.** The ranges seen are plausible: 15–50 分, 80–140 g, 140–165 cm, 60–100 点. The context that really needs fixing is the walking speed of 分速 120–250 m, which the author did not list.

I changed no project files. My notes and the checking script are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/fuku_hayasa/:
- notes.md
- chk.py (run with `python3 chk.py 40 5000`)
