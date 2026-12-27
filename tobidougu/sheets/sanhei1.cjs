/* アリの最短ルート：箱の表面の最短経路（三平方の定理） */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, arrow, f } = L;

/* ───── 直方体の表面の最短経路（面の並びを全部試して開く） ───── */
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), len = a => Math.sqrt(dot(a, a));
function box(X, Y, Z) {
  /* 展開図（上の面をまん中にした十字形）。v は下向き */
  const F = {
    上: { on: p => p[2] === Z, net: p => [Z + p[0], Z + Y - p[1]], c: [[0, 0, Z], [X, 0, Z], [X, Y, Z], [0, Y, Z]] },
    前: { on: p => p[1] === 0, net: p => [Z + p[0], Z + Y + Z - p[2]], c: [[0, 0, 0], [X, 0, 0], [X, 0, Z], [0, 0, Z]] },
    後: { on: p => p[1] === Y, net: p => [Z + p[0], p[2]], c: [[0, Y, 0], [X, Y, 0], [X, Y, Z], [0, Y, Z]] },
    左: { on: p => p[0] === 0, net: p => [p[2], Z + Y - p[1]], c: [[0, 0, 0], [0, Y, 0], [0, Y, Z], [0, 0, Z]] },
    右: { on: p => p[0] === X, net: p => [Z + X + Z - p[2], Z + Y - p[1]], c: [[X, 0, 0], [X, Y, 0], [X, Y, Z], [X, 0, Z]] },
    下: { on: p => p[2] === 0, net: p => [Z + p[0], Z + Y + Z + p[1]], c: [[0, 0, 0], [X, 0, 0], [X, Y, 0], [0, Y, 0]] },
  };
  const names = Object.keys(F);
  const shared = (a, b) => F[a].c.filter(p => F[b].c.some(q => p.join() === q.join()));
  const centroid = n => mul(F[n].c.reduce(add, [0, 0, 0]), 0.25);
  const facesOf = p => names.filter(n => F[n].on(p));
  /* すべての「面の並び」で展開し，線分が折り目を順に通るものを集める */
  function paths(S, T) {
    const goal = facesOf(T), out = [];
    const go = (seq, maps, edges) => {
      const cur = seq[seq.length - 1];
      if (goal.includes(cur)) {
        const s = maps[0](S), t = maps[maps.length - 1](T), d = sub(t, s);
        let last = -1e-9, ok = true; const pts = [];
        for (const [a, b] of edges) {
          const e = sub(b, a), den = d[0] * e[1] - d[1] * e[0];
          if (Math.abs(den) < 1e-12) { ok = false; break; }
          const r = sub(a, s), tt = (r[0] * e[1] - r[1] * e[0]) / den, w = (r[0] * d[1] - r[1] * d[0]) / den;
          if (w < -1e-9 || w > 1 + 1e-9 || tt < last - 1e-9 || tt > 1 + 1e-9) { ok = false; break; }
          last = tt; pts.push({ t: tt, w });
        }
        if (ok) out.push({ seq: [...seq], len: len(d), sq: +dot(d, d).toFixed(6), s, t, pts, polys: seq.map((n, i) => F[n].c.map(maps[i])) });
      }
      for (const nx of names) {
        if (seq.includes(nx)) continue; const sh = shared(cur, nx); if (sh.length !== 2) continue;
        const [a, b] = sh, m = maps[maps.length - 1], a2 = m(a), b2 = m(b), l = len(sub(b, a));
        const e3 = mul(sub(b, a), 1 / l), e2 = mul(sub(b2, a2), 1 / l);
        let n3 = sub(centroid(nx), a); n3 = sub(n3, mul(e3, dot(n3, e3))); n3 = mul(n3, 1 / len(n3));
        let n2 = [-e2[1], e2[0]]; if (dot(n2, sub(m(centroid(cur)), a2)) > 0) n2 = mul(n2, -1);
        const map = p => { const q = sub(p, a); return add(a2, add(mul(e2, dot(q, e3)), mul(n2, dot(q, n3)))); };
        go([...seq, nx], [...maps, map], [...edges, [a2, b2]]);
      }
    };
    for (const n of facesOf(S)) go([n], [F[n].net], []);
    return out.sort((p, q) => p.len - q.len);
  }
  return { X, Y, Z, F, names, paths, facesOf, W: X + 2 * Z, H: 2 * Y + 2 * Z, short: (S, T) => paths(S, T)[0] };
}
/* 展開図の上でまっすぐ引いた線が，紙からはみ出さないか（はみ出さなければその長さ） */
function netLine(B, S, T) {
  const n = p => B.F[B.facesOf(p)[0]].net(p), s = n(S), t = n(T), { X, Y, Z } = B;
  const rects = [[Z, 0, X, Z], [Z, Z, X, Y], [0, Z, Z, Y], [Z + X, Z, Z, Y], [Z, Z + Y, X, Z], [Z, Z + Y + Z, X, Y]];
  for (let i = 0; i <= 400; i++) { const p = add(s, mul(sub(t, s), i / 400)); if (!rects.some(([x, y, w, h]) => p[0] >= x - 1e-9 && p[0] <= x + w + 1e-9 && p[1] >= y - 1e-9 && p[1] <= y + h + 1e-9)) return null; }
  return len(sub(t, s));
}

