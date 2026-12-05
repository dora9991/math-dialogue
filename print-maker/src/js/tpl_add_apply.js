/* ================================================================
   応用問題（追加）：方程式の利用／文字式の規則性・説明／正負の数／資料の活用
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const PCT = '％';

/* ---- 方程式の利用：食塩水 ---- */
const SALT = (() => {
  const o = { evap: [], add: [], mix: [] };
  for (const m of [100, 150, 200, 250, 300, 400, 500, 600]) for (let p1 = 2; p1 <= 12; p1++) for (let p2 = p1 + 1; p2 <= 15; p2++) {
    const xe = F(m * (p2 - p1), p2), xa = F(m * (p2 - p1), 100 - p2);
    if (xe.isInt && xe.v >= 20 && xe.v < m) o.evap.push([m, p1, p2, xe.v]);
    if (xa.isInt && xa.v >= 5 && xa.v <= 200) o.add.push([m, p1, p2, xa.v]);
  }
  for (const a of [100, 200, 300, 400, 500]) for (const A of [2, 3, 4, 5, 6, 8]) for (const B of [10, 12, 15, 20]) for (let C = A + 1; C < B; C++) {
    const x = F(a * (C - A), B - C); if (x.isInt && x.v >= 50 && x.v <= 600) o.mix.push([a, A, B, C, x.v]);
  }
  return o;
})();
T({ id: 'hou_ap_salt', unit: 'hou', name: '方程式の利用（食塩水の濃度）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 食塩水 濃度 食塩 蒸発 混ぜる 入試 割合',
  gen(r) {
    const kind = r.pick(['evap', 'add', 'mix']);
    if (kind === 'evap') { const [m, p1, p2, x] = r.pick(SALT.evap);
      return { q: `${p1}${PCT}の食塩水 ${m} g から，水を何 g 蒸発させると，${p2}${PCT}の食塩水になりますか。`, a: `${x} g`,
        e: `【考え方】水を蒸発させても，食塩の量は変わらない。蒸発の前と後の食塩の量を等しいとおく。\n蒸発させる水を $x$ g とすると，後の食塩水は $(${m}-x)$ g だから\n$${m}\\times \\frac{${p1}}{100}=(${m}-x)\\times \\frac{${p2}}{100}$\n両辺に 100 をかけて $${m * p1}=${p2}(${m}-x)$\n$${m * p1}=${m * p2}-${p2}x$\n${hhDiv(p2, m * (p2 - p1), x)}\n$0<x<${m}$ だから問題に合う。よって ${x} g`, spec: { kind, m, p1, p2, x } }; }
    if (kind === 'add') { const [m, p1, p2, x] = r.pick(SALT.add);
      return { q: `${p1}${PCT}の食塩水 ${m} g に，食塩を何 g 加えると，${p2}${PCT}の食塩水になりますか。`, a: `${x} g`,
        e: `【考え方】食塩の量に着目する。もとの食塩に加えた食塩を足した量が，できた食塩水にふくまれる食塩の量になる。\n加える食塩を $x$ g とすると，できた食塩水は $(${m}+x)$ g だから\n$${m}\\times \\frac{${p1}}{100}+x=(${m}+x)\\times \\frac{${p2}}{100}$\n両辺に 100 をかけて $${m * p1}+100x=${p2}(${m}+x)$\n$${m * p1}+100x=${m * p2}+${p2}x$\n${hhDiv(100 - p2, m * (p2 - p1), x)}\n$x>0$ だから問題に合う。よって ${x} g`, spec: { kind, m, p1, p2, x } }; }
    const [a, A, B, C, x] = r.pick(SALT.mix);
    return { q: `${A}${PCT}の食塩水 ${a} g に，${B}${PCT}の食塩水を何 g 混ぜると，${C}${PCT}の食塩水になりますか。`, a: `${x} g`,
      e: `【考え方】食塩の量に着目する。2 つの食塩水の食塩の量の和が，できた食塩水にふくまれる食塩の量になる。\n混ぜる食塩水を $x$ g とすると，できた食塩水は $(${a}+x)$ g だから\n$${a}\\times \\frac{${A}}{100}+x\\times \\frac{${B}}{100}=(${a}+x)\\times \\frac{${C}}{100}$\n両辺に 100 をかけて $${a * A}+${B}x=${C}(${a}+x)$\n$${a * A}+${B}x=${a * C}+${C}x$\n${hhDiv(B - C, a * (C - A), x)}\n$x>0$ だから問題に合う。よって ${x} g`, spec: { kind, a, A, B, C, x } };
  } });

/* ---- 方程式の利用：池のまわり ---- */
T({ id: 'hou_ap_round', unit: 'hou', name: '方程式の利用（池のまわりを歩く）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 24, pts: 7, kw: '文章題 速さ 池のまわり 周 出会う 追いつく 反対向き 同じ向き 入試',
  gen(r) {
    const opp = r.chance(0.5), a = r.pick([40, 50, 60, 70, 80]), b = tryUntil(() => r.pick([90, 100, 110, 120, 130, 150]), (v) => v > a + 10), t = r.int(3, 12);
    const L = opp ? (a + b) * t : (b - a) * t;
    return { q: `周囲が ${L} m の池があります。A さんは分速 ${a} m，B さんは分速 ${b} m で，池のまわりを同じ場所から同時に出発して歩きます。2 人が${opp ? '反対向きに' : '同じ向きに'}歩くとき，${opp ? '2 人がはじめて出会う' : 'B さんがはじめて A さんに追いつく'}のは，出発してから何分後ですか。`,
      a: `${t} 分後`,
      e: opp ? `【考え方】反対向きに歩くと，2 人が歩いた道のりの和が池 1 周分になったときに出会う。\n$x$ 分後に出会うとすると，道のり＝速さ×時間 より，A さんは $${a}x$ m，B さんは $${b}x$ m 歩く。\n$${a}x+${b}x=${L}$\n${hhDiv(a + b, L, t)}\n$x>0$ だから問題に合う。よって ${t} 分後`
        : `【考え方】同じ向きに歩くと，B さんが A さんより池 1 周分多く歩いたときに追いつく。\n$x$ 分後に追いつくとすると，道のり＝速さ×時間 より，A さんは $${a}x$ m，B さんは $${b}x$ m 歩く。\n$${b}x-${a}x=${L}$\n${hhDiv(b - a, L, t)}\n$x>0$ だから問題に合う。よって ${t} 分後`,
      spec: { opp, a, b, t, L } };
  } });

