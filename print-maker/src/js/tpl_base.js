/* ================================================================
   tpl_base.js — 問題テンプレートの登録と生成
   すべてオリジナル問題（入試・問題集の「出題パターン」を参考にした自作）
   ================================================================ */
'use strict';

/* g は学年（1〜3）。同じ学年の中は教科書の順。
   g: 0 は「補習」（学年をまたぐもの）。grp は補習の中の見出し（苦手な人向け／得意な人向け）。
   mix: true は，ほかの単元の問題を組み合わせるテンプレートだけの単元（自分の問題は持たない。問題を選ぶ画面には出さない）。
   補習の単元は，問題が 1 つも入っていなければ一覧から外す（tpl_sub.js の最後） */
const UNITS = [
  { id: 'sei', name: '正負の数', hue: 214, g: 1 },
  { id: 'moji', name: '文字と式', hue: 152, g: 1 },
  { id: 'hou', name: '方程式', hue: 28, g: 1 },
  { id: 'hirei', name: '比例・反比例', hue: 280, g: 1 },
  { id: 'heimen', name: '平面図形', hue: 338, g: 1 },
  { id: 'kukan', name: '空間図形', hue: 190, g: 1 },
  { id: 'shiryo', name: '資料の活用', hue: 92, g: 1 },
  { id: 'shiki', name: '式の計算', hue: 160, g: 2 },
  { id: 'renri', name: '連立方程式', hue: 32, g: 2 },
  { id: 'ichiji', name: '一次関数', hue: 268, g: 2 },
  { id: 'heikou', name: '平行と合同', hue: 348, g: 2 },
  { id: 'shoumei', name: '三角形と四角形', hue: 318, g: 2 },
  { id: 'kakuritsu', name: '確率', hue: 48, g: 2 },
  { id: 'hakohige', name: 'データの分布', hue: 100, g: 2 },
  { id: 'tenkai', name: '展開と因数分解', hue: 172, g: 3 },
  { id: 'heihou', name: '平方根', hue: 204, g: 3 },
  { id: 'niji', name: '二次方程式', hue: 18, g: 3 },
  { id: 'kansu2', name: '関数 y=ax²', hue: 292, g: 3 },
  { id: 'soji', name: '相似な図形', hue: 330, g: 3 },
  { id: 'enshu', name: '円周角', hue: 2, g: 3 },
  { id: 'sanhei', name: '三平方の定理', hue: 236, g: 3 },
  { id: 'hyohon', name: '標本調査', hue: 80, g: 3 },
  { id: 'fuku', name: '小学校の復習', hue: 36, g: 0, grp: '苦手な人向け' },
  { id: 'kiso1', name: '基礎がため 中1', hue: 150, g: 0, grp: '苦手な人向け' },
  { id: 'kiso2', name: '基礎がため 中2', hue: 172, g: 0, grp: '苦手な人向け' },
  { id: 'kiso3', name: '基礎がため 中3', hue: 196, g: 0, grp: '苦手な人向け' },
  { id: 'nzukei', name: '中学入試の図形', hue: 338, g: 0, grp: '得意な人向け' },
  { id: 'olym', name: '数学オリンピックに挑戦', hue: 266, g: 0, grp: '得意な人向け' },
  { id: 'omogi', name: '数学オリンピック 予選（模試・類題）', hue: 250, g: 0, grp: '得意な人向け' },
  { id: 'chal1', name: 'チャレンジ 中1（週ごと）', hue: 318, g: 0, grp: '得意な人向け', mix: true },
  { id: 'chal2', name: 'チャレンジ 中2（週ごと）', hue: 292, g: 0, grp: '得意な人向け', mix: true },
  { id: 'chal3', name: 'チャレンジ 中3（週ごと）', hue: 228, g: 0, grp: '得意な人向け', mix: true },
  { id: 'gakusui', name: '学推対策 中1（1月）', hue: 205, g: 0, grp: '学力推移調査' },
];
const GRADES = [1, 2, 3, 0];
const gradeName = (g) => (g ? '中' + g : '補習');
const unitG = (id) => (UNITS.find((u) => u.id === id) || { g: 1 }).g;
const unitsOfG = (g) => UNITS.filter((u) => u.g === g);
const LVNAME = ['', '基本', '標準', '応用', '入試'];
const TPL = [];
const srcFile = () => (typeof document !== 'undefined' && document.currentScript && document.currentScript.dataset.src) || '';
function T(o) { o.order = TPL.length; o.kind = o.kind || 'item'; o.file = srcFile(); TPL.push(o); return o; }
const tplById = (id) => TPL.find((t) => t.id === id);
/* 大問の指示文の中の【ポイント】【例】【ヒント】…で始まる行から後ろは，うすい枠（ポイントの枠）にして出す。
   { head: 見出しにする部分, tip: 枠に入れる部分（無ければ ''） } */
