/* ================================================================
   core.js — 乱数・分数・数式レンダラ（外部ライブラリなし）
   ================================================================ */
'use strict';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- 乱数（種つき） ---------- */
function rng(seed) {
  let a = (seed >>> 0) || 1;
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.nz = (lo, hi) => { let v; do { v = f.int(lo, hi); } while (v === 0); return v; };
  f.sign = () => (f() < 0.5 ? -1 : 1);
  f.chance = (p) => f() < p;
  f.shuffle = (arr) => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  f.sample = (arr, n) => f.shuffle(arr).slice(0, n);
  return f;
}
function tryUntil(gen, ok, max) {
  max = max || 400;
  for (let i = 0; i < max; i++) { let v; try { v = gen(); } catch (e) { continue; } if (ok(v)) return v; }
  throw new Error('tryUntil: 条件を満たす値が見つからない');
}

/* ---------- 分数 ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
class Fr {
  constructor(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) throw new Error('div0');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g; this.d = d / g;
  }
  add(o) { o = F(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = F(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = F(o); return new Fr(this.n * o.n, this.d * o.d); }
  div(o) { o = F(o); return new Fr(this.n * o.d, this.d * o.n); }
  neg() { return new Fr(-this.n, this.d); }
  abs() { return new Fr(Math.abs(this.n), this.d); }
  pow(k) { let r = new Fr(1); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
  get v() { return this.n / this.d; }
  get isInt() { return this.d === 1; }
  eq(o) { o = F(o); return this.n === o.n && this.d === o.d; }
  cmp(o) { o = F(o); return this.n * o.d - o.n * this.d; }
}
const F = (x, d) => (x instanceof Fr ? x : new Fr(x, d === undefined ? 1 : d));

/* TeX 文字列 */
const tx = (f) => { f = F(f); if (f.d === 1) return String(f.n); return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}'; };
const txp = (f) => { f = F(f); return f.n < 0 ? '(' + tx(f) + ')' : tx(f); };
const txs = (f) => { f = F(f); return '(' + (f.n >= 0 ? '+' : '') + tx(f) + ')'; };
/* k÷n（k≧0，n>0 の整数）を，小数第 d 位までに四捨五入した文字列（整数の計算なので，0.6555 → 0.656 のように正しく丸まる。toFixed は 0.655 になることがある） */
function rndDec(k, n, d) {
  const p = Math.pow(10, d), q = Math.floor((2 * k * p + n) / (2 * n));
  return d === 0 ? String(q) : `${Math.floor(q / p)}.${String(q % p).padStart(d, '0')}`;
}
/* 有限小数なら文字列、そうでなければ null */
function decStr(f) {
  f = F(f);
  for (let k = 0; k <= 6; k++) {
    const p = Math.pow(10, k);
    if (p % f.d === 0) {
      const v = f.n * (p / f.d) / p;
      return k === 0 ? String(v) : v.toFixed(k);
    }
  }
  return null;
}
/* 一次式 (係数,文字) の並び + 定数項 */
function polyTx(terms, k) {
  let s = '';
  const push = (cf, v) => {
    cf = F(cf); if (cf.n === 0) return;
    const ab = cf.abs(); let body;
    if (v) body = ab.eq(1) ? v : (ab.d === 1 ? String(ab.n) + v : tx(ab) + v);
    else body = tx(ab);
    if (s === '') s = (cf.n < 0 ? '-' : '') + body; else s += (cf.n < 0 ? '-' : '+') + body;
  };
  terms.forEach(([cf, v]) => push(cf, v));
  if (k !== undefined) push(k, '');
  return s || '0';
}
const M$ = (s) => '$' + s + '$';

