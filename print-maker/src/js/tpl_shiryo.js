/* ================================================================
   資料の活用
   ================================================================ */
'use strict';
const CTX = [
  { name: 'ハンドボール投げの記録', unit: 'm', start: 10, w: 5 },
  { name: '身長', unit: 'cm', start: 140, w: 5 },
  { name: '体重', unit: 'kg', start: 30, w: 5 },
  { name: '数学のテストの得点', unit: '点', start: 40, w: 10 },
  { name: '通学にかかる時間', unit: '分', start: 0, w: 5 },
];
/* 合計 N を nc 個の階級に分ける（中央がふくらんだ分布・最頻階級は1つ） */
function makeFreq(r, N, nc) {
  return tryUntil(() => {
    const base = []; const mid = (nc - 1) / 2;
    for (let i = 0; i < nc; i++) base.push(Math.max(0.5, 3 - Math.abs(i - mid) * 1.1 + r() * 1.6));
    const sum = base.reduce((a, b) => a + b, 0);
    const f = base.map((v) => Math.max(1, Math.round((N * v) / sum)));
    let d = N - f.reduce((a, b) => a + b, 0), guard = 0;
    while (d !== 0 && guard++ < 50) { const i = r.int(0, nc - 1); if (d > 0) { f[i]++; d--; } else if (f[i] > 1) { f[i]--; d++; } }
    return f;
  }, (f) => f.reduce((a, b) => a + b, 0) === N && f.filter((v) => v === Math.max.apply(null, f)).length === 1 && Math.max.apply(null, f) <= N * 0.4);
}
const medClass = (f, N) => {
  let cum = 0;
  for (let k = 0; k < f.length; k++) {
    const lo = cum; cum += f[k];
    if (N % 2 === 1) { if (lo < (N + 1) / 2 && cum >= (N + 1) / 2) return k; }
    else if (lo < N / 2 && cum >= N / 2 + 1) return k;
  }
  return -1;
};

T({ id: 'shiryo_stats', unit: 'shiryo', name: '平均値・中央値・最頻値・範囲', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '平均値 中央値 最頻値 範囲 代表値',
  gen(r) {
    const n = r.pick([7, 8, 9, 10]);
    const cx = r.pick([['読書時間（分）', 5, 40], ['家庭学習の時間（分）', 10, 90], ['小テストの得点（点）', 2, 10], ['通学時間（分）', 4, 30]]);
    const data = tryUntil(() => { const d = []; for (let i = 0; i < n; i++) d.push(r.int(cx[1], cx[2])); return d; },
      (d) => { const s = d.reduce((a, b) => a + b, 0); if (s % n !== 0) return false; const c = {}; d.forEach((v) => { c[v] = (c[v] || 0) + 1; }); const mx = Math.max.apply(null, Object.values(c)); return mx >= 2 && Object.keys(c).filter((k) => c[k] === mx).length === 1; });
    const s = data.slice().sort((a, b) => a - b), sum = data.reduce((a, b) => a + b, 0);
    const med = n % 2 === 1 ? F(s[(n - 1) / 2]) : F(s[n / 2 - 1] + s[n / 2], 2);
    const c = {}; data.forEach((v) => { c[v] = (c[v] || 0) + 1; }); const mx = Math.max.apply(null, Object.values(c));
    const mode = Object.keys(c).find((k) => c[k] === mx);
    return { q: `次のデータは，${n}人の生徒の${cx[0]}を調べた結果です。平均値，中央値，最頻値，範囲を求めなさい。\n$${data.join(',\\ ')}$`,
      a: `平均値：$${sum / n}$，中央値：$${decStr(med)}$，最頻値：$${mode}$，範囲：$${s[n - 1] - s[0]}$`,
      e: `【考え方】平均値は（合計）÷（個数），中央値は小さい順に並べた真ん中の値，最頻値は最も多く出てくる値，範囲は（最大値）−（最小値）。\n平均値：合計は $${data.join('+')}=${sum}$ だから $${sum}\\div ${n}=${sum / n}$\n小さい順に並べると $${s.join(',\\ ')}$\n中央値：${n % 2 === 1 ? `データは ${n} 個だから，${(n + 1) / 2} 番目の $${s[(n - 1) / 2]}$` : `データは ${n} 個だから，${n / 2} 番目の $${s[n / 2 - 1]}$ と ${n / 2 + 1} 番目の $${s[n / 2]}$ の平均で $(${s[n / 2 - 1]}+${s[n / 2]})\\div 2=${decStr(med)}$`}\n最頻値：$${mode}$ が ${mx} 回で最も多い。範囲：$${s[n - 1]}-${s[0]}=${s[n - 1] - s[0]}$` };
  } });

