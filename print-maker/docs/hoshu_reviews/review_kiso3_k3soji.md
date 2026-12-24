# Review: kiso3_k3soji (中3・相似)

## 1. Summary
I looked at all 10 generators. I solved 80 items by hand (2 seeds each, plus the items on the 5 sheet images) and checked 1280 items with a script over 32 seeds (31337–31368): corr 192, ratio 192, prop 128, len 128, cond 128, par_tri 64, par_lines 64, mid 128, area 128, vol 128. **There are 0 wrong answers.** The script also filled each fill-in's answers into its boxes and checked the equations, so every 「順に …」 is in box order. The 解説 lines I read and the ones the script parsed are all true, and their last line equals `a`.

## 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| LEVEL (repeat) | kiso3_soji_par_lines | all 32 | The numbers are always {6, 8, 9, 12} (only 4 arrangements across 32 seeds). In every seed, practice (2) uses the same 4 numbers as fill-in (1) with a different unknown. Seed 31337: (1) 「12：8＝…，9：x」 gives x=6; (2) x：8＝9：6 gives x=12, so a student can copy 12 from (1). In effect the step has one problem, and the author's "None is fixed" is not true here. | Draw (1) and (2) independently from a wider pool, keep them apart from each other and from the 例 (4, 6, 10, 15), and add a 2nd practice item. |
| LEVEL (help fading) | kiso3_soji_par_tri | all 32 | The fill-in is always 「AD：DB＝AE：EC」. The only practice item is always the other kind, 「AD：AB＝DE：BC」, which also needs AB＝AD+DB first. So the scaffolded kind is never practised, and the practised kind is never scaffolded. | Use 2 fill-ins (one of each kind) and 2 practice items (one of each kind), or split it into two steps. Sheet 3 has about 1/8 of the page free at the bottom. |
| FIGURE | kiso3_soji_corr, kiso3_soji_len; sheets 1 and 2 | corr 31337, 31338; len 31337 (1)(2)(4), 31338 (2); sheet 1; sheet 2 ⑦ | The labels C and E of the two triangles touch and read as 「C E」 / 「CE」. | Widen the gap between the triangles, or move the C and E labels outward. |
| FIGURE | kiso3_soji_len (sheet 2), kiso3_soji_par_tri (sheet 3) | sheet draws | On sheet 2, labels in ⑥ and ⑧ are drawn at about 60% of text size (A, B, C, E, F, 15, 20, 24, x). In ⑦ the triangle DEF is tiny and 「4」 is squeezed inside its arc. On sheet 3, par_tri (1) has 「4」「6」「6」 crowded round A with overlapping arcs, and in (2) the 「x」 and 「4」 arcs overlap near D. | Make every label at least text size, give each figure a minimum size, and draw fewer arcs near one vertex. |
| LAYOUT | prop on sheet 2 ③④; area and vol on sheet 5 ③⑦ | sheets | These practice items need 3–4 lines of working (ratio → proportion → product → division) but have only the question line and the answer box (余白 8–9 mm). Sheet 2 is 98–99% full. check.cjs now warns: 「hoshu_kiso3_soji_2：10 回中 2 回，2 ページになる」. | Give these items more `sp`. Sheet 5 has room. On sheet 2, shrink the len figures or the 例 box to make room. |
| WORDING | kiso3_soji_cond | all | The ポイント says 「三角形の相似条件は次の 3 つ。」 but the three conditions are printed inside the 【例】 box, so the box holds the rule and the actual example is pushed to a third line. | Put ①②③ in the ポイント (2 lines) and keep only the △PQR line in the 例. |
| WORDING | kiso3_soji_vol (4) | 31337, 31338 and others | 「相似な 2 つの図形の体積比が 27：125 のとき」 – a volume ratio belongs to 立体. | Write 「相似な 2 つの立体の体積比が…」. |
| WORDING | kiso3_soji_par_lines (1) | all | 「右の比も同じだから 9：x について，9×□＝x×□」 is awkward. | Write 「右の線分の比も 3：2 だから 9：x＝3：2，9×□＝x×□」. |
| WORDING (minor) | kiso3_soji_corr; area; vol | all | The corr 【例】 is 4 lines (the rule allows 2–3). The area and vol 【例】 are 3 long lines. | Shorten them. |
| LEVEL (minor) | kiso3_soji_prop | e.g. 31337 (4) | x in the first place (「x：10＝12：15」) only appears in practice items, never in the 例 or a fill-in. The ポイント covers it. | Optional: let fill-in (2) sometimes put x in the first place. |
| LEVEL (minor) | len; area; vol | len 6/32, area 5/32, vol 4/32 seeds | Two items in one block use the same ratio pair. Example: len 31338 (1) and (2) both start 「15：10＝□：□」. They are different problems, but the variety is low. | Add a distinctness guard on the ratio. |
| LAYOUT (minor) | sheet 3 | – | Sheet 3 numbers its blocks 1 and 2 with items (1)–(4). Sheets 1, 2, 4 and 5 number all items ①…⑫ in one run. | Use one numbering style on all sheets. |