/* ---------- 数式の式木（計算問題用） ---------- */
const N = (v, d) => ({ k: 'n', v: F(v, d) });
const Gp = (e, plus) => ({ k: 'g', e, plus: !!plus });
const Bo = (op, l, r) => ({ k: 'b', op, l, r });
const Pw = (b, e) => ({ k: 'p', b, e });
const Ng = (e) => ({ k: 'ng', e });
function evalE(e) {
  switch (e.k) {
    case 'n': return e.v;
    case 'g': return evalE(e.e);
    case 'ng': return evalE(e.e).neg();
    case 'p': return evalE(e.b).pow(e.e);
    case 'b': {
      const a = evalE(e.l), b = evalE(e.r);
      if (e.op === '+') return a.add(b);
      if (e.op === '-') return a.sub(b);
      if (e.op === '*') return a.mul(b);
      return a.div(b);
    }
  }
  throw new Error('evalE');
}
function txE(e, dm) {
  switch (e.k) {
    case 'n': return dm ? (decStr(e.v) || tx(e.v)) : tx(e.v);
    case 'g': {
      const inner = txE(e.e, dm);
      if (e.plus && inner[0] !== '-') return '(+' + inner + ')';
      return '(' + inner + ')';
    }
    case 'ng': return '-' + txE(e.e, dm);
    case 'p': return txE(e.b, dm) + '^{' + e.e + '}';
    case 'b': return txE(e.l, dm) + ({ '+': '+', '-': '-', '*': '\\times ', '/': '\\div ' })[e.op] + txE(e.r, dm);
  }
  throw new Error('txE');
}
/* すべての割り算が整数で割り切れるか */
function divsExact(e) {
  switch (e.k) {
    case 'n': return true;
    case 'g': case 'ng': return divsExact(e.e);
    case 'p': return divsExact(e.b);
    case 'b': {
      if (!divsExact(e.l) || !divsExact(e.r)) return false;
      if (e.op === '/') { const b = evalE(e.r); if (b.n === 0) return false; return evalE(e.l).div(b).isInt; }
      return true;
    }
  }
  return true;
}

/* ================================================================
   数式レンダラ：$...$ の中を簡易TeXとして HTML に変換
   ================================================================ */