/* ---- 方程式の利用：往復 ---- */
T({ id: 'hou_ap_roundtrip', unit: 'hou', name: '方程式の利用（往復の時間）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 速さ 往復 時間 道のり 行き 帰り 上り 下り 入試',
  gen(r) {
    const km = r.chance(0.5);
    if (!km) {
      const [a, b] = tryUntil(() => [r.pick([40, 50, 60, 80, 100]), r.pick([40, 50, 60, 80, 100, 120])], (p) => p[0] !== p[1]);
      const k = r.int(1, 3), x = lcm(a, b) * k, T0 = x / a + x / b;
      if (x > 6000 || T0 > 120) return this.gen(r);
      return { q: `A 地点から B 地点まで往復しました。行きは分速 ${a} m，帰りは分速 ${b} m で歩いたところ，往復で ${T0} 分かかりました。A 地点から B 地点までの道のりは何 m ですか。`,
        a: `${x} m`,
        e: `【考え方】時間＝道のり÷速さ。行きと帰りにかかった時間の和が，往復の時間になる。\n道のりを $x$ m とすると，行きは $\\frac{x}{${a}}$ 分，帰りは $\\frac{x}{${b}}$ 分かかるから\n$\\frac{x}{${a}}+\\frac{x}{${b}}=${T0}$\n両辺に ${lcm(a, b)} をかけて $${lcm(a, b) / a === 1 ? '' : lcm(a, b) / a}x+${lcm(a, b) / b === 1 ? '' : lcm(a, b) / b}x=${T0 * lcm(a, b)}$\n${hhDiv(lcm(a, b) / a + lcm(a, b) / b, T0 * lcm(a, b), x)}\nよって ${x} m`, spec: { km, a, b, x, T0 } };
    }
    const [a, b] = tryUntil(() => [r.pick([3, 4, 5, 6, 8]), r.pick([4, 5, 6, 8, 10, 12])], (p) => p[0] !== p[1]);
    const x = lcm(a, b) * r.int(1, 2), T0 = x / a + x / b;
    if (x > 60 || T0 > 24) return this.gen(r);
    return { q: `山のふもとから山頂まで往復しました。のぼりは時速 ${a} km，くだりは時速 ${b} km で歩いたところ，往復で ${T0} 時間かかりました。ふもとから山頂までの道のりは何 km ですか。`,
      a: `${x} km`,
      e: `【考え方】時間＝道のり÷速さ。のぼりとくだりにかかった時間の和が，往復の時間になる。\n道のりを $x$ km とすると，のぼりは $\\frac{x}{${a}}$ 時間，くだりは $\\frac{x}{${b}}$ 時間かかるから\n$\\frac{x}{${a}}+\\frac{x}{${b}}=${T0}$\n両辺に ${lcm(a, b)} をかけて $${lcm(a, b) / a === 1 ? '' : lcm(a, b) / a}x+${lcm(a, b) / b === 1 ? '' : lcm(a, b) / b}x=${T0 * lcm(a, b)}$\n${hhDiv(lcm(a, b) / a + lcm(a, b) / b, T0 * lcm(a, b), x)}\nよって ${x} km`, spec: { km, a, b, x, T0 } };
  } });

/* ---- 方程式の利用：比 ---- */
const RATIO_CANDS = (() => {
  const o = [];
  for (const [p, q] of [[3, 2], [4, 3], [5, 3], [5, 4], [2, 1], [7, 5], [3, 1], [5, 2], [4, 1]]) for (const [rr, ss] of [[2, 1], [3, 2], [1, 1], [3, 1], [4, 3], [5, 4]]) for (let c = 100; c <= 1500; c += 100) for (let x = 100; x <= 800; x += 50) {
    if (ss * p - rr * q === 0) continue;
    const A2 = p * x - c; if (A2 <= 0) continue;
    const B2 = (A2 * ss) / rr; if (!Number.isInteger(B2)) continue;
    const d = B2 - q * x; if (d <= 0 || d > 2000 || d % 100 !== 0) continue;
    o.push([p, q, rr, ss, c, d, x]);
  }
  return o;
})();
T({ id: 'hou_ap_ratio', unit: 'hou', name: '方程式の利用（比が変わる問題）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 28, pts: 7, kw: '文章題 比 所持金 比例式 割合 入試 使う もらう',
  gen(r) {
    const [p, q, rr, ss, c, d, x] = r.pick(RATIO_CANDS);
    return { q: `A さんと B さんの所持金の比は $${p}:${q}$ でした。A さんが ${c} 円使い，B さんが ${d} 円もらったので，2 人の所持金の比は $${rr}:${ss}$ になりました。はじめの A さんの所持金は何円でしたか。`,
      a: `${p * x} 円`,
      e: `【考え方】はじめの所持金を，比に合わせて $x$ を使って表し，あとの比を比例式にする。外項の積＝内項の積 を使う。\nはじめの所持金を A さん $${p}x$ 円，B さん $${q === 1 ? '' : q}x$ 円とおく。\nA さんが ${c} 円使い，B さんが ${d} 円もらうと，$(${p}x-${c})$ 円と $(${q === 1 ? '' : q}x+${d})$ 円になるから\n$(${p}x-${c}):(${q === 1 ? '' : q}x+${d})=${rr}:${ss}$\n$${hhK(ss, `${p}x-${c}`)}=${hhK(rr, `${q === 1 ? '' : q}x+${d}`)}$\n${ss === 1 && rr === 1 ? '' : `かっこをはずして $${ss * p}x-${ss * c}=${rr * q === 1 ? '' : rr * q}x+${rr * d}$\n`}${hhDiv(ss * p - rr * q, ss * c + rr * d, x)}\nはじめの A さんの所持金は $${p}\\times ${x}=${p * x}$（円）\nよって ${p * x} 円`, spec: { p, q, rr, ss, c, d, x } };
  } });