T({ id: 'shiryo_relfreq', unit: 'shiryo', name: '相対度数を求める', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 3, rep: 2, kw: '相対度数 度数 割合',
  gen(r) {
    const N0 = r.pick([20, 25, 40, 50, 100, 200]);
    const f = r.int(2, Math.floor(N0 * 0.45));
    if (r.chance(0.6)) return { q: `度数の合計が ${N0} の度数分布表で，ある階級の度数が ${f} のとき，この階級の相対度数を求めなさい。`, a: `$${decStr(F(f, N0))}$`,
      e: `【考え方】相対度数は（その階級の度数）÷（度数の合計）で求める。\n$${f}\\div ${N0}=${decStr(F(f, N0))}$` };
    return { q: `度数の合計が ${N0} 人の度数分布表で，ある階級の相対度数が $${decStr(F(f, N0))}$ のとき，この階級の度数を求めなさい。`, a: `$${f}$（人）`,
      e: `【考え方】（相対度数）＝（度数）÷（度数の合計）だから，（度数）＝（度数の合計）×（相対度数）で求める。\n$${N0}\\times ${decStr(F(f, N0))}=${f}$（人）` };
  } });

T({ id: 'shiryo_freq_table', unit: 'shiryo', name: '度数分布表の空欄をうめる', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 6, kw: '度数分布表 相対度数 累積 階級',
  gen(r) {
    const cx = r.pick(CTX), N0 = r.pick([20, 25, 50]), nc = r.pick([5, 6]);
    const f = makeFreq(r, N0, nc);
    const cum = []; f.reduce((a, v, i) => { cum[i] = a + v; return a + v; }, 0);
    const idx = f.map((_, i) => i);
    const fb = r.sample(idx, 2), rb = r.sample(idx.filter((i) => !fb.includes(i)), 2), cb = r.sample(idx, 1);
    const rel = (v) => (v / N0).toFixed(2);
    const rows = [[`階級（${cx.unit}）`, '度数（人）', '相対度数', '累積相対度数']];
    f.forEach((v, i) => {
      const lo = cx.start + i * cx.w, hi = lo + cx.w;
      rows.push([`${lo}以上 ${hi}未満`, fb.includes(i) ? { v: String(v), b: 1 } : String(v), rb.includes(i) ? { v: rel(v), b: 1 } : rel(v), cb.includes(i) ? { v: rel(cum[i]), b: 1 } : rel(cum[i])]);
    });
    rows.push(['合計', String(N0), '1.00', '']);
    const cl = (i) => `${cx.start + i * cx.w}以上 ${cx.start + (i + 1) * cx.w}未満`;
    const el = [];
    fb.slice().sort((x, y) => x - y).forEach((i) => el.push(`度数の空欄（${cl(i)}）：相対度数 ${rel(f[i])} より $${N0}\\times ${rel(f[i])}=${f[i]}$（人）`));
    rb.slice().sort((x, y) => x - y).forEach((i) => el.push(`相対度数の空欄（${cl(i)}）：$${f[i]}\\div ${N0}=${rel(f[i])}$`));
    cb.forEach((i) => el.push(`累積相対度数の空欄（${cl(i)}）：${i === 0 ? '' : `上の階級からの度数の和は $${f.slice(0, i + 1).join('+')}=${cum[i]}$（人）だから `}$${cum[i]}\\div ${N0}=${rel(cum[i])}$`));
    return { q: `次の度数分布表は，${N0} 人の${cx.name}（${cx.unit}）をまとめたものです。空欄にあてはまる数を書き入れなさい。`, a: '（表の赤字）', fig: { t: 'table', p: { rows } },
      e: `【考え方】（相対度数）＝（度数）÷（度数の合計），累積相対度数は上の階級から相対度数（または度数）をたしていった値。度数の合計は $${N0}$。\n${el.join('\n')}` };
  } });

