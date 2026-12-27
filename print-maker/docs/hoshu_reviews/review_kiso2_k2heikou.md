**k2heikou review report (kiso2, 中2・平行と合同)**

### 1. Summary
13 generators seen. About 100 instances solved by hand: 65 from block dumps (written down before looking at the answers) and 36 from the five sheet images. About 3,000 items checked by script: answer against 解説 arithmetic, the fill-in order, items equal to the 【例】, and repeats inside a block. Figure geometry was measured from the images for about 30 figures. **Number of WRONG answers: 0.**

### 2. Problems

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| AMBIGUOUS | kiso2_heikou_corr | 31337, 31339; sheet 4 ⑦ | The 【例】 uses the figure's own letters: 「$PQ=5$ cm のとき $ST=5$ cm」「$\angle P=70°$ のとき $\angle S=70°$」. The only practice item, 「辺 $ST$ に対応する辺を答えなさい」, is then answered word for word by the 例. This happens in 15 of 30 draws, and on sheet 4 (⑦ 「辺 DE」 against the 例 「AB=5 cm のとき DE=5 cm」). The 例 values can also contradict the figure: in seed 31338 the figure gives ∠A = 180−60−55 = 65°, but the 例 says ∠A = 70°. | Write the 例 with letters the figure never uses (for example △GHI≡△JKL), and never ask about the 例's pair. |
| FIGURE | kiso2_heikou_corr | 31337; sheet 4 | Angle labels are far from their vertices. On sheet 4, 「50°」 (which is ∠C) sits outside △ABC, right next to the 「F」 of the other triangle, while ⑥ asks for ∠F. In seed 31337, 「60°」 (∠R) sits beside 「T」, and 「50°」 floats at the middle of the triangle. | Put each label inside its angle, next to its arc, and leave more space between the two triangles. |
| AMBIGUOUS (repeat) | kiso2_heikou_cond | 31337, 31339, 31349, 31361, 31362, 31364; sheet 5 | In 6 of 30 draws, practice item (4) is the fill-in (1) again: same triangles and same three equal pairs, only reordered. Sheet 5: (1) 「RP=US，PQ=ST，QR=□」 and (4) 「PQ=ST，QR=TU，RP=US。合同条件を答えなさい。」. Item (4) is 3 組の辺 in 17 of 30 draws. Items (1), (2) and (3) are always 3 組の辺, 2 組の辺と間の角, and 1 組の辺と両端の角, in that order. | Draw (4) so it never repeats (1)'s data, and prefer the two conditions that use angles for it. |
| LEVEL | kiso2_heikou_name | 7000, 7005, 7046, 7066, … (11 of 150) | Item (2) is always 同位角 and item (3) is always 錯角 (150 of 150 each), so the answer can be guessed from the position. In 11 of 150 draws, (3) is the mirror image of the fill-in (1): same answer, often the same letters. Seed 7000: 「∠c と ∠d」 is 錯角 in both. | Choose the type of each practice item at random, with a guard against repeating the fill-in's setup. |
| SCOPE | kiso2_heikou_shiage3 | all (90 of 90 items) | Its name is 「しあげ③（外角・多角形の内角の和）」 and its instruction says 「ここまでの問題をまぜて練習しましょう」. But all three items are n 角形 sums with n = 13 to 16. There is no exterior-angle item, and n is larger than anything the step used (4 to 12), so the work is harder (180×14) rather than mixed. | Use 1 exterior-angle item plus 2 n 角形 items with n in the step's range, kept different from the step's items. Or change the wording. |
| LEVEL | kiso2_heikou_par | all | ∠x always equals the one angle that is given (540 of 540 items). (1) is always 同位角 and (2) is always 錯角. A student can copy the number without looking at the figure. | Use one shared figure with several labelled angles, so the student has to pick the right one. |
| LEVEL | vert, name, par, trisum, ext, corr | all | The figure steps have 3 items each: 1 fill-in + 2 practice, and corr has 2 fill-ins + only 1 practice. This is thin for weak students (see section 5). | — |
| (tool, false positive) | kiso2_heikou_par → sheet 2 | 7005, 7044, 7061, 7073, 7094, 7109, 7122, 7131 | **Cause of the 「同じ問題（数値まで同じ）が2回出ている」 warning.** check.cjs compares items by `q` + the first 90 characters of the figure data (`itemSig`). par items (2) and (3) have the same question text. When their given angles add up to 180° (40/140, 55/125, 60/120, 45/135, 80/100, 75/105), the two drawings have the same size and the same first line, so the signatures match. This happens in 8 of 150 par blocks (about 5%). trisum gave 0 of 150. The problems themselves differ; for example seed 7044 has 40° 錯角 and 140° 錯角. check.cjs only looks at one random draw per sheet (k=0), so about 1 run in 20 warns. vert does the same on sheet 1, rarely (1 of 180). | Make the start of the figure data differ, for example by drawing the transversal or the angle labels first. |
| WORDING | kiso2_heikou_cond | all | The 3 組の辺 解説 says nothing: 「3 組の辺が，それぞれ等しい。よって，3 組の辺がそれぞれ等しい」. The fill-in 解説 never says which side or angle fills the box. The answer 「$US$」 does not say 「（SU でもよい）」, and corr's 「$QR$」 does not say RQ is also accepted. | List the three pairs, name the box value, and add the other accepted forms. |
| WORDING | kiso2_heikou_reg / polysum | all | The ポイント 「内角と外角の和は 180°」 should say 「1 つの頂点の内角と外角の和は 180°」. The ポイント is 3 sentences long. The notation differs between steps: 「正6角形」 (no space) here, 「6 角形」 in polysum. | — |
| FIGURE | ext, trisum | sheet 3 ①③, sheet 2 ④, 31337 (2) | Figure sizes vary a lot. Small triangles have angle labels well below text size, and some labels sit outside the triangle (「50°」 at B and 「90°」 at A on sheet 3). | Enlarge the figures and keep labels inside the angle. |
| WORDING | kiso2_heikou_name | all | In the 解説's last line, 「ℓ，m に対して…」 has m outside `$…$`, so it prints upright. | — |
| LAYOUT | vert; reg | — | vert practice has one 答 box for two values (∠x and ∠y). reg (3) and (4) have 1 mm of space but (4) needs two steps. | Use two boxes 「∠x＝□　∠y＝□」, and give reg more writing space. |