/* ───── データ ───── */
const M1 = [1, 2, 4];                       /* たて・よこ・高さ */
const M1T = [[1, 2, 4], [2, 3, 6], [3, 4, 5]];
const BX = box(6, 4, 3);
const PUZ = [
  { n: '1', tag: 'れんしゅう', S: [1, 3, 3], T: [4, 0, 2] },
  { n: '2', tag: '上から下へ', S: [1, 2, 3], T: [2, 2, 0] },
  { n: '3', tag: '上から横へ', S: [1, 1, 3], T: [6, 1, 1] },
  { n: '4', tag: '大勝負', S: [1, 2, 3], T: [5, 3, 0] },
];
const ROOM = { X: 22, W: 5, p: 1 };
const RM = box(ROOM.X, ROOM.W, ROOM.W);
const roomS = [0, ROOM.W / 2, ROOM.p], roomT = [ROOM.X, ROOM.W / 2, ROOM.W - ROOM.p];
const VN = { '0,0,0': 'ア', '1,0,0': 'イ', '1,1,0': 'ウ', '0,1,0': 'エ', '0,0,1': 'オ', '1,0,1': 'カ', '1,1,1': 'キ', '0,1,1': 'ク' };
const vname = (B, p) => VN[[p[0] ? 1 : 0, p[1] ? 1 : 0, p[2] ? 1 : 0].join()];
const root = n => { let k = 1; for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) k = i; const r = n / (k * k); return r === 1 ? `${k}` : `${k > 1 ? k : ''}√${r}`; };

