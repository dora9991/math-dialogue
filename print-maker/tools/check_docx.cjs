#!/usr/bin/env node
/* Word（.docx）書き出しのチェック。
   使い方：
     node tools/check_docx.cjs                 … すべてのケースを調べる
     node tools/check_docx.cjs --keep <dir>    … できた .docx（と PDF・PNG）を <dir> に残す
     node tools/check_docx.cjs --quick         … ケースを少なくする
     node tools/check_docx.cjs --no-pdf        … LibreOffice での PDF 変換をしない
     node tools/check_docx.cjs --pdf-all       … すべてのケースを PDF にする（ふだんは 7 つ＋テンプレート＋ためし）
   しくみ：一時ファイルに 1 枚の HTML を作り（src/manifest.json に export_docx.js がなければ足す），
   Playwright の Chromium で開いて，種類 × 単元 × 難しさごとに composeNow() → exportDocx(['q','a','l'])。
   できたバイト列を Node で調べる：zip として正しいか・XML として正しいか・必要なパーツと関係（rels）の先があるか・
   要素の順番（Word が厳しいところ）・本文に $ や TeX の命令が残っていないか・画像の数が SVG の図の数と同じか。
   1 つでもおかしければ 0 以外で終わる。 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const { build, src } = require('./build.cjs');

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const KEEP = opt('--keep') ? path.resolve(opt('--keep')) : null;
const QUICK = argv.includes('--quick');
const NOPDF = argv.includes('--no-pdf');
const PDF_ALL = argv.includes('--pdf-all');
/* --all：作っている途中の単元もふくめてまとめる。--preset <ID>：そのテンプレート 1 つだけためす（--all といっしょに使うことが多い） */
const ALL = argv.includes('--all');
const ONLY = opt('--preset');

/* ---------- zip を読む ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(a) { let c = 0xFFFFFFFF; for (let k = 0; k < a.length; k++) c = CRC[(c ^ a[k]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function readZip(buf) {
  const errs = [];
  let e = -1;
  for (let k = buf.length - 22; k >= Math.max(0, buf.length - 22 - 65535); k--) if (buf.readUInt32LE(k) === 0x06054b50) { e = k; break; }
  if (e < 0) throw new Error('zip: 終わりの印（EOCD）がない');
  const n = buf.readUInt16LE(e + 10), cdSize = buf.readUInt32LE(e + 12), cdOff = buf.readUInt32LE(e + 16);
  if (cdOff + cdSize !== e) errs.push('zip: 中央ディレクトリの位置が合わない');
  const files = new Map();
  let p = cdOff;
  for (let k = 0; k < n; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('zip: 中央ディレクトリが壊れている');
    const flags = buf.readUInt16LE(p + 8), method = buf.readUInt16LE(p + 10), crc = buf.readUInt32LE(p + 16);
    const csize = buf.readUInt32LE(p + 20), usize = buf.readUInt32LE(p + 24);
    const nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nl).toString((flags & 0x800) ? 'utf8' : 'latin1');
    p += 46 + nl + xl + cl;
    if (buf.readUInt32LE(lo) !== 0x04034b50) { errs.push('zip: ' + name + ' のヘッダがない'); continue; }
    const lnl = buf.readUInt16LE(lo + 26), lxl = buf.readUInt16LE(lo + 28);
    const lname = buf.slice(lo + 30, lo + 30 + lnl).toString((flags & 0x800) ? 'utf8' : 'latin1');
    if (lname !== name) errs.push('zip: 名前が合わない ' + name);
    const raw = buf.slice(lo + 30 + lnl + lxl, lo + 30 + lnl + lxl + csize);
    let data;
    if (method === 0) data = raw;
    else if (method === 8) data = require('zlib').inflateRawSync(raw);
    else { errs.push('zip: 知らない圧縮方式 ' + method); continue; }
    if (data.length !== usize) errs.push('zip: 大きさが合わない ' + name);
    if (crc32(data) !== crc) errs.push('zip: CRC が合わない ' + name);
    if (files.has(name)) errs.push('zip: 同じ名前が 2 つ ' + name);
    files.set(name, data);
  }
  return { files, errs };
}

/* ---------- ケース ---------- */
const CASES = [
  { kind: 'print', grade: 1, units: ['sei'], level: 2 },
  { kind: 'quiz', grade: 1, units: ['moji', 'hou'], level: 1 },
  { kind: 'test', grade: 1, units: ['hirei'], level: 3 },
  { kind: 'print', grade: 1, units: ['heimen'], level: 2 },
  { kind: 'test', grade: 1, units: ['kukan'], level: 0 },
  { kind: 'quiz', grade: 1, units: ['shiryo'], level: 2 },
  { kind: 'print', grade: 2, units: ['shiki', 'renri'], level: 3 },
  { kind: 'test', grade: 2, units: ['ichiji'], level: 2 },
  { kind: 'quiz', grade: 2, units: ['heikou', 'shoumei'], level: 2 },
  { kind: 'print', grade: 2, units: ['kakuritsu', 'hakohige'], level: 0 },
  { kind: 'test', grade: 2, units: ['hakohige'], level: 4 },
  { kind: 'print', grade: 3, units: ['tenkai', 'heihou'], level: 1 },
  { kind: 'quiz', grade: 3, units: ['niji'], level: 3 },
  { kind: 'test', grade: 3, units: ['kansu2'], level: 2 },
  { kind: 'print', grade: 3, units: ['soji'], level: 3 },
  { kind: 'test', grade: 3, units: ['enshu'], level: 4 },
  { kind: 'quiz', grade: 3, units: ['sanhei'], level: 2 },
  { kind: 'print', grade: 3, units: ['hyohon', 'sanhei'], level: 0 },
  /* 用紙・段・書体・大きさ・解答らんを変えたもの */
  { kind: 'test', grade: 1, units: ['heimen', 'kukan'], level: 2, set: { paper: 'B4', orient: 'l', cols: 2, font: 'mincho' } },
  { kind: 'test', grade: 2, units: ['ichiji', 'renri'], level: 3, set: { paper: 'A3', orient: 'l', cols: 3, size: 'S' } },
  { kind: 'print', grade: 3, units: ['kansu2', 'soji'], level: 2, set: { paper: 'B5', size: 'L', answerBox: false } },
  { kind: 'quiz', grade: 1, units: ['sei', 'shiryo'], level: 1, set: { paper: 'A5', showName: false } },
  { kind: 'print', grade: 2, units: ['shiki'], level: 2, set: { paper: 'A4', orient: 'l', cols: 2 } },
  /* テンプレート（ひな形）：演習プリント（副題・できた数・日付）／単元テスト／小テスト（B5）／得点・名前なしで長いタイトル */
  { preset: 'print_niji_toku_1' },
  { preset: 'test_kansu2_A' },
  { preset: 'test_kansu2_A', kind: 'quiz', set: { paper: 'B5' } },
  { preset: 'test_kansu2_A', set: { showScore: false, showName: false, paper: 'A5', title: '関数 y=ax² の利用（グラフ・変化の割合・いろいろな事象）　まとめの単元テスト　その１' } },
];
const QUICK_CASES = [0, 4, 7, 10, 14, 15, 18, 20, 23, 26];

