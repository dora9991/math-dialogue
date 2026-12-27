#!/usr/bin/env node
/* ================================================================
   gakusui_import.cjs — 学推対策（中1・1月）の類題を，コツコツくんの問題データからプリントメーカーの形にする
   入力：suii/gaku/core.js と suii/gaku/<セット>.js（GAKU.add({...})。ブランチ claude/kotsu-ganbari にある）
   出力：src/tpl_x/x_gakusui_<セット>.js（GK.reg({...})。tpl_hoshu.js の GK が，まとまりごとにテンプレートにする）

   使い方（print-maker/ で）：
     node tools/gakusui_import.cjs <suii/gaku のフォルダ> [a2 b1 c1 d1]
   suii/gaku が手元にないときは，git show origin/claude/kotsu-ganbari:suii/gaku/<ファイル> > <フォルダ>/<ファイル> で取り出す。

   形の変え方
   ・大問 ＝ まとまり（番号は ①〜⑤ の数字。指示文＝大問のリード文，図＝大問の図）。小問の番号は「問1」…
   ・「問4 (1)」「問4 (2)」のような小問のまとまりは，番号なしのまとまりにする（指示文＝「問4　…次の(1)，(2)に答えなさい。」，
     「わく」の文は枠の図，小問の番号は (1)(2)）。
   ・選択肢は，問題の文が「選び」「番号」を言うときだけ，問題の文の下に出す（答えは「3（…）」）。そうでなければ答えは値。
   ・解説＝「考え方」の文＋「答案の例」（過程を書く問題）。
   ================================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

const dir = process.argv[2];
if (!dir) { console.error('使い方：node tools/gakusui_import.cjs <suii/gaku のフォルダ> [a2 b1 c1 d1]'); process.exit(1); }
const ids = process.argv.slice(3).length ? process.argv.slice(3) : ['a2', 'b1', 'c1', 'd1'];
const out = path.join(__dirname, '..', 'src', 'tpl_x');

/* コツコツくんのしくみ（core.js）を読みこむ：G.parse で答えの TeX を作る */
global.window = {};
// eslint-disable-next-line no-eval
eval(fs.readFileSync(path.join(dir, 'core.js'), 'utf8'));
const G = window.GAKU;
for (const id of ids) {
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(dir, id + '.js'), 'utf8').replace(/^\s*GAKU\./m, 'G.'));
}

const CIRC = ['', '①', '②', '③', '④', '⑤'];
const TAG = { 1: '計算・方程式', 2: '計算・図形・文章題', 3: '文章題', 4: '比例と反比例', 5: '図形' };
const GRP = { A: '1年前の回の形', B: '2年前の回の形', C: '3年前の回の形', D: '4年前の回の形' };

/* KaTeX にしかない書き方を，プリントメーカーの数式（core.js の renderMath）で出せる形に */
const fixTex = (s) => String(s == null ? '' : s)
  .replace(/\\boxed\{\\phantom\{[^}]*\}\}/g, '\\square ')
  .replace(/\\dfrac/g, '\\frac');

/* 図の大きさ（SVG の px → 画面の px）。大問の図は中央に，小問の図は右に */
const vbOf = (svg) => { const m = /viewBox="([^"]+)"/.exec(svg); const v = m ? m[1].trim().split(/[\s,]+/).map(Number) : [0, 0, 300, 200]; return { w: v[2], h: v[3] }; };
const r2 = (x) => Math.round(x * 100) / 100;
function blockFig(svg, lead) {
  if (!svg) return null;
  const { w, h } = vbOf(svg);
  if (w / h > 2) return { svg, sc: r2(Math.min(1, 430 / w)), al: 'c' };
  /* リード文が長いときは，図を右にして文を左に回りこませる（縦の場所を節約） */
  if (String(lead || '').replace(/\$[^$]*\$/g, 'xx').length > 110) return { svg, sc: r2(Math.min(250 / w, 225 / h)), al: 'right' };
  return { svg, sc: r2(Math.min(260 / w, 215 / h)), al: 'c' };
}
/* わくの中の「A：+3.6」のような短い行が続くときは，1 行にまとめる */
function packBox(s) {
  const out = [];
  for (const ln of String(s).split('\n')) {
    const prev = out[out.length - 1];
    if (/^[A-Z]：\S{1,12}$/.test(ln) && prev && /^[A-Z]：/.test(prev) && prev.length < 60) out[out.length - 1] = prev + '　　' + ln;
    else out.push(ln);
  }
  return out.join('\n');
}
function itemFig(svg) {
  if (!svg) return null;
  const { w, h } = vbOf(svg);
  /* 横に長い図（表など）は，問題の文の下に大きく */
  if (w / h > 2) return { svg, sc: r2(Math.min(1, 430 / w)), al: 'c' };
  return { svg, sc: r2(Math.min(195 / w, 205 / h)), al: 'right' };
}