T({ id: 'shiryo_hist_read', kind: 'block', unit: 'shiryo', name: 'ヒストグラムの読み取り', level: 2, kw: 'ヒストグラム 最頻値 中央値 相対度数 階級値',
  gen(r) {
    const cx = r.pick(CTX.slice(0, 4)), N0 = r.pick([20, 25, 50]), nc = 6;
    const f = tryUntil(() => makeFreq(r, N0, nc), (v) => medClass(v, N0) >= 0);
    const edges = []; for (let i = 0; i <= nc; i++) edges.push(cx.start + i * cx.w);
    const mxv = Math.max.apply(null, f), mi = f.indexOf(mxv), mk = medClass(f, N0);
    const eu = (v) => `${v} ${cx.unit}` + (/^[A-Za-z]/.test(cx.unit) ? ' ' : '');
    const k = r.int(3, 4), cnt = f.slice(k).reduce((a, b) => a + b, 0);
    return {
      instr: `右のヒストグラムは，${N0} 人の${cx.name}（${cx.unit}）を調べた結果です。次の問いに答えなさい。`,
      fig: { t: 'hist', p: { edges, freq: f, xl: cx.unit, yl: '（人）' }, sc: 0.95 },
      items: [
        { q: '度数が最も多い階級の階級値を答えなさい。', a: `$${(edges[mi] + edges[mi + 1]) / 2}$ ${cx.unit}`,
          e: `【考え方】階級値は，階級の真ん中の値（階級の両はしの値の平均）。\nヒストグラムで，いちばん高い柱は ${eu(edges[mi])}以上 ${eu(edges[mi + 1])}未満の階級（度数 ${mxv} 人）。\n$(${edges[mi]}+${edges[mi + 1]})\\div 2=${(edges[mi] + edges[mi + 1]) / 2}$（${cx.unit}）`, sp: 8, pts: 4 },
        { q: '中央値がふくまれる階級を答えなさい。', a: `${edges[mk]}${cx.unit}以上 ${edges[mk + 1]}${cx.unit}未満の階級`,
          e: `【考え方】中央値は，データを小さい順に並べたときの真ん中の値。度数を小さい階級からたして，その順位がどの階級に入るかを調べる。\n人数は ${N0} 人だから，真ん中は ${N0 % 2 ? `${(N0 + 1) / 2} 番目` : `${N0 / 2} 番目と ${N0 / 2 + 1} 番目`}。\n度数を小さい階級からたすと ${f.slice(0, mk + 1).map((v, i) => `${f.slice(0, i + 1).reduce((a, b) => a + b, 0)}`).join('，')} 人で，${mk === 0 ? '' : `${f.slice(0, mk).reduce((a, b) => a + b, 0)} 人までは ${eu(edges[mk])}未満，`}この順位は ${eu(edges[mk])}以上 ${eu(edges[mk + 1])}未満の階級に入る。`, sp: 8, pts: 4 },
        { q: `${edges[k]} ${cx.unit}以上の人は，全体の何％ですか。`, a: `$${(cnt * 100) / N0}$％`,
          e: `【考え方】割合は（その人数）÷（全体の人数）で求め，100 をかけて ％ にする。\n${edges[k]}${cx.unit}以上の階級の度数の和は $${f.slice(k).join('+')}=${cnt}$（人）。\n$${cnt}\\div ${N0}\\times 100=${(cnt * 100) / N0}$（％）`, sp: 12, pts: 5 },
        { q: '度数が最も多い階級の相対度数を答えなさい。', a: `$${(mxv / N0).toFixed(2)}$`,
          e: `【考え方】相対度数は（その階級の度数）÷（度数の合計）。\nいちばん高い柱の度数は ${mxv} 人，度数の合計は ${N0} 人だから $${mxv}\\div ${N0}=${(mxv / N0).toFixed(2)}$`, sp: 10, pts: 4 },
      ],
    };
  } });

