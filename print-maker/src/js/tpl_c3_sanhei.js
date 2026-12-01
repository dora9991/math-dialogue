/* ================================================================
   中3　三平方の定理
   （平面の図は長さどおりにかく。立体の図は見取図で，検算は 3 次元の座標で行う）
   ================================================================ */
'use strict';
/* √n を簡単にした形（sqTx）と c√m の形 */
const c3R = (c, m) => rTx(rq(c, m));
/* 直角三角形（直角は C）：CA は縦，CB は横。flip で左右反転 */
function c3RightTri(ca, cb, flip) { const C = [0, 0], A = [0, ca], B = [flip ? -cb : cb, 0]; return { A, B, C }; }

/* ---- 直角三角形の辺 ---- */
T({ id: 'sanhei_side', unit: 'sanhei', name: '三平方の定理（直角三角形の辺の長さ）', level: 1, instr: '次の図で，$x$ の値を求めなさい。', grid: 2, sp: 12, pts: 4, rep: 2, kw: '三平方の定理 直角三角形 斜辺 辺の長さ 平方根',
  gen(r) {
    const flip = r.chance(0.5);
    if (r.chance(0.5)) {
      const o = tryUntil(() => ({ a: r.int(2, 12), b: r.int(2, 12) }), (z) => Math.max(z.a, z.b) <= 2.4 * Math.min(z.a, z.b)), { a, b } = o, s = a * a + b * b;
      const { M } = cNorm(c3RightTri(b, a, flip), 5), c = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.ra(M.C, M.A, M.B), cLab(M.C, M.B, `${a} cm`, c), cLab(M.C, M.A, `${b} cm`, c), cLab(M.A, M.B, 'x cm', c)];
      return { q: '$\\angle C=90°$ の直角三角形', a: `$x=${sqTx(s)}$`, e: `【考え方】斜辺（直角の向かいの辺）が $x$ cm だから，三平方の定理 $a^{2}+b^{2}=c^{2}$ を使う。\n$x^{2}=${a}^{2}+${b}^{2}=${a * a}+${b * b}=${s}$\n$x>0$ だから $x=${sqTx(s)}$`, fig: exFit(objs, [], 0.8, 190) };
    }
    const o = tryUntil(() => ({ c: r.int(4, 15), a: r.int(2, 13) }), (z) => z.a < z.c && z.c * z.c - z.a * z.a >= 4 && z.a >= 0.35 * z.c && z.a <= 0.9 * z.c), { c: hy, a } = o, s = hy * hy - a * a, b = Math.sqrt(s);
    const { M } = cNorm(c3RightTri(b, a, flip), 5), cc = cCen([M.A, M.B, M.C]);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.ra(M.C, M.A, M.B), cLab(M.C, M.B, `${a} cm`, cc), cLab(M.C, M.A, 'x cm', cc), cLab(M.A, M.B, `${hy} cm`, cc)];
    return { q: '$\\angle C=90°$ の直角三角形', a: `$x=${sqTx(s)}$`, e: `【考え方】斜辺（直角の向かいの辺）は ${hy} cm で，$x$ cm は斜辺ではない。$a^{2}+b^{2}=c^{2}$ の $c$ に ${hy} を入れる。\n$x^{2}+${a}^{2}=${hy}^{2}$\n$x^{2}=${hy * hy}-${a * a}=${s}$\n$x>0$ だから $x=${sqTx(s)}$\n【注意】$x^{2}=${a}^{2}+${hy}^{2}$ としてしまうミスが多い。まず斜辺がどの辺かを確かめる。`, fig: exFit(objs, [], 0.8, 190) };
  } });

/* ---- 直角三角形かどうか ---- */
const C3_TRI = [['3', '4', '5'], ['5', '12', '13'], ['6', '8', '10'], ['8', '15', '17'], ['1', '2', '\\sqrt{5}'], ['2', '\\sqrt{5}', '3'], ['\\sqrt{2}', '\\sqrt{3}', '\\sqrt{5}'], ['1', '\\sqrt{3}', '2'], ['2', '2', '2\\sqrt{2}'], ['9', '12', '15'], ['7', '24', '25'],
  ['4', '5', '6'], ['2', '3', '4'], ['5', '6', '8'], ['1', '2', '\\sqrt{3}'], ['\\sqrt{3}', '2', '\\sqrt{6}'], ['3', '5', '7'], ['4', '7', '8'], ['2', '\\sqrt{3}', '\\sqrt{6}'], ['6', '7', '9']];
T({ id: 'sanhei_judge', unit: 'sanhei', name: '三平方の定理の逆（直角三角形か）', level: 1, instr: '3 辺の長さが次のような三角形のうち，直角三角形になるものをすべて選びなさい。', grid: 1, sp: 12, pts: 4, kw: '三平方の定理の逆 直角三角形 判定 平方根',
  gen(r) {
    const L = ['ア', 'イ', 'ウ', 'エ'], sq = (t) => { const m = /^(\d*)\\sqrt\{(\d+)\}$/.exec(t); return m ? (m[1] ? Number(m[1]) ** 2 : 1) * Number(m[2]) : Number(t) ** 2; };
    const isR = (tr) => { const s = tr.map(sq).sort((x, y) => x - y); return s[0] + s[1] === s[2]; }, pick = tryUntil(() => r.sample(C3_TRI, 4), (s) => s.some(isR) && s.some((z) => !isR(z)));
    const why = (tr) => { const s = tr.map(sq), mx = Math.max(...s), o = s.filter((v, i) => i !== s.indexOf(mx)); return `${o[0]}+${o[1]}${o[0] + o[1] === mx ? '=' : '\\neq '}${mx}`; };
    return { q: pick.map((tr, i) => `${L[i]}　$${tr.join('$ cm，$')}$ cm`).join('\n'), a: pick.map((tr, i) => (isR(tr) ? L[i] : null)).filter(Boolean).join('，'),
      e: `【考え方】最も長い辺を斜辺と考え，短い 2 辺の 2 乗の和が最も長い辺の 2 乗に等しいかを調べる（三平方の定理の逆）。\n${pick.map((tr, i) => `${L[i]} $${why(tr)}$ だから${isR(tr) ? '直角三角形である' : '直角三角形ではない'}`).join('\n')}\nよって，直角三角形になるのは ${pick.map((tr, i) => (isR(tr) ? L[i] : null)).filter(Boolean).join('，')}` };
  } });