/* 答え（TeX の文） */
const showOpts = (q) => /選び|番号/.test(q.text);
function optTex(p, o) { return p.optText || String(o).indexOf('$') >= 0 ? fixTex(o) : `$${fixTex(o)}$`; }
function valTex(p) {
  let v = p.show;
  if (!v) { const r = G.parse(String(p.value), p.kind); v = r && r.tex ? r.tex : String(p.value); }
  return `$${fixTex(v)}$` + (p.unit ? ' ' + p.unit : '');
}
function ansOf(q) {
  return G.parts(q).map((p) => {
    let v;
    if (p.kind === 'choice') v = showOpts(q) ? `${p.correct + 1}（${optTex(p, p.options[p.correct])}）` : optTex(p, p.options[p.correct]);
    else v = valTex(p);
    /* 文字 1 つの名前（a，b）は「$a=…$」に */
    if (p.label && /^[a-z]$/i.test(p.label) && p.kind !== 'choice' && /^\$[^$]*\$$/.test(v)) return `$${p.label}=${v.slice(1)}`;
    return (p.label ? `${p.label}：` : '') + v;
  }).join('，');
}
/* 選択肢を問題の文の下に（数式だけの短いものは 1 行に，文のものは 1 行に 1 つ） */
function optsText(q) {
  if (!showOpts(q)) return '';
  const lines = [];
  for (const p of G.parts(q)) {
    if (p.kind !== 'choice') continue;
    const os = p.options.map((o, i) => `${i + 1}　${optTex(p, o)}`);
    if (p.optText && p.options.some((o) => String(o).replace(/\$[^$]*\$/g, 'xx').length > 8)) lines.push(...os);
    else lines.push(os.join('　　　'));
  }
  return lines.length ? '\n' + lines.join('\n') : '';
}
function explOf(q) {
  let e = fixTex(q.expl || '');
  if (q.model) e += (e ? '\n' : '') + '【答案の例】\n' + fixTex(q.model);
  return e || undefined;
}
/* 書く場所（mm） */
function spOf(sec, q) {
  if (q.proc) return 38;
  if (sec.no === 1) return 13;
  if (sec.no === 2) return 12;
  return 16;
}
const lvOf = (sec, q) => (q.proc ? 4 : sec.no === 1 ? 1 : sec.no === 2 ? 2 : 3);
function item(sec, q, no, text) {
  return {
    no, q: fixTex(text) + optsText(q) + (q.proc ? '\n（求める過程も書きなさい。）' : ''),
    a: ansOf(q), e: explOf(q), fig: itemFig(q.fig), sp: spOf(sec, q), pts: q.pts || 0, lv: lvOf(sec, q),
  };
}
const stripProc = (s) => String(s).replace(/求める過程も書きなさい。?/g, '').replace(/\s+$/, '');