/* ───── 図 ───── */
/* 斜めから見た箱。(x,y,z) → 右 x＋0.5y，上 z＋0.5y */
function oblique(X, Y, Z, u, { pad = 7, marks = [], route = null, corners = [] } = {}) {
  const k = 0.45, w = (X + Y * k) * u + pad * 2, h = (Z + Y * k) * u + pad * 2;
  const P = p => [pad + (p[0] + p[1] * k) * u, h - pad - (p[2] + p[1] * k) * u];
  const E = (a, b, o = '') => line(...P(a), ...P(b), o);
  const d = 'stroke-dasharray="1.4 1" stroke="#777"';
  let s = E([0, Y, 0], [0, 0, 0], d) + E([0, Y, 0], [X, Y, 0], d) + E([0, Y, 0], [0, Y, Z], d);
  for (const [a, b] of [[[0, 0, 0], [X, 0, 0]], [[X, 0, 0], [X, 0, Z]], [[X, 0, Z], [0, 0, Z]], [[0, 0, Z], [0, 0, 0]], [[0, 0, Z], [0, Y, Z]], [[0, Y, Z], [X, Y, Z]], [[X, Y, Z], [X, 0, Z]], [[X, Y, Z], [X, Y, 0]], [[X, Y, 0], [X, 0, 0]]]) s += E(a, b, 'stroke-width="0.5"');
  if (route) s += poly(route.map(P), 'stroke-width="0.9"', false);
  for (const [p, n, dx = -3.5, dy = 0] of marks) { const q = P(p); s += circle(q[0], q[1], 1.1, 'fill="#000"') + text(q[0] + dx, q[1] + dy, n, 4.2, 'font-weight="bold"'); }
  for (const [p, n, dx, dy] of corners) { const q = P(p); s += text(q[0] + dx, q[1] + dy, n, 3.4); }
  return svg(w, h, s);
}
/* 箱の十字の展開図（1マス u mm）と点 */
function netFig(B, u, S, T, { pad = 3.5 } = {}) {
  const w = B.W * u + pad * 2, h = B.H * u + pad * 2, P = q => [pad + q[0] * u, pad + q[1] * u];
  let s = '';
  for (const n of B.names) {
    const c = B.F[n].c.map(B.F[n].net).map(P), xs = c.map(q => q[0]), ys = c.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let x = x0 + u; x < x1 - 0.1; x += u) s += line(x, y0, x, y1, 'stroke="#bbb" stroke-width="0.2"');
    for (let y = y0 + u; y < y1 - 0.1; y += u) s += line(x0, y, x1, y, 'stroke="#bbb" stroke-width="0.2"');
    s += rect(x0, y0, x1 - x0, y1 - y0, 'stroke-width="0.5"') + text((x0 + x1) / 2, (y0 + y1) / 2, n, 5, 'fill="#999"');
  }
  for (const [p, nm] of [[S, 'A'], [T, 'B']]) { const q = P(B.F[B.facesOf(p)[0]].net(p)); s += circle(q[0], q[1], 1.2, 'fill="#000"') + text(q[0] - 3.8, q[1] - 3.8, nm, 4.2, 'font-weight="bold" style="paint-order:stroke;stroke:#fff;stroke-width:0.6mm"'); }
  return svg(w, h, s);
}
/* 開いた面の並び（最短の道）を，わく w×h mm に入れてかく */
function unfold(B, path, w, h) {
  let rot = false;
  const all = path.polys.flat(), mm = k => [Math.min(...all.map(q => q[k])), Math.max(...all.map(q => q[k]))];
  let [x0, x1] = mm(0), [y0, y1] = mm(1);
  if ((y1 - y0) > (x1 - x0) * 1.3 && w > h) rot = true;
  const R = q => rot ? [q[1], -q[0]] : q;
  const a2 = all.map(R); x0 = Math.min(...a2.map(q => q[0])); x1 = Math.max(...a2.map(q => q[0])); y0 = Math.min(...a2.map(q => q[1])); y1 = Math.max(...a2.map(q => q[1]));
  const u = Math.min((w - 8) / (x1 - x0), (h - 8) / (y1 - y0)), P = q => { const r = R(q); return [(w - (x1 - x0) * u) / 2 + (r[0] - x0) * u, (h - (y1 - y0) * u) / 2 + (r[1] - y0) * u]; };
  let s = '';
  path.polys.forEach((pg, i) => { const c = pg.map(P); s += poly(c, 'stroke-width="0.35"'); s += text(c.reduce((t, q) => t + q[0], 0) / 4, c.reduce((t, q) => t + q[1], 0) / 4, path.seq[i], 3.4, 'fill="#888"'); });
  const A = P(path.s), Z = P(path.t);
  s += line(...A, ...Z, 'stroke-width="0.8"') + circle(...A, 0.9, 'fill="#000"') + circle(...Z, 0.9, 'fill="#000"') + text(A[0] - 2.5, A[1], 'A', 3.6, 'font-weight="bold"') + text(Z[0] + 2.5, Z[1], 'B', 3.6, 'font-weight="bold"');
  return svg(w, h, s);
}
/* 2つの面だけ開いた図（角から角へ） */
function twoFace(a, b, c, u, n) {
  const pad = 5, w = (a + b) * u + pad * 2, h = c * u + pad * 2;
  let s = '';
  for (let i = 1; i < a + b; i++) s += line(pad + i * u, pad, pad + i * u, pad + c * u, 'stroke="#bbb" stroke-width="0.2"');
  for (let j = 1; j < c; j++) s += line(pad, pad + j * u, pad + (a + b) * u, pad + j * u, 'stroke="#bbb" stroke-width="0.2"');
  s += rect(pad, pad, (a + b) * u, c * u, 'stroke-width="0.5"') + line(pad + a * u, pad, pad + a * u, pad + c * u, 'stroke-width="0.5" stroke-dasharray="2 1"');
  s += circle(pad, pad + c * u, 1.1, 'fill="#000"') + circle(pad + (a + b) * u, pad, 1.1, 'fill="#000"') + text(pad - 3, pad + c * u + 1, 'A', 4, 'font-weight="bold"') + text(pad + (a + b) * u + 3, pad, 'B', 4, 'font-weight="bold"');
  s += text(pad + a * u / 2, pad + c * u + 3, a, 3.2) + text(pad + a * u + b * u / 2, pad + c * u + 3, b, 3.2) + text(pad + (a + b) * u + 3, pad + c * u / 2 + 2, c, 3.2);
  return `<div style="text-align:center"><div style="font-weight:bold;font-size:10pt">開き方${n}</div>${svg(w, h, s)}</div>`;
}
const [m1a, m1b, m1c] = M1;
const ways = ([a, b, c]) => [[a, b, c], [a, c, b], [b, c, a]].map(([p, q, r]) => ({ p, q, r, sq: (p + q) ** 2 + r ** 2 }));