/* ---- 方程式の利用：仕入れと売り上げ ---- */
T({ id: 'hou_ap_sale', unit: 'hou', name: '方程式の利用（定価と値引きの利益）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 30, pts: 8, kw: '文章題 原価 定価 利益 割引 仕入れ 個数 割合 入試',
  gen(r) {
    const c = r.pick([200, 300, 400, 500, 600, 800, 1000]), p = r.pick([2, 3, 4, 5]), q = r.pick([1, 2, 3]), n = r.pick([20, 30, 40, 50]);
    const L = (c * (10 + p)) / 10, D = (L * (10 - q)) / 10;
    if (!Number.isInteger(L) || !Number.isInteger(D)) return this.gen(r);
    const x = r.int(Math.ceil(n * 0.3), Math.floor(n * 0.8)), P = x * L + (n - x) * D - n * c;
    if (P <= 0 || L === D) return this.gen(r);
    return { q: `1 個 ${c} 円で仕入れた品物 ${n} 個に，${p} 割の利益を見込んで定価をつけ，そのうちの何個かを定価で売りました。残りは定価の ${q} 割引きで全部売ったところ，全体の利益は ${P} 円になりました。定価で売れたのは何個ですか。`,
      a: `${x} 個`,
      e: `【考え方】利益＝売り上げの合計－仕入れの合計 を使って式をつくる。\n定価は $${c}\\times ${(10 + p) / 10}=${L}$（円），値引き後の値段は $${L}\\times ${(10 - q) / 10}=${D}$（円）\n定価で売れた個数を $x$ 個とすると，値引きして売ったのは $(${n}-x)$ 個だから\n$${L}x+${D}(${n}-x)-${c}\\times ${n}=${P}$\n$${lin(L - D, D * n - c * n)}=${P}$\n${hhDiv(L - D, P + c * n - D * n, x)}\n$0<x<${n}$ だから問題に合う。よって ${x} 個`, spec: { c, p, q, n, L, D, x, P } };
  } });

/* ---- 方程式の利用：2 けたの自然数 ---- */
T({ id: 'hou_ap_digits', unit: 'hou', name: '方程式の利用（2 けたの自然数）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 7, kw: '文章題 2けた 自然数 十の位 一の位 入れかえる 入試',
  gen(r) {
    if (r.chance(0.5)) {
      const k = r.pick([2, 3, 4]), u = r.int(1, Math.floor(9 / k)), t = k * u, N0 = 10 * t + u, m = N0 - (10 * u + t);
      return { q: `2 けたの自然数があります。十の位の数は一の位の数の ${k} 倍で，十の位の数と一の位の数を入れかえてできる数は，もとの数より ${m} 小さくなります。もとの自然数を求めなさい。`,
        a: `${N0}`,
        e: `【考え方】一の位の数を $x$ とおいて，十の位の数を $x$ で表し，もとの数と入れかえた数を式にする。\n十の位の数は $${k}x$\nもとの数は $10\\times ${k}x+x=${10 * k + 1}x$，入れかえた数は $10x+${k}x=${10 + k}x$\n入れかえた数のほうが ${m} 小さいから $${10 * k + 1}x-${10 + k}x=${m}$\n${hhDiv(9 * (k - 1), m, u)}\n十の位は $${k}\\times ${u}=${k * u}$，一の位は ${u} で，どちらも 0 から 9 までの整数だから問題に合う。\nよって ${N0}`, spec: { kind: 1, k, u, N0, m } };
    }
    const t = r.int(1, 7), u = r.int(t + 1, 9), S = t + u, dd = 9 * (u - t), N0 = 10 * t + u;
    return { q: `2 けたの自然数があります。十の位の数と一の位の数の和は ${S} で，十の位の数と一の位の数を入れかえてできる数は，もとの数より ${dd} 大きくなります。もとの自然数を求めなさい。`,
      a: `${N0}`,
      e: `【考え方】一の位の数を $x$ とおいて，十の位の数を $x$ で表し，もとの数と入れかえた数を式にする。\n十の位の数は $${S}-x$\nもとの数は $10(${S}-x)+x$，入れかえた数は $10x+(${S}-x)$\n入れかえた数のほうが ${dd} 大きいから $10x+(${S}-x)=10(${S}-x)+x+${dd}$\nかっこをはずして整理すると $9x+${S}=${10 * S + dd}-9x$\n${hhDiv(18, 9 * S + dd, u)}\n十の位は $${S}-${u}=${t}$ で，どちらも 0 から 9 までの整数だから問題に合う。\nよって ${N0}`, spec: { kind: 2, t, u, S, dd, N0 } };
  } });

/* ---- 方程式の利用：道の面積（図つき） ---- */
T({ id: 'hou_ap_road', unit: 'hou', name: '方程式の利用（土地の中の道）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 24, pts: 7, kw: '文章題 長方形 道 面積 幅 図形 入試',
  gen(r) {
    const a = r.pick([20, 24, 30, 40]), b = r.pick([30, 40, 50, 60]), k = r.pick([1, 2]), x = r.pick([2, 3, 4, 5]), S = a * (b - k * x);
    const Wd = 8, Hd = (Wd * a) / b, o = 0.9, roadW = (Wd * x) / b, objs = [DK.poly([[o, o], [o + Wd, o], [o + Wd, o + Hd], [o, o + Hd]], [], 'soft')];
    const xs = k === 1 ? [o + Wd * 0.4] : [o + Wd * 0.22, o + Wd * 0.62];
    xs.forEach((x0) => objs.push(DK.poly([[x0, o], [x0 + roadW, o], [x0 + roadW, o + Hd], [x0, o + Hd]], [], 'gray')));
    objs.push(DK.dim([o, o], [o + Wd, o], `${b} m`, 0.7), DK.dim([o + Wd, o], [o + Wd, o + Hd], `${a} m`, 0.6), DK.txt([xs[0] + roadW / 2, o + Hd + 0.6], '道', { sz: 13 }));
    const fig = DK.fig(Wd + 3.4, Hd + 2.8, Math.floor(215 / (Wd + 3.4)), objs);
    return { q: `右の図のように，縦 ${a} m，横 ${b} m の長方形の土地に，縦の辺に平行な，同じ幅の道を ${k} 本，土地のはしからはしまでつくります（色をつけた部分が道です）。道をのぞいた土地の面積が ${S} m² になるとき，道の幅は何 m ですか。`,
      a: `${x} m`,
      e: `【考え方】道を土地のはしによせて考えても，道をのぞいた土地の面積は変わらない。\n道の幅を $x$ m とすると，道をのぞいた土地は，縦 ${a} m，横 $(${b}-${k === 1 ? '' : k}x)$ m の長方形になる。\n$${a}(${b}-${k === 1 ? '' : k}x)=${S}$\n両辺を ${a} でわって $${b}-${k === 1 ? '' : k}x=${S / a}$\n${hhDiv(-k, S / a - b, x)}\n道の幅の合計は ${k * x} m で，横の長さ ${b} m より短いから問題に合う。\nよって ${x} m`, fig, spec: { a, b, k, x, S } };
  } });