function convert(set) {
  const blocks = [];
  for (const sec of set.sections) {
    const tag = sec.tag || TAG[sec.no];
    /* 問の並びを，ふつうの問の続きと「問N (k)」のまとまりに分ける */
    const runs = [];
    for (const q of sec.qs) {
      const m = /^問(\d+)(?:\s*\((\d+)\))?$/.exec(String(q.no).trim());
      if (!m) throw new Error(`${set.id} 大問${sec.no}：問の番号が読めない「${q.no}」`);
      const main = m[1], sub = m[2];
      const last = runs[runs.length - 1];
      if (sub) { if (last && last.sub && last.main === main) last.qs.push(q); else runs.push({ sub: true, main, qs: [q] }); }
      else if (last && !last.sub) last.qs.push(q); else runs.push({ sub: false, qs: [q] });
    }
    runs.forEach((run, ri) => {
      const key = ri === 0 ? String(sec.no) : `${sec.no}${'abcdefgh'[ri]}`;
      const base = { key, sec: sec.no, level: sec.no === 1 ? 1 : sec.no === 2 ? 2 : 3, kw: `${tag} 形${set.group} 大問${sec.no}` };
      if (!run.sub) {
        blocks.push(Object.assign(base, {
          no: ri === 0 ? String(sec.no) : '',
          /* 大問①（短い計算が 10 問）は 2 列にして 1 枚に */
          grid: sec.no === 1 ? 2 : 1,
          name: `形${set.group}　大問${CIRC[sec.no]}　${tag}` + (ri === 0 ? '' : `（${run.qs[0].no}〜）`),
          instr: ri === 0 ? fixTex(sec.lead) : '', fig: ri === 0 ? blockFig(sec.fig, sec.lead) : null,
          items: run.qs.map((q) => item(sec, q, q.no, stripProc(q.text) + (q.after ? '\n' + q.after : ''))),
        }));
        return;
      }
      /* 小問のまとまり：はじめの問の文（＋わく＋あとの文）を，指示文と (1) の文に分ける */
      const q1 = run.qs[0];
      const MK = /(^|\n)\(1\)\s*/;
      let instr, first, fig = null;
      if (q1.box) {
        const after = q1.after || '', m = MK.exec(after);
        if (!m) throw new Error(`${set.id} 大問${sec.no} ${q1.no}：わくのあとに「(1)」がない`);
        instr = q1.text + after.slice(0, m.index).trim();
        first = after.slice(m.index + m[0].length);
        fig = { t: 'box', p: { s: fixTex(packBox(q1.box)) }, al: 'c' };
      } else {
        const all = q1.text + (q1.after ? '\n' + q1.after : ''), m = MK.exec(all);
        if (!m) throw new Error(`${set.id} 大問${sec.no} ${q1.no}：「(1)」がない`);
        instr = all.slice(0, m.index).trim();
        first = all.slice(m.index + m[0].length);
      }
      blocks.push(Object.assign(base, {
        no: '', name: `形${set.group}　大問${CIRC[sec.no]}　問${run.main}（${tag}）`,
        instr: fixTex(`問${run.main}　${instr}`), fig,
        items: run.qs.map((q, k) => {
          const t = k === 0 ? first : String(q.text + (q.after ? '\n' + q.after : '')).replace(/^\(\d+\)\s*/, '');
          return item(sec, q, `(${k + 1})`, stripProc(t));
        }),
      }));
    });
  }
  return blocks;
}

let n = 0;
for (const id of ids) {
  const set = G.sets.find((s) => s.id === id);
  if (!set) { console.error('セットがない：' + id); process.exit(1); }
  const blocks = convert(set);
  const head = `/* ================================================================
   学推対策（中1・1月）形${set.group}（本物の学力推移調査の ${GRP[set.group]}）　${set.sub || ''}
   コツコツくんの「学推対策（中1）」（suii/gaku/${id}.js）と同じ問題。
   tools/gakusui_import.cjs が作ったファイル。手で直さない（直すときは，もとの suii/gaku/${id}.js を直して作り直す）。
   ================================================================ */
`;
  const body = `GK.reg(${JSON.stringify({ id, group: set.group, blocks }, null, 1)});\n`;
  fs.writeFileSync(path.join(out, `x_gakusui_${id}.js`), head + body);
  n += blocks.length;
  console.log(`x_gakusui_${id}.js：まとまり ${blocks.length}（${blocks.map((b) => b.key).join(' ')}）`);
}
if (G.errors.length) { console.error(G.errors.join('\n')); process.exit(1); }
console.log(`できた：${ids.length} セット・まとまり ${n}`);