T({ id: 'shiryo_prob', unit: 'shiryo', name: '多数回の実験と確率（相対度数）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 6, kw: '確率 相対度数 実験 多数回 画びょう',
  gen(r) {
    const p = r.pick([0.35, 0.4, 0.55, 0.6, 0.65]), ns = [100, 500, 1000, 2000];
    /* 2000 回の相対度数が小数第 4 位をもつとき，3 位までに丸めてから 2 位に丸めた値と，そのまま 2 位に丸めた値がちがう組は出さない */
    const cs = tryUntil(() => ns.map((n) => Math.round(p * n + r.int(-2, 2) * Math.max(1, Math.round(Math.sqrt(n) / 4)))), (c) => { const m = 5 * c[3], t = Math.floor((m + 5) / 10); return Math.floor((t + 5) / 10) === Math.floor((m + 50) / 100); }, 200);
    const rel = cs.map((c, i) => rndDec(c, ns[i], 3));
    const blank = r.sample([0, 1, 2], 2).concat([3]);
    const rows = [['投げた回数'].concat(ns.map(String)), ['上向きの回数'].concat(cs.map(String)), ['相対度数'].concat(rel.map((v, i) => (blank.includes(i) ? { v, b: 1 } : v)))];
    const est = rndDec(cs[3], ns[3], 2);
    const ex = decStr(F(cs[3], ns[3])), bl = blank.slice().sort((x, y) => x - y);
    const lines = bl.map((i) => { const e1 = decStr(F(cs[i], ns[i])); return `${ns[i]} 回：$${cs[i]}\\div ${ns[i]}=${e1 === rel[i] || parseFloat(e1) === parseFloat(rel[i]) ? rel[i] : `${e1}$ → 小数第 3 位までで $${rel[i]}`}$`; });
    return { q: '画びょうを投げる実験を行い，針が上向きになった回数を調べて，次の表にまとめました。表の相対度数の空欄をうめ（小数第 3 位まで），この画びょうの針が上向きになる確率はおよそいくつと考えられますか。小数第 2 位まで答えなさい。',
      a: `およそ $${est}$`, fig: { t: 'table', p: { rows } },
      e: `【考え方】相対度数は（上向きの回数）÷（投げた回数）。投げた回数が多いほど相対度数は一定の値に近づくので，その値を確率とみる。\n空欄の相対度数（小数第 3 位まで）\n${lines.join('\n')}\n回数がいちばん多い ${ns[3]} 回の相対度数 $${rel[3]}$ を，小数第 2 位までに四捨五入して確率はおよそ $${est}$` };
  } });

T({ id: 'shiryo_avg_weight', unit: 'shiryo', name: '平均の応用（合わせた平均・1人加わる）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 6, kw: '平均 加重平均 入試 合計',
  gen(r) {
    if (r.chance(0.5)) {
      const o = tryUntil(() => ({ n1: r.int(15, 35), n2: r.int(15, 35), m1: r.int(55, 80), m2: r.int(55, 80) }), (v) => v.n1 !== v.n2 && v.m1 !== v.m2 && (10 * (v.n1 * v.m1 + v.n2 * v.m2)) % (v.n1 + v.n2) === 0);
      const tot = o.n1 * o.m1 + o.n2 * o.m2;
      return { q: `A 組 ${o.n1} 人の数学のテストの平均点は ${o.m1} 点，B 組 ${o.n2} 人の平均点は ${o.m2} 点でした。A 組と B 組を合わせた ${o.n1 + o.n2} 人の平均点を求めなさい。`,
        a: `$${decStr(F(tot, o.n1 + o.n2))}$ 点`,
        e: `【考え方】（平均点）×（人数）＝（合計点）。それぞれの組の合計点を求めて，全体の合計点を全体の人数でわる。\nA 組の合計点：$${o.m1}\\times ${o.n1}=${o.m1 * o.n1}$\nB 組の合計点：$${o.m2}\\times ${o.n2}=${o.m2 * o.n2}$\n全体の平均点：$(${o.m1 * o.n1}+${o.m2 * o.n2})\\div ${o.n1 + o.n2}=${tot}\\div ${o.n1 + o.n2}=${decStr(F(tot, o.n1 + o.n2))}$（点）\n【注意】2 つの平均点をそのまま平均しない（人数がちがう）。` };
    }
    const o = tryUntil(() => ({ n: r.int(4, 9), m1: r.int(50, 80), d: r.int(-3, 5) }), (v) => { const x = v.m1 + v.d + v.n * v.d; return v.d !== 0 && x >= 30 && x <= 100; });
    const m2 = o.m1 + o.d, x = m2 * (o.n + 1) - o.m1 * o.n;
    return { q: `${o.n} 人のテストの平均点は ${o.m1} 点でした。あとから 1 人が同じテストを受けたところ，${o.n + 1} 人の平均点は ${m2} 点になりました。あとから受けた 1 人の点数を求めなさい。`,
      a: `$${x}$ 点`,
      e: `【考え方】（平均点）×（人数）＝（合計点）。あとから受けた人の点数は，全員の合計点から，はじめの人たちの合計点をひいて求める。\nはじめの ${o.n} 人の合計点：$${o.m1}\\times ${o.n}=${o.m1 * o.n}$\n${o.n + 1} 人の合計点：$${m2}\\times ${o.n + 1}=${m2 * (o.n + 1)}$\nあとから受けた 1 人の点数：$${m2 * (o.n + 1)}-${o.m1 * o.n}=${x}$（点）` };
  } });