const FWMAP = { '０': '0', '１': '1', '２': '2', '３': '3', '４': '4', '５': '5', '６': '6', '７': '7', '８': '8', '９': '9', '＋': '+', '－': '-', '＝': '=', '（': '(', '）': ')', '，': ',', '．': '.', '：': ':', '／': '/', '＊': '*', '＜': '<', '＞': '>', '　': ' ' };
const normMath = (s) => s.replace(/[０-９＋－＝（），．：／＊＜＞　]/g, (c) => FWMAP[c]).replace(/[Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', sigma: 'σ', omega: 'ω', phi: 'φ' };
const SYM = {
  times: ['×', 'o'], div: ['÷', 'o'], cdot: ['·', 'o'],
  leq: ['≦', 'r'], leqq: ['≦', 'r'], le: ['≦', 'r'], geq: ['≧', 'r'], geqq: ['≧', 'r'], ge: ['≧', 'r'], neq: ['≠', 'r'], ne: ['≠', 'r'],
  approx: ['≒', 'r'], fallingdotseq: ['≒', 'r'], equiv: ['≡', 'r'], parallel: ['∥', 'r'], perp: ['⊥', 'r'], sim: ['∽', 'r'],
  to: ['→', 'r'], rightarrow: ['→', 'r'], Rightarrow: ['⇒', 'r'], Leftrightarrow: ['⇔', 'r'], qbox: ['□', 'r'],
  angle: ['∠', 'a'], triangle: ['△', 'a'], infty: ['∞', 'a'], ldots: ['…', 'a'], cdots: ['⋯', 'a'], dots: ['…', 'a'],
  therefore: ['∴', 'a'], because: ['∵', 'a'], square: ['□', 'a'], sq: ['□', 'a'], bigcirc: ['○', 'a'], ell: ['ℓ', 'a'], odot: ['⊙', 'a'],
  circ: ['°', 'd'], degree: ['°', 'd'], prime: ['′', 'd'],
};
const ATOMCMD = new Set(['frac', 'dfrac', 'tfrac', 'sqrt', 'text', 'mathrm', 'pi', 'alpha', 'beta', 'gamma', 'theta', 'overline', 'angle', 'triangle', 'circ', 'ana', 'anaw']);

function renderMath(raw) {
  const src = normMath(raw);
  const n = src.length;
  let i = 0;
  const isD = (c) => c !== undefined && c >= '0' && c <= '9';
  const isL = (c) => c !== undefined && /[A-Za-z]/.test(c);
  const join = (nodes) => nodes.map((x) => x.h).join('');
  const skipWs = () => { while (i < n && (src[i] === ' ' || src[i] === '\t' || src[i] === '\n')) i++; };
  const opSpan = (ch) => '<span class="op">' + ch + '</span>';
  const relSpan = (ch) => '<span class="rel">' + ch + '</span>';

  function readGroup() {
    skipWs();
    if (src[i] === '{') { i++; const nd = parseSeq('}'); if (src[i] === '}') i++; return join(nd); }
    const tmp = []; parseItem(tmp); return join(tmp);
  }
  function readRaw() {
    skipWs();
    if (src[i] !== '{') return src[i++] || '';
    let depth = 1, s = ''; i++;
    while (i < n && depth > 0) {
      const ch = src[i++];
      if (ch === '{') { depth++; s += ch; } else if (ch === '}') { depth--; if (depth > 0) s += ch; } else s += ch;
    }
    return s;
  }
  function parseScript() {
    skipWs();
    if (src[i] === '{') { i++; const nd = parseSeq('}'); if (src[i] === '}') i++; return join(nd); }
    let s = '';
    if (src[i] === '-' || src[i] === '−') { s += '−'; i++; } else if (src[i] === '+') { s += '+'; i++; }
    if (isD(src[i])) { while (isD(src[i])) s += src[i++]; return s; }
    if (isL(src[i])) { const ch = src[i++]; return s + (ch >= 'a' && ch <= 'z' ? '<i>' + ch + '</i>' : ch); }
    if (src[i] === '\\') { const tmp = []; parseItem(tmp); return s + join(tmp); }
    return s + (i < n ? esc(src[i++]) : '');
  }
  function parseRun() {
    const tmp = [];
    while (i < n) {
      const c = src[i];
      if (isD(c) || isL(c) || c === '.' || c === '(' || c === '{' || c === '^' || c === '_') { parseItem(tmp); continue; }
      if (c === '\\') {
        const m = /^\\([A-Za-z]+)/.exec(src.slice(i));
        if (m && ATOMCMD.has(m[1])) { parseItem(tmp); continue; }
      }
      break;
    }
    return join(tmp);
  }
  function binOrUnary(nodes, ch) {
    const prev = nodes[nodes.length - 1];
    const bin = prev && (prev.t === 'a' || prev.t === 'c' || prev.t === 'g' || prev.t === 'd');
    nodes.push({ h: '<span class="' + (bin ? 'op' : 'un') + '">' + ch + '</span>', t: bin ? 'o' : 'u' });
  }
  function cmd(name, nodes) {
    switch (name) {
      case 'frac': case 'dfrac': case 'tfrac': {
        const a = readGroup(), b = readGroup();
        nodes.push({ h: '<span class="fr"><span class="nu">' + a + '</span><span class="de">' + b + '</span></span>', t: 'a' });
        return;
      }
      case 'sqrt': {
        skipWs();
        if (src[i] === '[') { while (i < n && src[i] !== ']') i++; i++; }
        const a = readGroup();
        nodes.push({ h: '<span class="sq"><span class="sqs">√</span><span class="sqb">' + a + '</span></span>', t: 'a' });
        return;
      }
      case 'text': case 'mathrm': case 'rm': case 'mbox': case 'textrm': {
        const s = readRaw();
        nodes.push({ h: '<span class="tx">' + esc(s) + '</span>', t: 'a' });
        return;
      }
      case 'mathbf': case 'textbf': case 'bf': { const s = readGroup(); nodes.push({ h: '<b>' + s + '</b>', t: 'a' }); return; }
      case 'mathit': { const s = readGroup(); nodes.push({ h: '<em>' + s + '</em>', t: 'a' }); return; }
      case 'overline': { const a = readGroup(); nodes.push({ h: '<span class="ov">' + a + '</span>', t: 'a' }); return; }
      /* 連立方程式：\sys{2x+y=7}{x-y=2}（左に中かっこ，式を 2 行に） */
      case 'sys': { const a = readGroup(), b = readGroup(); nodes.push({ h: '<span class="sys"><span class="sysb">{</span><span class="syss"><span>' + a + '</span><span>' + b + '</span></span></span>', t: 'a' }); return; }
      case 'underline': { const a = readGroup(); nodes.push({ h: '<u>' + a + '</u>', t: 'a' }); return; }
      case 'arc': { const a = readGroup(); nodes.push({ h: '<span class="arcs">' + a + '</span>', t: 'a' }); return; }
      case 'left': case 'right': case 'bigl': case 'bigr': case 'Bigl': case 'Bigr': { if (src[i] === '.') i++; return; }
      case 'displaystyle': case 'textstyle': case 'limits': case 'scriptstyle': return;
      case 'blank': nodes.push({ h: '<span class="blank"></span>', t: 'a' }); return;
      case 'paren': nodes.push({ h: '<span class="pblank">（　　　）</span>', t: 'a' }); return;
      /* 書きこみ用の四角い枠（補習プリントの穴うめ）。\ana：数 1 つ分，\anaw：式 1 つ分 */
      case 'ana': nodes.push({ h: '<span class="anabox"></span>', t: 'a' }); return;
      case 'anaw': nodes.push({ h: '<span class="anabox wide"></span>', t: 'a' }); return;
      case ',': nodes.push({ h: '<span class="sp1"></span>', t: 's' }); return;
      case ';': case ':': case ' ': nodes.push({ h: '<span class="sp2"></span>', t: 's' }); return;
      case '!': return;
      case 'quad': nodes.push({ h: '<span class="sp3"></span>', t: 's' }); return;
      case 'qquad': nodes.push({ h: '<span class="sp3"></span><span class="sp3"></span>', t: 's' }); return;
      case '\\': nodes.push({ h: '<br>', t: 's' }); return;
      case '%': case '{': case '}': case '$': case '&': case '#': case '_': nodes.push({ h: esc(name), t: 'd' }); return;
      case 'pm': binOrUnary(nodes, '±'); return;
      case 'mp': binOrUnary(nodes, '∓'); return;
      case 'pi': nodes.push({ h: 'π', t: 'a' }); return;
    }
    if (SYM[name]) {
      const [ch, k] = SYM[name];
      if (k === 'o') nodes.push({ h: opSpan(ch), t: 'o' });
      else if (k === 'r') nodes.push({ h: relSpan(ch), t: 'r' });
      else nodes.push({ h: ch, t: k });
      return;
    }
    if (GREEK[name]) { nodes.push({ h: GREEK[name], t: 'a' }); return; }
    nodes.push({ h: '<span class="err">\\' + esc(name) + '</span>', t: 'a' });
  }
  function parseItem(nodes) {
    const c = src[i];
    if (c === undefined) return;
    if (c === ' ' || c === '\t' || c === '\n') { i++; return; }
    if (isD(c)) {
      let s = '';
      while (isD(src[i])) s += src[i++];
      if (src[i] === '.' && isD(src[i + 1])) { s += '.'; i++; while (isD(src[i])) s += src[i++]; }
      nodes.push({ h: s, t: 'a' });
      return;
    }
    if (isL(c)) { nodes.push({ h: c >= 'a' && c <= 'z' ? '<i>' + c + '</i>' : c, t: 'a' }); i++; return; }
    switch (c) {
      case '+': case '-': case '−': case '±': i++; binOrUnary(nodes, c === '-' ? '−' : c); return;
      case '×': case '÷': case '·': i++; nodes.push({ h: opSpan(c), t: 'o' }); return;
      case '*': i++; nodes.push({ h: opSpan('×'), t: 'o' }); return;
      case '=': i++; nodes.push({ h: relSpan('='), t: 'r' }); return;
      case '<': case '>': {
        i++;
        let ch = c;
        if (src[i] === '=') { i++; ch = c === '<' ? '≦' : '≧'; }
        nodes.push({ h: relSpan(ch), t: 'r' }); return;
      }
      case '≦': case '≧': case '≠': case '≒': case '≡': case '∥': case '⊥': i++; nodes.push({ h: relSpan(c), t: 'r' }); return;
      case '≤': i++; nodes.push({ h: relSpan('≦'), t: 'r' }); return;
      case '≥': i++; nodes.push({ h: relSpan('≧'), t: 'r' }); return;
      case ':': i++; nodes.push({ h: opSpan(':'), t: 'o' }); return;
      case ',': case ';': case '、': i++; nodes.push({ h: '<span class="pu">' + c + '</span>', t: 'p' }); return;
      case '(': {
        i++;
        const inner = parseSeq(')');
        const closed = src[i] === ')';
        if (closed) i++;
        const ih = join(inner);
        const big = /class="(fr|sq)"/.test(ih);
        const o = big ? '<span class="bp">(</span>' : '(';
        const cl = closed ? (big ? '<span class="bp">)</span>' : ')') : '';
        nodes.push({ h: o + ih + cl, t: 'g', inner: ih });
        return;
      }
      case ')': i++; nodes.push({ h: ')', t: 'c' }); return;
      case '[': case ']': i++; nodes.push({ h: c, t: c === '[' ? 'l' : 'c' }); return;
      case '{': { i++; const nd = parseSeq('}'); if (src[i] === '}') i++; nodes.push({ h: join(nd), t: 'a' }); return; }
      case '}': i++; return;
      case '^': case '_': {
        i++;
        const tag = c === '^' ? 'sup' : 'sub';
        const last = nodes[nodes.length - 1];
        if (c === '^' && (src.startsWith('\\circ', i) || src[i] === '°')) {
          i += src[i] === '°' ? 1 : 5;
          if (last) last.h += '°'; else nodes.push({ h: '°', t: 'd' });
          return;
        }
        const arg = parseScript();
        const h = '<' + tag + '>' + arg + '</' + tag + '>';
        if (last && (last.t === 'a' || last.t === 'g' || last.t === 'c' || last.t === 'd')) last.h += h;
        else nodes.push({ h, t: 'a' });
        return;
      }
      case '/': {
        i++;
        let numH = '';
        const last = nodes[nodes.length - 1];
        const saved = nodes.slice();
        if (last && last.t === 'g') { numH = last.inner; nodes.pop(); }
        else {
          const tmp = [];
          while (nodes.length && (nodes[nodes.length - 1].t === 'a' || nodes[nodes.length - 1].t === 'd')) tmp.unshift(nodes.pop());
          numH = join(tmp);
        }
        const den = parseRun();
        if (!numH || !den) {
          nodes.length = 0; saved.forEach((x) => nodes.push(x));
          nodes.push({ h: '/', t: 'a' });
          if (den) nodes.push({ h: den, t: 'a' });
          return;
        }
        nodes.push({ h: '<span class="fr"><span class="nu">' + numH + '</span><span class="de">' + den + '</span></span>', t: 'a' });
        return;
      }
      case '√': {
        i++;
        const a = parseRun();
        nodes.push({ h: '<span class="sq"><span class="sqs">√</span><span class="sqb">' + a + '</span></span>', t: 'a' });
        return;
      }
      case '\\': {
        i++;
        let name = '';
        if (isL(src[i])) { while (isL(src[i])) name += src[i++]; } else { name = src[i++] || ''; }
        cmd(name, nodes);
        return;
      }
      case '%': case '°': case '′': case '″': case '!': i++; nodes.push({ h: esc(c), t: 'd' }); return;
      case '∠': case '△': case '∴': case '∵': case 'π': case '□': i++; nodes.push({ h: c, t: 'a' }); return;
      default: i++; nodes.push({ h: esc(c), t: 'a' }); return;
    }
  }
  function parseSeq(close) {
    const nodes = [];
    while (i < n) {
      if (close && src[i] === close) break;
      parseItem(nodes);
    }
    return nodes;
  }
  const top = parseSeq(null);
  return join(top);
}

/* 数式の外に書かれた負の数（-3 など）の「-」を，ちゃんとしたマイナス記号「−」にする。
   「1-3」「A-1」のように，前が数字・英字のときは，そのまま */
const fixMinus = (s) => String(s).replace(/(^|[^0-9A-Za-z）)])-(?=[0-9])/g, '$1−');
/* テキスト（$...$ 内が数式） → HTML */
function renderText(src) {
  if (src === undefined || src === null) return '';
  const s = String(src).replace(/\\\$/g, '\u0001');
  const parts = s.split('$');
  let out = '';
  for (let k = 0; k < parts.length; k++) {
    if (k % 2 === 0) out += esc(fixMinus(parts[k])).replace(/\u0001/g, '$').replace(/\n/g, '<br>');
    else if (k === parts.length - 1) out += esc('$' + parts[k]).replace(/\u0001/g, '$');
    else out += '<span class="m">' + renderMath(parts[k].replace(/\u0001/g, '$')) + '</span>';
  }
  return out;
}
/* 検索・見出し用のプレーンテキスト */
function plainText(src) {
  return String(src || '').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\times/g, '×').replace(/\\div/g, '÷')
    .replace(/\\leqq?/g, '≦').replace(/\\geqq?/g, '≧').replace(/\\[a-zA-Z]+/g, '').replace(/[${}]/g, '').replace(/\s+/g, ' ').trim();
}

/* ---------- 汎用 ---------- */
let _uid = 0;
const uid = () => 'i' + Date.now().toString(36).slice(-4) + (++_uid).toString(36) + Math.floor(Math.random() * 1296).toString(36);
const nm = (v) => String(v).replace('-', '−');
const circled = (k) => (k >= 1 && k <= 20 ? String.fromCharCode(0x2460 + k - 1) : '(' + k + ')');

