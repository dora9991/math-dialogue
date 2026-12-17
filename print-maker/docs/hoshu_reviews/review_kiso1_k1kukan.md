# Review of kiso1_k1kukan (中1・空間図形, Track K)

The pause did not affect the work: I finished the solving, checks and sheet views and then read the author's report. One thing I was asked to do was not done. I did not view sheets 1 and 4 or the answer views of sheets 1–4, to save calls. No project file was modified, and I did not use the author's scratch files.

**1. Summary.** I looked at all 10 generators. I solved 20 instances by hand (seeds 31337 and 31338, 88 items) before looking at the answers. Scripts checked another 60 instances of pos_ee/pos_ef (360 items, every edge/face set compared with cuboid coordinates) and 240 instances of the other 8 generators (960 items; for name, the solid types and answers were only tallied). **WRONG answers: 0.** `check.cjs --unit kiso1_k1kukan` reports ✓ まちがいなし.

The cuboid checks came out clean. The figure is labelled ABCD on the bottom with E, F, G, H directly above A, B, C, D. Every 平行 / 垂直 / ねじれ list, every edge–face and face–face list, and the three 例 lines are complete and correct, with no extra items, in all 420 items checked. The count formulas in the ポイント are right for both 角柱 and 角すい. Volumes and areas use 1/3 for すい, πrl with 母線 for the cone, 4/3πr³ and 4πr² for the sphere, and the units cm² / cm³ are right on every practice answer.

**2. Problems found (most serious first)**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| SCOPE | vol_prism (4) | 31337, also seed 700+n (2 of 31) | When the two legs of the right triangle are both odd, the answer is a fraction: 3,7,5 → 「$\frac{105}{2}$ cm³」, 9,7,5 → 315/2. The printed sheet 3 has legs 5 and 3 → 75/2. A weak student is not prepared for this, and the ポイント/例 do not mention it. | Choose legs so that a×b is even. |
| SCOPE | vol_cone (1) | 31337 | The author's fix did not work: there is still a fill-in with 高さ 3, 「1 辺 7 cm … 高さ 3 cm … $\frac{1}{3}\times[\ ]\times 3=[\ ]$」 → 49, 49, 49. Also 1 辺 4 / 6 cm with 高さ 3 in the 30-seed run. | Exclude h=3 in the fill-in (and preferably in (4) too). |
| WORDING | name | 31337 and others; 円柱 8/120 items, 球 14/120 | The ポイント says 「側面が長方形の立体は 柱（角柱・円柱）」, but the 円柱 解説 says 「側面が曲面だから 円柱」. 球 is never taught in the ポイント or 例, yet its 解説 starts with 「底面の形と，側面の形を見る。」 and then 「どこから見ても円に見える立体は 球」. | Rewrite the ポイント: 「2つの底面が平行で合同 → 柱，先がとがる → すい」, and add 球 to the ポイント and 例 (or drop 球 from the pool). |
| WORDING | pos_ef (5) 解説 | every seed | 「辺 AB の両はしの点をふくみ，辺 AB をふくまない面」 is wrong as written: a face that contains both endpoints contains the edge. | 「辺 AB のどちらかのはしの点をふくみ，辺 AB をふくまない面」 |
| FIGURE | vol_prism (4), surf (3), cone_surf (3), sphere (3) | all | The dimension labels are about 2 mm high (「3cm」「5cm」「6cm」). The cone on the printed sheet 5 is tiny. The cone figure marks 8 cm only with a dotted arc, and the question does not say that it is the 母線. | Enlarge the figure and labels. Add 「8 cm は母線」 or label it 母線 8cm. |
| WORDING | name | all cuboid items | The only accepted answer is 「四角柱」. 直方体 is equally correct for a box. | Answer 「四角柱（直方体）」. |
| LEVEL | sphere | about 30% of items | Practice items often repeat the 例 exactly (r=3 volume 36π, r=2 surface 16π). cyl_side (3) at seed 31338 (r3, h5 → 30π) and vol_cone (3) (12 cm², 5 cm → 20) also equal their 例. | Exclude the 例's values from the pool. |
| WORDING | cyl_side | all | The ポイント writes 「$2\pi\times$半径」, while the fill-ins write 「$2\times\pi\times 5$」. | Use one notation. |
| LAYOUT | pos_ef (1) | all | The single box for a 4-letter face name (EFGH) is narrow. | Widen it. |

The pyramid figure in name carries unneeded labels P, A–D; this is harmless.

**3. Sheets.**
- **Sheet 2** (question view): one page, the shared cuboid figure appears next to each block, nothing overlaps, and there is enough writing space.
- **Sheet 3** (question view): one page, but its figure item has the fraction answer 75/2 (see the table).
- **Sheet 5** (answer view): two pages, the explanations are correct, and the cone and sphere figures are very small.

The order within each sheet (point → fill-in → practice) is sensible.

**4. Not checked.**
- Sheets 1 and 4 and the answer views of sheets 1–4: not viewed, to stay within the call budget. `check.cjs` reports every question view as 1 page.
- name answers: only tallied (solid type against answer), not re-solved beyond the 2 hand-solved seeds.
- I did not read the generator source.

**Judgement on the author's points**
- Small figures and labels "still legible": **change**. They are too small for weak students to read, and the cone's 8 cm needs to be named as the 母線.
- No 展開図 figure, only 円柱 in step 7, no 中心角 or half-spheres: **keep** as acceptable for a 基礎 step. A small net picture would still help.
- The 例 refers to the figure by letters: **keep**. The figure is printed right beside it.
- Enumeration answers in plain text rather than `$…$`: **keep**. They render fine.
- The n-formula in the count ポイント: **change, mildly**. It is correct for both solids, but a weak 中1 student is better served by words, e.g. 「角柱の面＝側面 n こ＋底面 2 こ」, with n kept only as a short form. The 解説 already explains it this way.
- Additionally, the author's claim that the height-3 cone fill-in is excluded is false (see the table).

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1kukan/:
- notes.md (my answers written before comparing)
- pos.py (cuboid relation check)
- num.py (numeric check)