/* わざと変な入力・すべての数式の命令を入れた書類（ページの中で作る） */
const TORTURE = `(() => {
  const d = newDoc('test');
  d.title = 'ためし <&> "書類" \\u0001\\u0008 \\uD800 終わり';
  d.sub = '副題 <b>&amp;';
  const it = (q, a, extra) => Object.assign({ id: uid(), q, a, fig: null, sp: 14, pts: 3 }, extra || {});
  d.blocks = [
    { id: uid(), instr: '次の式を計算しなさい。$\\\\frac{1}{2}$ を使う', fig: null, grid: 2, items: [
      it('$\\\\frac{3}{4}+\\\\dfrac{1}{2}$', '$\\\\frac{5}{4}$'),
      it('$3/4$ と $(a+b)/2$ と $x/y$', '$\\\\sqrt{2}$, $\\\\sqrt[3]{8}$, $√3x$'),
      it('$x^2_1$ と $x_1^2$ と $(-3)^2$ と $2^{10}$ と $x^{-1}$', '$a_n$ と $a^2b^3$'),
      it('$60^\\\\circ$ と $\\\\angle ABC=90^°$', '$\\\\overline{AB}$ $\\\\underline{CD}$ $\\\\arc{AB}$'),
      it('$\\\\sys{2x+y=7}{x-y=2}$', '$x=3, y=1$'),
      it('$\\\\text{cm}^2$ $\\\\mathrm{kg}$ $\\\\times \\\\div \\\\pm \\\\mp \\\\leqq \\\\geqq \\\\neq \\\\fallingdotseq \\\\parallel \\\\perp \\\\sim \\\\triangle \\\\infty \\\\therefore \\\\because$', '$\\\\alpha\\\\beta\\\\gamma\\\\theta\\\\pi$'),
      it('$\\\\blank$ と $\\\\paren$ と $a\\\\quad b\\\\qquad c\\\\,d\\\\;e$', '1行目 $x=1\\\\\\\\ y=2$ 2行目'),
      it('穴うめ $(-4)+(-2)=-(4+\\\\ana)=\\\\ana$ と $\\\\frac{\\\\ana}{12}$ と $x=\\\\anaw$', '順に $2$，$-6$'),
      it('全角 $２ｘ＋３＝７$', '$x=２$'),
      it('$\\\\left( \\\\frac{1}{2} \\\\right)^2$ $\\\\{1,2\\\\}$ $50\\\\%$', '$\\\\displaystyle \\\\frac12$'),
      it('知らない命令 $\\\\foo{1}$ と $\\\\frac{1}$ と $\\\\sqrt$ と $x^$ と $}{$ と $(((x$', '$$'),
      it('', ''),
      it('ドル1つ $x+1', '\\\\$100'),
      it('改行\\nのある\\n問題', '答え\\n2行'),
    ] },
    { id: uid(), instr: '', fig: null, grid: 1, items: [
      it('表の問題', '$y=2x$', { fig: { t: 'table', p: { rows: [['$x$', '1', '2', '3'], ['$y$', '$\\\\frac{1}{2}$', { v: '$-4$', b: 1 }, '6']] } } }),
      it('図（右）', '3cm', { fig: { t: 'circle', p: { rl: '3cm' }, al: 'right', sc: 1.2 } }),
      it('図（左）', '120°', { fig: { t: 'sector', p: { deg: 120, rl: '6cm', dl: '120°' }, al: 'left' } }),
      it('図（中）', '-3', { fig: { t: 'numline', p: { min: -5, max: 5, pts: [{ l: 'A', v: -3 }], apts: [{ l: 'B', v: 2 }] } } }),
      it('こわれた図', 'x', { fig: { t: 'coord', p: { xmin: 'a', fns: [{ e: 'y=??' }] } } }),
      it('知らない図', 'x', { fig: { t: 'nosuchfig', p: {} } }),
    ] },
    { id: uid(), instr: '右の図で答えなさい。', fig: { t: 'cuboid', p: { a: 6, b: 4, c: 3, vl: 1, la: '6cm' }, al: 'right' }, grid: 3, items: [
      it('$AB$', '6cm'), it('$BC$', '4cm'), it('$CG$', '3cm'), it('体積', '$72\\\\text{cm}^3$'),
    ] },
  ];
  return d;
})()`;