/* ───── 生徒用 ───── */
const ruleCube = oblique(3, 3, 3, 7, { route: [[0, 0, 0], [3, 0, 1.5], [3, 3, 3]], marks: [[[0, 0, 0], 'A'], [[3, 3, 3], 'B', 3.5, -1]] });
const ruleNet = (() => { const u = 7, p = 5; let s = rect(p, p, 3 * u, 3 * u) + rect(p + 3 * u, p, 3 * u, 3 * u) + line(p, p + 3 * u, p + 6 * u, p, 'stroke-width="0.9"') + circle(p, p + 3 * u, 1.1, 'fill="#000"') + circle(p + 6 * u, p, 1.1, 'fill="#000"') + text(p - 2.8, p + 3 * u + 1, 'A', 4.2, 'font-weight="bold"') + text(p + 6 * u + 3, p, 'B', 4.2, 'font-weight="bold"') + text(p + 1.5 * u, p + 6, '前', 3.6, 'fill="#777"') + text(p + 4.5 * u, p + 3 * u - 5, '右', 3.6, 'fill="#777"'); return svg(6 * u + 2 * p, 3 * u + 2 * p, s); })();
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3>
<p style="font-size:10pt">アリが，箱の<b>表面だけ</b>を歩いて A から B へ行く（中を通れない・空は飛べない）。<b>いちばん短い道</b>を見つけた人が勝ち。<br>
コツ：<b>箱を開いて平らにすると</b>，道は<b>まっすぐな線</b>になる。開き方はいくつもあるので，どれがいちばん短いか比べる。</p>
<div class="row" style="justify-content:center;align-items:center;gap:8mm">${ruleCube}<div class="big">→ 開く →</div>${ruleNet}</div></div>
<h2>ミッション1　角から角へ：たて1・よこ2・高さ4の箱</h2>
<div class="row" style="align-items:center;gap:3mm"><div style="flex:none">${oblique(m1b, m1a, m1c, 8.2, { marks: [[[0, 0, 0], 'A'], [[m1b, m1a, m1c], 'B', 3.5, 0]] })}<div class="small center">（よこ2・たて1・高さ4）</div></div>
${ways(M1).map((w, i) => twoFace(w.p, w.q, w.r, 8.2, '①②③'[i])).join('')}</div>
<table class="t"><tr><th style="width:26mm">開き方</th><th>① の道</th><th>② の道</th><th>③ の道</th></tr>
<tr><th>長さの2乗</th>${'<td style="height:9mm"></td>'.repeat(3)}</tr><tr><th>長さ</th>${'<td style="height:9mm"></td>'.repeat(3)}</tr></table>
<p>いちばん短いのは開き方（　　　）で，長さは（　　　　　　）。</p>
<h2>ミッション2　きまりを見つけろ：ほかの箱でも，角から角へ</h2>
<table class="t"><tr><th style="width:34mm">箱の3つの辺</th><th>開き方①の2乗</th><th>②の2乗</th><th>③の2乗</th><th style="width:30mm">最短の長さ</th></tr>
${M1T.map(([a, b, c]) => `<tr><th>${a}・${b}・${c}</th>${'<td style="height:8.8mm"></td>'.repeat(4)}</tr>`).join('')}
<tr><th>4・5・12<br><span class="small">（予想してから）</span></th>${'<td style="height:9.5mm"></td>'.repeat(4)}</tr></table>
<div class="box" style="line-height:2.3"><b>必勝法</b>：直方体の3つの辺を a，b，c（c がいちばん長い）とすると，角から角への最短の長さは<br>
　（　　　　　　　　　　　　　　　　　）　　<span class="small">言葉で：いちばん長い辺は…（　　　　　　　　　　　　　）</span></div>`;

const qCell = q => `<div style="display:flex;gap:1.5mm;width:92mm"><div style="flex:none">${netFig(BX, 5.9, q.S, q.T, { pad: 2 })}</div>
<div style="flex:1;font-size:9.5pt;line-height:1.6"><p class="big" style="font-size:11.5pt">問題${q.n}</p><p class="small">${q.tag}</p><p style="margin-top:4mm">長さの2乗</p><div class="write" style="height:10mm"></div><p>長さ</p><div class="write" style="height:10mm"></div><p>通った面</p><div class="write" style="height:16mm"></div></div></div>`;
const boxPic = oblique(6, 4, 3, 5.2, { pad: 5, corners: [[[0, 0, 0], 'ア', -3, 1.5], [[6, 0, 0], 'イ', 1, 3], [[6, 4, 0], 'ウ', 3, 0], [[0, 4, 0], 'エ', 3, -2], [[0, 0, 3], 'オ', -3, -1], [[6, 0, 3], 'カ', 2.5, 2.5], [[6, 4, 3], 'キ', 3, -1.5], [[0, 4, 3], 'ク', -2, -2.5]] });
const p2 = `
<h2>ミッション3　班対戦「アリレース」（6×4×3cmの箱・1マス＝1cm）</h2>
<div class="row" style="gap:3mm;align-items:center"><div class="box col" style="font-size:9.3pt;line-height:1.55;gap:0">
<p>① 1問4分。下の展開図か，<b>3枚目の6枚の面を切ってならべかえて</b>，A から B への道をさがす。<span class="small">（同じ文字の角が合うように，辺と辺をつける）</span></p>
<p>② 長さの2乗と長さ（√のままでよい）を書き，合図で<b>全班いっせいに</b>見せる。</p>
<p>③ いちばん短い班が開き方を見せる。正しければ <b>3点</b>（同じ長さの班も3点）。まちがいなら0点で，次に短い班が見せる。</p>
<p>④ そのほかの班は，正しい道の長さを出していれば <b>1点</b>，まちがいは0点。</p>
<p>⑤ 4問で終わり。合計点が多い班の勝ち。同点は引き分け。</p></div><div style="flex:none">${boxPic}</div></div>
<div style="display:grid;grid-template-columns:repeat(2,92mm);gap:3mm 4mm">${PUZ.map(qCell).join('')}</div>
<table class="t"><tr><th style="width:30mm"></th>${PUZ.map(q => `<th>問題${q.n}</th>`).join('')}<th>合計</th></tr><tr><th>自分の班の点</th>${'<td style="height:8mm"></td>'.repeat(5)}</tr></table>`;

/* 切り取る6枚の面（1マス14mm）。展開図と同じ向き。角の文字つき */
function piece(n, u = 14) {
  const c = BX.F[n].c.map(p => ({ q: BX.F[n].net(p), v: vname(BX, p) })), x0 = Math.min(...c.map(o => o.q[0])), y0 = Math.min(...c.map(o => o.q[1]));
  const w = (Math.max(...c.map(o => o.q[0])) - x0) * u, h = (Math.max(...c.map(o => o.q[1])) - y0) * u;
  let s = '';
  for (let x = u; x < w - 0.1; x += u) s += line(x, 0, x, h, 'stroke="#aaa" stroke-width="0.2"');
  for (let y = u; y < h - 0.1; y += u) s += line(0, y, w, y, 'stroke="#aaa" stroke-width="0.2"');
  s += rect(0.25, 0.25, w - 0.5, h - 0.5, 'stroke-width="0.5"') + text(w / 2, h / 2, n, 8, 'fill="#aaa"');
  for (const o of c) { const x = (o.q[0] - x0) * u, y = (o.q[1] - y0) * u; s += text(x + (x < 1 ? 3.6 : -3.6), y + (y < 1 ? 3.6 : -3.6), o.v, 4.2, 'font-weight="bold"'); }
  return svg(w, h, s);
}
const roomPic = oblique(ROOM.X, ROOM.W, ROOM.W, 5.4, { pad: 6, marks: [[roomS, 'A', -3.5, 0], [roomT, 'B', 3.5, 0]] });
const p3 = `
<h2>ミッション4　挑戦：たて5・よこ5・長さ22cm の細長い箱</h2>
<div class="row" style="align-items:center;gap:3mm"><div style="flex:none">${roomPic}</div><div class="col small" style="gap:1mm"><p>A は左のはしの面で，まん中で，<b>下から1cm</b>。</p><p>B は右のはしの面で，まん中で，<b>上から1cm</b>。</p><p>床をまっすぐ通ると <b>（　　　）cm</b></p><p>もっと短い道は？（開いて図をかく）<b>（　　　）cm</b></p></div></div>
<div class="write" style="height:37mm"></div>
<p class="small" style="border-top:0.5mm dashed #000;padding-top:1mm">✂ ここから下の6枚は，切り取ってミッション3で使う（班に1組）。面のふちの線で切る。</p>
<div style="display:flex;flex-direction:column;gap:1.5mm;align-items:center">
<div class="row" style="gap:3mm">${piece('上')}${piece('下')}</div>
<div class="row" style="gap:3mm">${piece('前')}${piece('後')}</div>
<div class="row" style="gap:3mm">${piece('左')}${piece('右')}</div></div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜4分', 'ルール。教室の角などを使って「表面だけを歩く」を確認し，立方体を開くと道が直線になることを見せる。'],
  ['4〜14分', 'ミッション1・2（個人→ペア）。3つの開き方を比べる。2乗のまま比べればよい。'],
  ['14〜18分', '必勝法を共有：「いちばん長い辺はそのまま，ほかの2つをたす」。'],
  ['18〜38分', 'ミッション3のアリレース（面を切るのは最初に分担）。1問4分＋発表1分。'],
  ['38〜46分', 'ミッション4（挑戦）。班で相談。ヒントは「5つの面を通ってもいい」。'],
  ['46〜50分', '挑戦の答えを黒板で開いて見せる。ふり返り：「まっすぐに見えても最短とはかぎらない。開き方を全部考える」。'],
];
const t1 = () => `
<div class="box"><b>ねらい</b>：立体の表面の最短の道を，<b>展開図の上の直線</b>に直し，<b>三平方の定理</b>で長さを求めて比べる。開き方は1つではないことに気づく。<br>
<b>準備</b>：このプリント（1・2ページは1人1枚の両面），3ページ目（班に1枚，はさみ），定規。あれば糸と空き箱。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1・2の答え</h2>
<table class="t"><tr><th>箱の3つの辺</th><th>①の2乗</th><th>②の2乗</th><th>③の2乗</th><th>最短の長さ</th></tr>
${[M1, ...M1T.slice(1), [4, 5, 12]].map(e => `<tr><th>${e.join('・')}</th>${ways(e).map(w => `<td>(${w.p}＋${w.q})²＋${w.r}²＝${w.sq}</td>`).join('')}<td><b>${root(Math.min(...ways(e).map(w => w.sq)))}</b></td></tr>`).join('')}</table>
<p class="small">ミッション1：開き方①（長さ5）が最短。①②③は，3つの辺のうち「高さ」に残すものを 4，2，1 と変えた順。</p>
<div class="box"><b>必勝法</b>：最短の長さは <b>√{(a＋b)²＋c²}</b>（c がいちばん長い辺）。いちばん長い辺は足さずにそのまま。<br>
<span class="small">中3のまとめに：(a＋b)²＋c²＝a²＋b²＋c²＋2ab。2ab が小さいほど短いので，足す2つは短い2辺。</span></div>
<h2>つまずきと声かけ</h2>
<ul class="small">
<li>中を通る線（箱の対角線）を答える →「アリは表面だけ。面を通る順に指でなぞろう」</li>
<li>開き方が1つしか思いつかない →「B の面を，別の辺でつなげかえると？」</li>
<li>切った面がうまくつながらない →「同じ文字の角どうしが重なるように辺をつける。裏返さない」</li>
<li>√52 と 8 のように比べられない →「両方2乗して比べよう」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>空き箱に糸をぴんと張って，予想の道と比べる（糸は通る面の中でまっすぐになる。通る面を変えて何通りか比べる）。</li>
<li>アリレースは「問題の図でまっすぐ引いた長さ」を先に板書し，「これより短い道があるか？」とあおる。</li>
<li>早く終わった班：切った面に自分で A・B を決め，ほかの班に出題。最短の道が3つの面を通る問題を作れたら勝ち。</li></ul>`;

