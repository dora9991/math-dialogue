1. Seen 15/15 generators. Solved by hand about 55 instances, with at least 3 seeds per generator, 4 or more for `equal`, `diff`, `touseki`, `eq60` and `q_semi`, and one instance of each unseen variant. Checked mechanically 40 seeds × 15 generators = 600 instances; for `eq60` only the 21 `s15` instances (the other three variants were checked by hand, 1 instance each). **WRONG answers: 0.** Every answer matched my own 3.14 computation, and the 解説 steps I read were true and reached the answer.

2. Table, most serious first. No WRONG, AMBIGUOUS or SCOPE items were found.

| severity | id | seed | what is wrong | fix |
|---|---|---|---|---|
| FIGURE | `diff` csq | 31346, 31349, 31358, 31364 | The 「5 cm」 radius label sits on top of the square's left side (the 「5」 is crossed by the line). The イ leader line runs along the arc and the side BC down to corner B, so it is hard to read. The ア leader tip touches the arc. The figure is small (circle diameter about the square's side). | Move the radius label inside the circle, or put it above the radius line. Give ア and イ short leaders that end clearly inside their regions. Enlarge the figure. |
| FIGURE | `diff` qsq | 31337, 31339, 31344, 31340 | The label 「D」 is placed at the top of the sector (0,10), not at the square's vertex D (0,8). The dotted 「10 cm」 dimension runs beside side AD, so it reads as AD = 10 cm while the square's side is 8 cm. | Put D at the square's corner. Draw the 10 cm dimension along the arc or the radius AB-direction instead. |
| FIGURE | `diff` tri | 31338, 31343 | The イ label is placed on the narrow sliver and overlaps the arc and the side BC. It has no leader line, unlike the other variants. | Place イ outside the sliver with a leader line. |
| FIGURE | `equal` semirect | 31337 (also 31343, 31346) | The rectangle is very flat (AD = π·AB/8). The ア tick crosses the arc, and the two イ labels are crowded next to A, D and B, C. They are readable and the leaders end in the correct regions. | Cosmetic. Shorten the ア tick and move the イ labels outward. |
| WORDING | `leaf` | 31338, 31339 (3 of 40 seeds for side 3, 3 for side 5) | The 解説 shows a 3-decimal step: 「$3\times 3\times 3.14\div 4=7.065$」 and 「$5\times 5\times 3.14\div 4=19.625$」. | Use even sides only, or compute 「$\times 2$」 first (「$3\times 3\times 3.14\div 2=14.13$」). |
| WORDING | `reuleaux` (area variants) | 31337, 31339 and others | The π note mixes π with a rounded triangle area: 「$18\pi-46.77$ cm²」, 「$200\pi-346.42$」. This is not an exact π expression, because the √3-based area is given only to 2 decimals. | Drop the π line for the area variants, or write it as 「正三角形の面積を ○○ cm² として」. |
| WORDING | `leaf`, `petal`, `rr`, `q_semi`, `sec45`, `touseki`, `equal`, `kado`, `eq60` | many | The π lines contain fractions: 「$\frac{25}{2}\pi$」, 「$\frac{9}{2}\pi-9$」, 「$\frac{1}{2}\pi$」, 「$36-\frac{1}{2}\pi$」, 「$\frac{5}{2}\pi+5$」. They are correct and not improper-fraction answers, but an elementary student would write decimals. | Write 12.5π, 4.5π, 0.5π, 2.5π+5. |
| LEVEL | `equal` (level 4 入試) | all | Every variant is one step (半円/おうぎ形 = 長方形/三角形, then divide). The answer is always π·AB/8, π·AB/4 or π·AB/4 from a few AB values (2, 4, 6, 8, 10, 12, 16, 20), so repeats are frequent (3 of the first 6 seeds were identical). It is easier than the other 入試 items. | Lower to level 3, or add a harder twist (extra region, unknown radius). |
| LEVEL | `touseki` div, `eq60` s15 | — | Only a few values: touseki div has ratios 1:1:1, 1:2:1, 1:3:1 and 1:4:1 with AB from a short list; eq60 s15 has AB = 12, 24 or 36. Repeats are likely when many copies are printed, but each instance is correct and well-posed. | Optional: add AB values. |
| WORDING | sheets 1 and 2 | — | The sheet 1 title 「全体からひく」 and description do not fit ③ (sum of sectors) or ④ (the string-area variant, which adds). The sheet 2 title 「葉っぱ形と花びら形」 does not cover ③ ルーロー and ④ 角のおうぎ形. | Retitle, or swap the problems. |
| WORDING | sheets 4 and 5 | — | In my sheet 4 and sheet 5 renders, `q_semi` came out as the chord-semicircle variant. That variant has no ア/イ and no 共通部分, which sheet 4 (「ア＝イ」) and sheet 5 (「共通部分」) promise. I did not check whether the variant is fixed by the preset's seeds. | Pin the ア/イ variant in those slots. |

Checked and fine as asked:
- Figures versus text: radii, labels, which region is shaded, and ア/イ were consistent for every variant I looked at. These were `equal` rect, tri and semirect, `diff` qsq, tri and csq, `touseki` including the sym-diff variant, `eq60`'s 4 variants, `string`'s 6 variants, the 4 `petal` corners and `kado`'s 4 variants.
- The `equal` leader lines and ア/イ labels do point into the right regions.
- No improper-fraction answers and no answer with 3 or more decimals (all answers are 0 to 2 decimals).
- The no-π answers (`hippo`, `touseki` crescent, `q_semi` chord, the `touseki` sym-diff) correctly have no π line.
- 3-decimal steps appear only in `leaf` (above).
- 解説 wording: all in the 算数 style (no equations in x, no √, no 相似).

3. Sheets. All five question views are one page with nothing clipped or overlapping. The answer views are two pages with 解説 and are clean. Writing space is adequate everywhere. The subtitle 「中学入試の図形に挑戦・円とおうぎ形」 is correct. A teacher could hand them out apart from the title and slot mismatches listed above. Without `--seed`, `show.cjs shot` picks random instances, so the question and answer renders of a sheet differ unless the same `--seed` is passed.

4. Not checked:
- The mechanical `eq60` check covers only the `s15` variant. The other three variants were solved by hand on 1 instance each and the one printed formula (perimeter with 60°+30°) was true.
- The `touseki` mechanical check skipped nothing except `eq60`-style variants. It covered 30 seeds (the 14 ratio instances all reduce to the sector OCD formula, and I verified the ratios 1:1:1, 1:2:1, 1:3:1 and 1:4:1 by hand).
- The figure-only pixel placement of the label leaders was judged from zoomed screenshots at about 3× only for `equal` semirect, `diff` qsq, tri and csq.
- I did not read the generator source, since there was no mismatch to locate.

Scratch files, including the checker `chk.py`, are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/nzukei_en/.