/* ---------- XML の要素の順番（WordprocessingML のスキーマどおりか） ---------- */
const ORDER = {
  'w:pPr': ['w:pStyle', 'w:keepNext', 'w:keepLines', 'w:pageBreakBefore', 'w:framePr', 'w:widowControl', 'w:numPr', 'w:suppressLineNumbers', 'w:pBdr', 'w:shd', 'w:tabs', 'w:suppressAutoHyphens', 'w:kinsoku', 'w:wordWrap', 'w:overflowPunct', 'w:topLinePunct', 'w:autoSpaceDE', 'w:autoSpaceDN', 'w:bidi', 'w:adjustRightInd', 'w:snapToGrid', 'w:spacing', 'w:ind', 'w:contextualSpacing', 'w:mirrorIndents', 'w:suppressOverlap', 'w:jc', 'w:textDirection', 'w:textAlignment', 'w:textboxTightWrap', 'w:outlineLvl', 'w:divId', 'w:cnfStyle', 'w:rPr', 'w:sectPr', 'w:pPrChange'],
  'w:rPr': ['w:rStyle', 'w:rFonts', 'w:b', 'w:bCs', 'w:i', 'w:iCs', 'w:caps', 'w:smallCaps', 'w:strike', 'w:dstrike', 'w:outline', 'w:shadow', 'w:emboss', 'w:imprint', 'w:noProof', 'w:snapToGrid', 'w:vanish', 'w:webHidden', 'w:color', 'w:spacing', 'w:w', 'w:kern', 'w:position', 'w:sz', 'w:szCs', 'w:highlight', 'w:u', 'w:effect', 'w:bdr', 'w:shd', 'w:fitText', 'w:vertAlign', 'w:rtl', 'w:cs', 'w:em', 'w:lang', 'w:eastAsianLayout', 'w:specVanish', 'w:oMath'],
  'w:tblPr': ['w:tblStyle', 'w:tblpPr', 'w:tblOverlap', 'w:bidiVisual', 'w:tblStyleRowBandSize', 'w:tblStyleColBandSize', 'w:tblW', 'w:jc', 'w:tblCellSpacing', 'w:tblInd', 'w:tblBorders', 'w:shd', 'w:tblLayout', 'w:tblCellMar', 'w:tblLook'],
  'w:tcPr': ['w:cnfStyle', 'w:tcW', 'w:gridSpan', 'w:hMerge', 'w:vMerge', 'w:tcBorders', 'w:shd', 'w:noWrap', 'w:tcMar', 'w:textDirection', 'w:tcFitText', 'w:vAlign', 'w:hideMark'],
  'w:sectPr': ['w:headerReference', 'w:footerReference', 'w:footnotePr', 'w:endnotePr', 'w:type', 'w:pgSz', 'w:pgMar', 'w:paperSrc', 'w:pgBorders', 'w:lnNumType', 'w:pgNumType', 'w:cols', 'w:formProt', 'w:vAlign', 'w:noEndnote', 'w:titlePg', 'w:textDirection', 'w:bidi', 'w:rtlGutter', 'w:docGrid'],
  'w:tblBorders': ['w:top', 'w:left', 'w:bottom', 'w:right', 'w:insideH', 'w:insideV'],
  'w:tcBorders': ['w:top', 'w:left', 'w:bottom', 'w:right', 'w:insideH', 'w:insideV', 'w:tl2br', 'w:tr2bl'],
  'w:tcMar': ['w:top', 'w:left', 'w:bottom', 'w:right'],
  'w:tblCellMar': ['w:top', 'w:left', 'w:bottom', 'w:right'],
  'w:tbl': ['w:tblPr', 'w:tblGrid', 'w:tr'],
  'w:tc': ['w:tcPr', '*'],
  'w:tr': ['w:tblPrEx', 'w:trPr', 'w:tc'],
  'w:p': ['w:pPr', '*'],
  'w:r': ['w:rPr', '*'],
  'm:r': ['m:rPr', 'w:rPr', 'm:t'],
  'm:rad': ['m:radPr', 'm:deg', 'm:e'],
  'm:f': ['m:fPr', 'm:num', 'm:den'],
  'm:sSup': ['m:sSupPr', 'm:e', 'm:sup'],
  'm:sSub': ['m:sSubPr', 'm:e', 'm:sub'],
  'm:sSubSup': ['m:sSubSupPr', 'm:e', 'm:sub', 'm:sup'],
  'm:d': ['m:dPr', 'm:e'],
  'm:dPr': ['m:begChr', 'm:sepChr', 'm:endChr', 'm:grow', 'm:shp', 'm:ctrlPr'],
  'm:bar': ['m:barPr', 'm:e'],
  'm:groupChr': ['m:groupChrPr', 'm:e'],
  'm:groupChrPr': ['m:chr', 'm:pos', 'm:vertJc', 'm:ctrlPr'],
  'wp:inline': ['wp:extent', 'wp:effectExtent', 'wp:docPr', 'wp:cNvGraphicFramePr', 'a:graphic'],
  'w:settings': ['w:writeProtection', 'w:view', 'w:zoom', 'w:defaultTabStop', 'w:characterSpacingControl', 'w:compat', 'm:mathPr', 'w:themeFontLang', 'w:decimalSymbol', 'w:listSeparator'],
  'w:style': ['w:name', 'w:aliases', 'w:basedOn', 'w:next', 'w:link', 'w:autoRedefine', 'w:hidden', 'w:uiPriority', 'w:semiHidden', 'w:unhideWhenUsed', 'w:qFormat', 'w:locked', 'w:personal', 'w:personalCompose', 'w:personalReply', 'w:rsid', 'w:pPr', 'w:rPr', 'w:tblPr', 'w:trPr', 'w:tcPr', 'w:tblStylePr'],
  'w:font': ['w:altName', 'w:panose1', 'w:charset', 'w:family', 'w:notTrueType', 'w:pitch', 'w:sig'],
};
/* 「ほかに入れてはいけない」子要素（m:rad の m:deg は必ずいる，など）*/
const REQUIRED = { 'm:rad': ['m:deg', 'm:e'], 'm:f': ['m:num', 'm:den'], 'm:sSup': ['m:e', 'm:sup'], 'm:sSub': ['m:e', 'm:sub'], 'm:sSubSup': ['m:e', 'm:sub', 'm:sup'], 'w:tbl': ['w:tblPr', 'w:tblGrid'], 'w:pgMar': [] };