const TIP_KEYS = 'ポイント|例|ヒント|やり方|考え方|たしかめ|公式|ことば';
const TIP_RE = new RegExp('(^|\\n)(?=【(' + TIP_KEYS + ')】)');
function splitTip(instr) {
  const s = String(instr || ''), m = s.match(TIP_RE);
  if (!m) return { head: s, tip: '' };
  return { head: s.slice(0, m.index), tip: s.slice(m.index + m[1].length) };
}
/* 一覧などに出す短い指示文（ポイントの枠の中身はのぞく） */
const instrHead = (instr) => plainText(splitTip(instr).head);
const defPts = (level) => [0, 3, 4, 6, 8][level] || 3;

/* 小問ごとの難しさ（1〜4）。大問の中で (1) は基本，(3) は入試…のように分けたいときに，gen の返り値に lv を書く。書かなければ問題全体の level */
const okLv = (v) => ([1, 2, 3, 4].includes(v) ? v : undefined);
/* もとからある大問に，小問ごとの難しさをあとから付ける：setLvs('shiki_ex_calendar', [2, 3, 3, 4]) */
const setLvs = (id, lvs) => { const t = tplById(id); if (t) t.lvs = lvs; else if (typeof console !== 'undefined') console.warn('setLvs: 未定義のテンプレートID:', id); };
/* 「答」のらんがいらない問題か（問題の面で，らんを出さない）。
   ・答えが図にかくものだけ（グラフをかく・作図など）：答えの文が「（図の赤い…）」で始まる
   ・証明・説明だけ：問題の文が「証明しなさい。」「説明しなさい。」で終わる
   ・穴うめ：問題の文に書きこみ用の枠（\ana・\anaw）がある
   証明・作図は，問題の文に「また，」（ほかに求めるもの）があるときは，らんを出す */
const figOnlyAns = (it) => {
  const q = String((it && it.q) || ''), a = String((it && it.a) || '');
  /* 穴うめ（書きこみ用の枠 \ana・\anaw がある）：枠に直接書くので，らんは出さない */
  if (/\\anaw?(?![A-Za-z])/.test(q)) return true;
  if (/また，/.test(q)) return false;
  if (/^（図の赤い/.test(a)) return true;
  /* 作図で求める問題：図にかき入れるので，らんは出さない */
  if (/作図(しなさい|によって求めなさい)。/.test(q)) return true;
  /* 証明しなさい・説明しなさい で終わる問題（ほかに求めるものがない）：空いた所に書くので，らんは出さない */
  return /(証明|説明)しなさい。?\s*$/.test(q);
};
/* 答えのらんの幅（mm）。答えが「数を 5 つ」「ことばを 4 つ」のように長いときだけ，問題の側で aw: 75 のように付ける */
const okAw = (v) => (typeof v === 'number' && v >= 20 && v <= 170 ? Math.round(v) : undefined);
/* 解説（e）：生徒向けの考え方・途中式。「解説つき」の表示・印刷・Word にだけ出る。書き方は docs/EXPLAIN_TASK.md */
const okE = (v) => (typeof v === 'string' && v.trim() ? v : undefined);
/* 生成し直した問題 n の解説を，紙面の問題 dst に写す（無ければ消す） */
const copyE = (dst, n) => { if (n && n.e) dst.e = n.e; else delete dst.e; };
/* 問題を 1 つ作る。条件に合う数がまれに見つからず失敗することがあるので，そのときは決まった別の種で作り直す
   （同じ seed からは，いつも同じ問題ができる） */
function genRes(tpl, seed) {
  let err;
  for (let k = 0; k < 6; k++) {
    try { return tpl.gen(rng(((seed >>> 0) + k * 104729) >>> 0)); } catch (e) { err = e; }
  }
  throw err;
}
function genItem(tpl, seed) {
  const res = genRes(tpl, seed);
  return {
    id: uid(), q: res.q, a: res.a, fig: res.fig || null,
    sp: res.sp !== undefined ? res.sp : (tpl.sp !== undefined ? tpl.sp : 16),
    pts: res.pts !== undefined ? res.pts : (tpl.pts !== undefined ? tpl.pts : defPts(tpl.level)),
    gen: { t: tpl.id, s: seed },
    lv: okLv(res.lv),
    aw: okAw(res.aw !== undefined ? res.aw : tpl.aw),
    e: okE(res.e),
  };
}
function genBlock(tpl, seed) {
  const res = genRes(tpl, seed);
  return {
    id: uid(), instr: res.instr, fig: res.fig || null, grid: res.grid || 1, gen: { t: tpl.id, s: seed },
    /* no：大問・小問の番号を決めて出すとき（学推対策の「③」「問1」など）。ふつうは書かない */
    no: typeof res.no === 'string' ? res.no : undefined,
    items: res.items.map((it, i) => ({ id: uid(), q: it.q, a: it.a, fig: it.fig || null, sp: it.sp !== undefined ? it.sp : 14, pts: it.pts !== undefined ? it.pts : 4, lv: okLv(it.lv) || okLv((tpl.lvs || [])[i]), aw: okAw(it.aw), e: okE(it.e), no: typeof it.no === 'string' && it.no ? it.no : undefined })),
  };
}

