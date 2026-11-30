/* 学推対策（本物の形の類題）の しくみ：データの 登録・数式の 表示（KaTeX）・答えの 読みとりと 判定。
   mogi.html（模擬テスト）・preview.html（作り手の 確認）・tools/check_gaku.cjs（検査）で 共通に 使う。
   データは suii/gaku/<セット>.js が GAKU.add({...}) で 登録する（形は suii/gaku/AUTHOR.md）。 */
(function () {
  'use strict';
  var G = window.GAKU = window.GAKU || {};
  G.sets = G.sets || [];
  G.add = function (s) { G.sets.push(s); };
  G.errors = G.errors || [];

  /* ---- 文：$…$ は 数式（KaTeX）、そのほかは ふつうの 字（\n で 改行） ---- */
  var escH = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  G.math = function (m, where) {
    if (!window.katex) return '<code>' + escH(m) + '</code>';
    try { return katex.renderToString(m, { throwOnError: true, strict: 'ignore', output: 'html', macros: { '\\frac': '\\dfrac' } }); }   // 分数は 紙の 問題と 同じ 大きさ（\dfrac）で
    catch (e) { G.errors.push((where || '') + ' 数式のエラー: ' + m + ' → ' + String(e.message || e).slice(0, 120)); return '<code class="texerr">' + escH(m) + '</code>'; }
  };
  G.tex = function (s, where) {
    s = String(s == null ? '' : s); var out = '', parts = s.split('$');
    if (parts.length % 2 === 0) G.errors.push((where || '') + ' $ の 数が 合わない: ' + s.slice(0, 60));
    parts.forEach(function (p, i) { out += i % 2 ? G.math(p, where) : escH(p).replace(/\n/g, '<br>'); });
    return out;
  };

  /* ---- 生徒の 入力を そろえる ---- */
  G.norm = function (s) {
    s = String(s == null ? '' : s).replace(/²/g, '^2').replace(/³/g, '^3').normalize('NFKC');   // 右上の 小さい 2・3 は、そろえる 前に 累乗に
    s = s.replace(/[−ー‐‑–—﹣－]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi');
    return s.replace(/\s+/g, '');
  };
  var UNIT = /(cm\^?[23]|cm|mm|km|kg|g|m\^?[23]|m|ml|mL|dL|L|円|人|台|度|°|個|本|枚|分|秒|時間|日|回|点|倍|%|通り)+$/;

  /* ---- 式の 読みとり（+ - * / ^ （ ）・かけ算の 記号の 省略・文字 1字・pi） ---- */
  function lex(s) {
    var t = [], i = 0, m;
    while (i < s.length) {
      var c = s[i];
      if ((m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)))) { t.push({ k: 'n', v: m[0] }); i += m[0].length; }
      else if (s.slice(i, i + 2) === 'pi') { t.push({ k: 'v', v: 'pi' }); i += 2; }
      else if (/[a-z]/i.test(c)) { t.push({ k: 'v', v: c }); i++; }
      else if ('+-*/^()'.indexOf(c) >= 0) { t.push({ k: c }); i++; }
      else throw new Error('読めない字「' + c + '」');
    }
    return t;
  }
  function parse(s) {
    var t = lex(s), i = 0;
    var peek = function () { return t[i]; }, eat = function (k) { if (t[i] && t[i].k === k) return t[i++]; throw new Error(k + ' が ない'); };
    function expr() { var n = term(); while (peek() && (peek().k === '+' || peek().k === '-')) { var o = t[i++].k; n = { o: o, a: n, b: term() }; } return n; }
    function term() {
      var n = unary();
      for (;;) {
        var p = peek(); if (!p) break;
        if (p.k === '*' || p.k === '/') { i++; n = { o: p.k, a: n, b: unary() }; }
        else if (p.k === 'n' || p.k === 'v' || p.k === '(') n = { o: '*', a: n, b: power(), imp: true };
        else break;
      }
      return n;
    }
    function unary() { var p = peek(); if (p && (p.k === '-' || p.k === '+')) { i++; var u = unary(); return p.k === '-' ? { o: 'neg', a: u } : u; } return power(); }
    function power() { var b = primary(); if (peek() && peek().k === '^') { i++; return { o: '^', a: b, b: unary() }; } return b; }
    function primary() {
      var p = peek(); if (!p) throw new Error('式が とちゅうで おわっている');
      if (p.k === 'n') { i++; return { o: 'num', v: p.v }; }
      if (p.k === 'v') { i++; return { o: 'var', v: p.v }; }
      if (p.k === '(') { i++; var e = expr(); eat(')'); return e; }
      throw new Error('「' + p.k + '」の 場所が おかしい');
    }
    var r = expr(); if (i < t.length) throw new Error('「' + (t[i].v || t[i].k) + '」の 場所が おかしい'); return r;
  }
  function ev(n, env) {
    switch (n.o) {
      case 'num': return parseFloat(n.v);
      case 'var': if (n.v === 'pi') return Math.PI; if (!(n.v in env)) throw new Error('文字「' + n.v + '」は 使わない'); return env[n.v];
      case 'neg': return -ev(n.a, env);
      case '+': return ev(n.a, env) + ev(n.b, env);
      case '-': return ev(n.a, env) - ev(n.b, env);
      case '*': return ev(n.a, env) * ev(n.b, env);
      case '/': return ev(n.a, env) / ev(n.b, env);
      case '^': return Math.pow(ev(n.a, env), ev(n.b, env));
    }
  }
  function prec(n) { return { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4 }[n.o] || 5; }
  function toTex(n) {
    var w = function (c, p) { var s = toTex(c); return prec(c) < p ? '\\left(' + s + '\\right)' : s; };
    switch (n.o) {
      case 'num': return n.v;
      case 'var': return n.v === 'pi' ? '\\pi' : n.v;
      case 'neg': return '-' + w(n.a, 3);
      case '+': return toTex(n.a) + '+' + w(n.b, 2);
      case '-': return toTex(n.a) + '-' + w(n.b, 2);
      case '*': return w(n.a, 2) + (n.imp && !(n.b.o === 'num') ? '' : '\\times ') + w(n.b, 2);
      case '/': return '\\frac{' + toTex(n.a) + '}{' + toTex(n.b) + '}';
      case '^': return w(n.a, 5) + '^{' + toTex(n.b) + '}';
    }
  }
  G.parse = function (raw, kind) {
    var s = G.norm(raw);
    if (kind === 'num') { s = s.replace(/^[a-z]=/i, '').replace(UNIT, ''); }
    else s = s.replace(/[^\x00-\x7F]+$/, '');
    if (!s) return { empty: true };
    try { var ast = parse(s); return { ast: ast, tex: toTex(ast) }; } catch (e) { return { err: e.message }; }
  };
  /* 1つの 答えを 判定：spec={kind:'num'|'expr'|'choice', value, vars?, correct?}  raw は 入力（choice は 番号） */
  var same = function (a, b) { return isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); };
  G.judge = function (spec, raw) {
    if (spec.kind === 'choice') { if (raw === '' || raw == null) return { empty: true }; return { ok: +raw === spec.correct }; }
    var p = G.parse(raw, spec.kind); if (p.empty || p.err) return p;
    var want = G.parse(String(spec.value), spec.kind); if (want.err) { G.errors.push('正解の 式が 読めない: ' + spec.value + ' ' + want.err); return { err: '正解の データの まちがい' }; }
    var vars = spec.vars || [], pts = vars.length ? [[1.37, -2.11, 0.73], [-0.59, 3.3, 1.91], [2.71, 0.41, -1.23], [5.3, -4.7, 2.2]] : [[0]];
    try {
      for (var k = 0; k < pts.length; k++) { var env = {}; vars.forEach(function (v, j) { env[v] = pts[k][j % 3] + j * 0.37; }); if (!same(ev(p.ast, env), ev(want.ast, env))) return { ok: false, tex: p.tex }; }
      return { ok: true, tex: p.tex };
    } catch (e) { return { err: e.message, tex: p.tex }; }
  };
  /* 問の 答えの 部分（ふつうは 1つ。multi は いくつか） */
  G.parts = function (q) { return q.ans.kind === 'multi' ? q.ans.parts : [q.ans]; };
  G.total = function (set, secs) { var t = 0; set.sections.forEach(function (s) { if (!secs || secs.indexOf(s.no) >= 0) s.qs.forEach(function (q) { t += q.pts || 0; }); }); return t; };
})();