/* ページの中で XML を調べる（DOMParser は名前空間まで厳しく調べる） */
const PAGE_XML_CHECK = ({ parts, ORDER, REQUIRED }) => {
  const out = {};
  for (const [name, text] of Object.entries(parts)) {
    const r = { err: null, order: [], text: '', drawings: 0, embeds: [], rids: [], tags: {}, last: '', tcEnd: 0, tcNoPr: 0 };
    out[name] = r;
    const d = new DOMParser().parseFromString(text, 'application/xml');
    const pe = d.getElementsByTagName('parsererror')[0];
    if (pe) { r.err = pe.textContent.slice(0, 300); continue; }
    const walk = (e) => {
      const tag = e.tagName;
      r.tags[tag] = (r.tags[tag] || 0) + 1;
      const kids = Array.from(e.children);
      const ord = ORDER[tag];
      if (ord) {
        let pos = -1;
        for (const k of kids) {
          let ix = ord.indexOf(k.tagName);
          if (ix < 0) ix = ord.indexOf('*');
          if (ix < 0) { if (tag !== 'w:p' && tag !== 'w:r') r.order.push(`${tag} に知らない子 ${k.tagName}`); continue; }
          if (ix < pos) r.order.push(`${tag} の中の順番：${k.tagName} が ${ord[pos]} の後ろにある`);
          if (ix > pos) pos = ix;
          if (ix === pos && ord[ix] !== '*' && ix === pos && kids.filter((x) => x.tagName === k.tagName).length > 1 && !['w:tr', 'w:tc', 'w:tab', 'm:e'].includes(k.tagName) && !(tag === 'w:sectPr' && /Reference$/.test(k.tagName))) r.order.push(`${tag} の中に ${k.tagName} が 2 つ`);
        }
      }
      const req = REQUIRED[tag];
      if (req) for (const q of req) if (!kids.some((k) => k.tagName === q)) r.order.push(`${tag} に ${q} がない`);
      if (tag === 'w:tc') {
        if (!kids.length || kids[0].tagName !== 'w:tcPr') r.tcNoPr++;
        if (!kids.length || kids[kids.length - 1].tagName !== 'w:p') r.tcEnd++;
      }
      if (tag === 'w:t' || tag === 'm:t') r.text += e.textContent + ' ';
      if (tag === 'w:tab' && e.parentElement && e.parentElement.tagName === 'w:r') r.text += ' ';
      if (tag === 'wp:inline' || tag === 'wp:anchor') r.drawings++;
      if (tag === 'a:blip') r.embeds.push(e.getAttribute('r:embed'));
      for (const a of Array.from(e.attributes)) if (a.name === 'r:id' || a.name === 'r:embed') r.rids.push(a.value);
      kids.forEach(walk);
    };
    walk(d.documentElement);
    const body = d.getElementsByTagName('w:body')[0];
    if (body) {
      r.last = body.lastElementChild ? body.lastElementChild.tagName : '';
      /* 表のすぐ後に表（Word ではくっつく） */
      const ch = Array.from(body.children);
      for (let k = 1; k < ch.length; k++) if (ch[k].tagName === 'w:tbl' && ch[k - 1].tagName === 'w:tbl') r.order.push('本文で表が 2 つ続いている');
      Array.from(d.getElementsByTagName('w:tc')).forEach((tc) => { const c = Array.from(tc.children); for (let k = 1; k < c.length; k++) if (c[k].tagName === 'w:tbl' && c[k - 1].tagName === 'w:tbl') r.order.push('セルの中で表が 2 つ続いている'); });
      /* sectPr は段落の pPr の中（最後以外）か body の最後だけ */
      Array.from(d.getElementsByTagName('w:sectPr')).forEach((s) => { const p = s.parentElement.tagName; if (p !== 'w:pPr' && p !== 'w:body') r.order.push('sectPr の場所がおかしい：' + p); });
      /* docPr の id は重ならない */
      const ids = Array.from(d.getElementsByTagName('wp:docPr')).map((e) => e.getAttribute('id'));
      if (new Set(ids).size !== ids.length) r.order.push('wp:docPr の id が重なっている');
    }
    r.text = r.text.replace(/\s+/g, ' ');
  }
  return out;
};

const KNOWN_TEX = ['frac', 'dfrac', 'tfrac', 'sqrt', 'text', 'mathrm', 'times', 'div', 'pm', 'mp', 'cdot', 'leq', 'leqq', 'geq', 'geqq', 'neq', 'ne', 'le', 'ge', 'approx', 'fallingdotseq', 'equiv', 'parallel', 'perp', 'sim', 'to', 'rightarrow', 'Rightarrow', 'Leftrightarrow', 'angle', 'triangle', 'infty', 'ldots', 'cdots', 'dots', 'therefore', 'because', 'square', 'bigcirc', 'circ', 'degree', 'prime', 'overline', 'underline', 'arc', 'sys', 'blank', 'paren', 'ana', 'anaw', 'quad', 'qquad', 'left', 'right', 'pi', 'alpha', 'beta', 'gamma', 'delta', 'theta', 'lambda', 'mu', 'sigma', 'omega', 'phi', 'displaystyle', 'mathbf', 'textbf', 'mathit'];
const TEX_RE = new RegExp('\\\\(' + KNOWN_TEX.join('|') + ')(?![A-Za-z])');