### 3. Sheets
All 5 sheets are 1 page in the question view. The answer views of sheets 3 and 5 run to 2 pages. Nothing is clipped or overlapping. Each page has roughly 10–15% blank space at the bottom. The order follows teaching order and the memos match the sheets. Sheets 1, 2, 4 and 5 are 2 steps each, with only 6–7 items. A teacher could hand them out after the corr 例 and labels and the cond repeat are fixed. Two more notes:
- **Coverage:** these basic topics are not taught anywhere: 平行線になるための条件, 「1 つの外角が○°の正多角形は正何角形か」, and 外角の和 as a question in its own right.
- **Unused generators:** shiage4 and shiage5 are not used on any sheet. shiage4 also uses n = 20–36, beyond what its step uses.

### 4. What I could not check
- **Figure geometry by script:** the dump cuts the figure data at 400 characters, so every figure check was done by measuring pixels in about 30 figures. Correct ones included the 対頂角 opposite pairs, the 同位角/錯角 positions, the triangle angles, the exterior angle lying on the extended side, and the congruent triangles' side lengths.
- **Answer views:** I opened `--view x` for one sheet (sheet 5) and two blocks (name and corr), not for every sheet, to stay within the call budget.
- **Generator code:** I read only the shiage lines.

### 5. Judgement

**Is each step small enough for a weak student?**
- vert, trisum, ext, polysum: yes.
- name: yes, but the fixed order of answer types (同位角 then 錯角) undermines it.
- par: smaller than needed. Copying the number gets full marks.
- reg: acceptable. The fill-in (2) shows the two-stage working for the interior angle.
- corr: small enough, but the 例 gives the answer away and there is only 1 practice item.
- cond: no. The fill-ins only ask for a letter, with the condition already written in. The practice items then ask the student to choose and write a whole condition. Make a fill-in ask which condition applies (①/②/③).
- assume: yes.

**Enough practice?** 1 fill-in + 2 practice (corr: 1 practice) is too little, especially with par and name as they are. More rows would overflow the page, so the better fix is one shared figure per step with angles labelled a–h. That gives 4–5 items about one figure (standard textbook style for 対頂角, 同位角/錯角 and 平行線) in the same space.

**The author's doubts:**
- *Figure steps are thinner than 2 + 4:* **change**. Use a shared labelled figure to get 4–5 items without a second page.
- *A label may touch a line in the 平行線 figure:* **keep**. None did in the 6 par figures I checked. The label problem is in corr: **change** that.
- *The name step's 例 reads like the fill-in:* **keep**. That is what a fill-in should do. The real problem is the fixed answer order.
- *Sheet 3 at 96%, sheet 4 at 85%:* **keep**. Both fit on one page.
- *Same-looking problems; few pair types in name:* **change**. name repeats the fill-in as a mirror image in 11 of 150 draws.
- *合同条件 items repeat; the 例 pair is excluded:* **change**. Item (4) repeats fill-in (1) in 6 of 30 draws.
- *Only sheet 3 has a しあげ:* **keep** the 2-step sheets, but **change** shiage3 so it really mixes the exterior angle and polygon sums with in-range n. Delete the unused shiage4 and shiage5.
- *「✓ まちがいなし」 with no warnings:* **change**. The duplicate warning comes and goes, because check.cjs checks one random draw per sheet. Its cause is par's false-positive signature described in section 2.

Scratch files (notes and check scripts) are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2heikou/.