const t2 = () => {
  const cell = q => { const P = BX.paths(q.S, q.T), b = P[0], nl = netLine(BX, q.S, q.T);
    return `<div style="border:0.3mm solid #999;padding:1mm;width:92mm"><b>問題${q.n}</b>　2乗 ${b.sq}，長さ <b>${root(b.sq)}</b>（${b.seq.join('→')}）<div class="small">問題の展開図のまま：${Math.round(nl * nl) === b.sq ? 'これが最短' : `長さ ${root(Math.round(nl * nl))}（もっと短い道がある）`}</div>${unfold(BX, b, 88, 52)}</div>`; };
  const P = RM.paths(roomS, roomT), b = P[0];
  return `
<h2>ミッション3（アリレース）の答え</h2>
<div style="display:grid;grid-template-columns:repeat(2,92mm);gap:2mm 4mm">${PUZ.map(cell).join('')}</div>
<h2>ミッション4（挑戦）の答え</h2>
<p>床をまっすぐ通る道は 1＋22＋4＝<b>27cm</b>。最短は <b>${root(b.sq)}cm</b>：左の面→床→横の壁→天井→右の面の<b>5つの面</b>を通る。2乗は 24²＋10²＝${b.sq}。</p>
${unfold(RM, b, 184, 68)}
<p class="small">開いた図で，横は 1＋22＋1＝24，たては 5＋5＝10。横の壁を手前と後ろのどちらにしても同じ長さ。</p>`;
};