/* ---- 方程式の利用：電車の橋の通過 ---- */
const TRAIN = (() => {
  const o = [];
  for (const L of [200, 240, 300, 360, 400, 480, 600]) for (const t2 of [6, 8, 10, 12]) for (let t1 = t2 + 2; t1 <= 40; t1++) { const x = F(L * t2, t1 - t2); if (x.isInt && x.v >= 80 && x.v <= 300 && x.v % t2 === 0) o.push([L, t1, t2, x.v]); }
  return o;
})();
T({ id: 'hou_ap_train', unit: 'hou', name: '方程式の利用（電車が橋をわたる）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 28, pts: 8, kw: '文章題 速さ 電車 橋 通過 長さ 入試',
  gen(r) {
    const [L, t1, t2, x] = r.pick(TRAIN), v = x / t2;
    return { q: `長さ ${L} m の橋があります。ある電車が，この橋をわたりはじめてからわたり終わるまでに ${t1} 秒かかりました。同じ速さで走って，橋のそばの電柱の前を通過するのには ${t2} 秒かかりました。この電車の長さと，秒速を求めなさい。`,
      a: `電車の長さは ${x} m，秒速は ${v} m`,
      e: `【考え方】橋をわたる間に進む道のりは（橋の長さ＋電車の長さ），電柱の前を通る間は電車の長さ。速さは等しい。\n電車の長さを $x$ m とすると，電柱の前を通過するときの秒速は $\\frac{x}{${t2}}$ m\n橋をわたるときの秒速は $\\frac{${L}+x}{${t1}}$ m\n速さが等しいから $\\frac{${L}+x}{${t1}}=\\frac{x}{${t2}}$\n両辺に ${lcm(t1, t2)} をかけて $${lcm(t1, t2) / t1 === 1 ? '' : lcm(t1, t2) / t1}(${L}+x)=${lcm(t1, t2) / t2 === 1 ? '' : lcm(t1, t2) / t2}x$\nかっこをはずすと $${(lcm(t1, t2) / t1) * L}+${lcm(t1, t2) / t1 === 1 ? '' : lcm(t1, t2) / t1}x=${lcm(t1, t2) / t2 === 1 ? '' : lcm(t1, t2) / t2}x$\n移項して整理すると\n${hhDiv(lcm(t1, t2) / t2 - lcm(t1, t2) / t1, (lcm(t1, t2) / t1) * L, x)}\n秒速は $${x}\\div ${t2}=${v}$（m）\nよって 電車の長さは ${x} m，秒速は ${v} m`, spec: { L, t1, t2, x, v } };
  } });

/* ---- 文字式：碁石の規則性（図つき） ---- */
const DOTPAT = {
  ring: { name: '正方形の周', f: (n) => 4 * n, expr: (k) => `${4 * k}n`, dots: (n) => { const o = [], m = n + 1; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (i === 0 || j === 0 || i === m - 1 || j === m - 1) o.push([i, j]); return o; }, text: '碁石を正方形のまわり（周）にならべる' },
  cross: { name: '十字', f: (n) => 4 * n + 1, dots: (n) => { const o = [[n, n]]; for (let i = 1; i <= n; i++) o.push([n + i, n], [n - i, n], [n, n + i], [n, n - i]); return o; }, text: '碁石を十字の形にならべる' },
  L: { name: 'L 字', f: (n) => 2 * n - 1, dots: (n) => { const o = []; for (let i = 0; i < n; i++) o.push([i, 0]); for (let j = 1; j < n; j++) o.push([0, j]); return o; }, text: '碁石を L 字の形にならべる' },
  stair: { name: '2 だん', f: (n) => 2 * n + 1, dots: (n) => { const o = []; for (let i = 0; i < n + 1; i++) o.push([i, 1]); for (let i = 0; i < n; i++) o.push([i, 0]); return o; }, text: '碁石を 2 だんにならべる' },
};
const DOTFORM = { ring: (n) => '4n', cross: (n) => '4n+1', L: (n) => '2n-1', stair: (n) => '2n+1' };
T({ id: 'moji_ap_pattern_dots', kind: 'block', unit: 'moji', name: '規則性（碁石をならべる）', level: 3, kw: '規則性 碁石 文字式 n番目 個数 入試 方程式',
  gen(r) {
    const key = r.pick(Object.keys(DOTPAT)), P = DOTPAT[key], gap = 1.7;
    const objs = []; let x0 = 0.9, maxH = 0;
    [1, 2, 3].forEach((n) => {
      const ds = P.dots(n), w = Math.max(...ds.map((d) => d[0])) + 1, h = Math.max(...ds.map((d) => d[1])) + 1; maxH = Math.max(maxH, h);
      ds.forEach((d) => objs.push(DK.circ([x0 + d[0] * 0.9, 1.5 + d[1] * 0.9], 0.3, { fill: 'gray' })));
      objs.push(DK.txt([x0 + ((w - 1) * 0.9) / 2, 0.55], `${n} 番目`, { sz: 13 })); x0 += (w - 1) * 0.9 + gap;
    });
    const Wf = x0 - gap + 1, u = Math.max(14, Math.min(28, Math.floor(230 / Wf))), fig = DK.fig(Wf, 1.5 + (maxH - 1) * 0.9 + 1.2, u, objs), N0 = r.int(10, 40), M = P.f(N0);
    return {
      instr: `${P.text.replace(/る$/, '')}ます。右の図のように，1 番目，2 番目，3 番目，…の図形をつくります。次の問いに答えなさい。`, fig,
      items: [
        { q: '4 番目の図形に使う碁石の数を答えなさい。', a: `${P.f(4)} 個`, sp: 8, pts: 3,
          e: `【考え方】1 番目，2 番目，3 番目の碁石の数を調べて，ふえ方を見つける。\n${P.f(1)} 個，${P.f(2)} 個，${P.f(3)} 個と，番号が 1 ふえるごとに ${P.f(2) - P.f(1)} 個ずつふえている。\n4 番目は $${P.f(3)}+${P.f(2) - P.f(1)}=${P.f(4)}$ より ${P.f(4)} 個` },
        { q: '$n$ 番目の図形に使う碁石の数を，$n$ を使った式で表しなさい。', a: `$${DOTFORM[key]()}$（個）`, sp: 12, pts: 5,
          e: '【考え方】図形のつくりを見て，$n$ 番目の碁石の数を，まとまりに分けて数える。\n' + { ring: '正方形の 1 辺に $(n+1)$ 個ならび，4 すみを 2 回ずつ数えているから\n$4(n+1)-4=4n$', cross: 'まん中の 1 個と，上下左右に $n$ 個ずつあるから\n$1+4n=4n+1$', L: 'たてに $n$ 個，横に $n$ 個で，角の 1 個を 2 回数えているから\n$n+n-1=2n-1$', stair: '上の段に $(n+1)$ 個，下の段に $n$ 個あるから\n$(n+1)+n=2n+1$' }[key] + '（個）' },
        { q: `碁石が ${M} 個のとき，何番目の図形ですか。`, a: `${N0} 番目`, sp: 14, pts: 5,
          e: `【考え方】$n$ 番目の碁石の数を表す式 $${DOTFORM[key]()}$ が ${M} に等しくなる $n$ を求める。\n$${DOTFORM[key]()}=${M}$\n` + (P.f(0) !== 0 ? `$${P.f(1) - P.f(0)}n=${M - P.f(0)}$\n` : '') + `$n=${N0}$ より ${N0} 番目` },
      ], spec: { key, N0, M },
    };
  } });

