/* ================================================================
   x_olym_ronri.js — 数学オリンピックに挑戦：論理・ゲーム（補習・得意な人向け）
   すべてオリジナル（数学オリンピック予選などによく出る「考え方の型」を参考にした自作）。
   答えは gen の中で，すべての場合を調べる方法（全数調べ・ゲームの全局面の勝ち負け・最短の手順の探索）で
   検算し，解説で使う考え方の答えと比べる。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'ronri';
  const I = '次の問いに答えなさい。';
  const KW = '数学オリンピック 難問 挑戦 論理 ゲーム ';

  /* ---------- このファイルの道具 ---------- */
  const jl = (xs) => xs.join('，');
  const jt = (xs) => xs.join(' と ');
  const sum = (xs) => xs.reduce((s, v) => s + v, 0);
  const prod = (xs) => xs.reduce((s, v) => s * v, 1);
  const gcd2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const lcm2 = (a, b) => (a / gcd2(a, b)) * b;
  const rng0 = (n) => Array.from({ length: n }, (_, i) => i);
  const NM = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  /* 0〜n−1 の並べ方をすべて */
  const perms = (n) => {
    const out = [], cur = [], used = Array(n).fill(false);
    const go = () => { if (cur.length === n) { out.push(cur.slice()); return; } for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); go(); cur.pop(); used[i] = false; } };
    go(); return out;
  };
  const RC = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /* わり算の式（あまりがあれば「あまり r」まで） */
  const divTx = (a, b) => `$${a}\\div ${b}=${Math.floor(a / b)}$` + (a % b ? ` あまり ${a % b}` : '');
  const KJ = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const kan = (n) => (n < 10 ? KJ[n] : (n >= 20 ? KJ[Math.floor(n / 10)] : '') + '十' + KJ[n % 10]);

  /* ================================================================
     正直者とうそつき（発言から決める）
     ================================================================ */
  const HON = '正直者', LIA = 'うそつき';
  const kind = (b) => (b ? HON : LIA);
  const tf = (b) => (b ? '本当' : 'うそ');
  /* 短い発言・条件は 2 つずつ 1 行に並べる（紙面を節約する） */
  const pairLines = (xs, lim) => {
    const out = [];
    for (let i = 0; i < xs.length; i += 2) {
      if (i + 1 < xs.length && xs[i].length + xs[i + 1].length <= lim) out.push(xs[i] + '　　' + xs[i + 1]);
      else { out.push(xs[i]); if (i + 1 < xs.length) out.push(xs[i + 1]); }
    }
    return out.join('\n');
  };

  /* 3〜4 人：前の人が次の人について言い，最後の人が全体について言う（たどると全員が決まる） */
  const liarChain = (r) => {
    const n = r.pick([3, 3, 4]), ps = NM.slice(0, n);
    const o = tryUntil(() => {
      const ord = r.shuffle(rng0(n)), S = Array(n);
      for (let i = 0; i < n - 1; i++) {
        const to = ord[i + 1], says = r.chance(0.5);
        S[ord[i]] = { t: `${ps[to]} は${kind(says)}です`, f: (h) => h[to] === says, to, says };
      }
      const L = ord[n - 1], [x, y] = r.sample(ord.slice(0, n - 1), 2).sort((p, q) => p - q), v = r.pick(['cnt', 'both', 'either', 'same', 'diff']);
      if (v === 'cnt') { const k = r.int(1, n - 1); S[L] = { t: `わたしたち ${n} 人の中に，うそつきはちょうど ${k} 人います`, f: (h) => h.filter((b) => !b).length === k }; }
      else if (v === 'both') S[L] = { t: `${ps[x]} と ${ps[y]} は 2 人ともうそつきです`, f: (h) => !h[x] && !h[y] };
      else if (v === 'either') S[L] = { t: `${ps[x]} と ${ps[y]} のうち，少なくとも 1 人は正直者です`, f: (h) => h[x] || h[y] };
      else if (v === 'same') S[L] = { t: `${ps[x]} と ${ps[y]} は，2 人とも正直者か，2 人ともうそつきです`, f: (h) => h[x] === h[y] };
      else S[L] = { t: `${ps[x]} と ${ps[y]} のうち，正直者は 1 人だけです`, f: (h) => h[x] !== h[y] };
      /* 検算：正直者・うそつきの決め方 2^n 通りをすべて調べる（発言の真偽と，言った人の種類が合うもの） */
      const sols = [];
      for (let m = 0; m < 1 << n; m++) { const h = ps.map((_, i) => ((m >> i) & 1) === 1); if (S.every((s, i) => s.f(h) === h[i])) sols.push(h); }
      return { ord, S, L, sols };
    }, (z) => z.sols.length === 1, 3000);
    const { ord, S, L, sols } = o, H = ps[ord[0]];
    /* 解説の方法：先頭の人が正直者・うそつきの 2 つの場合をたどる */
    const prop = (h0) => { const h = Array(n); h[ord[0]] = h0; for (let i = 0; i < n - 1; i++) { const s = S[ord[i]]; h[s.to] = h[ord[i]] ? s.says : !s.says; } return h; };
    const cases = [true, false].map((h0) => { const h = prop(h0), gt = S[L].f(h); return { h0, h, gt, ok: gt === h[L] }; });
    chkEq(cases.filter((c) => c.ok).length, 1, 'liar chain cases');
    chkSame(cases.find((c) => c.ok).h, sols[0], 'liar chain answer');
    const line = (c) => {
      const parts = [];
      for (let i = 0; i < n - 1; i++) parts.push(`${ps[ord[i]]} の発言は${tf(c.h[ord[i]])}だから ${ps[ord[i + 1]]} は${kind(c.h[ord[i + 1]])}`);
      const last = c.ok ? `${ps[L]} の発言「${S[L].t}」は${tf(c.gt)}で，${ps[L]} が${kind(c.h[L])}であることと合う`
        : `すると ${ps[L]} の発言「${S[L].t}」は${tf(c.gt)}になるが，${ps[L]} は${kind(c.h[L])}だから矛盾する`;
      return `${H} が${kind(c.h0)}とすると：${parts.join('，')}。${last}`;
    };
    const h = sols[0], hon = ps.filter((_, i) => h[i]), lia = ps.filter((_, i) => !h[i]);
    const q = `${jl(ps)} の ${n} 人は，それぞれ正直者（いつも本当のことを言う）か，うそつき（いつもうそを言う）のどちらかです。次の発言から，だれが正直者で，だれがうそつきかを答えなさい。\n`
      + pairLines(ps.map((p, i) => `${p}「${S[i].t}」`), 34);
    const L2 = [`【考え方】正直者の発言は本当，うそつきの発言はうそ。${H} が正直者かうそつきかを決めると，発言を順にたどって全員が決まる。2 つの場合に分けて，矛盾が出ないかを調べる。`,
      line(cases[0]), line(cases[1]),
      !hon.length ? `よって，${jl(ps)} の ${n} 人ともうそつき` : !lia.length ? `よって，${jl(ps)} の ${n} 人とも正直者` : `よって，正直者は ${jt(hon)}，うそつきは ${jt(lia)}`];
    return { q, a: `正直者：${hon.length ? jl(hon) : 'いない'}　うそつき：${lia.length ? jl(lia) : 'いない'}`, e: L2.join('\n') };
  };

  /* 4 人のうち 1 人だけが当たりくじ。うそ（または本当）は 1 人だけ */
  const liarWho = (r) => {
    const ps = NM.slice(0, 4), one = r.chance(0.65), P4 = rng0(4);
    const o = tryUntil(() => {
      const S = P4.map((s) => {
        const oth = P4.filter((i) => i !== s), v = r.pick(['has', 'not', 'me', 'or', 'or']);
        if (v === 'has') { const x = r.pick(oth); return { t: `${ps[x]} が持っています`, f: (c) => c === x }; }
        if (v === 'not') { const x = r.pick(oth); return { t: `${ps[x]} は持っていません`, f: (c) => c !== x }; }
        if (v === 'me') return { t: 'わたしは持っていません', f: (c) => c !== s };
        const [x, y] = r.sample(oth, 2).sort((p, q) => p - q);
        return { t: `${ps[x]} か ${ps[y]} が持っています`, f: (c) => c === x || c === y };
      });
      /* 検算：当たりの人 4 通りをすべて調べ，うそ（本当）の人数が条件に合うものを数える */
      const lies = P4.map((c) => P4.filter((s) => !S[s].f(c))), trues = P4.map((c) => P4.filter((s) => S[s].f(c)));
      const good = P4.filter((c) => (one ? lies[c] : trues[c]).length === 1);
      return { S, lies, trues, good };
    }, (z) => z.good.length === 1 && new Set(z.S.map((s) => s.t)).size === 4, 3000);
    const c0 = o.good[0], grp = one ? o.lies : o.trues, w = one ? 'うそをついている' : '本当のことを言っている', nm = (xs) => xs.map((i) => ps[i]).join('，');
    const L = [`【考え方】当たりくじを持っている人を 1 人ずつ決めてみて，${w}人を調べる。${w}人がちょうど 1 人になる場合をさがす。`];
    P4.forEach((c) => {
      const xs = grp[c];
      L.push(`${ps[c]} が持っているとき：${w}のは` + (xs.length ? ` ${nm(xs)} の ${xs.length} 人` : 'だれもいない（0 人）') + (xs.length === 1 ? 'で，条件に合う' : 'で，条件に合わない'));
    });
    L.push(`よって，当たりくじを持っているのは ${ps[c0]}，${one ? 'うそをついている' : '本当のことを言っている'}のは ${nm(grp[c0])}`);
    const wh = one ? 'うそをついている' : '本当のことを言っている';
    const q = `${jl(ps)} の 4 人のうち，1 人だけが当たりくじを持っています。4 人は次のように言いましたが，${wh}のは 1 人だけです。当たりくじを持っている人と，${wh}人を答えなさい。\n`
      + pairLines(ps.map((p, i) => `${p}「${o.S[i].t}」`), 34);
    return { q, a: `当たりくじ：${ps[c0]}　${one ? 'うそをついている人' : '本当のことを言っている人'}：${nm(grp[c0])}`, e: L.join('\n') };
  };

  T({ id: 'olym_ronri_liar', unit: U, sub: SUB, level: 2, name: '正直者とうそつき（発言から決める）', kw: KW + '正直者 うそつき 発言 仮定する 矛盾 場合分け 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) { return r.chance(0.6) ? liarChain(r) : liarWho(r); } });

  /* ================================================================
     てんびんでにせものを見つける最少の回数
     ================================================================ */
  /* 検算用：軽い（重い）にせもの 1 枚が n 枚の中にあるとき，必ず見つけるのに必要な最少の回数
     （a 枚ずつを両方の皿にのせる分け方をすべて調べる。f[n] = 1 + 最小（f[a] と f[n−2a] の大きい方）） */
  const WEIGH = (() => { const f = [0, 0]; for (let n = 2; n <= 300; n++) { let b = 99; for (let a = 1; 2 * a <= n; a++) b = Math.min(b, 1 + Math.max(f[a], f[n - 2 * a])); f.push(b); } return f; })();
  T({ id: 'olym_ronri_balance', unit: U, sub: SUB, level: 2, name: 'てんびんでにせものを見つける最少の回数', kw: KW + 'てんびん にせもの 最少の回数 3 つに分ける 3 の累乗 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['min', 'min', 'max']), [thing, ct] = r.pick([['金貨', '枚'], ['メダル', '枚'], ['玉', '個']]), light = r.chance(0.5), lh = light ? '軽い' : '重い';
      const head = (N) => `見た目が同じ ${N} ${ct}の${thing}があり，そのうち 1 ${ct}だけが本物より少し${lh}にせものです。上皿てんびん（左右の皿にのせて重さをくらべる道具）だけを使って，にせものを`;
      const idea = `【考え方】てんびんを 1 回使うと，結果は「左の皿が${lh}」「右の皿が${lh}」「つり合う」の 3 通り。${thing}を 3 つの組に分けて 2 組を皿にのせれば，1 回でにせものの候補を約 3 分の 1 にしぼれる。`;
      let q, ans, L;
      if (v === 'min') {
        const N = r.int(5, 100);
        let k = 0; while (3 ** k < N) k++;
        ans = k; chkEq(WEIGH[N], ans, 'weigh min');
        const seq = [N]; while (seq[seq.length - 1] > 1) seq.push(Math.ceil(seq[seq.length - 1] / 3));
        chkEq(seq.length - 1, k, 'weigh seq');
        const a = Math.ceil(N / 3), b = N - 2 * a;
        q = head(N) + '必ず見つけるには，てんびんを最少で何回使えばよいですか。';
        L = [idea,
          `${k - 1} 回以下ではできない：結果の出方は多くても $3^{${k - 1}}=${3 ** (k - 1)}$（通り）で，${N} ${ct}より少ないから，どれがにせものかを必ず区別することはできない`,
          `${k} 回でできる：まず ${N} ${ct}を ${a} ${ct}，${a} ${ct}，${b} ${ct}に分け，${a} ${ct}ずつを左右の皿にのせる。かたむけば${lh}方の皿の ${a} ${ct}，つり合えばのせなかった ${b} ${ct}の中ににせものがある`,
          `同じように 3 つに分けてくり返すと，候補は ${seq.join(` ${ct} → `)} ${ct}とへるから，${k} 回で見つかる`,
          `よって ${k} 回`];
      } else {
        const k = r.int(2, 5), M = 3 ** k;
        ans = M; chkEq(WEIGH[M], k, 'weigh max'); chkEq(WEIGH[M + 1], k + 1, 'weigh max+1');
        const seq = Array.from({ length: k + 1 }, (_, i) => 3 ** (k - i));
        q = `見た目が同じ何${ct}かの${thing}があり，そのうち 1 ${ct}だけが本物より少し${lh}にせものです。上皿てんびん（左右の皿にのせて重さをくらべる道具）を ${k} 回まで使ってよいとき，にせものを必ず見つけることができるのは，${thing}が最大で何${ct}のときですか。`;
        L = [idea,
          `${k} 回使うときの結果の出方は $3^{${k}}=${M}$（通り）。${thing}が ${M} ${ct}より多いと，結果の出方が同じになる${thing}が出てくるので，どれがにせものかを必ず区別することはできない`,
          `${M} ${ct}なら，${M / 3} ${ct}ずつの 3 組に分け，2 組を左右の皿にのせる。かたむけば${lh}方の皿の組，つり合えばのせなかった組ににせものがある`,
          `これをくり返すと，候補は ${seq.join(` ${ct} → `)} ${ct}とへるから，${k} 回で見つかる`,
          `よって ${M} ${ct}`];
      }
      return { q, a: v === 'min' ? `${ans} 回` : `${ans} ${ct}`, e: L.join('\n') };
    } });

  /* ================================================================
     石取りゲーム
     ================================================================ */
  /* 検算用：石が n 個で番がきた人が必ず勝てるか（取れる個数の集合 S。mis は最後の石を取った人が負け） */
  const winTab = (N, S, mis) => { const w = [!!mis]; for (let n = 1; n <= N; n++) w.push(S.some((t) => t <= n && !w[n - t])); return w; };

  T({ id: 'olym_ronri_nim', unit: U, sub: SUB, level: 2, name: '石取りゲーム（必ず勝つ最初の手）', kw: KW + '石取りゲーム 必勝法 先手 後手 倍数を残す 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const m = r.int(2, 6), mis = r.chance(0.35), p = m + 1;
      const N = tryUntil(() => r.int(15, 60), (x) => (mis ? x - 1 : x) % p !== 0);
      const S = rng0(m).map((i) => i + 1), w = winTab(N, S, mis);
      const good = S.filter((t) => t <= N && !w[N - t]);
      const base = mis ? N - 1 : N, qq = Math.floor(base / p), r0 = base % p;
      chkSame(good, [r0], 'nim first move');
      const q = `${N} 個の石があります。A さんと B さんが交互に，1 回に 1 個以上 ${m} 個以下の石を取っていきます。${mis ? '最後の 1 個を取った人が負け' : '最後の 1 個を取った人が勝ち'}です。A さんが先に取るとき，A さんが必ず勝つためには，最初に何個取ればよいですか。`;
      const L = mis ? [`【考え方】最後の 1 個を B さんに取らせればよい。B さんの番のときに，残りの石の数がいつも「${p} の倍数 ＋1」になるようにする。`,
        `B さんが $x$ 個（1〜${m} 個）取ったら，A さんは $(${p}-x)$ 個取る。2 人で合わせて ${p} 個ずつへるので，B さんの番にはいつも「${p} の倍数 ＋1」個が残る`,
        `最後は B さんの番で 1 個だけが残り，B さんがそれを取って負ける`,
        `$(${N}-1)\\div ${p}=${qq}$ あまり ${r0} だから，最初に ${r0} 個取れば，残りは $${p}\\times ${qq}+1=${N - r0}$（個）になる`,
        `よって ${r0} 個`]
        : [`【考え方】B さんの番のときに，残りの石の数がいつも ${p} の倍数になるようにすれば，A さんが必ず勝てる。`,
          `B さんが $x$ 個（1〜${m} 個）取ったら，A さんは $(${p}-x)$ 個取る。2 人で合わせて ${p} 個ずつへるので，B さんの番にはいつも ${p} の倍数が残る`,
          `B さんは ${p} 個以上を一度に取れないから，最後の 1 個を取るのは A さんになる`,
          `${divTx(N, p)} だから，最初に ${r0} 個取れば，残りは $${p}\\times ${qq}=${N - r0}$（個）で ${p} の倍数になる`,
          `よって ${r0} 個`];
      return { q, a: `${r0} 個`, e: L.join('\n') };
    } });

  /* ---- 取れる数がとびとびの石取り（勝ち・負けの数を小さい方から調べる） ---- */
  const NIMSETS = [[1, 4], [1, 3, 4], [1, 4, 5], [1, 2, 6], [1, 3, 6], [1, 6]];
  T({ id: 'olym_ronri_nim_table', unit: U, sub: SUB, level: 4, name: '石取りゲーム（取れる数がとびとび・負けの数を調べる）', kw: KW + '石取りゲーム 必勝法 負けの数 勝ちの数 後ろから考える 周期 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const S = r.pick(NIMSETS), v = r.pick(['first', 'first', 'count']), Stx = S.join(' 個か ') + ' 個';
      const w = winTab(90, S, false), Ls = rng0(91).filter((n) => !w[n]);
      /* くり返しの長さ（周期）と，その周期でわったあまり */
      let per = 0; for (let p = 2; p < 20 && !per; p++) if (rng0(91).every((n) => n < p || w[n] === w[n - p])) per = p;
      chkOk(per > 0, 'nim period');
      const rs = Ls.filter((x) => x < per);
      const head = `石の山から，A さんと B さんが交互に石を取っていきます。1 回に取れる石の数は ${Stx}のどれかで，最後の 1 個を取った人が勝ちです。`;
      const L = [`【考え方】石の数が少ない場合から順に，その数で番がきた人が負けになる数（負けの数）を調べる。相手を負けの数にできれば勝ちの数，どう取っても相手を勝ちの数にしてしまうなら負けの数。`,
        `0 個で番がきた人は，相手に最後の石を取られているので負け。負けの数に ${S.join('，')} をたした数で番がきたら，${S.join('，')} 個取って相手を負けの数にできるから勝ちの数。まだ勝ちの数と決まっていない数のうち最も小さい数は，どう取っても相手を勝ちの数にしてしまうから，次の負けの数`];
      let q, ans, a;
      if (v === 'first') {
        const N = tryUntil(() => r.int(20, 60), (x) => S.filter((t) => t <= x && !w[x - t]).length === 1);
        const good = S.filter((t) => t <= N && !w[N - t]); ans = good[0];
        chkOk(!rs.includes(N % per) && rs.includes((N - ans) % per), 'nim table rule');
        const lst = Ls.filter((x) => x <= N);
        L.push(`これをくり返すと，負けの数は ${jl(lst)}（${per} でわったあまりが ${rs.join(' か ')} の数）`,
          `${N} 個から ${S.join('，')} 個取ると，残りは ${jl(S.filter((t) => t <= N).map((t) => N - t))} 個。このうち負けの数は ${N - ans} だけ`,
          `よって，最初に ${ans} 個取って B さんの番を負けの数（${N - ans} 個）にすればよい。${ans} 個`);
        q = `${head}はじめに石が ${N} 個あり，A さんが先に取ります。A さんが必ず勝つためには，最初に何個取ればよいですか。`;
        a = `${ans} 個`;
      } else {
        const M = r.int(20, 45), lst = Ls.filter((x) => x >= 1 && x <= M); ans = lst.length;
        let bf = 0; for (let n = 1; n <= M; n++) if (!w[n]) bf++;
        chkEq(bf, ans, 'nim table count');
        L.push(`これをくり返すと，負けの数は ${jl(Ls.filter((x) => x < 2 * per))}，…（${per} でわったあまりが ${rs.join(' か ')} の数）`,
          `はじめの石の数が負けの数なら，先に取る人がどう取っても勝ちの数が残り，後から取る人が相手をまた負けの数にできるので，後から取る人が勝つ。勝ちの数なら，先に取る人が勝つ`,
          `1 から ${M} までの負けの数は ${jl(lst)} だから，${ans} 通り`);
        q = `${head}はじめの石の数が 1 個以上 ${M} 個以下のとき，後から取る人が必ず勝てるはじめの石の数は，全部で何通りありますか。`;
        a = `${ans} 通り`;
      }
      return { q, a, e: L.join('\n') };
    } });

  /* ================================================================
     変わらないものに目をつける（和・偶奇）
     ================================================================ */
  T({ id: 'olym_ronri_invariant', unit: U, sub: SUB, level: 3, name: '黒板の数を消して書く操作（和・偶奇は変わらない）', kw: KW + '変わらないもの 不変量 和 偶数 奇数 黒板 操作 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['plus', 'plus', 'diff', 'diff']);
      if (v === 'plus') {
        const k = r.int(1, 3), seq = r.chance(0.5);
        const xs = seq ? rng0(r.int(6, 16)).map((i) => i + 1) : r.sample(rng0(30).map((i) => i + 1), r.int(5, 7)).sort((p, q) => p - q);
        const n = xs.length, S = sum(xs), ans = S + k * (n - 1);
        /* 検算：選び方を 2 通り（小さい 2 つから・大きい 2 つから）決めて，実際に最後までくり返す */
        [(a) => [0, 1], (a) => [a.length - 2, a.length - 1]].forEach((pick) => {
          let a = xs.slice();
          while (a.length > 1) { const [i, j] = pick(a), x = a[i] + a[j] + k; a = a.filter((_, t) => t !== i && t !== j); a.push(x); a.sort((p, q) => p - q); }
          chkEq(a[0], ans, 'invariant plus');
        });
        const show = seq ? `1 から ${n} までの ${n} 個の整数が` : `${n} 個の整数 ${jl(xs)} が`;
        const op = k === 1 ? '2 つの数の和に 1 をたした数' : `2 つの数の和に ${k} をたした数`;
        const sTx = seq ? `$1+2+\\cdots+${n}=\\frac{(1+${n})\\times ${n}}{2}=${S}$` : `$${xs.join('+')}=${S}$`;
        const L = [`【考え方】1 回の操作で，黒板の数は 1 個へり，すべての数の和は ${k} ふえる。和が何回ふえるかを考える。`,
          `はじめの数の和は ${sTx}`,
          `数が ${n} 個から 1 個になるまでに，操作は $${n}-1=${n - 1}$（回）`,
          `最後に残る数は，そのときの和だから $${S}+${k}\\times ${n - 1}=${ans}$`,
          `よって ${ans}`];
        return { q: `黒板に ${show}書いてあります。この中から 2 つの数を選んで消し，かわりに ${op}を 1 つ書きます。これをくり返して，黒板の数が 1 つになったとき，その数を求めなさい。`,
          a: `${ans}`, e: L.join('\n') };
      }
      const xs = r.sample(rng0(30).map((i) => i + 1), r.int(5, 6)).sort((p, q) => p - q), S = sum(xs), odd = S % 2 === 1;
      /* 検算：消し方の順番をすべて調べ，最後に残りうる数をすべて求める */
      const memo = new Map();
      const fin = (a) => {
        if (a.length === 1) return new Set(a);
        const key = a.join(','); if (memo.has(key)) return memo.get(key);
        const out = new Set();
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const nx = a.filter((_, t) => t !== i && t !== j); nx.push(Math.abs(a[i] - a[j])); nx.sort((p, q) => p - q); fin(nx).forEach((x) => out.add(x)); }
        memo.set(key, out); return out;
      };
      const all = [...fin(xs)];
      chkOk(all.length > 1 && all.every((x) => x % 2 === S % 2), 'invariant diff parity');
      const pe = odd ? '奇数' : '偶数';
      const L = ['【考え方】2 つの数 $a$，$b$（$a\\geqq b$）を消して $a-b$ を書くと，和は $a+b$ から $a-b$ にかわり，$2b$ だけへる。$2b$ は偶数だから，すべての数の和が偶数か奇数かは変わらない。',
        `はじめの数の和は $${xs.join('+')}=${S}$ で，${pe}`,
        `何回操作しても，すべての数の和は${pe}のまま`,
        `最後に残る 1 つの数は，そのときのすべての数の和だから${pe}`,
        `よって${pe}`];
      return { q: `黒板に ${xs.length} 個の整数 ${jl(xs)} が書いてあります。この中から 2 つの数を選んで消し，かわりに 2 つの数の差（大きい方から小さい方をひいた数）を 1 つ書きます。これをくり返して，黒板の数が 1 つになったとき，その数は偶数ですか，奇数ですか。`,
        a: pe, e: L.join('\n') };
    } });

  /* ---- カメレオンの色（2 色の差を 3 でわったあまりは変わらない） ---- */
  const CC = ['赤', '青', '黄'];
  T({ id: 'olym_ronri_chameleon', unit: U, sub: SUB, level: 4, name: '色が変わるカメレオン（3 でわったあまりは変わらない）', kw: KW + '変わらないもの 不変量 3 でわったあまり 差 カメレオン 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const key = (s) => s.join(',');
      /* 検算：出会い方をすべてたどり（幅優先），全部が同じ色になる状態を調べる */
      const bfs = (s0) => {
        const prev = new Map([[key(s0), null]]), qu = [s0];
        for (let h = 0; h < qu.length; h++) {
          const s = qu[h];
          for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (s[i] > 0 && s[j] > 0) {
            const t = s.slice(); t[i]--; t[j]--; t[3 - i - j] += 2;
            if (!prev.has(key(t))) { prev.set(key(t), s); qu.push(t); }
          }
        }
        return prev;
      };
      const o = tryUntil(() => {
        const s0 = [r.int(1, 8), r.int(1, 8), r.int(1, 8)], T0 = sum(s0);
        if (T0 < 9 || T0 > 16) return null;
        const prev = bfs(s0), mono = [0, 1, 2].filter((c) => prev.has(key([0, 1, 2].map((i) => (i === c ? T0 : 0)))));
        if (mono.length !== 1) return null;
        const goal = [0, 1, 2].map((i) => (i === mono[0] ? T0 : 0)), path = [goal];
        while (prev.get(key(path[0]))) path.unshift(prev.get(key(path[0])));
        return { s0, T0, c: mono[0], path };
      }, (z) => z && z.path.length <= 8, 3000);
      const { s0, c, path } = o, [x, y] = [(c + 1) % 3, (c + 2) % 3].sort((p, q) => p - q);
      /* 解説の方法：ほかの 2 色の差が 3 の倍数になる色だけが候補 */
      const cand = [0, 1, 2].filter((t) => (s0[(t + 1) % 3] - s0[(t + 2) % 3]) % 3 === 0);
      chkSame(cand, [c], 'chameleon mod 3');
      const df = (i, j) => Math.abs(s0[i] - s0[j]);
      const pr = (i, j) => `${CC[i]}と${CC[j]}の差は ${df(i, j)}`;
      const stx = (s) => `（${s.join('，')}）`;
      const L = ['【考え方】出会うたびに 3 色の数がどう変わるかを調べ，「2 色の数の差を 3 でわったあまり」が変わらないことに目をつける。',
        'たとえば赤と青が出会うと，赤と青は 1 匹ずつへり，黄は 2 匹ふえる。赤と青の差は変わらず，赤と黄，青と黄の差は 3 だけ変わる。どの 2 色が出会っても同じだから，どの 2 色の差も 3 でわったあまりは変わらない',
        `はじめ，${pr(0, 1)}，${pr(1, 2)}，${pr(0, 2)}`,
        `全部が${CC[c]}になると，${CC[x]}と${CC[y]}はどちらも 0 匹で，差は 0（3 の倍数）になる。2 色の差が 3 の倍数なのは${CC[x]}と${CC[y]}だけだから，全部が同じ色になれるとしたら${CC[c]}だけ`,
        `実際に，（赤，青，黄）の数が${path.map(stx).join(' → ')}と出会えば，全部${CC[c]}になる`,
        `よって${CC[c]}`];
      return { q: `カメレオンが，赤 ${s0[0]} 匹，青 ${s0[1]} 匹，黄 ${s0[2]} 匹います。ちがう色の 2 匹が出会うと，2 匹とも残りの色（赤と青なら黄）に変わり，同じ色どうしでは変わりません。出会いを何回かくり返すと，全部を同じ色にできます。それは何色ですか。`,
        a: `${CC[c]}`, e: L.join('\n') };
    } });

  /* ---- ab+a+b を書く操作（因数分解すると，1 をたした数の積が変わらない） ---- */
  T({ id: 'olym_ronri_inv_prod', unit: U, sub: SUB, level: 3, name: '黒板の数を ab+a+b にかえる操作（因数分解して変わらないものを見つける）', kw: KW + '変わらないもの 不変量 因数分解 積 黒板 操作 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['int', 'int', 'frac1', 'frac2', 'minus']), minus = v === 'minus';
      let xs, shown;
      if (v === 'int' || v === 'minus') {
        const lo = minus ? 2 : 1;
        xs = tryUntil(() => r.sample(rng0(7).map((i) => i + lo), r.int(4, 5)).sort((p, q) => p - q), (z) => prod(z.map((t) => t + (minus ? -1 : 1))) <= 3000);
        shown = `${xs.length} 個の数 ${jl(xs)}`;
      } else {
        const n = v === 'frac1' ? r.int(5, 20) : 2 * r.int(2, 10) + 1, from = v === 'frac1' ? 1 : 2;
        xs = rng0(n - from + 1).map((i) => i + from);
        shown = `${xs.length} 個の数 ${from === 1 ? '$1$，' : ''}$\\frac{1}{2}$，$\\frac{1}{3}$，$\\ldots$，$\\frac{1}{${n}}$`;
      }
      const isFr = v === 'frac1' || v === 'frac2', vals = xs.map((t) => (isFr ? F(1, t) : F(t)));
      const op = minus ? (a, b) => a.mul(b).sub(a).sub(b).add(2) : (a, b) => a.mul(b).add(a).add(b);
      const sh = minus ? -1 : 1, Pv = vals.reduce((s, t) => s.mul(t.add(sh)), F(1)), ans = Pv.sub(sh);
      chkOk(ans.isInt, 'inv prod int');
      /* 検算：消す 2 つの選び方の順番を（数が 5 個以下なら）すべて，多いときは 3 通り調べて，実際にくり返す */
      const fins = new Set();
      const go = (a) => { if (a.length === 1) { fins.add(a[0].n + '/' + a[0].d); return; } for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) go(a.filter((_, t) => t !== i && t !== j).concat([op(a[i], a[j])])); };
      if (vals.length <= 5) go(vals);
      else [(a) => [0, 1], (a) => [a.length - 2, a.length - 1], (a) => [0, a.length - 1]].forEach((pk) => { let a = vals.slice(); while (a.length > 1) { const [i, j] = pk(a), z = op(a[i], a[j]); a = a.filter((_, t) => t !== i && t !== j).concat([z]); } fins.add(a[0].n + '/' + a[0].d); });
      chkSame([...fins], [ans.n + '/1'], 'inv prod final');
      const A = ans.n, sg = minus ? '-' : '+';
      const opTx = minus ? '$ab-a-b+2$' : '$ab+a+b$';
      const L = [minus ? '【考え方】$ab-a-b+2=(a-1)(b-1)+1$ と因数分解の形にできる。黒板のそれぞれの数から 1 をひいた数の積に目をつける。'
        : '【考え方】$ab+a+b+1=(a+1)(b+1)$ と因数分解できる。黒板のそれぞれの数に 1 をたした数の積に目をつける。',
        minus ? '$a$，$b$ を消して $ab-a-b+2$ を書くと，「1 をひいた数」は $a-1$，$b-1$ の 2 つが $(ab-a-b+2)-1=(a-1)(b-1)$ の 1 つにかわる。だから，すべての数から 1 をひいた数の積は，操作をしても変わらない'
          : '$a$，$b$ を消して $ab+a+b$ を書くと，「1 をたした数」は $a+1$，$b+1$ の 2 つが $(ab+a+b)+1=(a+1)(b+1)$ の 1 つにかわる。だから，すべての数に 1 をたした数の積は，操作をしても変わらない'];
      if (isFr) {
        const n = xs[xs.length - 1], from = xs[0], first = from === 1 ? '(1+1)\\times ' : '';
        const fTx = (t) => `\\frac{${t + 1}}{${t}}`;
        L.push(`はじめの積は $${first}(\\frac{1}{2}+1)\\times\\cdots\\times(\\frac{1}{${n}}+1)$`,
          `$=${from === 1 ? '2\\times ' : ''}${fTx(2)}\\times ${fTx(3)}\\times\\cdots\\times ${fTx(n)}=${tx(Pv)}$（となり合う分母と分子が約分で消える）`);
      } else L.push(`はじめの積は $${xs.map((t) => `(${t}${sg}1)`).join('\\times ')}=${xs.map((t) => t + sh).join('\\times ')}=${tx(Pv)}$`);
      L.push(`最後に残る数を $X$ とすると $X${sg}1=${tx(Pv)}$`, `よって $X=${A}$`);
      return { q: `黒板に ${shown} が書いてあります。この中から 2 つの数 $a$，$b$ を選んで消し，かわりに ${opTx} を 1 つ書きます。これをくり返して，黒板の数が 1 つになったとき，その数を求めなさい。`,
        a: `${A}`, e: L.join('\n') };
    } });

  /* ================================================================
     順位を条件から決める
     ================================================================ */
  const PERM5 = perms(5);
  T({ id: 'olym_ronri_order', unit: U, sub: SUB, level: 2, name: '徒競走の順位を条件から決める', kw: KW + '順位 並び順 条件 場合分け 推理 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const ps = NM.slice(0, 5), N = (i) => ps[i];
      const o = tryUntil(() => {
        const [X, Y, Z, W, V] = r.shuffle(rng0(5)), k = r.int(1, 5);
        const places = [1, 2, 3, 4].filter((p) => p !== k && p + 1 !== k);
        /* 並び（1 位から順の人）：X は k 位，Y・Z は p 位・p+1 位，残りに W，V の順 */
        const arr = (p) => { const a = Array(6).fill(-1); a[k] = X; a[p] = Y; a[p + 1] = Z; const rest = [1, 2, 3, 4, 5].filter((i) => a[i] < 0); a[rest[0]] = W; a[rest[1]] = V; return a.slice(1); };
        const pa = r.pick(places), A = arr(pa), others = places.filter((p) => p !== pa).map(arr);
        const pos = (a, x) => a.indexOf(x) + 1;
        const cands = [];
        for (let P = 0; P < 5; P++) for (let Q = 0; Q < 5; Q++) {
          if (P === Q) continue;
          const pair = (s, t) => (P === s && Q === t) || (P === t && Q === s);
          if (pair(Y, Z) || pair(W, V)) continue;
          cands.push({ k: 'before', P, Q, f: (a) => pos(a, P) < pos(a, Q) });
          if (P < Q) { const g = Math.abs(pos(A, P) - pos(A, Q)) - 1; cands.push({ k: g ? 'gap' : 'adj', P, Q, g, f: (a) => Math.abs(pos(a, P) - pos(a, Q)) - 1 === g }); }
        }
        for (let P = 0; P < 5; P++) if (P !== X) { cands.push({ k: 'nf', P, f: (a) => pos(a, P) !== 1 }); cands.push({ k: 'nl', P, f: (a) => pos(a, P) !== 5 }); }
        const good = cands.filter((c) => c.f(A) && others.every((z) => !c.f(z)));
        if (!good.length) return null;
        return { X, Y, Z, W, V, k, places, arr, A, pos, c4: r.pick(good) };
      }, (z) => !!z, 2000);
      const { X, Y, Z, W, V, k, places, arr, A, pos, c4 } = o, P = c4.P, Q = c4.Q;
      const c4t = { before: () => `${N(P)} は ${N(Q)} より先にゴールした`, gap: () => `${N(P)} と ${N(Q)} の間には ${c4.g} 人がゴールした`, adj: () => `${N(P)} と ${N(Q)} は続けてゴールした`,
        nf: () => `${N(P)} は 1 位ではなかった`, nl: () => `${N(P)} は最下位ではなかった` }[c4.k]();
      const conds = [`${N(X)} は ${k} 位だった`, `${N(Z)} は ${N(Y)} のすぐ後にゴールした`, `${N(W)} は ${N(V)} より先にゴールした`, c4t];
      const fs = [(a) => pos(a, X) === k, (a) => pos(a, Z) === pos(a, Y) + 1, (a) => pos(a, W) < pos(a, V), c4.f];
      /* 検算：5 人の並び方 120 通りをすべて調べる */
      const sols = PERM5.filter((a) => fs.every((f) => f(a)));
      chkSame(sols, [A], 'order unique');
      const judge = (a) => {
        const ok = c4.f(a), g2 = c4.Q !== undefined ? Math.abs(pos(a, P) - pos(a, Q)) - 1 : 0;
        if (c4.k === 'before') return ok ? `${N(P)} が ${N(Q)} より先で，合う` : `${N(P)} が ${N(Q)} より後になり，合わない`;
        if (c4.k === 'gap' || c4.k === 'adj') {
          if (ok) return c4.k === 'adj' ? `${N(P)} と ${N(Q)} が続いていて，合う` : `${N(P)} と ${N(Q)} の間は ${g2} 人で，合う`;
          return g2 === 0 ? `${N(P)} と ${N(Q)} が続いてしまい，合わない` : `${N(P)} と ${N(Q)} の間が ${g2} 人になり，合わない`;
        }
        if (c4.k === 'nf') return ok ? `${N(P)} は ${pos(a, P)} 位で，合う` : `${N(P)} が 1 位になり，合わない`;
        return ok ? `${N(P)} は ${pos(a, P)} 位で，合う` : `${N(P)} が最下位になり，合わない`;
      };
      const rk = (p) => `（${p} 位，${p + 1} 位）`;
      const L = [`【考え方】順位がはっきりわかる ${N(X)} を先に決め，「すぐ後」の 2 人（${N(Y)} と ${N(Z)}）がどこに入るかで場合を分ける。`,
        `${N(X)} は ${k} 位。${N(Z)} は ${N(Y)} のすぐ後だから，${N(Y)}，${N(Z)} は続いた 2 つの順位に入る。${k} 位をさけると，（${N(Y)}，${N(Z)}）は${places.map(rk).join('，')}の ${places.length} 通り`,
        `残りの 2 つの順位には ${N(W)}，${N(V)} が入り，${N(W)} の方が先。それぞれの場合を「${c4t}」と比べる`];
      places.forEach((p) => { const a = arr(p); L.push(`${rk(p)}のとき：1 位から順に ${a.map(N).join('，')}。${judge(a)}`); });
      L.push(`よって，1 位から順に ${A.map(N).join('，')}`);
      return { q: `${jl(ps)} の 5 人が徒競走をしました（同じ順位の人はいない）。次のことがわかっているとき，1 位から順に 5 人の名前を答えなさい。\n` + pairLines(r.shuffle(conds).map((t) => `・${t}。`), 36),
        a: `1 位から順に ${A.map(N).join('，')}`, e: L.join('\n') };
    } });

  /* ================================================================
     しきつめ
     ================================================================ */
  /* 検算用：H×W の方眼（pre のマスはうめてある）を，shapes の板でしきつめる方法の数（左の列から順にうめていく） */
  const tileCount = (H, W, shapes, pre) => {
    const g = Array.from({ length: H }, () => Array(W).fill(false));
    (pre || []).forEach(([y, x]) => { g[y][x] = true; });
    const go = () => {
      let y0 = -1, x0 = -1;
      for (let x = 0; x < W && y0 < 0; x++) for (let y = 0; y < H; y++) if (!g[y][x]) { y0 = y; x0 = x; break; }
      if (y0 < 0) return 1;
      let c = 0;
      shapes.forEach((sh) => {
        const cs = sh.map(([dy, dx]) => [y0 + dy, x0 + dx]);
        if (cs.every(([y, x]) => y < H && x < W && !g[y][x])) { cs.forEach(([y, x]) => { g[y][x] = true; }); c += go(); cs.forEach(([y, x]) => { g[y][x] = false; }); }
      });
      return c;
    };
    return go();
  };
  const DOM = [[[0, 0], [1, 0]], [[0, 0], [0, 1]]], SQ = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const gridObjs = (H, W) => {
    const o = [];
    for (let x = 0; x <= W; x++) o.push(DK.seg([x, 0], [x, H], { w: 1.3 }));
    for (let y = 0; y <= H; y++) o.push(DK.seg([0, y], [W, y], { w: 1.3 }));
    return o;
  };

  T({ id: 'olym_ronri_tile', unit: U, sub: SUB, level: 2, name: '2×n の方眼を板でしきつめる方法の数（前の 2 つから求める）', kw: KW + 'しきつめ ドミノ タイル しきつめ方 左はしで場合分け 前の 2 つの和 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['dom', 'dom', 'sq', 'mid', 'mid']);
      const n = v === 'dom' ? r.int(5, 12) : v === 'sq' ? r.int(4, 9) : r.int(6, 10);
      const f = [1, 1]; for (let i = 2; i <= 12; i++) f.push(f[i - 1] + f[i - 2]);   /* 2×i のドミノのしきつめ方 */
      const g = [1, 1]; for (let i = 2; i <= 12; i++) g.push(g[i - 1] + 2 * g[i - 2]); /* 正方形の板もあるとき */
      const head = `右の図の，たて 2 マス，横 ${n} マスの方眼を，`;
      const dom = 'たて 1 マス・横 2 マスの板（たて向き・横向きどちらでもよい）';
      let q, ans, L, ex = [];
      if (v === 'dom') {
        ans = f[n]; chkEq(tileCount(2, n, DOM), ans, 'tile dom');
        q = `${head}${dom}で，すき間も重なりもなくしきつめます。しきつめ方は全部で何通りありますか。`;
        L = ['【考え方】左はしの列のうめ方で場合を分ける。たての板 1 枚を置くと残りは横の長さが 1 へった方眼，横の板 2 枚を上下に置くと残りは横の長さが 2 へった方眼になる。',
          'だから，横の長さが $n$ のときのしきつめ方の数は，$(n-1)$ のときの数と $(n-2)$ のときの数の和',
          '横 1 マスのときは 1 通り，横 2 マスのときは 2 通り（たて 2 枚，横 2 枚）',
          `前の 2 つの数をたしていくと，横の長さが 1，2，3，… のときは順に ${jl(f.slice(1, n + 1))}（通り）`,
          `よって ${ans} 通り`];
      } else if (v === 'sq') {
        ans = g[n]; chkEq(tileCount(2, n, DOM.concat([SQ])), ans, 'tile sq');
        q = `${head}${dom}と，たて 2 マス・横 2 マスの正方形の板で，すき間も重なりもなくしきつめます（使わない種類の板があってもよい）。しきつめ方は全部で何通りありますか。`;
        L = ['【考え方】左はしの列のうめ方で場合を分ける。たての板 1 枚なら残りは横の長さが 1 へった方眼，横の板 2 枚か正方形の板 1 枚なら残りは横の長さが 2 へった方眼になる。',
          'だから，横の長さが $n$ のときの数は，$(n-1)$ のときの数 ＋ $(n-2)$ のときの数 $\\times 2$',
          '横 1 マスのときは 1 通り，横 2 マスのときは 3 通り（たて 2 枚，横 2 枚，正方形 1 枚）',
          `これをくり返すと，横の長さが 1，2，3，… のときは順に ${jl(g.slice(1, n + 1))}（通り）`,
          `よって ${ans} 通り`];
      } else {
        const k = r.int(2, n - 1), a1 = k - 1, a2 = n - k;
        ans = f[a1] * f[a2]; chkEq(tileCount(2, n, DOM, [[0, k - 1], [1, k - 1]]), ans, 'tile mid');
        ex = [DK.poly(RC(k - 1, 0, k, 2), [], 'gray', { w: 0.1 })];
        q = `${head}${dom}で，すき間も重なりもなくしきつめます。このうち，色のついた列（左から ${k} 列目）にたて向きの板が置かれるしきつめ方は何通りですか。`;
        L = [`【考え方】左から ${k} 列目にたての板を置くと，その左側（横 ${a1} マス）と右側（横 ${a2} マス）は，それぞれ別々にしきつめることになる（積の法則）。`,
          'たて 2 マスの方眼のしきつめ方は，左はしにたて 1 枚なら残りは横が 1 へった方眼，横 2 枚なら横が 2 へった方眼だから，前の 2 つの数の和になる',
          `横の長さが 1，2，3，… のときは順に ${jl(f.slice(1, Math.max(a1, a2) + 1))}（通り）`,
          `左側（横 ${a1} マス）は ${f[a1]} 通り，右側（横 ${a2} マス）は ${f[a2]} 通り`,
          `よって $${f[a1]}\\times ${f[a2]}=${ans}$（通り）`];
      }
      return { q, a: `${ans} 通り`, e: L.join('\n'), fig: exFit(ex.concat(gridObjs(2, n)), [], 0.3, 160) };
    } });

  /* ---- 市松模様にぬって考える（置ける板の最大の枚数） ---- */
  T({ id: 'olym_ronri_checker', unit: U, sub: SUB, level: 3, name: '市松模様にぬって考える（置ける板の最大の枚数）', kw: KW + 'しきつめ ドミノ 市松模様 色をぬる 白と黒 最大の枚数 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const o = tryUntil(() => {
        const H = r.int(4, 6), W = r.int(4, 6), cells = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cells.push([y, x]);
        const col = ([y, x]) => (x + y) % 2;   /* 0 が黒（左下のマス），1 が白 */
        const blk = cells.filter((c) => col(c) === 0), wht = cells.filter((c) => col(c) === 1);
        let rem;
        if ((H * W) % 2) rem = r.sample(wht, r.pick([1, 3])).concat(r.chance(0.5) ? [] : r.sample(blk, 1));
        else {
          const pt = r.pick(['corner', 'two', 'four']), mj = r.chance(0.5) ? blk : wht, mn = mj === blk ? wht : blk;
          if (pt === 'corner' && (H + W) % 2 === 0) rem = r.chance(0.5) ? [[0, 0], [H - 1, W - 1]] : [[0, W - 1], [H - 1, 0]];
          else if (pt === 'four') rem = r.sample(mj, 3).concat(r.sample(mn, 1));
          else rem = r.sample(mj, 2);
        }
        const rs = new Set(rem.map(([y, x]) => y * W + x));
        const ok = (y, x) => y >= 0 && y < H && x >= 0 && x < W && !rs.has(y * W + x);
        const nb = cells.filter(([y, x]) => ok(y, x) && col([y, x]) === 0).length, nw = cells.filter(([y, x]) => ok(y, x) && col([y, x]) === 1).length;
        /* 検算：最大の置き方を，黒と白の組の作り直し（増加道）で求める */
        const mate = new Map();
        const tryK = (y, x, seen) => {
          for (const [a, b] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
            if (!ok(a, b)) continue;
            const id = a * W + b; if (seen.has(id)) continue; seen.add(id);
            if (!mate.has(id) || tryK(mate.get(id)[0], mate.get(id)[1], seen)) { mate.set(id, [y, x]); return true; }
          }
          return false;
        };
        let m = 0; cells.forEach(([y, x]) => { if (ok(y, x) && col([y, x]) === 0 && tryK(y, x, new Set())) m++; });
        const pairs = [...mate.entries()].map(([id, p]) => [p, [Math.floor(id / W), id % W]]);
        return { H, W, rem, rs, nb, nw, m, pairs, rb: rem.filter((c) => col(c) === 0).length, rw: rem.filter((c) => col(c) === 1).length };
      }, (z) => z.m === Math.min(z.nb, z.nw) && Math.abs(z.nb - z.nw) >= 2 && z.rem.length >= 1, 2000);
      const { H, W, rem, nb, nw, m, pairs, rb, rw } = o, tot = nb + nw, few = nb < nw ? '黒' : '白';
      chkEq(m, Math.min(nb, nw), 'checker');
      chkOk(m < Math.floor(tot / 2), 'checker color bound is the real limit');
      const objs = rem.map(([y, x]) => DK.poly(RC(x, y, x + 1, y + 1), [], 'hatch', { w: 0.1 })).concat(gridObjs(H, W));
      const e2 = 0.16;
      pairs.forEach(([[y1, x1], [y2, x2]]) => { objs.push(DK.ans(DK.poly(RC(Math.min(x1, x2) + e2, Math.min(y1, y2) + e2, Math.max(x1, x2) + 1 - e2, Math.max(y1, y2) + 1 - e2), [], 'none', { w: 2.2 }))); });
      const L = ['【考え方】方眼を白と黒の市松模様（となり合うマスがちがう色）にぬって考える。板はとなり合う 2 マスをおおうから，1 枚の板はかならず白 1 マスと黒 1 マスをおおう。',
        `左下のマスを黒とすると，斜線のマス（黒 ${rb} 個，白 ${rw} 個）をのぞいた残りは，黒が ${nb} 個，白が ${nw} 個`,
        `残りのマスは全部で ${tot} 個あるが，板を 1 枚置くごとに${few}のマスを 1 個使うから，置ける板は${few}のマスの数の ${m} 枚以下`,
        `実際に，解答の図のように置くと ${m} 枚置ける`,
        `よって ${m} 枚`];
      return { q: `右の図は，たて ${H} マス，横 ${W} マスの方眼で，斜線のマスには板を置けません。たて 1 マス・横 2 マスの板を，マス目にそって，斜線のないマスに重ならないように置きます（たて向き・横向きどちらでもよい）。板は最大で何枚置けますか。`,
        a: `${m} 枚`, e: L.join('\n'), fig: exFit(objs, [], 0.3, 130) };
    } });

  /* ================================================================
     曜日・周期
     ================================================================ */
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const ML = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const doy = (m, d) => sum(ML.slice(1, m)) + d;
  /* 検算用：うるう年でない年の 1 月 1 日の曜日 w0 から，1 日ずつ進めて m 月 d 日の曜日を求める */
  const wdWalk = (w0, m, d) => { let w = w0; for (let mm = 1; mm <= 12; mm++) for (let dd = 1; dd <= ML[mm]; dd++) { if (mm === m && dd === d) return w; w = (w + 1) % 7; } return -1; };
  T({ id: 'olym_ronri_weekday', unit: U, sub: SUB, level: 2, name: '曜日と周期（何日後・何曜日・そろう日）', kw: KW + '曜日 周期 カレンダー 7 でわったあまり 最小公倍数 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['date', 'date', 'day', 'meet', 'kth']);
      if (v === 'date') {
        const M1 = r.int(1, 8), D1 = r.int(1, ML[M1] - 1), M2 = r.int(M1 + 2, Math.min(12, M1 + 5)), D2 = r.int(1, ML[M2]), w1 = r.int(0, 6);
        const N = doy(M2, D2) - doy(M1, D1), ans = (w1 + N) % 7, rm = N % 7;
        const w0 = ((w1 - (doy(M1, D1) - 1)) % 7 + 7) % 7;
        chkEq(wdWalk(w0, M1, D1), w1, 'weekday base'); chkEq(wdWalk(w0, M2, D2), ans, 'weekday date');
        const mid = rng0(M2 - M1 - 1).map((i) => M1 + 1 + i), terms = [ML[M1] - D1].concat(mid.map((m) => ML[m]), [D2]);
        const L = ['【考え方】曜日は 7 日ごとに同じになるから，何日後かを求めて，7 でわったあまりの数だけ曜日を進める。',
          `${M1} 月は ${ML[M1]} 日まで，${mid.map((m) => `${m} 月は ${ML[m]} 日`).join('，')}まであるから，${M1} 月 ${D1} 日から ${M2} 月 ${D2} 日までは`,
          `（${M1} 月の残り）＋（${mid.length > 1 ? `${mid[0]}〜${mid[mid.length - 1]}` : mid[0]} 月の日数）＋${D2} で $${terms.join('+')}=${N}$（日後）`,
          `${divTx(N, 7)} だから，` + (rm ? `曜日は${WD[w1]}曜日から ${rm} つ進む` : '曜日は同じ'),
          `よって ${WD[ans]}曜日`];
        return { q: `ある年（うるう年ではない）の ${M1} 月 ${D1} 日は${WD[w1]}曜日です。同じ年の ${M2} 月 ${D2} 日は何曜日ですか。`, a: `${WD[ans]}曜日`, e: L.join('\n') };
      }
      if (v === 'day') {
        const o = tryUntil(() => {
          const w0 = r.int(0, 6), d = r.pick([1, 5, 10, 13, 15, 20, 25]), wt = r.int(0, 6);
          const ws = rng0(12).map((i) => ((w0 + doy(i + 1, d) - 1) % 7));
          return { w0, d, wt, ws, ms: rng0(12).filter((i) => ws[i] === wt).map((i) => i + 1) };
        }, (z) => z.ms.length >= 1 && z.ms.length <= 3);
        const { w0, d, wt, ws, ms } = o;
        /* 検算：1 年の 365 日を 1 日ずつ進めて調べる */
        chkSame(rng0(12).map((i) => i + 1).filter((m) => wdWalk(w0, m, d) === wt), ms, 'weekday day');
        const adv = rng0(11).map((i) => ML[i + 1] % 7);
        const L = [`【考え方】ある月の ${d} 日から次の月の ${d} 日までは，その月の日数だけ後になる。31 日は $7\\times 4+3$ だから曜日は 3 つ進み，30 日なら 2 つ進み，28 日なら同じ曜日になる。`,
          d === 1 ? `1 月 1 日は${WD[w0]}曜日` : `1 月 ${d} 日は 1 月 1 日の ${d - 1} 日後で，${divTx(d - 1, 7)} だから${WD[ws[0]]}曜日`,
          `1 月から 11 月の日数で，次の月の ${d} 日までに進む曜日の数は順に ${jl(adv)}`,
          `だから，1 月から 12 月の ${d} 日の曜日は順に ${jl(ws.map((w) => WD[w]))}`,
          `よって ${ms.map((m) => `${m} 月`).join('，')}`];
        return { q: `ある年（うるう年ではない）の 1 月 1 日は${WD[w0]}曜日です。この年で，${d} 日が${WD[wt]}曜日になる月をすべて答えなさい。`, a: ms.map((m) => `${m} 月`).join('，'), e: L.join('\n') };
      }
      const [a, b] = tryUntil(() => [r.int(2, 12), r.int(2, 12)], ([x, y]) => x < y && x % 7 && y % 7 && y % x && lcm2(x, y) <= 60);
      const Lm = lcm2(a, b), place = r.pick(['図書館', 'プール', 'スポーツセンター']);
      const head = `A さんは ${a} 日ごとに，B さんは ${b} 日ごとに${place}へ行きます。ある月曜日に，2 人がそろって${place}へ行きました。`;
      const l1 = `${a} と ${b} の最小公倍数は ${Lm} だから，2 人がそろって${place}へ行くのは ${Lm} 日ごと`;
      /* 検算：1 日ずつ進めて調べる（0 日目が月曜日） */
      const both = []; for (let t = 1; t <= 1000; t++) if (t % a === 0 && t % b === 0) both.push(t);
      if (v === 'meet') {
        const ans = Lm * 7, bf = both.find((t) => (1 + t) % 7 === 1);
        chkEq(bf, ans, 'weekday meet');
        const L = [`【考え方】2 人がそろうのは ${a} と ${b} の公倍数の日数がたった日。そのうち月曜日になるのは，7 の倍数の日数がたった日。`,
          l1, `${Lm} 日ごとにくるそろう日のうち月曜日になるのは，${Lm} と 7 の公倍数の日数がたった日。${Lm} は 7 でわり切れないから，${Lm} と 7 の最小公倍数は $${Lm}\\times 7=${ans}$`,
          `よって ${ans} 日後`];
        return { q: `${head}この次に，2 人がそろって月曜日に${place}へ行くのは何日後ですか。`, a: `${ans} 日後`, e: L.join('\n') };
      }
      const k = r.int(3, 9), D = Lm * (k - 1), ans = (1 + D) % 7;
      chkEq(both[k - 2], D, 'weekday kth'); chkEq((1 + both[k - 2]) % 7, ans, 'weekday kth wd');
      const L = [`【考え方】2 人がそろうのは ${a} と ${b} の公倍数の日数がたった日。何日後かを求め，7 でわったあまりの数だけ曜日を進める。`,
        l1, `${k} 回目は 1 回目の $${Lm}\\times ${k - 1}=${D}$（日後）`,
        `${divTx(D, 7)} だから，` + (D % 7 ? `月曜日から曜日が ${D % 7} つ進む` : '曜日は月曜日と同じ'),
        `よって ${WD[ans]}曜日`];
      return { q: `${head}この日を 1 回目として数えると，2 人がそろって${place}へ行く ${k} 回目の日は何曜日ですか。`, a: `${WD[ans]}曜日`, e: L.join('\n') };
    } });

  /* ================================================================
     スイッチの切りかえ（約数の個数が奇数 ⇔ 平方数）
     ================================================================ */
  const isPr = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  T({ id: 'olym_ronri_switch', unit: U, sub: SUB, level: 3, name: '電球のスイッチの切りかえ（約数の個数が奇数なのは平方数）', kw: KW + 'スイッチ 電球 約数の個数 平方数 奇数回 素数 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['on', 'on', 'sum', 'three']);
      const N = v === 'on' ? r.int(30, 300) : v === 'sum' ? r.int(30, 150) : r.int(50, 400);
      /* 検算：実際に N 人分のスイッチを押してみる */
      const cnt = Array(N + 1).fill(0);
      for (let p = 1; p <= N; p++) for (let x = p; x <= N; x += p) cnt[x]++;
      const on = rng0(N).map((i) => i + 1).filter((x) => cnt[x] % 2 === 1), three = rng0(N).map((i) => i + 1).filter((x) => cnt[x] === 3);
      let k = 1; while ((k + 1) * (k + 1) <= N) k++;
      const sqs = rng0(k).map((i) => (i + 1) * (i + 1));
      chkSame(on, sqs, 'switch squares');
      const q0 = `1 から ${N} までの番号がついた電球が ${N} 個あり，すべて消えています。${N} 人が順に，1 人目は 1 の倍数，2 人目は 2 の倍数，…，${N} 人目は ${N} の倍数の番号の電球のスイッチを押します（押すと，消えている電球はつき，ついている電球は消える）。`;
      const l1 = '【考え方】番号 $n$ の電球のスイッチを押すのは，$n$ の約数の番号の人。押される回数は $n$ の約数の個数で，奇数回押された電球がついている。';
      const l2 = '約数は「$d$ と $n\\div d$」の 2 つずつの組にできる。組の 2 つが同じ数になるのは $n$ が平方数（同じ整数を 2 回かけた数）のときだけだから，約数の個数が奇数 ⇔ $n$ が平方数';
      const l3 = `${N} 以下の平方数は $1^2$，$2^2$，…，$${k}^2=${k * k}$ の ${k} 個（$${k + 1}^2=${(k + 1) * (k + 1)}$ は ${N} より大きい）`;
      if (v === 'on') return { q: `${q0}全員が押し終わったとき，ついている電球は何個ありますか。`, a: `${k} 個`, e: [l1, l2, l3, `よって ${k} 個`].join('\n') };
      if (v === 'sum') {
        const s = sum(sqs);
        return { q: `${q0}全員が押し終わったとき，ついている電球の番号をすべてたすと，いくつになりますか。`, a: `${s}`,
          e: [l1, l2, `ついている電球の番号は，${N} 以下の平方数 ${jl(sqs)}（$${k + 1}^2=${(k + 1) * (k + 1)}$ は ${N} より大きい）`, `よって $${sqs.join('+')}=${s}$`].join('\n') };
      }
      const pr = rng0(k).map((i) => i + 1).filter(isPr);
      chkSame(three, pr.map((p) => p * p), 'switch three');
      const L = ['【考え方】番号 $n$ の電球のスイッチを押すのは $n$ の約数の番号の人だから，ちょうど 3 回押されるのは，約数がちょうど 3 個の数。',
        '約数は「$d$ と $n\\div d$」の組にできるから，約数の個数が奇数なのは $n$ が平方数 $m^2$ のときだけ',
        '$m=1$ なら約数は 1 個だけ。$m\\geqq 2$ のとき，$m^2$ の約数には 1，$m$，$m^2$ がある。$m$ が素数でないと，$m$ の 1 と $m$ 以外の約数も $m^2$ の約数になり，約数は 4 個以上。$m$ が素数なら約数は 1，$m$，$m^2$ の 3 個だけ',
        `だから，ちょうど 3 回押されるのは（素数）$^2$ の番号。$m^2\\leqq ${N}$ となる素数 $m$ は ${jl(pr)}（$${k + 1}^2=${(k + 1) * (k + 1)}$ は ${N} より大きい）`,
        `よって ${pr.length} 個`];
      return { q: `${q0}全員が押し終わったとき，スイッチをちょうど 3 回押された電球は何個ありますか。`, a: `${pr.length} 個`, e: L.join('\n') };
    } });

  /* ================================================================
     水をはかる・川をわたる（最少の回数）
     ================================================================ */
  const JUGS = [[3, 4, 2], [3, 5, 1], [3, 5, 4], [3, 7, 1], [3, 7, 2], [3, 7, 5], [3, 8, 1], [3, 8, 7], [4, 5, 2], [4, 5, 3], [4, 7, 2], [4, 7, 5], [5, 6, 2], [5, 6, 3], [5, 7, 1]];
  T({ id: 'olym_ronri_water', unit: U, sub: SUB, level: 4, name: '水をはかる・川をわたる（最少の回数）', kw: KW + '油分け算 水をはかる 川わたり 最少の回数 手順 中1から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      if (r.chance(0.5)) {
        const [a, b, t] = r.pick(JUGS), unit = r.pick(['L', 'dL']) + ' ';
        const ops = ([x, y]) => { const m1 = Math.min(x, b - y), m2 = Math.min(y, a - x); return [[a, y], [x, b], [0, y], [x, 0], [x - m1, y + m1], [x + m2, y - m2]]; };
        /* 検算：6 種類の操作をすべてためす最短手順の探索（幅優先） */
        const dist = new Map([['0,0', 0]]), qu = [[0, 0]]; let best = -1;
        for (let h = 0; h < qu.length && best < 0; h++) { const s = qu[h], d = dist.get(s.join(',')); if (s[0] === t || s[1] === t) { best = d; break; } ops(s).forEach((u) => { if (!dist.has(u.join(','))) { dist.set(u.join(','), d + 1); qu.push(u); } }); }
        /* 解説の方法：小さい容器から始める進め方と，大きい容器から始める進め方 */
        const run = (bigFirst) => { let x = 0, y = 0; const seq = []; for (let i = 0; i < 30; i++) { if (bigFirst) { if (y === 0) y = b; else if (x === a) x = 0; else { const m = Math.min(y, a - x); x += m; y -= m; } } else if (x === 0) x = a; else if (y === b) y = 0; else { const m = Math.min(x, b - y); x -= m; y += m; } seq.push([x, y]); if (x === t || y === t) return seq; } return null; };
        const sA = run(false), sB = run(true), ans = Math.min(sA.length, sB.length);
        chkEq(best, ans, 'water jug');
        const stx = (s) => s.map(([x, y]) => `（${x}，${y}）`).join('→');
        const pA = `A をいっぱいにする → A から B へ移す → B がいっぱいになったら B を空にする，をくり返す`, pB = `B をいっぱいにする → B から A へ移す → A がいっぱいになったら A を空にする，をくり返す`;
        const L = [`【考え方】はじめは「A をいっぱいにする」か「B をいっぱいにする」のどちらかしかない。そのあとは，空にしたばかりの容器にまた水を入れるような，前の状態にもどる操作をしないで進める。`,
          `（A の水，B の水）を（${a}，0）のように書く`,
          `A から始める（${pA}）：${stx(sA)} で ${sA.length} 回`,
          `B から始める（${pB}）：${stx(sB)} で ${sB.length} 回`,
          `ほかの操作（もう一方もいっぱいにする，入れたばかりの水を捨てる など）は，前に出た状態にもどるか，もう一方の進め方の途中に入るだけなので，すべての進め方を調べても ${ans} 回より少なくはならない`,
          `よって ${ans} 回`];
        return { q: `${a} ${unit}の容器 A と ${b} ${unit}の容器 B があり，水はいくらでも使えます。1 回の操作では「一方の容器を水でいっぱいにする」「一方の容器の水を全部捨てる」「一方から他方へ，一方が空になるか他方がいっぱいになるまで水を移す」のどれか 1 つをします。どちらかの容器にちょうど ${t} ${unit}の水を入れるには，少なくとも何回の操作が必要ですか。`,
          a: `${ans} 回`, e: L.join('\n') };
      }
      const k = r.int(2, 5), N = r.int(k + 3, 30);
      const R = Math.ceil((N - k) / (k - 1)), ans = 2 * R + 1;
      /* 検算：向こう岸の人数とボートの位置で，最少の回数を幅優先で探す */
      const key = (f, s) => f * 2 + s, D = new Map([[key(0, 0), 0]]), qu = [[0, 0]]; let best = -1;
      for (let h = 0; h < qu.length; h++) {
        const [f, s] = qu[h], d = D.get(key(f, s));
        if (f === N && s === 1) { best = d; break; }
        for (let c = 1; c <= k; c++) { const nf = s === 0 ? f + c : f - c; if (nf < 0 || nf > N) continue; if (!D.has(key(nf, 1 - s))) { D.set(key(nf, 1 - s), d + 1); qu.push([nf, 1 - s]); } }
      }
      chkEq(best, ans, 'river');
      const rest = N - k, rm = rest % (k - 1);
      const L = [`【考え方】向こう岸へわたるときは ${k} 人まで運べるが，もどるときにも 1 人以上がボートに乗る。だから，1 往復で向こう岸の人は多くても ${k - 1} 人しかふえない。`,
        `最後の片道で向こう岸に着くのは多くても ${k} 人だから，それまでの往復で，少なくとも $${N}-${k}=${rest}$（人）を向こう岸に運んでおく必要がある`,
        k === 2 ? `1 往復でふえるのは多くても 1 人だから，往復は少なくとも ${R} 回`
          : `1 往復でふえるのは多くても ${k - 1} 人で，${divTx(rest, k - 1)} だから，往復は少なくとも ${R} 回${rm ? '（あまりの人を運ぶのにもう 1 往復）' : ''}`,
        `実際に，毎回 ${k} 人（人が少ないときは全員）で向こう岸へ行き，1 人がもどることをくり返すと，${R} 回の往復と最後の片道でわたれる`,
        `よって，わたる回数は $2\\times ${R}+1=${ans}$（回）`];
      return { q: `${N} 人が，1 そうのボートで川をわたります。ボートには ${k} 人まで乗れて，だれでもこげますが，ボートが動くときは 1 人以上が乗っていなければなりません。全員が向こう岸へわたるには，ボートは少なくとも何回川をわたる必要がありますか。片道を 1 回と数えます。`,
        a: `${ans} 回`, e: L.join('\n') };
    } });

  /* ================================================================
     総当たり戦の勝ち点（試合数と勝ち点の合計）
     ================================================================ */
  T({ id: 'olym_ronri_league', unit: U, sub: SUB, level: 3, name: '総当たり戦の勝敗と勝ち点（試合数から考える）', kw: KW + '総当たり戦 リーグ戦 勝ち点 引き分け 試合数 連立方程式 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['draws', 'draws', 'missing', 'wins']), n = r.int(4, 7), G = (n * (n - 1)) / 2, ps = NM.slice(0, n);
      /* 実際に全試合の結果を決めて，そこから問題を作る */
      const o = tryUntil(() => {
        const pt = Array(n).fill(0), wn = Array(n).fill(0), pd = v === 'wins' ? 0 : 0.25; let y = 0;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const u = r();
          if (u < pd) { pt[i]++; pt[j]++; y++; } else if (u < pd + (1 - pd) / 2) { pt[i] += 3; wn[i]++; } else { pt[j] += 3; wn[j]++; }
        }
        return { pt, wn, y };
      }, (z) => (v === 'wins' || (z.y >= 1 && z.y < G)));
      const { pt, wn, y } = o, game = `$\\frac{${n}\\times ${n - 1}}{2}=${G}$（試合）`;
      const rule = '勝ち点は，勝ちが 3 点，引き分けが 1 点，負けが 0 点です。';
      const head = `${ps[0]}〜${ps[n - 1]} の ${n} チームが総当たり戦（どのチームもほかの全チームと 1 回ずつ試合をする）をしました。`;
      if (v === 'draws') {
        const P = sum(pt), x = P - 2 * G;
        /* 検算：勝ち負けのついた試合数をすべてためす */
        const bf = rng0(G + 1).filter((xx) => 3 * xx + 2 * (G - xx) === P);
        chkSame(bf, [G - y], 'league draws'); chkEq(x, G - y, 'league x');
        const L = ['【考え方】1 試合で 2 チームがもらう勝ち点の合計は，勝ち負けがつけば $3+0=3$（点），引き分けなら $1+1=2$（点）。試合数と勝ち点の合計から連立方程式をつくる。',
          `試合数は，${n} チームから 2 チームを選ぶ選び方の数で ${game}`,
          `勝ち負けがついた試合を $x$ 試合，引き分けの試合を $y$ 試合とすると $x+y=${G}$，$3x+2y=${P}$`,
          `2 つ目の式から 1 つ目の式の 2 倍をひくと $x=${P}-${2 * G}=${x}$。1 つ目の式に代入して $y=${G}-${x}=${y}$`,
          `よって ${y} 試合`];
        return { q: `${head}${rule}全部の試合が終わったとき，${n} チームの勝ち点の合計は ${P} 点でした。引き分けの試合は何試合ありましたか。`, a: `${y} 試合`, e: L.join('\n') };
      }
      const last = n - 1, others = rng0(n - 1);
      if (v === 'missing') {
        const P = 3 * (G - y) + 2 * y, S = sum(others.map((i) => pt[i])), ans = P - S;
        chkEq(ans, pt[last], 'league missing');
        const L = ['【考え方】1 試合で 2 チームがもらう勝ち点の合計は，勝ち負けがつけば 3 点，引き分けなら 2 点。まず全チームの勝ち点の合計を求める。',
          `試合数は，${n} チームから 2 チームを選ぶ選び方の数で ${game}`,
          `引き分けが ${y} 試合だから，勝ち負けがついた試合は $${G}-${y}=${G - y}$（試合）で，勝ち点の合計は $3\\times ${G - y}+2\\times ${y}=${P}$（点）`,
          `${others.map((i) => ps[i]).join('，')} の勝ち点の合計は $${others.map((i) => pt[i]).join('+')}=${S}$（点）`,
          `よって ${ps[last]} の勝ち点は $${P}-${S}=${ans}$（点）`];
        return { q: `${head}${rule}引き分けの試合は全部で ${y} 試合でした。${others.map((i) => `${ps[i]} の勝ち点は ${pt[i]} 点`).join('，')}でした。${ps[last]} の勝ち点は何点ですか。`, a: `${ans} 点`, e: L.join('\n') };
      }
      /* 勝ち数を聞くが，ほかのチームについては負け数を示す（負け数の合計 ＝ 試合数 → 自分の試合数から勝ち数） */
      const ls = wn.map((w) => n - 1 - w), S = sum(others.map((i) => ls[i])), lz = G - S, ans = n - 1 - lz;
      chkEq(lz, ls[last], 'league losses'); chkEq(ans, wn[last], 'league wins');
      const L = ['【考え方】1 試合ごとに，負けたチームに 1 敗がつく。だから全チームの負け数の合計は，試合数と同じになる。',
        `試合数は，${n} チームから 2 チームを選ぶ選び方の数で ${game}だから，負け数の合計も ${G}`,
        `${others.map((i) => ps[i]).join('，')} の負け数の合計は $${others.map((i) => ls[i]).join('+')}=${S}$ だから，${ps[last]} の負け数は $${G}-${S}=${lz}$`,
        `${ps[last]} はほかの ${n - 1} チームと 1 試合ずつして，引き分けはないから，勝ち数は $${n - 1}-${lz}=${ans}$`,
        `よって ${ans} 勝`];
      return { q: `${head}引き分けの試合はありませんでした。${others.map((i) => `${ps[i]} は ${ls[i]} 敗`).join('，')}でした。${ps[last]} は何勝しましたか。`, a: `${ans} 勝`, e: L.join('\n') };
    } });

  /* ================================================================
     カードの数を 2 枚ずつの和から決める
     ================================================================ */
  T({ id: 'olym_ronri_cards', unit: U, sub: SUB, level: 4, name: '4 枚のカードの数を 2 枚ずつの和から決める', kw: KW + 'カード 2 枚ずつの和 連立方程式 場合分け 偶数 奇数 中2から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const sums = (z) => { const s = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) s.push(z[i] + z[j]); return s.sort((p, q) => p - q); };
      const o = tryUntil(() => {
        const xs = r.sample(rng0(30).map((i) => i + 1), 4).sort((p, q) => p - q), s = sums(xs);
        if (new Set(s).size !== 6) return null;
        /* 検算：4 つの数の和は（6 つの和の合計）÷3。ちがう正の整数 4 つの組をすべて調べる */
        const Tt = sum(s) / 3, key = s.join(','), sols = [];
        for (let a = 1; a < Tt; a++) for (let b = a + 1; a + b < Tt; b++) for (let c = b + 1; a + b + c < Tt; c++) { const d = Tt - a - b - c; if (d > c && sums([a, b, c, d]).join(',') === key) sols.push([a, b, c, d]); }
        return { xs, s, sols };
      }, (z) => z && z.sols.length === 1, 3000);
      const { xs, s, sols } = o;
      chkSame(sols[0], xs, 'cards');
      const [s1, s2, s3, s4, s5, s6] = s;
      /* 解説の方法：b+c が s3 か s4 かで分ける */
      const tryX = (X) => {
        const a2 = s1 + s2 - X;
        if (a2 % 2) return { ok: false, t: `$2a=${s1}+${s2}-${X}=${a2}$ で，$a$ が整数にならない` };
        const a = a2 / 2, b = s1 - a, c = s2 - a, d = s6 - c, z = [a, b, c, d];
        const vals = `$a=${a}$，$b=${s1}-${a}=${b}$，$c=${s2}-${a}=${c}$，$d=${s6}-${c}=${d}$`;
        if (a <= 0) return { ok: false, t: `$2a=${s1}+${s2}-${X}=${a2}$ より $a=${a}$ で，正の整数にならない` };
        if (!(a < b && b < c && c < d)) return { ok: false, t: `$2a=${s1}+${s2}-${X}=${a2}$ より ${vals} となり，$a<b<c<d$ にならない` };
        return { ok: sums(z).join(',') === s.join(','), z, t: `$2a=${s1}+${s2}-${X}=${a2}$ より ${vals}。このとき $a+d=${a + d}$，$b+d=${b + d}$ で，6 つの和がすべて合う` };
      };
      const c3 = tryX(s3), c4 = tryX(s4);
      chkEq((c3.ok ? 1 : 0) + (c4.ok ? 1 : 0), 1, 'cards cases');
      chkSame((c3.ok ? c3 : c4).z, xs, 'cards case answer');
      const L = ['【考え方】4 つの数を小さい順に $a$，$b$，$c$，$d$ とし，いちばん小さい和・2 番目に小さい和・いちばん大きい和が，どの 2 つの数の和かを考えて連立方程式をつくる。',
        `いちばん小さい和は $a+b=${s1}$，2 番目は $a+c=${s2}$（ほかの和はどれも $a+c$ より大きい），いちばん大きい和は $c+d=${s6}$，2 番目に大きい和は $b+d=${s5}$。残りの ${s3} と ${s4} は，$b+c$ と $a+d$ のどちらか`,
        `$a+b=${s1}$ と $a+c=${s2}$ をたして $b+c$ をひくと，$2a=${s1}+${s2}-(b+c)$`,
        `$b+c=${s3}$ とすると：${c3.t}`, `$b+c=${s4}$ とすると：${c4.t}`,
        `よって，小さい順に ${jl(xs)}`];
      return { q: `4 枚のカードに，ちがう正の整数が 1 つずつ書いてあります。この中から 2 枚を取り出して，書いてある数の和を求めます。2 枚の取り出し方は 6 通りあり，その和は小さい順に ${jl(s)} でした。4 枚のカードに書いてある数を，小さい順に答えなさい。`,
        a: jl(xs), e: L.join('\n') };
    } });

  /* ================================================================
     握手の回数・対角線の本数（回数から人数を求める：2 次方程式）
     ================================================================ */
  T({ id: 'olym_ronri_handshake', unit: U, sub: SUB, level: 3, name: '握手の回数・対角線の本数から人数・角の数を求める', kw: KW + '握手 対角線の本数 総当たり戦 試合数 2 次方程式 因数分解 中3から',
    instr: I, grid: 1, sp: 40, pts: 10,
    gen(r) {
      const v = r.pick(['shake', 'shake', 'diag', 'diag', 'home', 'pair']);
      const p = v === 'diag' ? r.int(7, 20) : v === 'pair' ? r.int(4, 12) : r.int(6, 24);
      const cnt = { shake: (n) => (n * (n - 1)) / 2, diag: (n) => (n * (n - 3)) / 2, home: (n) => n * (n - 1), pair: (n) => 2 * n * (n - 1) }[v], Tn = cnt(p);
      /* 検算：n を 1 から順に調べる */
      const bf = rng0(100).map((i) => i + 1).filter((n) => (v === 'diag' ? n >= 3 : true) && cnt(n) === Tn);
      chkSame(bf, [p], 'handshake n');
      const fin = (u) => [`因数分解して $(n-${p})(n+${p - u})=0$ より $n=${p}$，$-${p - u}$`, `$n$ は正の整数だから $n=${p}$`];
      const fac = (u, c) => { chkEq(p * p - u * p - c, 0, 'handshake factor'); return fin(u); };
      let q, a, L;
      if (v === 'diag') {
        q = `ある多角形の対角線の本数は，全部で ${Tn} 本です。この多角形は何角形ですか。`;
        a = `${kan(p)}角形`;
        L = ['【考え方】$n$ 角形の対角線の本数を $n$ の式で表し，2 次方程式をつくる。',
          '1 つの頂点からは，その頂点自身と両どなりの頂点をのぞいた $(n-3)$ 本の対角線がひける。$n$ 個の頂点で $n(n-3)$ 本と数えると，1 本の対角線を両はしから 2 回ずつ数えているので，対角線は $\\frac{n(n-3)}{2}$ 本',
          `$\\frac{n(n-3)}{2}=${Tn}$ より $n^2-3n-${2 * Tn}=0$`, ...fac(3, 2 * Tn), `よって${kan(p)}角形`];
      } else if (v === 'shake') {
        q = `何人かの人が集まり，どの人もほかの全員と 1 回ずつ握手をしたところ，握手は全部で ${Tn} 回でした。集まったのは何人ですか。`;
        a = `${p} 人`;
        L = ['【考え方】人数を $n$ 人として握手の回数を $n$ の式で表し，2 次方程式をつくる。',
          '1 人はほかの $(n-1)$ 人と握手する。$n$ 人分の $n(n-1)$ 回は，1 回の握手を 2 人の側から 2 回ずつ数えているので，握手は $\\frac{n(n-1)}{2}$ 回',
          `$\\frac{n(n-1)}{2}=${Tn}$ より $n^2-n-${2 * Tn}=0$`, ...fac(1, 2 * Tn), `よって ${p} 人`];
      } else if (v === 'home') {
        q = `何チームかでリーグ戦をします。どの 2 チームも，ホームとアウェーで 2 回ずつ対戦します。試合数が全部で ${Tn} 試合のとき，チームは何チームですか。`;
        a = `${p} チーム`;
        L = ['【考え方】チームの数を $n$ として試合数を $n$ の式で表し，2 次方程式をつくる。',
          '2 チームの組は $\\frac{n(n-1)}{2}$ 組あり，どの組も 2 試合するので，試合数は $n(n-1)$ 試合',
          `$n(n-1)=${Tn}$ より $n^2-n-${Tn}=0$`, ...fac(1, Tn), `よって ${p} チーム`];
      } else {
        q = `何組かの 2 人組が集まりました。どの人も，自分と同じ組の相手をのぞく全員と 1 回ずつ握手をしたところ，握手は全部で ${Tn} 回でした。2 人組は何組ですか。`;
        a = `${p} 組`;
        L = ['【考え方】組の数を $n$ として握手の回数を $n$ の式で表し，2 次方程式をつくる。',
          '人数は $2n$ 人で，1 人は自分と相手をのぞく $(2n-2)$ 人と握手する。$2n(2n-2)$ 回は 1 回の握手を 2 回ずつ数えているので，握手は $\\frac{2n(2n-2)}{2}=2n(n-1)$ 回',
          `$2n(n-1)=${Tn}$ より $n^2-n-${Tn / 2}=0$`, ...fac(1, Tn / 2), `よって ${p} 組`];
      }
      return { q, a, e: L.join('\n') };
    } });
})();