/* 式木の補助：負の数は (…) で包む / 先頭ならそのまま */
const Lp = (v) => { const f = F(v); return f.n < 0 ? Gp(N(f)) : N(f); };
const Lf = (v) => N(v);
const Sg = (v) => Gp(N(v), true);
/* 括弧つき符号数の TeX */
const sgnTx = (v) => txs(v);
const listJoin = (arr, sep) => arr.join(sep || '，');
const pick2 = (r, arr) => { const a = r.pick(arr); let b; let k = 0; do { b = r.pick(arr); k++; } while (b === a && k < 50); return [a, b]; };

/* ================================================================
   自由図形（FIG.draw）を組み立てる小さな道具（テンプレート用）
   座標は「目もり」単位・左下が原点・上が +y。w,h は図の大きさ（目もり），u は1目もりの px。
   図の中の名前や長さは k:'a' にすると「解答にだけ表示（赤）」になる。
   ================================================================ */
const DK = {
  fig(w, h, u, objs, o) { o = o || {}; const f = { t: 'draw', p: { w, h, u, grid: !!o.grid, objs } }; if (o.sc) f.sc = o.sc; if (o.al) f.al = o.al; return f; },
  poly: (pts, names, fill, o) => Object.assign({ t: 'poly', pts, names: names || [], fill: fill || 'none', dash: false, k: 'q' }, o),
  seg: (a, b, o) => Object.assign({ t: 'seg', a, b, k: 'q' }, o),
  circ: (c, r, o) => Object.assign({ t: 'circle', c, r, fill: 'none', k: 'q' }, o),
  sect: (c, r, a0, a1, o) => Object.assign({ t: 'sector', c, r, a0, a1, fill: 'none', k: 'q' }, o),
  arc: (c, r, a0, a1, o) => Object.assign({ t: 'arc', c, r, a0, a1, k: 'q' }, o),
  pt: (p, n, pos, o) => Object.assign({ t: 'pt', p, n: n || '', pos: pos === undefined || pos === null || pos === '' ? 'auto' : pos, k: 'q' }, o),
  txt: (p, s, o) => Object.assign({ t: 'text', p, s, k: 'q' }, o),
  ra: (v, a, b, o) => Object.assign({ t: 'ra', v, a, b, k: 'q' }, o),
  ang: (v, a, b, s, o) => Object.assign({ t: 'ang', v, a, b, s, k: 'q' }, o),
  /* 長さ：a と b を点線の弧でむすび，弧のまん中に s を書く。off の符号でふくらむ向き（a→b の右側が正） */
  dim: (a, b, s, off, o) => Object.assign({ t: 'dim', a, b, s, off: off === undefined ? 0.7 : off, k: 'q' }, o),
  /* 長さの弧を，点 p のある側（dimTo）／ない側（dimAway）へふくらませる */
  dimTo(a, b, s, p, off, o) { const cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); return DK.dim(a, b, s, (cr > 0 ? -1 : 1) * Math.abs(off === undefined ? 0.7 : off), o); },
  dimAway(a, b, s, p, off, o) { const cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); return DK.dim(a, b, s, (cr > 0 ? 1 : -1) * Math.abs(off === undefined ? 0.7 : off), o); },
  ans: (o) => Object.assign({}, o, { k: 'a' }),
  /* 円弧上の点列（度）。多角形で弧をふくむ領域を塗るときに使う */
  arcPts(c, r, a0, a1, n) { const o = []; n = n || 24; for (let i = 0; i <= n; i++) { const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; o.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); } return o; },
};
/* 検算用：分数の一致をきびしく確かめる（tpl_hou.js の assertEq と同じ働き。読み込み順に依らず使える） */
const chkEq = (l, r, msg) => { if (F(l).cmp(F(r)) !== 0) throw new Error('検算NG ' + (msg || '')); };
/* 検算（数でないもの）：2 つを JSON にして同じかどうか（組の一覧・並びなど）。cond だけ渡すなら chkOk(cond, msg) */
const chkSame = (l, r, msg) => { if (JSON.stringify(l) !== JSON.stringify(r)) throw new Error('検算NG ' + (msg || '')); };
const chkOk = (cond, msg) => { if (!cond) throw new Error('検算NG ' + (msg || '')); };