/* ---- 文字式：カレンダーの数の並び（図つき） ---- */
T({ id: 'moji_ap_calendar', kind: 'block', unit: 'moji', name: '規則性（カレンダーの 3×3 の数）', level: 3, kw: '規則性 カレンダー 文字式 和 9倍 まん中の数 入試 整数の性質',
  gen(r) {
    const start = r.int(0, 4), days = r.pick([30, 31]), cw = 1.15, ch = 1, ox = 0.7, oy = 0.5;
    const cells = []; for (let d = 1; d <= days; d++) cells.push({ d, col: (start + d - 1) % 7, row: Math.floor((start + d - 1) / 7) });
    const rows = Math.max(...cells.map((c) => c.row)) + 1;
    const cand = cells.filter((c) => c.col >= 1 && c.col <= 5 && c.row >= 1 && c.d - 8 >= 1 && c.d + 8 <= days);
    if (!cand.length) return this.gen(r);
    const ctr = r.pick(cand), X = (col) => ox + col * cw + cw / 2, Y = (row) => oy + (rows - 1 - row) * ch + ch / 2;
    const objs = [];
    ['日', '月', '火', '水', '木', '金', '土'].forEach((w, i) => objs.push(DK.txt([X(i), oy + rows * ch + 0.5], w, { sz: 13 })));
    cells.forEach((c) => { objs.push(DK.txt([X(c.col), Y(c.row) - 0.05], c === ctr ? 'n' : String(c.d), { sz: c === ctr ? 16 : 14 })); });
    objs.push(DK.poly([[X(ctr.col - 1) - cw / 2, Y(ctr.row + 1) - ch / 2], [X(ctr.col + 1) + cw / 2, Y(ctr.row + 1) - ch / 2], [X(ctr.col + 1) + cw / 2, Y(ctr.row - 1) + ch / 2], [X(ctr.col - 1) - cw / 2, Y(ctr.row - 1) + ch / 2]], [], 'none', { w: 2.4 }));
    const other = cand.filter((c) => c !== ctr);
    if (!other.length) return this.gen(r);
    const fig = DK.fig(7 * cw + 1.4, rows * ch + 2.2, 24, objs), m0 = r.pick(other).d;
    return {
      instr: '右の図は，ある月のカレンダーの一部です。太い線でかこんだ 3×3 の 9 個の数のまん中の数を $n$ とします。次の問いに答えなさい。', fig,
      items: [
        { q: 'かこんだ 9 個の数のうち，左上の数と右下の数を，それぞれ $n$ を使った式で表しなさい。', a: `左上：$n-8$，右下：$n+8$`, sp: 10, pts: 4,
          e: '【考え方】カレンダーでは，となりの日は $\\pm 1$，1 週間ちがう日は $\\pm 7$ のちがいがある。\n左上は，まん中の数の 1 つ左（$-1$）で 1 週間前（$-7$）だから $n-1-7=n-8$\n右下は，まん中の数の 1 つ右（$+1$）で 1 週間後（$+7$）だから $n+1+7=n+8$' },
        { q: 'かこんだ 9 個の数の和を，$n$ を使った式で表しなさい。', a: `$9n$`, sp: 14, pts: 5,
          e: '【考え方】9 個の数を，まん中の数 $n$ を使ってそれぞれ表し，たし合わせる。\n上の段は $(n-8)+(n-7)+(n-6)=3n-21$\n中の段は $(n-1)+n+(n+1)=3n$\n下の段は $(n+6)+(n+7)+(n+8)=3n+21$\n$(3n-21)+3n+(3n+21)=9n$' },
        { q: `別の位置で同じように 3×3 の 9 個の数をかこんだところ，9 個の数の和が ${9 * m0} になりました。このとき，まん中の数を求めなさい。`, a: `${m0}`, sp: 10, pts: 4,
          e: `【考え方】9 個の数の和は，まん中の数 $n$ の 9 倍（$9n$）である。\n$9n=${9 * m0}$\n$n=${9 * m0}\\div 9=${m0}$` },
      ], spec: { start, days, ctr: ctr.d, m0 },
    };
  } });