## 3. Sheets
All 5 sheets are 1 page. check.cjs ends 「✓ まちがいなし（注意 1 件）」; the warning is that sheet 2 goes to 2 pages in 2 of 10 draws. The steps come in a sensible order, and the sheet memos match what is on the sheets. No sheet has a しあげ block, so there is nothing borrowed to check for scope.

- **Sheet 1:** fine, apart from the 「C E」 labels.
- **Sheet 2:** too tight, with almost no space to write under the practice items and small figure labels.
- **Sheets 3 and 4:** the par_tri and par_lines blocks are thin, and about 1/8 of each page is empty at the bottom.
- **Sheet 5:** the practice items need more space to write.

A teacher would hand out sheets 1, 4 and 5 after small fixes; sheets 2 and 3 need the figure and space fixes first. The title on sheet 4, 「ℓ∥m∥n」, renders correctly in the image; the text preset listing only drops the `$\ell$`.

## 4. Not checked
- The figures' sizes and labels in the other 30 seeds: the figure JSON is cut short in the dump. Instead I measured lengths in the images of 2 seeds each for len, par_tri and par_lines (all sides to scale within about 3%), plus the figures on the sheets. corr was checked as similar in one seed only.
- area and vol have no figures at all (the dumps show no 〔図〕), so there was nothing to look at.
- In mid the angle in the shared figure is not to scale, but it has no number on it, so this is fine.
- I took the answer view (`--view x`) of the generators corr, par_tri, par_lines and mid only. I skipped `--view x` for the 5 sheets to stay within the call budget.
- I did not check len items against its 【例】 numbers (6, 9, 8).

## 5. Judgement
**Is each step small enough for a weak student?**
- corr: yes.
- ratio: yes.
- prop: yes.
- len: yes. The fill-ins name the corresponding sides; the practice items make the student find them in the figure, which is an acceptable jump.
- cond: yes.
- **par_tri: no.** It has two rules and only 1 fill-in + 1 practice, and the practice is always the kind that was not scaffolded.
- **par_lines: no in its current form.** One rule is small enough, but 1+1 items with the same four numbers is effectively one problem.
- mid: yes.
- area: acceptable but heavy. It has three sub-skills in 4 items, and working back from an area ratio to the 相似比 has no fill-in.
- vol: same as area.

**The author's doubts:**
- **Short steps (par_tri and par_lines with 1 fill-in + 1 practice): change.** They are not enough, for the reasons above. Use the free space on sheets 3 and 4: par_tri 2+2 (one of each kind), par_lines 1+2 with its own numbers.
- **corr and len figures not checked as images: change.** The C and E labels touch, and the len labels shrink on sheet 2.
- **area and vol figures not checked: keep.** They have no figures.
- **par_tri: D label touching the dotted lines: change (minor).** It is readable in seeds 31337 and 31338, but the labels and arcs near A and D are crowded on sheet 3.
- **150–210 px figure size: change.** At that size the labels go below text size, and DEF in sheet 2 ⑦ is tiny.
- **Sheet 4 title without 「3 本の」: keep.** 「平行線と中点連結定理」 is clear.
- **Page-fit margin: change.** The current check.cjs warns that sheet 2 goes to 2 pages in 2 of 10 draws, so the report's "no warnings" is out of date, and sheet 2 has too little writing space.
- **presets not run: keep.** I ran it and the listing is fine.

My notes are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3soji/notes.md` and the checker script is `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3soji/chk.py`. The images (s1.png–s5.png and the generator shots) are in the same folder.