/* ---- 特別な直角三角形 ---- */
T({ id: 'sanhei_special', unit: 'sanhei', name: '特別な直角三角形（30°・60°，45°）', level: 1, instr: '次の図で，$x$，$y$ の値を求めなさい。', grid: 2, sp: 14, pts: 5, rep: 2, kw: '三平方の定理 特別な直角三角形 30度 60度 45度 1:2:√3 1:1:√2',
  gen(r) {
    if (r.chance(0.35)) {
      /* 45°：直角二等辺三角形。斜辺 h から等しい辺 */
      const h = r.int(3, 12), { M } = cNorm(c3RightTri(1, 1, r.chance(0.5)), 4.2), c = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.ra(M.C, M.A, M.B), cAng(M.B, M.A, M.C, '45°', 0.8), cLab(M.A, M.B, `${h} cm`, c), cLab(M.C, M.B, 'x cm', c), cLab(M.C, M.A, 'y cm', c)];
      const leg = c3R(F(h, 2), 2);
      return { q: '$\\angle C=90°$ の直角三角形', a: `$x=y=${leg}$`, e: `【考え方】45°，45°，90° の直角三角形（直角二等辺三角形）の 3 辺の比は $1:1:\\sqrt{2}$。\n斜辺 ${h} cm が比の $\\sqrt{2}$ にあたり，$x$，$y$ は比の 1 にあたるから\n$x=y=${h}\\div \\sqrt{2}=\\frac{${h}}{\\sqrt{2}}$\n分母を有理化して $x=y=${leg}$`, fig: exFit(objs, [], 0.8, 190) };
    }
    /* 30°・60°：辺の比 1：√3：2（短い辺 CB，長い辺 CA，斜辺 AB） */
    const k = r.int(2, 8), { M } = cNorm(c3RightTri(Math.sqrt(3), 1, r.chance(0.5)), 4.6), c = cCen([M.A, M.B, M.C]), kind = r.int(1, 3);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.ra(M.C, M.A, M.B), cAng(M.B, M.A, M.C, '60°', 0.6), cAng(M.A, M.B, M.C, '30°', 0.9)];
    if (kind === 1) { objs.push(cLab(M.A, M.B, `${2 * k} cm`, c), cLab(M.C, M.B, 'x cm', c), cLab(M.C, M.A, 'y cm', c)); return { q: '$\\angle C=90°$ の直角三角形', a: `$x=${k}$，$y=${c3R(k, 3)}$`, e: `【考え方】30°，60°，90° の直角三角形の 3 辺の比は $1:\\sqrt{3}:2$（30° の向かいの辺：60° の向かいの辺：斜辺）。\n斜辺 ${2 * k} cm が比の 2 にあたるから\n$x=${2 * k}\\div 2=${k}$\n$y$ は比の $\\sqrt{3}$ にあたるから $y=${k}\\times \\sqrt{3}=${c3R(k, 3)}$`, fig: exFit(objs, [], 0.8, 190) }; }
    if (kind === 2) { objs.push(cLab(M.C, M.B, `${k} cm`, c), cLab(M.A, M.B, 'x cm', c), cLab(M.C, M.A, 'y cm', c)); return { q: '$\\angle C=90°$ の直角三角形', a: `$x=${2 * k}$，$y=${c3R(k, 3)}$`, e: `【考え方】30°，60°，90° の直角三角形の 3 辺の比は $1:\\sqrt{3}:2$（30° の向かいの辺：60° の向かいの辺：斜辺）。\n${k} cm は 30° の向かいの辺で比の 1 にあたるから\n$x=${k}\\times 2=${2 * k}$（斜辺）\n$y=${k}\\times \\sqrt{3}=${c3R(k, 3)}$`, fig: exFit(objs, [], 0.8, 190) }; }
    const L = 3 * r.int(1, 4);
    objs.push(cLab(M.C, M.A, `${L} cm`, c), cLab(M.C, M.B, 'x cm', c), cLab(M.A, M.B, 'y cm', c));
    return { q: '$\\angle C=90°$ の直角三角形', a: `$x=${c3R(F(L, 3), 3)}$，$y=${c3R(F(2 * L, 3), 3)}$`, e: `【考え方】30°，60°，90° の直角三角形の 3 辺の比は $1:\\sqrt{3}:2$（30° の向かいの辺：60° の向かいの辺：斜辺）。\n${L} cm は 60° の向かいの辺で比の $\\sqrt{3}$ にあたるから\n$x=${L}\\div \\sqrt{3}=\\frac{${L}}{\\sqrt{3}}=${c3R(F(L, 3), 3)}$\n$x$ が比の 1 にあたるので，斜辺は $y=${c3R(F(L, 3), 3)}\\times 2=${c3R(F(2 * L, 3), 3)}$`, fig: exFit(objs, [], 0.8, 190) };
  } });