/* ---- 文字式：整数の性質の説明 ---- */
const REASONS = [
  { id: 'sum3', q: '連続する 3 つの整数の和は，3 の倍数になります。そのわけを，文字を使って説明しなさい。', a: '連続する 3 つの整数のまん中の数を $n$ とすると，3 つの整数は $n-1$，$n$，$n+1$ と表せる。その和は $(n-1)+n+(n+1)=3n$ で，$n$ は整数だから，$3n$ は 3 の倍数になる。', e1: '(n-1)+n+(n+1)', e2: '3*n', test: (n) => (3 * n) % 3 === 0 },
  { id: 'sum2', q: '連続する 2 つの整数の和は，奇数になります。そのわけを，文字を使って説明しなさい。', a: '連続する 2 つの整数のうち小さい方を $n$ とすると，2 つの整数は $n$，$n+1$ と表せる。その和は $n+(n+1)=2n+1$ で，$n$ は整数だから，$2n+1$ は奇数になる。', e1: 'n+(n+1)', e2: '2*n+1', test: (n) => (2 * n + 1) % 2 !== 0 },
  { id: 'evenodd', q: '偶数と奇数の和は，奇数になります。そのわけを，文字を使って説明しなさい。', a: 'm，n を整数として，偶数を $2m$，奇数を $2n+1$ と表す。その和は $2m+(2n+1)=2(m+n)+1$ で，$m+n$ は整数だから，$2(m+n)+1$ は奇数になる。', e1: '2*n+(2*n+1)', e2: '2*(n+n)+1', test: (n) => Math.abs((2 * n + (2 * n + 1)) % 2) === 1 },
  { id: 'oddodd', q: '2 つの奇数の和は，偶数になります。そのわけを，文字を使って説明しなさい。', a: 'm，n を整数として，2 つの奇数を $2m+1$，$2n+1$ と表す。その和は $(2m+1)+(2n+1)=2m+2n+2=2(m+n+1)$ で，$m+n+1$ は整数だから，$2(m+n+1)$ は偶数になる。', e1: '(2*n+1)+(2*n+1)', e2: '2*(n+n+1)', test: (n) => (((2 * n + 1) + (2 * n + 1)) % 2) === 0 },
  { id: 'even3', q: '連続する 3 つの偶数の和は，6 の倍数になります。そのわけを，文字を使って説明しなさい。', a: '連続する 3 つの偶数のうち最も小さい偶数を $2n$ とすると，3 つの偶数は $2n$，$2n+2$，$2n+4$ と表せる。その和は $2n+(2n+2)+(2n+4)=6n+6=6(n+1)$ で，$n+1$ は整数だから，$6(n+1)$ は 6 の倍数になる。', e1: '2*n+(2*n+2)+(2*n+4)', e2: '6*(n+1)', test: (n) => (6 * (n + 1)) % 6 === 0 },
  { id: 'sum4', q: '連続する 4 つの整数の和は，偶数になります。そのわけを，文字を使って説明しなさい。', a: '連続する 4 つの整数のうち最も小さい数を $n$ とすると，4 つの整数は $n$，$n+1$，$n+2$，$n+3$ と表せる。その和は $n+(n+1)+(n+2)+(n+3)=4n+6=2(2n+3)$ で，$2n+3$ は整数だから，$2(2n+3)$ は偶数になる。', e1: 'n+(n+1)+(n+2)+(n+3)', e2: '2*(2*n+3)', test: (n) => (2 * (2 * n + 3)) % 2 === 0 },
  { id: 'nine', q: '2 けたの自然数の，十の位の数と一の位の数の和が 9 の倍数ならば，その自然数は 9 の倍数になります。そのわけを，文字を使って説明しなさい。', a: '十の位の数を $a$，一の位の数を $b$ とすると，この自然数は $10a+b$ と表せる。$10a+b=9a+(a+b)$ で，$a+b$ は 9 の倍数だから，$9a+(a+b)$ は 9 の倍数になる。', e1: '10*a+b', e2: '9*a+(a+b)', test: () => true },
];
T({ id: 'moji_ap_reason', unit: 'moji', name: '整数の性質の説明（連続する数・偶奇）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 30, pts: 6, kw: '説明 文字式 連続する整数 偶数 奇数 倍数 入試 証明',
  gen(r) {
    const z = r.pick(REASONS);
    const ER = {
      sum3: '【考え方】連続する 3 つの整数を，まん中の数 $n$ を使って $n-1$，$n$，$n+1$ と表す。\n3 つの和を計算すると，$-1$ と $+1$ が消えて $3n$ の形になる。\n$3\\times$（整数）の形だから，3 の倍数といえる。',
      sum2: '【考え方】連続する 2 つの整数を，小さい方の数 $n$ を使って $n$，$n+1$ と表す。\n和は $2n+1$ となり，$2\\times$（整数）$+1$ の形だから，奇数といえる。',
      evenodd: '【考え方】偶数は $2m$，奇数は $2n+1$ と表す（別々の整数だから $m$，$n$ と文字をかえる）。\n和を $2\\times$（整数）$+1$ の形にして，奇数であることを示す。',
      oddodd: '【考え方】2 つの奇数は，別々の整数 $m$，$n$ を使って $2m+1$，$2n+1$ と表す。\n和を $2\\times$（整数）の形にして，偶数であることを示す。',
      even3: '【考え方】連続する 3 つの偶数は，いちばん小さい偶数を $2n$ として $2n$，$2n+2$，$2n+4$ と表す（偶数は 2 ずつふえる）。\n和は $6n+6$ となり，$6\\times$（整数）の形にできるから，6 の倍数といえる。',
      sum4: '【考え方】連続する 4 つの整数を，いちばん小さい数 $n$ を使って $n$，$n+1$，$n+2$，$n+3$ と表す。\n和は $4n+6$ となり，2 でくくって $2\\times$（整数）の形にできるから，偶数といえる。',
      nine: '【考え方】2 けたの自然数を $10a+b$ と表し，$9\\times$（整数）と各位の数の和 $a+b$ に分ける。\n$10a+b=9a+(a+b)$ と変形すると，$9a$ は 9 の倍数で，$a+b$ も 9 の倍数だから，その和も 9 の倍数といえる。',
    };
    return { q: z.q, a: z.a, e: ER[z.id], spec: { id: z.id, e1: z.e1, e2: z.e2 } };
  } });