function checkDocx(bytes, info, page) {
  const fails = [], warns = [];
  let z;
  try { z = readZip(Buffer.from(bytes)); } catch (e) { return { fails: [e.message], warns }; }
  fails.push(...z.errs);
  const F = z.files;
  const names = [...F.keys()];
  if (names[0] !== '[Content_Types].xml') warns.push('[Content_Types].xml が最初のエントリではない');
  for (const need of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/_rels/document.xml.rels', 'word/styles.xml', 'word/settings.xml']) if (!F.has(need)) fails.push('パーツがない：' + need);
  return { z, F, names, fails, warns };
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-docx-'));
  const htmlPath = path.join(tmp, 'pm.html');
  /* 公開用（src/release.json の単元だけ）でためす。作っている途中の単元のファイルに左右されないように */
  let { html } = build(ALL ? {} : { release: true });
  if (!/window\.exportDocx\s*=/.test(html)) {
    const js = fs.readFileSync(path.join(src, 'js/export_docx.js'), 'utf8');
    html = html.replace('</body>', () => '<script>\n' + js + '</script>\n</body>');
  }
  fs.writeFileSync(htmlPath, html);
  if (KEEP) fs.mkdirSync(KEEP, { recursive: true });

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
  const pageErrs = [];
  page.on('pageerror', (e) => pageErrs.push(String(e)));
  await page.goto('file://' + htmlPath + '?nodemo');
  await page.waitForFunction(() => typeof S !== 'undefined' && typeof exportDocx === 'function' && typeof openDocxDialog === 'function');
  await page.evaluate(() => { if (typeof Demo !== 'undefined' && Demo.running) Demo.stop(); });
  await page.waitForTimeout(300);

  const list = ONLY ? ONLY.split(',').map((id) => ({ preset: id })) : QUICK ? QUICK_CASES.map((k) => CASES[k]) : CASES;
  const setTag = (c) => (c.set ? '_' + Object.keys(c.set).map((k) => (k === 'title' ? 'longtitle' : typeof c.set[k] === 'boolean' ? (c.set[k] ? '' : 'no') + k : c.set[k])).join('') : '');
  const all = list.map((c, k) => Object.assign({ name: `${String(k + 1).padStart(2, '0')}_` + (c.preset ? `${c.preset}${c.kind ? '_' + c.kind : ''}` : `${c.kind}_g${c.grade}_${c.units.join('-')}_lv${c.level}`) + setTag(c) }, c));
  all.push({ name: '97_odd_empty', expr: '({})' });
  all.push({ name: '98_odd_junk', expr: `({ kind: 'zzz', paper: 'X9', orient: 'q', size: 'Q', cols: 7, font: 3, title: null, blocks: [null, 3, { grid: 9, items: [null, { q: 5, a: null, sp: 'x', fig: { t: 'table', p: { rows: [[{ v: '$x$', b: 1 }], 'notarray'] } } }, { q: '$\\\\frac', a: '\\\\', fig: 'str' }, { q: '\uFFFE\uDC00ok', fig: { t: 'coord', p: null, sc: -1 } }] }, { instr: '$', items: 'no', fig: { t: 'cuboid', p: {}, al: 'zz' } }] })` });
  all.push({ name: '99_torture', torture: true });

  let nFail = 0, totDocs = 0, totImgs = 0, totFigs = 0, totMath = 0, totBytes = 0;
  const saved = [];
  for (const c of all) {
    const t0 = Date.now();
    let res;
    try {
      res = await page.evaluate(async ({ c, TORTURE }) => {
        let doc;
        if (c.torture) { doc = eval(TORTURE); }
        else if (c.expr) { doc = eval(c.expr); }
        else if (c.preset) {
          const p = presetById(c.preset);
          if (!p) throw new Error('テンプレートがない：' + c.preset);
          doc = presetDoc(p);
          if (c.kind && KINDS[c.kind]) { const K = KINDS[c.kind]; doc.kind = c.kind; doc.showScore = K.showScore; doc.showPts = K.showPts; doc.numStyle = K.numStyle; doc.time = K.time; }
          if (c.set) Object.assign(doc, c.set);
        } else {
          S.doc = newDoc(c.kind);
          if (c.set) Object.assign(S.doc, c.set);
          setCompGrade(c.grade);
          S.comp.grade = c.grade; S.comp.units = c.units.slice(); S.comp.level = c.level; S.comp.pages = 0;
          setKind(c.kind, true);
          composeNow();
          doc = S.doc;
        }
        /* SVG の図の数（問題用と解答用。解答一覧には図がない） */
        let figs = 0, items = 0;
        ['q', 'a'].forEach((v) => {
          const cnt = (f) => { if (!f || !FIG[f.t]) return; try { const r = FIG[f.t].draw(f.p || {}, v === 'a'); if (r && !r.html && r.w > 0 && r.h > 0) figs++; } catch (e) { /* 描けない図は数えない */ } };
          const obj = (x) => x && typeof x === 'object';
          const fg = (f) => (obj(f) && typeof f.t === 'string' ? f : null);
          (Array.isArray(doc.blocks) ? doc.blocks : []).filter(obj).forEach((b) => { cnt(fg(b.fig)); (Array.isArray(b.items) ? b.items : []).filter(obj).forEach((it) => { cnt(fg(it.fig)); if (v === 'q') items++; }); });
        });
        /* 画面（印刷）でのページ数：見くらべ用 */
        const appPages = ['q', 'a', 'l'].map((v) => {
          try {
            const host = document.createElement('div');
            host.style.cssText = 'position:absolute;left:-20000px;top:0';
            document.body.appendChild(host);
            const n = renderPages(host, { doc, view: v, ans: v === 'a', ui: false }, false);
            host.remove();
            return n;
          } catch (e) { return '?'; }
        });
        const blob = await exportDocx(['q', 'a', 'l'], { doc });
        const u8 = new Uint8Array(await blob.arrayBuffer());
        let s = '';
        for (let k = 0; k < u8.length; k += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(k, k + 0x8000));
        /* 見出し（プリント上部）に出るはずの文字 */
        let hd = null;
        try {
          const g = docGrade(doc), total = sumPts(doc);
          hd = { kind: doc.kind, g, showScore: !!doc.showScore, showName: !!doc.showName, total, sub: doc.sub || '', n: doc.blocks.reduce((t, b) => t + b.items.length, 0) };
        } catch (e) { hd = null; }
        return { b64: btoa(s), figs, items, blocks: Array.isArray(doc.blocks) ? doc.blocks.length : 0, title: doc.title, type: blob.type, appPages, hd };
      }, { c, TORTURE });
    } catch (e) {
      console.log(`✗ ${c.name}: exportDocx が失敗 — ${String(e).slice(0, 300)}`);
      nFail++; continue;
    }
    const bytes = Buffer.from(res.b64, 'base64');
    totDocs++; totBytes += bytes.length;
    const fails = [], warns = [];
    if (res.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') fails.push('Blob の type がちがう：' + res.type);
    const base = checkDocx(bytes, res, page);
    fails.push(...base.fails); warns.push(...base.warns);
    if (base.F) {
      const F = base.F;
      const xmlNames = base.names.filter((n) => /\.(xml|rels)$/.test(n));
      const parts = {};
      xmlNames.forEach((n) => { parts[n] = F.get(n).toString('utf8'); });
      const xr = await page.evaluate(PAGE_XML_CHECK, { parts, ORDER, REQUIRED });
      for (const [n, r] of Object.entries(xr)) {
        if (r.err) fails.push(`XML が正しくない：${n} — ${r.err}`);
        r.order.slice(0, 5).forEach((o) => fails.push(`${n}: ${o}`));
        if (r.order.length > 5) fails.push(`${n}: ほか ${r.order.length - 5} 件`);
        if (r.tcNoPr) fails.push(`${n}: tcPr で始まらないセル ${r.tcNoPr}`);
        if (r.tcEnd) fails.push(`${n}: 段落で終わらないセル ${r.tcEnd}`);
      }
      /* Content_Types */
      const ct = parts['[Content_Types].xml'] || '';
      const defs = new Set([...ct.matchAll(/<Default Extension="([^"]+)"/g)].map((m) => m[1].toLowerCase()));
      const ovs = [...ct.matchAll(/<Override PartName="([^"]+)"/g)].map((m) => m[1]);
      ovs.forEach((p) => { if (!F.has(p.replace(/^\//, ''))) fails.push('Content_Types の Override の先がない：' + p); });
      base.names.forEach((n) => { if (n.endsWith('/')) return; const ext = n.split('.').pop().toLowerCase(); if (!defs.has(ext) && !ovs.includes('/' + n)) fails.push('Content_Type がない：' + n); });
      if (!ovs.includes('/word/document.xml')) fails.push('document.xml の Override がない');
      /* rels の先 */
      const relMap = {};
      base.names.filter((n) => n.endsWith('.rels')).forEach((rn) => {
        const dir = path.posix.dirname(path.posix.dirname(rn));
        const owner = path.posix.join(dir, path.posix.basename(rn).replace(/\.rels$/, ''));
        relMap[owner] = {};
        for (const m of parts[rn].matchAll(/<Relationship ([^>]*)\/>/g)) {
          const id = /Id="([^"]+)"/.exec(m[1])[1], tgt = /Target="([^"]+)"/.exec(m[1])[1], ext = /TargetMode="External"/.test(m[1]);
          if (relMap[owner][id]) fails.push(`${rn}: Id が重なっている ${id}`);
          relMap[owner][id] = tgt;
          if (ext) continue;
          const full = tgt.startsWith('/') ? tgt.slice(1) : path.posix.normalize(path.posix.join(dir === '.' ? '' : dir, tgt));
          if (!F.has(full)) fails.push(`${rn}: 関係の先がない ${tgt}`);
        }
      });
      for (const [n, r] of Object.entries(xr)) {
        const rm = relMap[n] || {};
        r.rids.forEach((id) => { if (!rm[id]) fails.push(`${n}: r:id/r:embed の ${id} が rels にない`); });
      }
      const D = xr['word/document.xml'];
      if (D && !D.err) {
        if (D.last !== 'w:sectPr') fails.push('body の最後が sectPr ではない：' + D.last);
        const vis = D.text;
        const tex = c.expr ? null : TEX_RE.exec(vis);
        if (tex) fails.push(`本文に TeX の命令が残っている：「${vis.slice(Math.max(0, tex.index - 30), tex.index + 30)}」`);
        if (c.expr) { /* 変な入力：アプリと同じく，閉じていない $ はそのまま出る。ここでは調べない */ }
        else if (c.torture) { const dl = vis.indexOf('$'); if (vis.split('ドル1つ $x+1').join('').split('$100').join('').includes('$')) fails.push(`本文に $ が残っている（わざと入れたもの以外）：「${vis.slice(Math.max(0, dl - 30), dl + 30)}」`); }
        else if (vis.includes('$')) { const dl = vis.indexOf('$'); fails.push(`本文に $ が残っている：「${vis.slice(Math.max(0, dl - 30), dl + 30)}」`); }
        const unk = vis.match(/\\[A-Za-z]+/g);
        if (unk && !c.torture && !c.expr) warns.push('知らない命令がそのまま：' + [...new Set(unk)].join(' '));
        /* プリント上部：学年タグ・得点らん・日付・帯（副題・できた数）・名前 */
        if (res.hd && !c.expr) {
          const h = res.hd, head = vis.slice(0, 260 + String(res.title || '').length);
          const need = ['数学'];
          if (h.g) need.push('中' + h.g);
          if (h.showScore) { need.push('得点'); if (h.total > 0) need.push('/ ' + h.total, '満点 ' + h.total + '点'); }
          else if (h.kind === 'print') need.push('月', '日（');
          if (h.kind === 'print' && h.n) need.push('できた数', '／ ' + h.n + ' 問');
          if (h.kind !== 'print' && !c.torture) need.push('時間');
          if (h.sub && !c.torture) need.push(h.sub);
          need.push('中学' + (h.g ? h.g + '年' : ''), '組', '番');
          if (h.showName) need.push('名前');
          need.forEach((w) => { if (!head.includes(w)) fails.push(`プリント上部に「${w}」がない：「${head.slice(0, 120)}」`); });
          if (!h.showName && head.includes('名前')) fails.push('名前なしなのに上部に「名前」がある');
          if (!vis.includes('解答一覧')) fails.push('解答一覧のタグがない');
        }
        if (D.drawings !== res.figs) fails.push(`画像の数 ${D.drawings} が SVG の図の数 ${res.figs} と合わない`);
        const media = base.names.filter((n) => n.startsWith('word/media/'));
        media.forEach((m) => { const b = F.get(m); if (!(b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47)) fails.push('PNG ではない：' + m); });
        totImgs += D.drawings; totFigs += res.figs; totMath += D.tags['m:oMath'] || 0;
        if (c.torture) {
          for (const t of ['m:f', 'm:rad', 'm:sSup', 'm:sSub', 'm:sSubSup', 'm:bar', 'm:d', 'm:eqArr', 'm:groupChr', 'm:nor', 'w:drawing', 'w:tbl']) if (!D.tags[t]) fails.push('ためしの書類に ' + t + ' がない');
          if (!vis.includes('\\foo')) fails.push('知らない命令 \\foo がそのまま出ていない');
          if (!vis.includes('図を表示できません')) fails.push('描けない図の代わりの文字がない');
          if (!/\(\d+\)|①/.test(vis)) fails.push('番号がない');
        }
        const sects = (parts['word/document.xml'].match(/<w:sectPr>/g) || []).length;
        info(`  ${c.name}: ${(bytes.length / 1024).toFixed(0)} KB, 大問 ${res.blocks}, 問題 ${res.items}, 数式 ${D.tags['m:oMath'] || 0}, 画像 ${D.drawings}/${res.figs}（ファイル ${media.length}）, 表 ${D.tags['w:tbl'] || 0}, セクション ${sects}, ${Date.now() - t0} ms`);
      }
    }
    const file = path.join(tmp, c.name + '.docx');
    fs.writeFileSync(file, bytes);
    if (KEEP) { fs.copyFileSync(file, path.join(KEEP, c.name + '.docx')); }
    saved.push({ name: c.name, file, appPages: res.appPages, preset: !!c.preset });
    warns.forEach((w) => console.log(`  ! ${c.name}: ${w}`));
    if (fails.length) { nFail++; console.log(`✗ ${c.name}`); fails.slice(0, 25).forEach((f) => console.log('    - ' + f)); }
    else console.log(`✓ ${c.name}`);
  }

  /* ダイアログが開いて，保存ボタンでダウンロードされるか */
  try {
    await page.evaluate(() => { S.doc.title = 'ダイアログ/の:ためし'; openDocxDialog(); });
    const ok = await page.evaluate(() => !!document.getElementById('btnDoDocx') && !!document.getElementById('dxq') && document.getElementById('modal').classList.contains('on'));
    if (!ok) throw new Error('ダイアログが開かない');
    await page.evaluate(() => {
      document.getElementById('dxa').checked = true; document.getElementById('dxl').checked = true;
      /* ヘッドレスの Chromium は日本語のファイル名を「download」にしてしまうので，a.download の値をここで記録する */
      const orig = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () { window.__dlName = this.download; HTMLAnchorElement.prototype.click = orig; return orig.call(this); };
    });
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#btnDoDocx')]);
    const fn = await page.evaluate(() => window.__dlName);
    const p = path.join(tmp, 'dialog.docx'); await dl.saveAs(p);
    const sz = fs.statSync(p).size;
    const toastTxt = await page.evaluate(() => new Promise((r) => setTimeout(() => r(document.getElementById('toast').textContent), 200)));
    const closed = await page.evaluate(() => !document.getElementById('modal').classList.contains('on'));
    if (!/^ダイアログ_の_ためし_\d{8}\.docx$/.test(fn) || sz < 2000 || !closed || !/Word/.test(toastTxt)) throw new Error(`ダウンロード：${fn} ${sz} bytes, 閉じた ${closed}, トースト「${toastTxt}」`);
    console.log(`✓ ダイアログ：${fn}（${sz} bytes），トースト「${toastTxt}」`);
    /* 何も選ばないとき */
    await page.evaluate(() => { openDocxDialog(); ['dxq', 'dxa', 'dxl'].forEach((id) => { document.getElementById(id).checked = false; }); document.getElementById('btnDoDocx').click(); });
    const t2 = await page.evaluate(() => new Promise((r) => setTimeout(() => r(document.getElementById('toast').textContent), 100)));
    if (!/選んで/.test(t2)) throw new Error('何も選ばないときのトースト：' + t2);
    console.log(`✓ ダイアログ（何も選ばない）：トースト「${t2}」`);
    await page.evaluate(() => closeModal());
  } catch (e) { nFail++; console.log('✗ ダイアログ：' + e.message); }

  if (pageErrs.length) { nFail++; console.log('✗ ページのエラー：\n  ' + pageErrs.slice(0, 10).join('\n  ')); }
  await browser.close();

  /* OOXML のスキーマ（ISO/IEC 29500 Transitional の XSD）で調べる。検証スクリプトがある環境だけ
     （環境変数 OOXML_VALIDATE に validate.py の場所を入れるか，/mnt/skills/public/docx/scripts/office/validate.py） */
  const validator = [process.env.OOXML_VALIDATE, '/mnt/skills/public/docx/scripts/office/validate.py'].find((f) => f && fs.existsSync(f));
  if (validator) {
    let ok = 0;
    for (const s of saved) {
      let out = '';
      try { out = cp.execFileSync('python3', [validator, s.file], { cwd: path.dirname(validator), stdio: 'pipe', timeout: 120000 }).toString(); } catch (e) { out = String(e.stdout || '') + String(e.stderr || ''); }
      if (/All validations PASSED/.test(out)) ok++;
      else { nFail++; console.log(`✗ スキーマ：${s.name}\n    ` + out.split('\n').filter((l) => !/^PASSED/.test(l)).slice(0, 12).join('\n    ')); }
    }
    console.log(`${ok === saved.length ? '✓' : '✗'} スキーマ（XSD）：${ok} / ${saved.length} が通った`);
  } else console.log('! スキーマ（XSD）での検証はしていない（validate.py が見つからない）');

  /* LibreOffice で PDF にして開けることを確かめ，1 ページ目を PNG に */
  const soffice = ['soffice', 'libreoffice'].find((b) => { try { cp.execFileSync('which', [b], { stdio: 'ignore' }); return true; } catch (e) { return false; } });
  if (!NOPDF && soffice) {
    const step = Math.max(1, Math.ceil((saved.length - 1) / 7));
    /* テンプレートのケース（プリント上部の見くらべ用）はいつも PDF にする。--pdf-all ですべて */
    const pick = PDF_ALL ? saved : saved.filter((s, k) => (k % step === 0 && !/torture/.test(s.name))).slice(0, 7)
      .concat(saved.filter((s, k) => s.preset && (k % step !== 0 || k >= 7 * step)))
      .concat(saved.filter((s) => /torture/.test(s.name)));
    const outDir = KEEP || path.join(tmp, 'pdf');
    fs.mkdirSync(outDir, { recursive: true });
    for (const s of pick) {
      try {
        cp.execFileSync(soffice, ['--headless', '--norestore', '-env:UserInstallation=file://' + path.join(tmp, 'lo-profile'), '--convert-to', 'pdf', '--outdir', outDir, s.file], { stdio: 'pipe', timeout: 180000 });
        const pdf = path.join(outDir, s.name + '.pdf');
        if (!fs.existsSync(pdf) || fs.statSync(pdf).size < 1000) throw new Error('PDF ができない');
        let pages = '?';
        try { pages = /Pages:\s+(\d+)/.exec(cp.execFileSync('pdfinfo', [pdf]).toString())[1]; } catch (e) { /* pdfinfo なし */ }
        let png = '';
        try { cp.execFileSync('pdftoppm', ['-r', '70', '-png', '-f', '1', '-l', '3', pdf, path.join(outDir, s.name)]); png = '（PNG：' + s.name + '-*.png）'; } catch (e) { /* pdftoppm なし */ }
        console.log(`✓ PDF：${s.name}.pdf ${pages} ページ（画面では 問題/解答つき/一覧 = ${(s.appPages || []).join('/')} ページ）${png}`);
      } catch (e) { nFail++; console.log(`✗ PDF：${s.name} — ${String(e.message || e).slice(0, 200)}`); }
    }
  } else if (!NOPDF) {
    /* LibreOffice がないときは python-docx で読めるかだけ確かめる */
    try {
      try { cp.execFileSync('python3', ['-c', 'import docx']); } catch (e) { cp.execFileSync('python3', ['-m', 'pip', 'install', '-q', 'python-docx'], { stdio: 'ignore' }); }
      for (const s of saved) {
        const out = cp.execFileSync('python3', ['-I', '-c', 'import sys,docx; d=docx.Document(sys.argv[1]); print(len(d.paragraphs), len(d.tables), len(d.inline_shapes))', s.file]).toString().trim();
        console.log(`✓ python-docx：${s.name} 段落/表/画像 = ${out}`);
      }
    } catch (e) { console.log('! python-docx でのチェックはできなかった：' + String(e.message || e).slice(0, 200)); }
  }

  console.log(`\n書類 ${totDocs}，画像 ${totImgs}（SVG の図 ${totFigs}），数式 ${totMath}，合計 ${(totBytes / 1024 / 1024).toFixed(1)} MB`);
  console.log(nFail ? `✗ ${nFail} 件の失敗` : '✓ すべて OK');
  if (KEEP) console.log('残したファイル：' + KEEP);
  else fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(nFail ? 1 : 0);
}

const info = (s) => console.log(s);
main().catch((e) => { console.error(e); process.exit(2); });