/* ---- 二等辺三角形・正三角形の高さと面積 ---- */
T({ id: 'sanhei_iso_height', kind: 'block', unit: 'sanhei', name: '二等辺三角形・正三角形の高さと面積', level: 2, kw: '三平方の定理 正三角形 二等辺三角形 高さ 面積 平方根',
  gen(r) {
    const eq = r.chance(0.45), a = 2 * r.int(2, 6), b = eq ? a : tryUntil(() => r.int(3, 12), (v) => 2 * v > a + 1 && v !== a), h2 = b * b - (a * a) / 4;
    const B = [-a / 2, 0], C = [a / 2, 0], A = [0, Math.sqrt(h2)], H = [0, 0], { M } = cNorm({ A, B, C, H }, 5), c = cCen([M.A, M.B, M.C]);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.A, M.H, { dash: true, w: 1.2 }), DK.ra(M.H, M.A, M.C), DK.pt(M.H, 'H', 's'), cLab(M.A, M.B, `${b} cm`, c, eq ? 0.12 : 0.35), DK.dim(M.B, M.C, `${a} cm`, 1.1)];
    if (!eq) objs.push(DK.seg(M.A, M.B, { w: 0.01, mk: 't1' }), DK.seg(M.A, M.C, { w: 0.01, mk: 't1' }));
    const ah = c3R(1, h2), area = c3R(F(a, 2), h2);
    return { instr: eq ? `右の図は 1 辺 ${a} cm の正三角形 ABC で，AH は頂点 A から辺 BC にひいた垂線です。` : `右の図は AB＝AC＝${b} cm，BC＝${a} cm の二等辺三角形 ABC で，AH は頂点 A から辺 BC にひいた垂線です。`, fig: exFit(objs, [], 0.8, 200),
      items: [
        { q: '線分 AH の長さを求めなさい。', a: `H は BC の中点だから BH＝${a / 2} cm。△ABH で $AH=\\sqrt{${b}^{2}-${a / 2}^{2}}=${ah}$（cm）`, sp: 12, pts: 5 },
        { q: '△ABC の面積を求めなさい。', a: `$\\frac{1}{2}\\times ${a}\\times ${ah}=${area}$（cm²）`, sp: 10, pts: 4 },
      ] };
  } });

/* ---- 座標平面上の 2 点間の距離 ---- */
T({ id: 'sanhei_coord', unit: 'sanhei', name: '座標平面上の 2 点間の距離', level: 2, instr: '次の問いに答えなさい。座標の 1 目もりを 1 cm とします。', grid: 2, sp: 12, pts: 4, rep: 2, kw: '三平方の定理 座標 2点間の距離 平方根',
  gen(r) {
    const o = tryUntil(() => ({ x1: r.int(-5, 4), y1: r.int(-4, 4), x2: r.int(-4, 5), y2: r.int(-4, 5) }), (z) => z.x1 !== z.x2 && z.y1 !== z.y2 && Math.abs(z.x2 - z.x1) >= 2 && Math.abs(z.y2 - z.y1) >= 2), { x1, y1, x2, y2 } = o, dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1), s = dx * dx + dy * dy;
    return { q: `2 点 A$(${x1},\\ ${y1})$，B$(${x2},\\ ${y2})$ の間の距離を求めなさい。`, a: `$AB^{2}=${dx}^{2}+${dy}^{2}=${s}$ だから，$AB=${sqTx(s)}$（cm）`,
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -5, ymax: 6, cell: 17, pts: [{ l: 'A', x: x1, y: y1 }, { l: 'B', x: x2, y: y2 }], polys: [{ p: [[x1, y1], [x2, y2]], open: true }], apolys: [{ p: [[x1, y1], [x2, y1], [x2, y2]], open: true, dash: true }] } } };
  } });

