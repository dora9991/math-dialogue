# 数学オリンピック 予選の「類題」作り（年度別）

For each contest year you are given the **official preliminary paper** (scanned images or PDF, outside the repo)
and you write a set of **original analogous problems (類題)** to go with it, one per original problem.
These go on a public site. The originals are copyrighted by the 数学オリンピック財団: **never copy, transcribe,
translate or lightly reword them** — not in the problem files, not in your reports, not in verify scripts.

**First read `docs/OMOGI_TASK.md` §2 (data format, `q`, `a`, `e`, TeX subset), §4 (verification), §7, §8.**
Everything there applies, with the changes below.

## 1. What a 類題 is here

For original problem k, write problem k with:
- the **same field, the same core idea / technique, and about the same difficulty**;
- a **new setting and new wording**: change the story, the object, the condition structure — not only the numbers.
  (e.g. a counting on a grid can become a counting of routes/seatings with the same principle; a triangle
  configuration can become a trapezoid or circle configuration that needs the same lemma.)
- an answer that differs from the original's. A solver who memorised the original's answer must gain nothing.
- **answer-only** (答えだけ). Early JJMO papers have proof problems; turn those into "…を求めよ" problems
  built on the same idea.
- self-contained text, **no figures**; describe geometry fully in words so it is unique. If an original truly
  cannot be mimicked without a picture, use a related technique in the same field and say so in the report.
- if the original is a well-known classic, pick a fresher variation of the technique rather than the classic.

The number of problems equals the original's (usually 12; early JJMO 9).

### 1.1 Too close = not allowed (learned from the first 10 sets, where almost all of the 120 had to be rewritten)

Compare each problem with the original 問k **and every other problem of that paper**. Keeping **any** of these makes it
too close, even if the numbers, shape or story change:
- its figure or configuration (the same construction on a different polygon, or 2D→3D, still counts);
- the form of its equation, expression, inequality or functional equation;
- its defined operation, game, rewriting rule or condition on cells / sequences;
- the sentence skeleton (「…とよぶ。…を置く方法は何通りか」 with another object);
- the same list of divisors / moduli / sizes with a different condition;
- the same goal with the same kind of givens (e.g. cyclic quadrilateral, two opposite sides and a ratio, max area).

If in doubt, replace. Sharing only a broad technique (parity, power of a point, inclusion–exclusion) is fine.
A replacement has a new object **and** a new question, not a variation.

Work in this order so the original does not steer your wording:
1. For each 問k, write an **idea card** of one line in abstract words (e.g. 「対称性で場合を 1/4 にして数える」, 「方べきの定理で長さを出す」), not mentioning the original's objects.
2. Close the original. From the cards only, invent new problems.
3. Then look at the original once more and replace anything that matches the list above.

## 2. Files (id = `jjr05`…`jjr25` or `jr18`…`jr37`; `jjr25` = JJMO 第25回, `jr37` = JMO 第37回)

1. `src/tpl_x/x_omogi_<id>.js`:
```js
GK.reg({ unit: 'omogi', id: 'jjr25', sub: 'jjrui', kw: '数学オリンピック 予選 類題 JJMO ', blocks: [{
  key: '1', sec: 1, no: '', level: 4, name: 'JJMO 第25回 予選の類題', kw: '整数 場合の数 図形 代数',
  instr: '次の 12 問に答えよ。答えだけを書けばよい。（時間 3 時間）', fig: null,
  items: [ { no: '問1', q: '…', a: '$…$', e: '…', sp: 14, pts: 1, lv: 3 }, /* … */ ] }] });
```
- `sub`: `'jjrui'` for `jjr*`, `'jrui'` for `jr*`. kw on the set `'… 類題 JJMO '` / `'… 類題 JMO '`.
- `instr`: use the number of problems and the original paper's time limit.
- `lv` 3 for the first half, 4 for the second half. `sp` 12–16; the set must fit in **2 A4 pages**.
2. `docs/omogi_reviews/ruidai/verify_<id>.cjs` — independent brute-force / numeric check of every answer
   (`node docs/omogi_reviews/ruidai/verify_<id>.cjs` ends with `ALL OK`).
3. `docs/omogi_reviews/ruidai/author_<id>.md` — a table `| 問 | 分野 | 考え方（自分の言葉で 1 行） | 答え | 検証 |`
   plus short notes. **Do not quote or summarise the original problem statements.**

## 3. Check before finishing (from `print-maker/`, one plain command per Bash call)

- your verify script → `ALL OK`
- `node tools/check.cjs --unit omogi --seeds 1` → `✓ まちがいなし`; `hoshu_omogi_<id>` ≤ 2 pages.
  (Errors in other ids are other authors' work in progress: wait and rerun; never edit their files.)
- `node tools/show.cjs dump omogi_<id>_1 --unit omogi --noans` — read it once as a student.
