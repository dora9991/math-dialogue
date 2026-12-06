The part is built and `node tools/check.cjs --unit kiso3_k3sanhei --seeds 30` ends 「✓ まちがいなし」, but it does not match the brief. It has 10 steps on 5 sheets with no しあげ blocks, only 3 items per step instead of 6, and two real contents (二等辺三角形の高さ, 円すい) are not covered.

I re-solved about 40 dumped instances by hand from the figures and question text, including hyp2, leg2, set30, coord and box. I found no wrong answer. I did not dump or hand-check hyp1, leg1, judge, set45 or rect, and I did not look at the answer view (`--view x`) of every sheet.

**Why the shape differs**
- 4 items per step with a figure each needs about 1.3 pages for two steps. Only 3 items per step in a 3-column grid fits one page, with two steps and no しあげ.
- Each step is 1 fill-in plus 2 practice items.
- The step to see first is `kiso3_sanhei_hyp2`.
- Each √ step's fill-in is the harder case (the answer needs simplifying), then practice goes easy to hard. 判定 uses the 「ならない」 case as its fill-in.
- No しあげ generators exist. The brief's rule for borrowing the original `sanhei_*` ones was never reached.

**Generators** (all level 1, `kind: 'block'`, none `fixed`, ids `kiso3_sanhei_<name>`, each with a per-item figure unless noted)

| id | what it does |
|---|---|
| `hyp1` | hypotenuse, whole-number answer (Pythagorean triples) |
| `hyp2` | hypotenuse, answer √n or a√b; the fill-in needs simplifying |
| `leg1` | other side, whole-number answer |
| `leg2` | other side, √n or a√b |
| `judge` | is it a right triangle (a²+b² vs c²); no figure |
| `set45` | 1:1:√2 with figure, 45° marks and equal-length ticks |
| `set30` | 1:2:√3 with figure and 30°/60° |
| `rect` | rectangle diagonal, whole-number then √ |
| `coord` | distance between two lattice points, with a grid figure and right-triangle legs |
| `box` | cuboid diagonal AG, using the app's cuboid figure |

**Sheets** (all `hoshu_kiso3_sanhei_<n>`, 1 page)

| n | title | steps | fill % over 30 seeds |
|---|---|---|---|
| 1 | 三平方の定理 ステップ①　斜辺を求める | hyp1, hyp2 | 84–90 |
| 2 | …②　ほかの辺 | leg1, leg2 | 85–92 |
| 3 | …③　判定・45° | judge, set45 | 82 |
| 4 | …④　30°・長方形 | set30, rect | 82–88 |
| 5 | …⑤　座標・直方体 | coord, box | 90–97 |

The final check reported 1 page for each sheet. The answer view runs to 2 pages for sheets 2 and 5.

**Not sure**
- **Missing content:** 二等辺三角形の高さ and 円すいの高さ from the parts table are not covered.
- **Sheet fill:** sheets 3 and 4 sit at about 82%. Sheet 5 reaches about 97% in the worst seeds, so it is on the edge of spilling onto a second page.
- **Items per step:** one fill-in and two practice may be thin for weak students. Practice `sp` is only 3, and 判定 practice uses 16, so writing room rests on the answer box. There is no room to raise it without pushing sheet 5 onto 2 pages.
- **Duplicate answers:** answer values can repeat across items in a step (the same x or c from different triples). I removed this only for `box`.
- **Figure scale:**
  - Long, thin triangles (legs about 1:3 or 1:4) come out small.
  - The 30°/60° figures draw both angle texts outside the vertices next to short arcs. They read acceptably but are tight in thin triangles.
  - `rect` marks right angles only at the two corners the diagonal does not touch.
  - The cuboid figure shrinks the depth edge by 0.8 for the oblique view, so its proportions are only roughly to scale.
- **Wording:** the 例 for 判定 and 座標 use one line with several `→`, so the box runs about three lines. A few 解説 lines wrap into narrow columns in the 3-column answer view.
- **Check script:** `check.cjs` reports 「0点」 for these sheets and `show.cjs presets` prints 0 points as well. I left `pts: 2` as in the brief.

Files are in `/home/user/math-dialogue/print-maker`:
- `src/tpl_x/x_kiso3_k3sanhei.js`
- `src/presets/hoshu_kiso3_k3sanhei.js`

Scratch images are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/kiso3_k3sanhei/`.