/* ---- 円の弦 ---- */
T({ id: 'sanhei_chord', unit: 'sanhei', name: '円の弦と中心からの距離', level: 2, instr: '次の図で，$x$ の値を求めなさい。O は円の中心で，OH⊥AB です。', grid: 2, sp: 14, pts: 5, rep: 2, kw: '三平方の定理 円 弦 中心からの距離 半径 垂線',
  gen(r) {
    const kind = r.int(1, 3), o = tryUntil(() => ({ R: r.int(4, 12), d: r.int(1, 10), m: r.int(2, 11) }), (z) => (kind === 1 ? z.d < z.R && z.d >= 0.3 * z.R && z.d <= 0.8 * z.R : z.m < z.R && z.m >= 0.4 * z.R && z.m <= 0.9 * z.R) && z.d <= 10), { R, d, m } = o;
    const hd = kind === 1 ? d : Math.sqrt(R * R - m * m), half = kind === 1 ? Math.sqrt(R * R - d * d) : m, k = 3 / R, O = [0, 0], H = [0, -hd * k], A = [-half * k, -hd * k], B = [half * k, -hd * k];
    /* 弦の長さ：弦と円のあいだが広いときは弦のすぐ下の弧，せまいときは円の下まで弧をふくらませる。H の名前は，長さの文字や円の線と重ならない左上（△OAH の中）に置く */
    const chordOff = (seg) => (seg >= 1.35 ? 0.7 : seg + 0.45), hPos = () => 'nw';
    const objs = [DK.circ(O, R * k, { w: 1.6 }), DK.seg(A, B, { w: 1.5 }), DK.seg(O, H, { w: 1.3 }), DK.seg(O, A, { w: 1.3 }), DK.ra(H, O, B), DK.pt(O, 'O', 'n'), DK.pt(A, 'A', Math.round(G2.deg(O, A)), { pd: 14 }), DK.pt(B, 'B', Math.round(G2.deg(O, B)), { pd: 14 }), DK.pt(H, 'H', hPos((R - hd) * k))];
    const dOff = chordOff((R - hd) * k);
    if (kind === 1) { objs.push(cLab(O, A, `${R} cm`, H), cLab(O, H, `${d} cm`, A), DK.dim(A, B, 'x cm', dOff)); return { q: '円 O の弦 AB', a: `△OAH で $AH=\\sqrt{${R}^{2}-${d}^{2}}=${sqTx(R * R - d * d)}$。H は AB の中点だから，$x=2AH=${c3R(2, R * R - d * d)}$`, fig: exFit(objs, [], 0.7, 200) }; }
    if (kind === 2) { objs.push(cLab(O, A, `${R} cm`, H), cLab(O, H, 'x cm', A), DK.dim(A, B, `${2 * m} cm`, dOff)); return { q: '円 O の弦 AB', a: `H は AB の中点だから AH＝${m} cm。△OAH で $x=\\sqrt{${R}^{2}-${m}^{2}}=${sqTx(R * R - m * m)}$`, fig: exFit(objs, [], 0.7, 200) }; }
    const dd = tryUntil(() => r.int(2, 9), (v) => m / Math.sqrt(m * m + v * v) >= 0.45 && m / Math.sqrt(m * m + v * v) <= 0.92), rr2 = m * m + dd * dd, k2 = 3 / Math.sqrt(rr2), H2 = [0, -dd * k2], A2 = [-m * k2, -dd * k2], B2 = [m * k2, -dd * k2], seg2 = (Math.sqrt(rr2) - dd) * k2;
    const objs2 = [DK.circ(O, Math.sqrt(rr2) * k2, { w: 1.6 }), DK.seg(A2, B2, { w: 1.5 }), DK.seg(O, H2, { w: 1.3 }), DK.seg(O, A2, { w: 1.3 }), DK.ra(H2, O, B2), DK.pt(O, 'O', 'n'), DK.pt(A2, 'A', Math.round(G2.deg(O, A2)), { pd: 14 }), DK.pt(B2, 'B', Math.round(G2.deg(O, B2)), { pd: 14 }), DK.pt(H2, 'H', hPos(seg2)),
      cLab(O, A2, 'x cm', H2), cLab(O, H2, `${dd} cm`, A2), DK.dim(A2, B2, `${2 * m} cm`, chordOff(seg2))];
    return { q: '円 O の弦 AB', a: `H は AB の中点だから AH＝${m} cm。△OAH で $x=\\sqrt{${m}^{2}+${dd}^{2}}=${sqTx(rr2)}$`, fig: exFit(objs2, [], 0.7, 200) };
  } });

/* ---- 円の接線の長さ ---- */
T({ id: 'sanhei_tangent', unit: 'sanhei', name: '円の接線の長さ', level: 2, instr: '次の図で，$x$ の値を求めなさい。PA は円 O の接線で，A は接点です。', grid: 2, sp: 14, pts: 5, rep: 2, kw: '三平方の定理 接線 半径 垂直 長さ',
  gen(r) {
    const R = r.int(2, 9), toOP = r.chance(0.5), t = r.int(3, 15);
    const d = toOP ? Math.sqrt(t * t + R * R) : tryUntil(() => r.int(R + 2, R + 10), (v) => v <= 16), ta = toOP ? t : Math.sqrt(d * d - R * R), k = 5.2 / (d + R), O = [0, 0], P = [d * k, 0], th = Math.acos(R / d), A = G2.pr(O, R * k, (th * 180) / Math.PI);
    const objs = [DK.circ(O, R * k, { w: 1.6 }), DK.seg(O, A, { w: 1.3 }), DK.seg(A, P, { w: 1.5 }), DK.seg(O, P, { w: 1.3 }), DK.ra(A, O, P), DK.pt(O, 'O', 's'), DK.pt(A, 'A', 'n'), DK.pt(P, 'P', 'e'), cLab(O, A, `${R} cm`, P)];
    /* OP の長さは OP の下の弧（文字が円の線にかかるときは，図をかくときに弧にそって横へずらす） */
    const opLab = (s2) => DK.dim(O, P, s2, 0.7);
    if (toOP) { objs.push(cLab(A, P, `${t} cm`, O), opLab('x cm')); return { q: '円 O の接線 PA', a: `接線は接点を通る半径に垂直だから $\\angle OAP=90°$。$x=\\sqrt{${t}^{2}+${R}^{2}}=${sqTx(t * t + R * R)}$`, fig: exFit(objs, [], 0.7, 220) }; }
    objs.push(cLab(A, P, 'x cm', O), opLab(`${d} cm`));
    return { q: '円 O の接線 PA', a: `接線は接点を通る半径に垂直だから $\\angle OAP=90°$。$x=\\sqrt{${d}^{2}-${R}^{2}}=${sqTx(d * d - R * R)}$`, fig: exFit(objs, [], 0.7, 220) };
  } });

