# 数学オリンピック 予選の「類題」作り（年度別）

One sheet per contest year, one new problem per original problem. The sheets go on a public site. The originals are
copyrighted by the 数学オリンピック財団: **never copy, transcribe, translate or lightly reword them** — not in problem files,
reports, scripts or comments. Nothing that describes an original goes into the repository.

## 0. Three roles, three separate agents (so the author is never steered by the original)

| role | may read originals? | writes |
|---|---|---|
| card writer | yes | idea cards, **outside the repo** |
| author | **no** — only the cards | the problem file, verify script, author note |
| checker | only **after** solving blind | fixes (see `RUIDAI_REVIEW.md`) |

(Background: when authors looked at the originals while writing, almost every problem came out as a variation of the
original and had to be rewritten.)

### 0.1 Idea cards (card writer)

One file per set, one line per original problem:

`問k | 分野（代数・整数・場合の数・幾何） | 使う考え方・定理（抽象的に） | 難しさ 1〜5 | 決め手の手数（1〜4 段） | 答えの型（個数・長さ・面積・値・最大最小 など）`

plus one header line: number of problems and time limit. A card must **not** contain any object, figure, shape of the
configuration, number, formula, rule, or wording of the original: a reader of the card must be unable to reconstruct the
problem. Good: 「整数｜最大公約数の性質で式を落とす」. Bad: 「円に内接する四角形の対角線の長さ」, 「マス目の塗り分け」.

## 1. What the author writes

**First read `docs/OMOGI_TASK.md` §2 (data format, `q`, `a`, `e`, TeX subset), §4 (verification), §7, §8.**
Everything there applies, with the changes below.

For each card, one problem of that field, idea and difficulty:
- your own setting and wording; make it a real contest problem (needs an idea, not only computation), at the card's
  difficulty. JMO cards of difficulty 4–5 must not come out as one-step exercises.
- avoid textbook classics and famous olympiad problems; vary objects across the set (do not use grids/circles repeatedly).
- **answer-only** (答えだけ), unique answer.
- self-contained text, **no figures**; describe geometry fully in words so it is unique and exists.

## 1.1 "Too close to the original" (used by the checker)

Too close if **any** of these matches the original 問k **or any other problem of that paper**, even if numbers, shape or
story differ:
- its figure or configuration (the same construction on a different polygon, or 2D→3D, still counts);
- the form of its equation, expression, inequality or functional equation;
- its defined operation, game, rewriting rule or condition on cells / sequences;
- the sentence skeleton (「…とよぶ。…を置く方法は何通りか」 with another object);
- the same list of divisors / moduli / sizes with a different condition;
- the same goal with the same kind of givens (e.g. cyclic quadrilateral, two opposite sides and a ratio, max area).

If in doubt, replace. Sharing only a broad technique (parity, power of a point, inclusion–exclusion) is fine.
A replacement has a new object **and** a new question, not a variation.

## 2. Files (id = `jjr05`…`jjr25` or `jr18`…`jr37`; `jjr25` = JJMO 第25回, `jr37` = JMO 第37回)

1. `src/tpl_x/x_omogi_<id>.js`:
```js
GK.reg({ unit: 'omogi', id: 'jjr25', sub: 'jjrui', kw: '数学オリンピック 予選 類題 JJMO ', blocks: [{
  key: '1', sec: 1, no: '', level: 4, name: 'JJMO 第25回 予選の類題', kw: '整数 場合の数 図形 代数',
  instr: '次の 12 問に答えよ。答えだけを書けばよい。（時間 3 時間）', fig: null,
  items: [ { no: '問1', q: '…', a: '$…$', e: '…', sp: 14, pts: 1, lv: 3 }, /* … */ ] }] });
```
- `sub`: `'jjrui'` for `jjr*`, `'jrui'` for `jr*`. kw on the set `'… 類題 JJMO '` / `'… 類題 JMO '`.
- `instr`: use the number of problems and the time limit on the card's header line.
- `lv` 3 for the first half, 4 for the second half. `sp` 12–16; the set must fit in **2 A4 pages**.
2. `docs/omogi_reviews/ruidai/verify_<id>.cjs` — independent brute-force / numeric check of every answer
   (`node docs/omogi_reviews/ruidai/verify_<id>.cjs` ends with `ALL OK`, within a few minutes).

## 3. Check before finishing (from `print-maker/`, one plain command per Bash call)

- your verify script → `ALL OK`
- `node tools/check.cjs --unit omogi --seeds 1` → `✓ まちがいなし`; `hoshu_omogi_<id>` ≤ 2 pages.
  (Errors in other ids are other agents' work in progress: ignore them and never edit their files.)
- `node tools/show.cjs dump omogi_<id>_1 --unit omogi --noans` — read it once as a student.