module.exports = {
  id: 'sanhei1', no: 38,
  title: 'アリの最短ルート',
  kind: '図形', grade: '中3', prep: 'はさみ・定規・鉛筆（糸と空き箱があると楽しい）',
  lead: '箱を開けば道はまっすぐ。表面を歩くアリの最短ルートを班で競う',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('sanhei1: ' + m); };
    /* 角から角：全部の開き方の最小が (短い2辺の和)²＋長い辺² */
    for (const [a, b, c] of [M1, ...M1T, [4, 5, 12]]) {
      const B = box(b, a, c), best = B.short([0, 0, 0], [b, a, c]);
      need(best.sq === (a + b) ** 2 + c * c && a <= b && b <= c, `角 ${a},${b},${c}: ${best.sq}`);
      need(Math.min(...ways([a, b, c]).map(w => w.sq)) === best.sq, '3つの開き方');
    }
    need(ways(M1)[0].sq === 25, 'ミッション1');
    /* アリレース */
    const want = [[25, true], [36, false], [45, false], [52, false]];
    PUZ.forEach((q, i) => {
      const P = BX.paths(q.S, q.T), b = P[0], nl = netLine(BX, q.S, q.T);
      need(b.sq === want[i][0], `問題${q.n} 最短 ${b.sq}`);
      need(nl !== null && (Math.abs(nl * nl - b.sq) < 1e-6) === want[i][1], `問題${q.n} 展開図の線 ${nl}`);
      need(P.filter(p => Math.abs(p.sq - b.sq) < 1e-6).length === 1, `問題${q.n} 最短が2つ`);
      for (const p of [q.S, q.T]) need(BX.facesOf(p).length === 1, '点が辺の上');
    });
    /* 挑戦 */
    const b = RM.short(roomS, roomT); need(b.sq === 676 && b.seq.length === 5 && ROOM.p + ROOM.X + (ROOM.W - ROOM.p) === 27, `挑戦 ${b.sq} ${b.seq}`);
  },
  _g: { box, netLine },
};