/* ---- 直方体の対角線 ---- */
T({ id: 'sanhei_cuboid', unit: 'sanhei', name: '直方体・立方体の対角線', level: 2, instr: '次の問いに答えなさい。', grid: 2, sp: 14, pts: 5, rep: 2, kw: '三平方の定理 直方体 立方体 対角線 空間図形',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const a = r.int(2, 9); return { q: `1 辺が ${a} cm の立方体の対角線 AG の長さを求めなさい。`, a: `$AG=\\sqrt{${a}^{2}+${a}^{2}+${a}^{2}}=\\sqrt{${3 * a * a}}=${c3R(a, 3)}$（cm）`, fig: { t: 'cuboid', p: { a: 1, b: 1, c: 1, la: `${a} cm`, lb: `${a} cm`, lc: `${a} cm`, vl: 1, lines: [{ a: 'A', b: 'G', w: 1.8 }] } } }; }
    if (kind === 2) { const [a, b, c] = [r.int(2, 9), r.int(2, 8), r.int(2, 8)], s = a * a + b * b + c * c; return { q: '右の直方体の対角線 AG の長さを求めなさい。', a: `$AG=\\sqrt{${a}^{2}+${b}^{2}+${c}^{2}}=\\sqrt{${s}}=${sqTx(s)}$（cm）`, fig: { t: 'cuboid', p: { a, b, c, la: `${a} cm`, lb: `${b} cm`, lc: `${c} cm`, vl: 1, lines: [{ a: 'A', b: 'G', w: 1.8 }] } } }; }
    const [a, b, c, g] = r.pick([[2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 10, 11, 15], [4, 8, 8, 12], [2, 5, 14, 15], [8, 9, 12, 17]]);
    return { q: `右の直方体で，AB＝${a} cm，BC＝${b} cm，対角線 AG＝${g} cm です。辺 AE の長さ $x$ cm を求めなさい。`, a: `$${a}^{2}+${b}^{2}+x^{2}=${g}^{2}$ より $x^{2}=${c * c}$，$x>0$ だから $x=${c}$`, fig: { t: 'cuboid', p: { a, b, c, la: `${a} cm`, lb: `${b} cm`, lc: 'x cm', vl: 1, lines: [{ a: 'A', b: 'G', w: 1.8 }] } } };
  } });

/* ---- 円錐の高さと体積 ---- */
T({ id: 'sanhei_cone', kind: 'block', unit: 'sanhei', name: '円錐の高さと体積', level: 2, kw: '三平方の定理 円錐 母線 高さ 体積 空間図形',
  gen(r) {
    const [rr, h, l] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15], [8, 15, 17], [12, 5, 13], [4, 3, 5], [7, 24, 25], [12, 9, 15]]), V = F(rr * rr * h, 3);
    return { instr: `右の図の円錐は，底面の半径が ${rr} cm，母線の長さが ${l} cm です。円周率は $\\pi$ とします。`, fig: { t: 'cone', p: { r: rr, h, rl: `${rr} cm`, ll: `${l} cm` } },
      items: [
        { q: 'この円錐の高さを求めなさい。', a: `高さを $h$ cm とすると，$h^{2}+${rr}^{2}=${l}^{2}$，$h^{2}=${h * h}$。$h>0$ だから $h=${h}$（cm）`, sp: 12, pts: 5 },
        { q: 'この円錐の体積を求めなさい。', a: `$\\frac{1}{3}\\times \\pi \\times ${rr}^{2}\\times ${h}=${piTx(V)}$（cm³）`, sp: 10, pts: 4 },
      ] };
  } });

/* ---- 正四角錐の高さと体積 ---- */
T({ id: 'sanhei_pyramid', kind: 'block', unit: 'sanhei', name: '正四角錐の高さ・体積・辺', level: 3, kw: '三平方の定理 正四角錐 高さ 体積 側面 斜高 辺',
  gen(r) {
    const [m, s] = r.chance(0.5) ? r.pick([[5, 13], [8, 17], [7, 25], [5, 13]]) : tryUntil(() => [r.int(2, 4), r.int(5, 9)], (z) => z[1] >= 2.06 * z[0] && !Number.isInteger(Math.sqrt(z[1] * z[1] - z[0] * z[0])));
    const a = 2 * m, h2 = s * s - m * m, h = Math.sqrt(h2), hT = sqTx(h2), VT = c3R(F(a * a, 3), h2);
    return { instr: `右の図の正四角錐 P-ABCD は，底面の 1 辺が ${a} cm，側面の二等辺三角形の高さが ${s} cm です。`, fig: { t: 'pyramid', p: { a, h, la: `${a} cm`, ls: `${s} cm` } },
      items: [
        { q: 'この正四角錐の高さを求めなさい。', a: `底面の正方形の中心を H，辺 AB の中点を M とすると，HM＝${m} cm，PM＝${s} cm。△PHM で $PH=\\sqrt{${s}^{2}-${m}^{2}}=${hT}$（cm）`, sp: 14, pts: 5 },
        { q: 'この正四角錐の体積を求めなさい。', a: `$\\frac{1}{3}\\times ${a}^{2}\\times ${hT}=${VT}$（cm³）`, sp: 10, pts: 4 },
        { q: '辺 PA の長さを求めなさい。', a: `AM＝${m} cm だから，△PAM で $PA=\\sqrt{${s}^{2}+${m}^{2}}=${sqTx(s * s + m * m)}$（cm）`, sp: 12, pts: 5 },
      ] };
  } });