/* ---- 正負の数：魔方陣（図つき） ---- */
const LOSHU = [[8, 1, 6], [3, 5, 7], [4, 9, 2]];
const magicLines = [[[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]];
function magicSolvable(reveal, sq) {
  const known = sq.map((row, i) => row.map((v, j) => (reveal.has(i * 3 + j) ? v : null))); let M = null, prog = true;
  while (prog) {
    prog = false;
    for (const ln of magicLines) { const vs = ln.map(([i, j]) => known[i][j]); if (vs.every((v) => v !== null) && M === null) { M = vs.reduce((a, b) => a + b, 0); prog = true; } }
    if (M !== null) for (const ln of magicLines) { const un = ln.filter(([i, j]) => known[i][j] === null); if (un.length === 1) { known[un[0][0]][un[0][1]] = M - ln.filter(([i, j]) => known[i][j] !== null).reduce((a, [i, j]) => a + known[i][j], 0); prog = true; } }
  }
  return known.every((row) => row.every((v) => v !== null));
}
T({ id: 'sei_ap_magic', unit: 'sei', name: '魔方陣（正負の数のたし算）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 6, kw: '魔方陣 正負の数 加法 縦横ななめ 和 空欄 入試 パズル',
  gen(r) {
    const a = r.pick([1, 2, 3]), c0 = r.int(-4, 2), perm = r.pick([0, 1, 2, 3]);
    let sq = LOSHU.map((row) => row.map((v) => c0 + a * (v - 5)));
    for (let k = 0; k < perm; k++) sq = sq[0].map((_, j) => sq.map((row) => row[j]).reverse());
    if (r.chance(0.5)) sq = sq.map((row) => row.slice().reverse());
    const reveal = tryUntil(() => { const s = new Set(); const ln = r.pick(magicLines); ln.forEach(([i, j]) => s.add(i * 3 + j)); while (s.size < 5) s.add(r.int(0, 8)); return s; }, (s) => magicSolvable(s, sq) && s.size === 5);
    const rows = sq.map((row, i) => row.map((v, j) => (reveal.has(i * 3 + j) ? `$${v}$` : { v: `$${v}$`, b: 1 })));
    const M = sq[0].reduce((x, y) => x + y, 0);
    const fullLn = magicLines.find((ln) => ln.every(([i, j]) => reveal.has(i * 3 + j))) || magicLines[0];
    return { q: '右の表の空欄に数を入れて，縦・横・ななめのどの 3 つの数の和も，すべて等しくなるようにしなさい。', a: `和は ${M}。${sq.map((row, i) => `${['上', '中', '下'][i]}の段：$${row.join(',\\ ')}$`).join('，')}`,
      e: `【考え方】どの縦・横・ななめの 3 つの数の和も等しい。3 つの数がすべてわかっている列から，まず和を求める。\n3 つとも見えている列は $${fullLn.map(([i, j], t) => (t === 0 ? String(sq[i][j]) : (sq[i][j] < 0 ? `+(${sq[i][j]})` : `+${sq[i][j]}`))).join('')}=${M}$ だから，和は $${M}$\n空欄は，和 $${M}$ から，同じ列の見えている数をひいて求める。見えている数が 2 つ以上そろった列から順に求めていくと，\n${sq.map((row, i) => `${['上', '中', '下'][i]}の段：$${row.join(',\\ ')}$`).join('，')}`, fig: { t: 'table', p: { rows, head: false, fcol: false } }, spec: { sq, reveal: [...reveal].sort(), M } };
  } });

/* ---- 正負の数：得点ゲーム ---- */
T({ id: 'sei_ap_score', unit: 'sei', name: '正負の数の利用（正解と不正解の得点）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 6, kw: '正負の数 得点 正解 不正解 つるかめ 利用 入試 加法 減法',
  gen(r) {
    const n = r.pick([10, 12, 15, 20]), a = r.pick([3, 4, 5]), b = r.pick([1, 2, 3]), x = r.int(3, n - 2), S = a * x - b * (n - x);
    return { q: `クイズが ${n} 問あり，正解 1 問につき $+${a}$ 点，不正解 1 問につき $-${b}$ 点とします。${n} 問すべてに答えたところ，得点は $${S}$ 点でした。正解は何問ですか。`,
      a: `${x} 問`,
      e: `【考え方】全部正解だったとして考え，不正解が 1 問ふえるごとに得点がいくつ減るかを使う。\n${n} 問すべて正解だと $${a}\\times ${n}=${a * n}$ 点\n1 問不正解になるごとに $${a}-(-${b})=${a + b}$ 点ずつ減るから，不正解の数は $(${a * n}-${S < 0 ? '(' + S + ')' : S})\\div ${a + b}=${(a * n - S) / (a + b)}$（問）\n正解は $${n}-${(a * n - S) / (a + b)}=${x}$（問）`, spec: { n, a, b, x, S } };
  } });

/* ---- 正負の数：標高と気温 ---- */
T({ id: 'sei_ap_altitude', unit: 'sei', name: '正負の数の利用（標高と気温）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '正負の数 気温 標高 小数 乗法 減法 利用',
  gen(r) {
    const t0 = r.int(12, 32), h = r.pick([300, 500, 700, 900, 1200, 1500, 1800, 2300, 2700, 3200, 3600, 3900]), drop10 = (6 * h) / 100, t10 = t0 * 10 - drop10;
    const f1 = (v10) => (v10 % 10 === 0 ? String(v10 / 10) : (v10 / 10).toFixed(1));
    return { q: `標高が 100 m 高くなるごとに，気温は $0.6$℃ ずつ下がります。標高 0 m の地点の気温が $${t0}$℃ のとき，標高 ${h} m の地点の気温は何℃ですか。`,
      a: `$${f1(t10)}$℃`,
      e: `【考え方】標高が 100 m 高くなるごとに $0.6$℃ 下がるから，下がる気温は（標高 ÷ 100）×$0.6$ で求める。\n${h} m は 100 m の ${h / 100} 倍だから，気温は $0.6\\times ${h / 100}=${f1(drop10)}$（℃）下がる。\n$${t0}-${f1(drop10)}=${f1(t10)}$（℃）`, spec: { t0, h, t10 } };
  } });

/* ---- 資料の活用：度数分布表から平均値（図つき） ---- */
T({ id: 'shiryo_ap_meanfreq', unit: 'shiryo', name: '度数分布表から平均値を求める', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 7, kw: '度数分布表 平均値 階級値 度数 代表値 入試',
  gen(r) {
    const cx = r.pick(CTX.slice(0, 4)), N0 = r.pick([20, 25, 40, 50]), nc = r.pick([5, 6]);
    const f = tryUntil(() => makeFreq(r, N0, nc), (v) => { const s = v.reduce((a, cnt, i) => a + (cx.start + cx.w * i + cx.w / 2) * cnt, 0); return (s * 10) % N0 === 0; });
    const mids = f.map((_, i) => cx.start + cx.w * i + cx.w / 2), prod = f.map((v, i) => v * mids[i]), sum = prod.reduce((a, b) => a + b, 0), mean = sum / N0;
    const rows = [[`階級（${cx.unit}）`, '度数（人）', '階級値', '階級値×度数']];
    f.forEach((v, i) => { const lo = cx.start + cx.w * i; rows.push([`${lo}以上 ${lo + cx.w}未満`, String(v), { v: String(mids[i]), b: 1 }, { v: String(prod[i]), b: 1 }]); });
    rows.push(['合計', String(N0), '', { v: String(sum), b: 1 }]);
    return { q: `次の表は，${N0} 人の${cx.name}（${cx.unit}）を度数分布表にまとめたものです。表の空欄をうめ，階級値を使って，${cx.name}の平均値を求めなさい。`,
      a: `$${decStr(F(sum, N0))}$ ${cx.unit}（空欄は表の赤字）`,
      e: `【考え方】度数分布表から平均値を求めるときは，各階級のデータを階級値とみて，（階級値×度数）の合計を度数の合計でわる。\n階級値は，階級の真ん中の値：${mids.join('，')}（${cx.unit}）\n階級値×度数：${prod.map((p, i) => `$${mids[i]}\\times ${f[i]}=${p}$`).join('，')}\n合計は $${prod.join('+')}=${sum}$\n平均値は $${sum}\\div ${N0}=${decStr(F(sum, N0))}$（${cx.unit}）`, fig: { t: 'table', p: { rows } }, spec: { N0, mids, prod, sum, mean } };
  } });

/* ---- 資料の活用：相対度数から見積もる ---- */
T({ id: 'shiryo_ap_estimate', unit: 'shiryo', name: '相対度数から確率と回数を見積もる', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 6, kw: '相対度数 確率 実験 見積もる 回数 ペットボトルのキャップ 画びょう 入試',
  gen(r) {
    const obj = r.pick(['ペットボトルのキャップ', '画びょう', 'ボタン']), n1 = r.pick([500, 1000, 2000]), p100 = r.pick([28, 32, 35, 38, 42, 45, 55, 58, 62, 65]), k1 = (n1 * p100) / 100, n2 = r.pick([3000, 5000, 8000, 10000]);
    const est = (n2 * p100) / 100;
    return { q: `${obj}を ${n1} 回投げたところ，上向きになったのは ${k1} 回でした。上向きになる確率はおよそいくつと考えられますか。小数第 2 位まで答えなさい。また，このことから，${n2} 回投げたとき，上向きになるのはおよそ何回と考えられますか。`,
      a: `確率はおよそ $${(p100 / 100).toFixed(2)}$，およそ ${est} 回`,
      e: `【考え方】多数回の実験で，相対度数（上向きの回数÷投げた回数）を確率とみる。\n相対度数は $${k1}\\div ${n1}=${(p100 / 100).toFixed(2)}$ だから，確率はおよそ $${(p100 / 100).toFixed(2)}$\n${n2} 回投げると，上向きになる回数は（投げる回数）×（確率）で見積もれる。\n$${n2}\\times ${(p100 / 100).toFixed(2)}=${est}$（回）`, spec: { n1, k1, p100, n2, est } };
  } });

/* ---- 資料の活用：2 つの集団の割合の比較 ---- */
T({ id: 'shiryo_ap_relcmp', unit: 'shiryo', name: '相対度数で 2 つの集団をくらべる', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '相対度数 割合 比較 度数 人数 くらべる',
  gen(r) {
    const [nA, nB] = tryUntil(() => [r.pick([20, 25, 40, 50]), r.pick([20, 25, 40, 50])], (p) => p[0] !== p[1]);
    const [kA, kB] = tryUntil(() => [r.int(3, Math.floor(nA * 0.6)), r.int(3, Math.floor(nB * 0.6))], (p) => Math.abs(p[0] / nA - p[1] / nB) >= 0.03);
    const item = r.pick(['通学に 20 分以上かかる', '読書が好きだと答えた', '朝食を毎日食べる', '部活動に入っている']);
    const ra = kA / nA, rb = kB / nB, win = ra > rb ? 'A' : 'B';
    return { q: `A 組 ${nA} 人のうち「${item}」と答えた人は ${kA} 人，B 組 ${nB} 人のうち「${item}」と答えた人は ${kB} 人でした。「${item}」と答えた人の割合が大きいのは，A 組と B 組のどちらですか。相対度数を求めてくらべなさい。`,
      a: `${win} 組`,
      e: `【考え方】人数がちがうので，人数ではなく相対度数（該当する人数÷組の人数）でくらべる。\nA 組：$${kA}\\div ${nA}=${decStr(F(kA, nA)) || (ra).toFixed(3)}$\nB 組：$${kB}\\div ${nB}=${decStr(F(kB, nB)) || (rb).toFixed(3)}$\n$${ra > rb ? `${decStr(F(kA, nA)) || ra.toFixed(3)}>${decStr(F(kB, nB)) || rb.toFixed(3)}` : `${decStr(F(kA, nA)) || ra.toFixed(3)}<${decStr(F(kB, nB)) || rb.toFixed(3)}`}$ だから，割合が大きいのは ${win} 組。`, spec: { nA, nB, kA, kB, win } };
  } });

