The nzukei_rittai part is finished: 16 generators and 5 one-page sheets, and the last `check.cjs` run ends ✓ with no warnings.

**Files**
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_nzukei_rittai.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_nzukei_rittai.js`

The temporary test sheets (90–105 and 99) have been removed. I touched no other files, ran no git, did not run `build.cjs`, and used one plain command per shell call.

**Generators** (level 2/3/4 = 5/7/4; there are 16 rather than about 15, so level 3 has one more than the 6 asked for). The "fixed this session" column covers the figure fixes since the pause.

| id (`nzukei_rittai_…`) | lvl | kind | description | fixed this session |
|---|---|---|---|---|
| tsumiki | 2 | 積み木 | surface area of stacked cubes (6 directions) | – |
| nuri | 2 | 色ぬり | painted cube/cuboid cut up: 3/2/1/0-face counts | – |
| omori | 2 | おもり | weight in a tank: sinks / tall / overflow | weight's dims moved (width top-front, depth bottom-right, height back-right); wider gap so they no longer touch the tank's labels |
| kaiten | 2 | 回転体 | volume: steps / donut / cone+cylinder / hollow | vertical edges' dims now bulge outward (new `polyDim`); ℓ label moved |
| tenkai_men | 2 | 展開図 | opposite faces / dice numbers in a net | – |
| ensui | 3 | 円すい展開図 | central angle / surface area / rolling | radius label moved below the base (it was sitting inside the ellipse) |
| kaiten_hyomen | 3 | 回転体 | surface area (2–3 steps, cone, pencil, donut) | `polyDim` as in kaiten |
| bou | 3 | 棒 | rod: base area / lift / lift by water drop | – |
| katamuke | 3 | 傾ける | tilted container: AP / spilled water / depth afterwards | – |
| ana | 3 | くりぬき | rectangular hole (volume and surface area); drilled 4³/5³ cube count | hole dims removed from the figure (they overlapped dashed lines; the text gives them); hole size limited relative to the box |
| tenkai_ten | 3 | 展開図 | coinciding points/edges of a cube net, with the zipper explanation | labels at inner corners no longer land inside cells |
| setsudan | 3 | 切断 | cut shape (7 kinds); corner tetrahedron volume | tiny corner triangles avoided (each FP/FQ/FR ≥ side/3); figure smaller |
| views | 4 | 見えない部分 | max/min cube count from 3 views | – |
| setsudan_dai | 4 | 切断 | frustum volume after extending to a pyramid | BC dim removed from the figure (it collided with the label B; BC is in the text) |
| himo | 4 | ひも | shortest string over 2, 3 or 4 faces | – |
| dan | 4 | 段/L字容器 | stepped container flipped or laid on its side | – |

**Sheets** (all `kind: 'hoshu'`, subtitle 中学入試の図形に挑戦・立体)

| id | name | pages | fill % |
|---|---|---|---|
| hoshu_nzukei_rittai_1 | 立体 ① 積み木・色ぬり・展開図（標準） | 1 | 89–95 |
| hoshu_nzukei_rittai_2 | 立体 ② 水の深さ（標準〜応用） | 1 | 91–97 |
| hoshu_nzukei_rittai_3 | 立体 ③ 回転体・円すい（応用） | 1 | 93–95 |
| hoshu_nzukei_rittai_4 | 立体 ④ 展開図・切断・くりぬき（応用） | 1 | 87–97 |
| hoshu_nzukei_rittai_5 | 立体 ⑤ 見えない部分を考える（難関校レベル） | 1 | 93–97 |

**Last check lines:** `nzukei 0 5 7 4 大問 0・追加 16` … `結果：✓ まちがいなし`

**What I verified**
- **Dumps:** 40 seeds of every generator, re-run after the last edits, show 0 ✗ lines.
- **Re-solving:** I re-solved 3 instances of each generator by hand. There were 0 mismatches. The checks included nuri 94/60 and 36/16, omori 520 and 14, the kaiten volumes, ensui 24π and 210°, kaiten_hyomen 264π and 262π, bou 64/36/1, katamuke 15/13/16, ana 208/288, setsudan 968/709 and ひし形, views 21/15 and 17/13, setsudan_dai 255/190/49/840, himo 3.5/6, 2.5/3.5, 4.5 and 3.5/7.5, and dan 6.5/4.6/8.8/7.
- **Images:** I looked at an image of every generator's variants in a 6-item test sheet, and the fixed ones again after each fix. I also looked at every final sheet in question view or in answer view (`--view x`): 1, 2 and 4 in question view, and 3, 4 and 5 in answer view.
- **Presets:** `show.cjs presets` lists all 5 sheets correctly. The "0 点" there is the same as in `hoshu_nzukei_en`.

**Not verified:** I did not check images for every one of the 200 seeds per generator. Only sheet 4 (in both views), the omori figure on sheet 2 and an ana test sheet were re-shot after the final size and figure tweaks. Those tweaks were ana/setsudan figure sizes, removing the ana hole dims, and the last move of the omori weight's dims.

**Uncertainties**
- **Sheet 4 is close to a second page:** one earlier run reached 100%. The current 87–97% depends on smaller figures (setsudan 110–112 px, ana 125–130 px, tenkai_ten 135 px), so its cube nets stay a little small.
- **Crowded labels in cube nets:** the renderer moves labels that collide, so in dense nets two names can sit close together (e.g. "M N"). Every one I saw was outside the net and next to its own vertex.
- **Labels touching dashed lines:** in ana and setsudan figures some labels still overlap hidden dashed lines, though the white halo keeps them readable.
- **Hole size only in the text:** the ana hole's size now appears only in the text, not in the figure. A reviewer may want it drawn.
- **Two corners stay inside the figure:**
  - In setsudan 'vol', the label F sits inside the shaded triangle. F is inside the projected triangle, so no outside spot exists.
  - In katamuke, the top edge DC is not drawn because the container has no lid; this is correct but worth a glance.