/* ---- 台形の高さと面積 ---- */
T({ id: 'sanhei_trapezoid', kind: 'block', unit: 'sanhei', name: '台形の高さと面積', level: 3, kw: '三平方の定理 台形 高さ 面積 等脚台形 直角',
  gen(r) {
    if (r.chance(0.55)) {
      /* 等脚台形：AB＝DC，(BC−AD)÷2＝m */
      const [m, sl] = r.pick([[3, 5], [4, 5], [6, 10], [8, 10], [5, 13], [2, 4], [1, 3], [2, 6], [3, 6], [4, 8]]), ad = r.int(3, 9), bc = ad + 2 * m, h2 = sl * sl - m * m;
      const B = [0, 0], C = [bc, 0], A = [m, Math.sqrt(h2)], D = [m + ad, Math.sqrt(h2)], H = [m, 0], { M } = cNorm({ A, B, C, D, H }, 6), c = cCen([M.A, M.B, M.C, M.D]);
      const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(M.A, M.H, { dash: true, w: 1.2 }), DK.ra(M.H, M.A, M.C), DK.pt(M.H, 'H', 's'), cLab(M.A, M.D, `${ad} cm`, c), cLab(M.A, M.B, `${sl} cm`, c), cLab(M.D, M.C, `${sl} cm`, c), DK.dim(M.B, M.C, `${bc} cm`, 1.1)];
      const hh = sqTx(h2), S = c3R(F(ad + bc, 2), h2);
      return { instr: '右の図の台形 ABCD は AD∥BC，AB＝DC で，AH は A から BC にひいた垂線です。', fig: exFit(objs, [], 0.8, 230),
        items: [
          { q: '台形の高さ AH を求めなさい。', a: `BH＝$(${bc}-${ad})\\div 2=${m}$（cm）。△ABH で $AH=\\sqrt{${sl}^{2}-${m}^{2}}=${hh}$（cm）`, sp: 12, pts: 5 },
          { q: '台形 ABCD の面積を求めなさい。', a: `$\\frac{1}{2}\\times (${ad}+${bc})\\times ${hh}=${S}$（cm²）`, sp: 10, pts: 4 },
        ] };
    }
    /* ∠B＝90° の台形：CD と，BC−AD から AB */
    const [m, sl] = r.pick([[3, 5], [4, 5], [6, 10], [8, 10], [5, 13], [2, 4], [1, 3], [3, 6]]), ad = r.int(3, 8), bc = ad + m, h2 = sl * sl - m * m;
    const B = [0, 0], C = [bc, 0], A = [0, Math.sqrt(h2)], D = [ad, Math.sqrt(h2)], H = [ad, 0], { M } = cNorm({ A, B, C, D, H }, 6), c = cCen([M.A, M.B, M.C, M.D]);
    const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.ra(M.B, M.A, M.C), DK.ra(M.A, M.B, M.D), DK.seg(M.D, M.H, { dash: true, w: 1.2 }), DK.pt(M.H, 'H', 's'), cLab(M.A, M.D, `${ad} cm`, c), cLab(M.D, M.C, `${sl} cm`, c), DK.dim(M.B, M.C, `${bc} cm`, 1.1)];
    const hh = sqTx(h2), S = c3R(F(ad + bc, 2), h2);
    return { instr: '右の図の台形 ABCD は AD∥BC，$\\angle ABC=90°$ です。DH は D から BC にひいた垂線です。', fig: exFit(objs, [], 0.8, 230),
      items: [
        { q: '辺 AB の長さを求めなさい。', a: `HC＝${bc}－${ad}＝${m}（cm）。△DHC で $DH=\\sqrt{${sl}^{2}-${m}^{2}}=${hh}$ だから，$AB=${hh}$（cm）`, sp: 12, pts: 5 },
        { q: '台形 ABCD の面積を求めなさい。', a: `$\\frac{1}{2}\\times (${ad}+${bc})\\times ${hh}=${S}$（cm²）`, sp: 10, pts: 4 },
      ] };
  } });

/* ---- 長方形の折り返し（頂点を辺の上に重ねる） ---- */
T({ id: 'sanhei_fold', kind: 'block', unit: 'sanhei', name: '長方形の折り返しと長さ', level: 3, kw: '三平方の定理 折り返し 長方形 方程式 長さ',
  gen(r) {
    const [a, bf, b] = r.pick([[6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), fc = b - bf, x = F(a * a + fc * fc, 2 * a);
    /* B(0,0) C(b,0) D(b,a) A(0,a)。AE で折って D が BC 上の F に重なる */
    const A = [0, a], B = [0, 0], C = [b, 0], D = [b, a], Fp = [bf, 0], E = [b, a - x.v], { M } = cNorm({ A, B, C, D, E, F: Fp }, 6), c = cCen([M.A, M.B, M.C, M.D]);
    const objs = [DK.poly([M.A, M.B, M.C, M.E], [], 'none', { w: 1.6 }), DK.poly([M.A, M.E, M.F], [], 'soft', { w: 1.5 }), DK.seg(M.A, M.D, { dash: true, w: 1 }), DK.seg(M.D, M.E, { dash: true, w: 1 }),
      DK.pt(M.A, 'A', 'nw'), DK.pt(M.B, 'B', 'sw'), DK.pt(M.C, 'C', 'se'), DK.pt(M.D, 'D', 'ne'), DK.pt(M.E, 'E', 'e'), DK.pt(M.F, 'F', 's'), cLab(M.A, M.B, `${a} cm`, c), DK.dim(M.A, M.D, `${b} cm`, -0.8)];
    return { instr: `右の図のように，AB＝${a} cm，AD＝${b} cm の長方形 ABCD を，頂点 D が辺 BC 上の点 F に重なるように，線分 AE を折り目として折りました。`, fig: exFit(objs, [], 0.8, 240),
      items: [
        { q: '線分 BF の長さを求めなさい。', a: `折り返したから AF＝AD＝${b} cm。△ABF で $BF=\\sqrt{${b}^{2}-${a}^{2}}=${bf}$（cm）`, sp: 12, pts: 4 },
        { q: '線分 FC の長さを求めなさい。', a: `$FC=${b}-${bf}=${fc}$（cm）`, sp: 8, pts: 3 },
        { q: '線分 DE の長さを求めなさい。', a: `DE＝$x$ cm とすると，EF＝$x$ cm，EC＝$(${a}-x)$ cm。△EFC で $(${a}-x)^{2}+${fc}^{2}=x^{2}$，これを解いて $x=${tx(x)}$（cm）`, sp: 16, pts: 6 },
      ] };
  } });

/* ---- 直方体の表面上の最短の長さ ---- */
T({ id: 'sanhei_shortest', kind: 'block', unit: 'sanhei', name: '直方体の面にそった最短の長さ', level: 3, kw: '三平方の定理 最短 展開図 直方体 ひも 空間図形',
  gen(r) {
    const [a, b, c] = tryUntil(() => [r.int(2, 8), r.int(2, 8), r.int(3, 9)], (v) => v[2] >= Math.max(v[0], v[1]) - 2 && (Number.isInteger(Math.sqrt((v[0] + v[1]) ** 2 + v[2] ** 2)) || r.chance(0.5))), s = (a + b) ** 2 + c * c, bp = F(c * a, a + b);
    return { instr: `右の図の直方体で，AB＝${a} cm，BC＝${b} cm，AE＝${c} cm です。頂点 A から辺 BF 上の点 P を通って頂点 G まで，面にそって糸をかけます。糸の長さがもっとも短くなるようにします。`,
      fig: { t: 'cuboid', p: { a, b, c, la: `${a} cm`, lb: `${b} cm`, lc: `${c} cm`, vl: 1, lines: [{ a: 'A', b: [1, 0, bp.v / c], w: 1.8 }, { a: [1, 0, bp.v / c], b: 'G', w: 1.8 }], marks: [{ p: [1, 0, bp.v / c], n: 'P', dx: 7, dy: 15 }] } },
      items: [
        { q: '糸の長さを求めなさい。', a: `面 ABFE と面 BCGF を展開すると，糸は縦 ${c} cm，横 $${a}+${b}=${a + b}$ cm の長方形の対角線になるから，$\\sqrt{${a + b}^{2}+${c}^{2}}=\\sqrt{${s}}=${sqTx(s)}$（cm）`, sp: 16, pts: 6 },
        { q: '線分 BP の長さを求めなさい。', a: `展開図で，BP：CG＝AB：AC より $BP=${c}\\times \\frac{${a}}{${a + b}}=${tx(bp)}$（cm）`, sp: 12, pts: 5 },
      ] };
  } });

/* ---- 立方体の中の三角形 ---- */
T({ id: 'sanhei_space', unit: 'sanhei', name: '立方体の中の三角形の面積', level: 3, instr: '次の問いに答えなさい。', grid: 2, sp: 18, pts: 5, kw: '三平方の定理 立方体 対角線 三角形 面積 空間図形',
  gen(r) {
    const a = r.int(2, 8);
    if (r.chance(0.5)) return { q: `右の図のように，1 辺 ${a} cm の立方体の 3 つの頂点 A，C，G を結んで △ACG をつくります。△ACG の面積を求めなさい。`, a: `AC は正方形 ABCD の対角線だから $AC=${c3R(a, 2)}$。CG⊥AC だから，△ACG＝$\\frac{1}{2}\\times ${c3R(a, 2)}\\times ${a}=${c3R(F(a * a, 2), 2)}$（cm²）`, fig: { t: 'cuboid', p: { a: 1, b: 1, c: 1, la: `${a} cm`, vl: 1, cut: ['A', 'C', 'G'] } } };
    return { q: `右の図のように，1 辺 ${a} cm の立方体の 3 つの頂点 A，F，H を結んで △AFH をつくります。△AFH の面積を求めなさい。`, a: `AF，FH，HA はどれも正方形の対角線で $${c3R(a, 2)}$ cm だから，△AFH は正三角形。高さは $${c3R(a, 2)}\\times \\frac{\\sqrt{3}}{2}=${c3R(F(a, 2), 6)}$ だから，面積は $\\frac{1}{2}\\times ${c3R(a, 2)}\\times ${c3R(F(a, 2), 6)}=${c3R(F(a * a, 2), 3)}$（cm²）`, fig: { t: 'cuboid', p: { a: 1, b: 1, c: 1, la: `${a} cm`, vl: 1, cut: ['A', 'F', 'H'] } } };
  } });

/* ---- 入試：立方体を切った三角錐 ---- */
T({ id: 'sanhei_ex_cube_cut', kind: 'block', unit: 'sanhei', name: '立方体を切ってできる三角錐（面積・体積・距離）', level: 4, kw: '入試 三平方の定理 立方体 切断 三角錐 体積 距離 空間図形',
  gen(r) {
    const a = r.pick([3, 6, 9, 12, 4, 2]), area = c3R(F(a * a, 2), 3), V = F(a ** 3, 6);
    return { instr: `右の図のように，1 辺 ${a} cm の立方体 ABCD-EFGH を，3 つの頂点 A，F，H を通る平面で切り，頂点 E をふくむ方の立体（三角錐 EAFH）を考えます。`, fig: { t: 'cuboid', p: { a: 1, b: 1, c: 1, la: `${a} cm`, vl: 1, cut: ['A', 'F', 'H'] } },
      items: [
        { q: '△AFH の面積を求めなさい。', a: `AF＝FH＝HA＝$${c3R(a, 2)}$ cm の正三角形だから，面積は $\\frac{\\sqrt{3}}{4}\\times (${c3R(a, 2)})^{2}=${area}$（cm²）`, sp: 14, pts: 5 },
        { q: '三角錐 EAFH の体積を求めなさい。', a: `底面を △EFH（直角二等辺三角形），高さを AE と見て，$\\frac{1}{3}\\times \\frac{1}{2}\\times ${a}\\times ${a}\\times ${a}=${tx(V)}$（cm³）`, sp: 12, pts: 5 },
        { q: '頂点 E から △AFH にひいた垂線の長さを求めなさい。', a: `垂線の長さを $h$ cm とすると，△AFH を底面と見た体積も等しいから，$\\frac{1}{3}\\times ${area}\\times h=${tx(V)}$。$h=${c3R(F(a, 3), 3)}$（cm）`, sp: 16, pts: 6 },
      ] };
  } });

/* ---- 入試：正四面体 ---- */
T({ id: 'sanhei_ex_tetra', kind: 'block', unit: 'sanhei', name: '正四面体の高さと体積', level: 4, kw: '入試 三平方の定理 正四面体 高さ 体積 重心 空間図形',
  gen(r) {
    const a = r.pick([6, 12, 3, 9]);
    /* 見取図：底面 ABC を斜めから見た形，O は H（△ABC の重心）の真上 */
    const A = [0, 0], B = [4.4, -0.9], C = [5.6, 1.2], H = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], O = [H[0], H[1] + 4.4];
    const objs = [DK.seg(O, A, { w: 1.6 }), DK.seg(O, B, { w: 1.6 }), DK.seg(O, C, { w: 1.6 }), DK.seg(A, B, { w: 1.6 }), DK.seg(B, C, { w: 1.6 }), DK.seg(A, C, { w: 1.1, dash: true }), DK.seg(O, H, { w: 1.1, dash: true }), DK.pt(H, 'H', 'w'),
      DK.pt(O, 'O', 'n'), DK.pt(A, 'A', 'w'), DK.pt(B, 'B', 's'), DK.pt(C, 'C', 'e')];
    const areaT = c3R(F(a * a, 4), 3), ah = c3R(F(a, 3), 3), oh = c3R(F(a, 3), 6), V = c3R(F(a ** 3, 12), 2);
    return { instr: `右の図は，1 辺が ${a} cm の正四面体 OABC です。頂点 O から底面 ABC に垂線 OH をひくと，H は △ABC の 3 つの中線の交点（重心）と一致します。`, fig: exFit(objs, [], 0.8, 220),
      items: [
        { q: '△ABC の面積を求めなさい。', a: `正三角形の高さは $${a}\\times \\frac{\\sqrt{3}}{2}=${c3R(F(a, 2), 3)}$ だから，面積は $\\frac{1}{2}\\times ${a}\\times ${c3R(F(a, 2), 3)}=${areaT}$（cm²）`, sp: 12, pts: 4 },
        { q: '線分 OH の長さを求めなさい。', a: `AH は中線の長さの $\\frac{2}{3}$ だから，$AH=${c3R(F(a, 2), 3)}\\times \\frac{2}{3}=${ah}$。△OAH で $OH=\\sqrt{${a}^{2}-(${ah})^{2}}=${oh}$（cm）`, sp: 16, pts: 6 },
        { q: '正四面体 OABC の体積を求めなさい。', a: `$\\frac{1}{3}\\times ${areaT}\\times ${oh}=${V}$（cm³）`, sp: 12, pts: 5 },
      ] };
  } });

/* ---- 入試：長方形を対角線で折る ---- */
T({ id: 'sanhei_ex_fold', kind: 'block', unit: 'sanhei', name: '長方形を対角線で折ったときの長さと面積', level: 4, kw: '入試 三平方の定理 折り返し 対角線 長方形 二等辺三角形 方程式',
  gen(r) {
    const [a, b] = r.pick([[4, 8], [3, 9], [8, 16], [12, 18], [6, 8], [6, 18], [5, 10], [9, 12], [4, 6], [6, 9]]), x = F(a * a + b * b, 2 * b), ap = F(b).sub(x), S = x.mul(a).div(2);
    /* B(0,0) C(b,0) D(b,a) A(0,a)。BD で折って C が C′ に。BC′ と AD の交点 P */
    const A = [0, a], B = [0, 0], C = [b, 0], D = [b, a], C1 = G2.refl(C, B, D), P = G2.inter(B, C1, A, D), { M } = cNorm({ A, B, C, D, C1, P }, 6);
    const objs = [DK.poly([M.A, M.B, M.D], [], 'none', { w: 1.6 }), DK.poly([M.B, M.C1, M.D], [], 'soft', { w: 1.6 }), DK.seg(M.B, M.C, { dash: true, w: 1 }), DK.seg(M.C, M.D, { dash: true, w: 1 }), DK.ra(M.C1, M.B, M.D),
      DK.pt(M.A, 'A', 'nw'), DK.pt(M.B, 'B', 'sw'), DK.pt(M.C, 'C', 'se'), DK.pt(M.D, 'D', 'e'), DK.pt(M.C1, 'C′', Math.round(G2.deg(M.D, M.C1)), { pd: 16 }), cPtG(M.P, 'P', [M.A, M.D, M.B, M.C1]), cLab(M.A, M.B, `${a} cm`, M.D), DK.dim(M.B, M.C, `${b} cm`, 0.9)];
    return { instr: `右の図のように，AB＝${a} cm，BC＝${b} cm の長方形 ABCD を，対角線 BD を折り目として折り返しました。点 C が移った点を C′，BC′ と辺 AD の交点を P とします。`, fig: exFit(objs, [], 0.8, 250),
      items: [
        { q: '△PBD が二等辺三角形になる理由を説明しなさい。', a: '折り返した角だから ∠PBD＝∠CBD，AD∥BC より錯角だから ∠PDB＝∠CBD。よって ∠PBD＝∠PDB となり，△PBD は PB＝PD の二等辺三角形である。', sp: 16, pts: 5 },
        { q: '線分 PD の長さを求めなさい。', a: `PD＝$x$ cm とすると，PB＝$x$ cm，AP＝$(${b}-x)$ cm。△ABP で $${a}^{2}+(${b}-x)^{2}=x^{2}$，これを解いて $x=${tx(x)}$（cm）`, sp: 16, pts: 6 },
        { q: '△PBD の面積を求めなさい。', a: `底辺 PD，高さ AB と見て，$\\frac{1}{2}\\times ${tx(x)}\\times ${a}=${tx(S)}$（cm²）`, sp: 10, pts: 4 },
      ] };
  } });

