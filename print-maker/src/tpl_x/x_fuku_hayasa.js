/* ================================================================
   x_fuku_hayasa.js — 小学校の復習：速さ・単位・平均（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'fuku', SUB = 'hayasa';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 小学校 復習 速さ 単位 ';
  const N = (x) => `$${x}$`;

  /* ---------- 速さ・道のり・時間の文章題（時速 km／分速 m）の共通部品 ---------- */
  const WHO_H = [['自動車', [40, 50, 60, 70, 80]], ['電車', [60, 80, 90, 100, 120]], ['自転車', [12, 15, 18, 20]], ['バス', [30, 40, 45, 50]]];
  const NAMES = ['ひろし', 'みさき', 'たかし', 'あやか', 'けんた', 'ゆい'];
  const V_M = [60, 70, 80, 90, 100, 120, 150, 200, 250];
  const T_H = [2, 3, 4, 5, 6], T_M = [4, 5, 6, 8, 10, 12, 15];
  /* k: 'h'（道のり km，時間，時速）か 'm'（道のり m，分，分速） */
  const mkRun = (r, k) => {
    if (k === 'h') { const w = r.pick(WHO_H), v = r.pick(w[1]), t = r.pick(T_H); return { k, who: w[0] + 'が', v, t, d: v * t }; }
    const v = r.pick(V_M), t = r.pick(T_M); return { k, who: r.pick(NAMES) + 'さんが', v, t, d: v * t };
  };
  const uD = (z) => (z.k === 'h' ? 'km' : 'm'), uT = (z) => (z.k === 'h' ? '時間' : '分'), sp = (z) => (z.k === 'h' ? '時速' : '分速');
  const key = (z) => `${z.k}/${z.v}/${z.t}`;
  /* 6 通り（穴うめ 2 ＋ 練習 3 ＋ 【例】）が重ならないように選ぶ */
  const pickRuns = (r, kinds, exKey) => tryUntil(() => kinds.map((k) => mkRun(r, k)),
    (v) => new Set(v.map(key).concat([exKey])).size === kinds.length + 1 && new Set(v.map((z) => z.d + '/' + z.t)).size === kinds.length && new Set(v.map((z) => z.v + '/' + z.t)).size === kinds.length
    && new Set(v.filter((z) => z.k === 'h').map((z) => z.t)).size === v.filter((z) => z.k === 'h').length);

  /* ---- ステップ：速さを求める ---- */
  T({ id: 'fuku_hayasa_speed', unit: U, sub: SUB, level: 1, kind: 'block', name: '速さを求める（速さ＝道のり÷時間）', kw: KW + '速さ 時速 分速 道のり 時間 わり算',
    gen(r) {
      const q = (z) => `${z.who} ${N(z.d)} ${uD(z)} を ${N(z.t)} ${uT(z)}で${z.k === 'h' ? '走り' : '歩き'}ました。速さは${sp(z)}何 ${uD(z)} ですか。`;
      const line = (z) => `${N(`${z.d}\\div ${z.t}=${z.v}`)}　${sp(z)} ${N(z.v)} ${uD(z)}`;
      const why = (z) => `速さ ＝ 道のり ÷ 時間。道のりは ${z.d} ${uD(z)}，時間は ${z.t} ${uT(z)}。`;
      const fill = (z) => ({ q: `${q(z)}\n式：${N(`${z.d}\\div\\ana=\\ana`)}`, a: seq(z.t, z.v), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 3 });
      const prac = (z) => ({ q: `${q(z)}\n式と答え：`, a: `${N(`${z.d}\\div ${z.t}=${z.v}`)}　${sp(z)} ${N(z.v)} ${uD(z)}`, e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 2 });
      const v = pickRuns(r, ['h', 'm', 'h', 'm'], 'h/60/3');
      v.forEach((z) => chkEq(F(z.d, z.t), F(z.v, 1), 'speed'));
      return {
        instr: head('速さを求めましょう。', '速さ ＝ 道のり ÷ 時間。時速は 1 時間に進む道のり，分速は 1 分間に進む道のり。', '自動車が $180$ km を $3$ 時間で走る　$180\\div 3=60$　時速 $60$ km'),
        grid: 1,
        items: [fill(v[0]), fill(v[1]), prac(v[2]), prac(v[3])].slice(0, 3),
      };
    } });

  /* ---- ステップ：道のりを求める ---- */
  T({ id: 'fuku_hayasa_dist', unit: U, sub: SUB, level: 1, kind: 'block', name: '道のりを求める（道のり＝速さ×時間）', kw: KW + '道のり 速さ 時速 分速 かけ算',
    gen(r) {
      const q = (z) => `${z.who} ${sp(z)} ${N(z.v)} ${uD(z)} で ${N(z.t)} ${uT(z)}${z.k === 'h' ? '走り' : '歩き'}ました。進んだ道のりは何 ${uD(z)} ですか。`;
      const line = (z) => `${N(`${z.v}\\times ${z.t}=${z.d}`)}　${N(z.d)} ${uD(z)}`;
      const why = (z) => `道のり ＝ 速さ × 時間。速さは ${sp(z)} ${z.v} ${uD(z)}，時間は ${z.t} ${uT(z)}。`;
      const fill = (z) => ({ q: `${q(z)}\n式：${N(`${z.v}\\times\\ana=\\ana`)}`, a: seq(z.t, z.d), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 3 });
      const prac = (z) => ({ q: `${q(z)}\n式と答え：`, a: line(z), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 2 });
      const v = pickRuns(r, ['h', 'm', 'h', 'm'], 'h/40/3');
      v.forEach((z) => chkEq(F(z.v * z.t, 1), F(z.d, 1), 'dist'));
      return {
        instr: head('道のりを求めましょう。', '道のり ＝ 速さ × 時間。時速には「時間」，分速には「分」をかける。', '時速 $40$ km で $3$ 時間走る　$40\\times 3=120$　$120$ km'),
        grid: 1,
        items: [fill(v[0]), fill(v[1]), prac(v[2]), prac(v[3])].slice(0, 3),
      };
    } });

  /* ---- ステップ：時間を求める ---- */
  T({ id: 'fuku_hayasa_time', unit: U, sub: SUB, level: 1, kind: 'block', name: '時間を求める（時間＝道のり÷速さ）', kw: KW + '時間 道のり 速さ 時速 分速 わり算',
    gen(r) {
      const q = (z) => `${z.who} ${N(z.d)} ${uD(z)} の道のりを${sp(z)} ${N(z.v)} ${uD(z)} で${z.k === 'h' ? '走ります' : '歩きます'}。かかる時間は何${uT(z)}ですか。`;
      const line = (z) => `${N(`${z.d}\\div ${z.v}=${z.t}`)}　${N(z.t)} ${uT(z)}`;
      const why = (z) => `時間 ＝ 道のり ÷ 速さ。道のりは ${z.d} ${uD(z)}，速さは ${sp(z)} ${z.v} ${uD(z)}。`;
      const fill = (z) => ({ q: `${q(z)}\n式：${N(`${z.d}\\div\\ana=\\ana`)}`, a: seq(z.v, z.t), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 3 });
      const prac = (z) => ({ q: `${q(z)}\n式と答え：`, a: line(z), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 2 });
      const v = pickRuns(r, ['h', 'm', 'h', 'm'], 'h/50/3');
      v.forEach((z) => chkEq(F(z.d, z.v), F(z.t, 1), 'time'));
      return {
        instr: head('かかる時間を求めましょう。', '時間 ＝ 道のり ÷ 速さ。時速のときは答えが「時間」，分速のときは答えが「分」になる。', '$150$ km を時速 $50$ km で走る　$150\\div 50=3$　$3$ 時間'),
        grid: 1,
        items: [fill(v[0]), fill(v[1]), prac(v[2]), prac(v[3])],
      };
    } });

  /* ---- ステップ：時間の単位（分 ⇄ 時間） ---- */
  T({ id: 'fuku_hayasa_jikan', unit: U, sub: SUB, level: 1, kind: 'block', name: '時間の単位（時間と分）', kw: KW + '時間 分 単位 60 小数',
    gen(r) {
      /* 時間と分 → 分 */
      const mkA = () => ({ h: r.int(1, 5), m: r.pick([10, 15, 20, 30, 40, 45, 50]) });
      /* 分 → 時間と分（60 分未満のあまりが出る） */
      const mkB = () => tryUntil(() => { const h = r.int(1, 5), m = r.pick([10, 15, 20, 30, 40, 45, 50]); return { h, m, t: h * 60 + m }; }, () => true);
      /* 小数の時間 → 分，分 → 小数の時間 */
      const DEC = [0.5, 2.5, 0.25, 0.75, 1.25, 3.5];
      const mkC = () => { const x = r.pick(DEC); return { x, t: Math.round(x * 60) }; };
      const fillA = (z) => { const t = z.h * 60 + z.m; return { q: `${N(`${z.h}`)} 時間 ${N(z.m)} 分 ＝ ${N(`${z.h}\\times 60+${z.m}=\\ana+${z.m}=\\ana`)} 分`, a: seq(z.h * 60, t),
        e: `【考え方】1 時間 ＝ 60 分。まず ${z.h} 時間を分になおす。\n${N(`${z.h}\\times 60+${z.m}=${z.h * 60}+${z.m}=${t}`)}　${t} 分`, sp: 3, pts: 3 }; };
      const fillB = (z) => ({ q: `${N(z.t)} 分 ＝ ${N(`${z.t}\\div 60=\\ana`)} あまり ${N('\\ana')}`, a: seq(z.h, z.m),
        e: `【考え方】60 分で 1 時間。${z.t} を 60 でわった商が「時間」，あまりが「分」。\n${N(`${z.t}\\div 60=${z.h}`)} あまり ${N(z.m)}　${z.h} 時間 ${z.m} 分`, sp: 3, pts: 3 });
      const pracA = (z) => { const t = z.h * 60 + z.m; return { q: `${N(z.h)} 時間 ${N(z.m)} 分 ＝ ${N('\\ana')} 分`, a: seq(t),
        e: `【考え方】1 時間 ＝ 60 分。時間を分になおして，分をたす。\n${N(`${z.h}\\times 60+${z.m}=${z.h * 60}+${z.m}=${t}`)}　${t} 分`, sp: 4, pts: 2 }; };
      const pracB = (z) => ({ q: `${N(z.t)} 分 ＝ ${N('\\ana')} 時間 ${N('\\ana')} 分`, a: seq(z.h, z.m),
        e: `【考え方】分を 60 でわる。商が時間，あまりが分。\n${N(`${z.t}\\div 60=${z.h}`)} あまり ${N(z.m)}　${z.h} 時間 ${z.m} 分`, sp: 4, pts: 2 });
      const pracC = (z) => ({ q: `${N(z.x)} 時間 ＝ ${N('\\ana')} 分`, a: seq(z.t),
        e: `【考え方】1 時間 ＝ 60 分だから，時間に 60 をかける。\n${N(`${z.x}\\times 60=${z.t}`)}　${z.t} 分`, sp: 4, pts: 2 });
      const pracD = (z) => ({ q: `${N(z.t)} 分 ＝ ${N('\\ana')} 時間`, a: seq(z.x),
        e: `【考え方】分を 60 でわると，時間になる。\n${N(`${z.t}\\div 60=${z.x}`)}　${z.x} 時間`, sp: 4, pts: 2 });
      const set = tryUntil(() => ({ fa: mkA(), fb: mkB(), pa: mkA(), pb: mkB(), pc: mkC(), pd: mkC() }),
        (s) => new Set([s.fa, s.pa].map((z) => z.h + '/' + z.m)).size === 2 && s.fa.h * 60 + s.fa.m !== 200 && s.fb.t !== 130 && s.pb.t !== 130 && s.fb.t !== 90 && s.pb.t !== 90 && s.fb.t !== s.pb.t
          && s.pa.h * 60 + s.pa.m !== s.fb.t && s.pa.h * 60 + s.pa.m !== s.pb.t && s.fa.h * 60 + s.fa.m !== s.fb.t && s.fa.h * 60 + s.fa.m !== s.pb.t
          && s.pc.x !== s.pd.x);
      chkEq(F(set.fb.t, 60), F(set.fb.h * 60 + set.fb.m, 60), 'jikan');
      return {
        instr: head('時間の単位をなおしましょう。', '1 時間 ＝ 60 分。時間を分になおすときは 60 をかける。分を時間になおすときは 60 でわる（あまりが分）。小数の時間も，60 をかけると分，60 でわると時間になる。', '$2$ 時間 $15$ 分 ＝ $2\\times 60+15=135$ 分　　$130$ 分 ＝ $130\\div 60=2$ あまり $10$ ＝ $2$ 時間 $10$ 分\n$1.5$ 時間 ＝ $1.5\\times 60=90$ 分　　$90$ 分 ＝ $90\\div 60=1.5$ 時間'),
        grid: 2,
        items: [fillA(set.fa), fillB(set.fb), pracA(set.pa), pracB(set.pb), pracC(set.pc), pracD(set.pd)],
      };
    } });

  /* ---- ステップ：時速・分速・秒速の変換 ---- */
  T({ id: 'fuku_hayasa_henkan', unit: U, sub: SUB, level: 1, kind: 'block', name: '時速・分速・秒速の変換', kw: KW + '時速 分速 秒速 変換 単位 km m',
    gen(r) {
      /* 時速 k km → 分速 50k/3 m（k は 3 の倍数） */
      const mkH = () => { const k = r.pick([3, 6, 9, 12, 15, 21, 24, 30, 36]); return { k, m: k * 1000, v: (k * 1000) / 60 }; };
      /* 分速 m → 時速 3m/50 km（m は 50 の倍数） */
      const mkM = () => { const v = r.pick([50, 100, 150, 250, 300, 350, 400, 450, 500]); return { v, m: v * 60, k: (v * 60) / 1000 }; };
      const mkS = () => { const s = r.int(2, 9); return { s, v: s * 60 }; };
      const fillH = (z) => ({ q: `時速 ${N(z.k)} km ＝ 時速 ${N('\\ana')} m ＝ 分速 ${N('\\ana')} m`, a: seq(z.m, z.v),
        e: `【考え方】1 km ＝ 1000 m だから，まず時速を m にする。1 時間 ＝ 60 分だから，60 でわると 1 分間に進む道のり（分速）になる。\n時速 ${N(z.k)} km ＝ 時速 ${N(`${z.k}\\times 1000=${z.m}`)} m　${N(`${z.m}\\div 60=${z.v}`)}　分速 ${N(z.v)} m`, sp: 3, pts: 3 });
      const fillM = (z) => ({ q: `分速 ${N(z.v)} m ＝ 時速 ${N('\\ana')} m ＝ 時速 ${N('\\ana')} km`, a: seq(z.m, z.k),
        e: `【考え方】1 時間 ＝ 60 分だから，分速に 60 をかけると 1 時間に進む道のり（m）になる。1000 m ＝ 1 km だから，1000 でわって km にする。\n分速 ${N(z.v)} m ＝ 時速 ${N(`${z.v}\\times 60=${z.m}`)} m　${N(`${z.m}\\div 1000=${z.k}`)}　時速 ${N(z.k)} km`, sp: 3, pts: 3 });
      const pracH = (z) => ({ q: `時速 ${N(z.k)} km ＝ 分速 ${N('\\ana')} m`, a: seq(z.v),
        e: `【考え方】km を m にして（×1000），60 でわる。\n時速 ${N(z.k)} km ＝ 時速 ${N(z.m)} m　${N(`${z.m}\\div 60=${z.v}`)}　分速 ${N(z.v)} m`, sp: 4, pts: 2 });
      const pracM = (z) => ({ q: `分速 ${N(z.v)} m ＝ 時速 ${N('\\ana')} km`, a: seq(z.k),
        e: `【考え方】60 をかけて時速（m）にして，1000 でわって km にする。\n分速 ${N(z.v)} m ＝ 時速 ${N(`${z.v}\\times 60=${z.m}`)} m　${N(`${z.m}\\div 1000=${z.k}`)}　時速 ${N(z.k)} km`, sp: 4, pts: 2 });
      const pracS = (z) => ({ q: `秒速 ${N(z.s)} m ＝ 分速 ${N('\\ana')} m`, a: seq(z.v),
        e: `【考え方】1 分 ＝ 60 秒だから，秒速に 60 をかけると分速になる。\n${N(`${z.s}\\times 60=${z.v}`)}　分速 ${N(z.v)} m`, sp: 4, pts: 2 });
      const set = tryUntil(() => ({ fh: mkH(), fm: mkM(), p1: mkH(), p2: mkH(), p3: mkM(), ps: mkS() }),
        (s) => new Set([s.fh.k, s.p1.k, s.p2.k]).size === 3 && s.fh.k !== 18 && s.p1.k !== 18 && s.p2.k !== 18
          && s.fm.v !== 200 && s.p3.v !== 200 && s.fm.v !== s.p3.v && s.ps.s !== 4);
      [set.fh, set.p1, set.p2].forEach((z) => chkEq(F(z.k * 1000, 60), F(z.v, 1), 'henkan H'));
      [set.fm, set.p3].forEach((z) => chkEq(F(z.v * 60, 1000), F(z.k, 1), 'henkan M'));
      return {
        instr: head('速さの単位をなおしましょう。', '1 時間 ＝ 60 分，1 分 ＝ 60 秒，1 km ＝ 1000 m。時速を分速にするときは 60 でわる。分速を時速にするときは 60 をかける。秒速を分速にするときは 60 をかける。',
          '時速 $18$ km ＝ 時速 $18000$ m ＝ 分速 $18000\\div 60=300$ m\n分速 $200$ m ＝ 時速 $200\\times 60=12000$ m ＝ 時速 $12$ km　　秒速 $4$ m ＝ 分速 $240$ m'),
        grid: 2,
        items: [fillH(set.fh), fillM(set.fm), pracH(set.p1), pracH(set.p2), pracM(set.p3), pracS(set.ps)],
      };
    } });

  /* ---- ステップ：長さ・重さ・かさの単位 ---- */
  T({ id: 'fuku_hayasa_tani', unit: U, sub: SUB, level: 1, kind: 'block', name: '長さ・重さ・かさの単位', kw: KW + '長さ 重さ かさ km m cm kg g L mL 単位',
    gen(r) {
      const FAM = [['km', 'm', 1000], ['m', 'cm', 100], ['kg', 'g', 1000], ['L', 'mL', 1000]];
      const BIG_UP = [2, 3, 4, 5, 6, 7, 8, 9], BIG_DN = [2, 3, 4, 5, 6, 7, 8, 9, 1.5, 2.5, 3.5, 4.5];
      const mkUp = (f) => { const b = r.pick(BIG_UP); return { f, dir: 'up', b, s: b * f[2] }; };
      const mkDn = (f) => { const b = r.pick(BIG_DN); return { f, dir: 'dn', b, s: Math.round(b * f[2]) }; };
      const fillUp = (z) => ({ q: `${N(z.b)} ${z.f[0]} ＝ ${N(`${z.b}\\times ${z.f[2]}=\\ana`)} ${z.f[1]}`, a: seq(z.s),
        e: `【考え方】1 ${z.f[0]} ＝ ${z.f[2]} ${z.f[1]}。大きい単位から小さい単位になおすときは，${z.f[2]} をかける。\n${N(`${z.b}\\times ${z.f[2]}=${z.s}`)}　${z.s} ${z.f[1]}`, sp: 3, pts: 3 });
      const fillDn = (z) => ({ q: `${N(z.s)} ${z.f[1]} ＝ ${N(`${z.s}\\div ${z.f[2]}=\\ana`)} ${z.f[0]}`, a: seq(z.b),
        e: `【考え方】1 ${z.f[0]} ＝ ${z.f[2]} ${z.f[1]}。小さい単位から大きい単位になおすときは，${z.f[2]} でわる。\n${N(`${z.s}\\div ${z.f[2]}=${z.b}`)}　${z.b} ${z.f[0]}`, sp: 3, pts: 3 });
      const pracUp = (z) => ({ q: `${N(z.b)} ${z.f[0]} ＝ ${N('\\ana')} ${z.f[1]}`, a: seq(z.s),
        e: `【考え方】1 ${z.f[0]} ＝ ${z.f[2]} ${z.f[1]}。小さい単位にするので，${z.f[2]} をかける。\n${N(`${z.b}\\times ${z.f[2]}=${z.s}`)}　${z.s} ${z.f[1]}`, sp: 4, pts: 2 });
      const pracDn = (z) => ({ q: `${N(z.s)} ${z.f[1]} ＝ ${N('\\ana')} ${z.f[0]}`, a: seq(z.b),
        e: `【考え方】1 ${z.f[0]} ＝ ${z.f[2]} ${z.f[1]}。大きい単位にするので，${z.f[2]} でわる。\n${N(`${z.s}\\div ${z.f[2]}=${z.b}`)}　${z.b} ${z.f[0]}`, sp: 4, pts: 2 });
      const set = tryUntil(() => { const f = r.shuffle(FAM); return { fu: mkUp(f[0]), fd: mkDn(f[1]), p1: mkUp(f[2]), p2: mkDn(f[3]), p3: mkUp(f[1]), p4: mkDn(f[0]) }; },
        (s) => new Set([s.fu, s.fd, s.p1, s.p2, s.p3, s.p4].map((z) => z.f[0] + z.dir + z.b)).size === 6
          && ![s.fu, s.fd, s.p1, s.p2, s.p3, s.p4].some((z) => (z.f[0] === 'm' && z.dir === 'up' && z.b === 3) || (z.f[0] === 'kg' && z.dir === 'dn' && z.b === 2)));
      [set.fu, set.fd, set.p1, set.p2, set.p3, set.p4].forEach((z) => chkEq(F(Math.round(z.b * 2), 2).mul(z.f[2]), F(z.s, 1), 'tani'));
      return {
        instr: head('単位をなおしましょう。', '1 km ＝ 1000 m，1 m ＝ 100 cm，1 kg ＝ 1000 g，1 L ＝ 1000 mL。大きい単位から小さい単位へはかけ算，小さい単位から大きい単位へはわり算。', '$3$ m ＝ $3\\times 100=300$ cm　　$2000$ g ＝ $2000\\div 1000=2$ kg'),
        grid: 2,
        items: [fillUp(set.fu), fillDn(set.fd), pracUp(set.p1), pracDn(set.p2), pracUp(set.p3), pracDn(set.p4)],
      };
    } });

  /* ---- ステップ：面積・体積の単位 ---- */
  T({ id: 'fuku_hayasa_menseki', unit: U, sub: SUB, level: 1, kind: 'block', name: '面積・体積の単位', kw: KW + '面積 体積 m² cm² cm³ L mL 単位',
    gen(r) {
      const n = () => r.int(2, 9);
      const mkArea = (dir) => { const b = n(); return { b, s: b * 10000, dir }; };
      const mkVol = (dir) => { const b = n(); return { b, s: b * 1000, dir }; };
      const fillA = (z) => ({ q: `${N(z.b)} m² ＝ ${N(`${z.b}\\times 10000=\\ana`)} cm²`, a: seq(z.s),
        e: `【考え方】1 m ＝ 100 cm なので，1 m² ＝ ${N('100\\times 100=10000')} cm²。m² から cm² へは 10000 をかける。\n${N(`${z.b}\\times 10000=${z.s}`)}　${z.s} cm²`, sp: 3, pts: 3 });
      const fillV = (z) => ({ q: `${N(z.s)} cm³ ＝ ${N(`${z.s}\\div 1000=\\ana`)} L`, a: seq(z.b),
        e: `【考え方】1 L ＝ 1000 cm³。cm³ から L へは 1000 でわる。\n${N(`${z.s}\\div 1000=${z.b}`)}　${z.b} L`, sp: 3, pts: 3 });
      const pAreaDn = (z) => ({ q: `${N(z.s)} cm² ＝ ${N('\\ana')} m²`, a: seq(z.b),
        e: `【考え方】1 m² ＝ 10000 cm²。cm² から m² へは 10000 でわる。\n${N(`${z.s}\\div 10000=${z.b}`)}　${z.b} m²`, sp: 4, pts: 2 });
      const pAreaUp = (z) => ({ q: `${N(z.b)} m² ＝ ${N('\\ana')} cm²`, a: seq(z.s),
        e: `【考え方】1 m² ＝ 10000 cm²。m² から cm² へは 10000 をかける。\n${N(`${z.b}\\times 10000=${z.s}`)}　${z.s} cm²`, sp: 4, pts: 2 });
      const pVolUp = (z) => ({ q: `${N(z.b)} L ＝ ${N('\\ana')} cm³`, a: seq(z.s),
        e: `【考え方】1 L ＝ 1000 cm³。L から cm³ へは 1000 をかける。\n${N(`${z.b}\\times 1000=${z.s}`)}　${z.s} cm³`, sp: 4, pts: 2 });
      const pVolDn = (z) => ({ q: `${N(z.s)} cm³ ＝ ${N('\\ana')} L`, a: seq(z.b),
        e: `【考え方】1 L ＝ 1000 cm³。cm³ から L へは 1000 でわる。\n${N(`${z.s}\\div 1000=${z.b}`)}　${z.b} L`, sp: 4, pts: 2 });
      const pMl = (z) => ({ q: `${N(z.s)} mL ＝ ${N('\\ana')} cm³`, a: seq(z.s),
        e: `【考え方】1 mL ＝ 1 cm³。mL と cm³ は同じ大きさ。\n${N(z.s)} mL ＝ ${N(z.s)} cm³`, sp: 4, pts: 2 });
      const set = tryUntil(() => ({ fa: mkArea('up'), fv: mkVol('dn'), p1: mkArea('dn'), p2: mkVol('up'), p3: mkArea('up'), p4: mkVol('dn'), ml: { s: r.pick([100, 200, 250, 300, 350, 400, 500, 600, 750, 800]) } }),
        (s) => s.fa.b !== 4 && s.fv.b !== 3 && s.fa.b !== s.p3.b && s.fv.b !== s.p4.b && s.p1.b !== s.fa.b && s.p1.b !== s.p3.b && s.p2.b !== s.fv.b && s.p2.b !== s.p4.b && s.p3.b !== 4 && s.p4.b !== 3);
      chkEq(set.fa.b * 100 * 100, set.fa.s, 'menseki');
      return {
        instr: head('面積・体積の単位をなおしましょう。', '1 m² ＝ 10000 cm²（1 m ＝ 100 cm なので $100\\times 100$）。1 L ＝ 1000 cm³。1 mL ＝ 1 cm³。', '$4$ m² ＝ $4\\times 10000=40000$ cm²　　$3000$ cm³ ＝ $3000\\div 1000=3$ L'),
        grid: 2,
        items: [fillA(set.fa), fillV(set.fv), pAreaDn(set.p1), pVolUp(set.p2), pAreaUp(set.p3), pVolDn(set.p4), pMl(set.ml)],
      };
    } });

  /* ---- ステップ：平均 ---- */
  T({ id: 'fuku_hayasa_heikin', unit: U, sub: SUB, level: 1, kind: 'block', name: '平均を求める（平均＝合計÷個数）', kw: KW + '平均 合計 個数 わり算',
    gen(r) {
      /* 文脈：[文の前半，単位，答えのたずね方，数の範囲] */
      const CTX = [
        { f: (n, xs) => `${n} 回のテストの点数は，${xs}でした。平均点は何点ですか。`, u: '点', lo: 60, hi: 100 },
        { f: (n, xs) => `${n} 日間の読書時間は，${xs}でした。1 日の平均は何分ですか。`, u: '分', lo: 15, hi: 50 },
        { f: (n, xs) => `みかん ${n} 個の重さは，${xs}でした。1 個の平均は何 g ですか。`, u: 'g', lo: 80, hi: 140 },
        { f: (n, xs) => `${n} 人の身長は，${xs}でした。平均の身長は何 cm ですか。`, u: 'cm', lo: 140, hi: 165 },
      ];
      const mk = (n, ci) => { const c = CTX[ci];
        return tryUntil(() => { const xs = Array.from({ length: n }, () => r.int(c.lo, c.hi)); return { n, c, xs, sum: xs.reduce((p, q) => p + q, 0) }; },
          (z) => z.sum % n === 0 && new Set(z.xs).size === n); };
      const list = (z) => z.xs.map((x) => `${N(x)} ${z.c.u}`).join('，');
      const sumTx = (z) => z.xs.join('+');
      const prob = (z) => z.c.f(z.n, list(z));
      const line = (z) => `${N(`(${sumTx(z)})\\div ${z.n}=${z.sum}\\div ${z.n}=${z.sum / z.n}`)}　${z.sum / z.n} ${z.c.u}`;
      const why = (z) => `平均 ＝ 合計 ÷ 個数。合計を ${z.n} でわる。`;
      const fill3 = (z) => ({ q: `${prob(z)}\n式：${N(`(${sumTx(z)})\\div 3=\\ana\\div 3=\\ana`)}`, a: seq(z.sum, z.sum / 3), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 3 });
      const fill4 = (z) => ({ q: `${prob(z)}\n式：${N(`(${sumTx(z)})\\div\\ana=\\ana\\div 4=\\ana`)}`, a: seq(4, z.sum, z.sum / 4), e: `【考え方】${why(z)}数の個数は ${z.n} 個。\n${line(z)}`, sp: 3, pts: 3 });
      const prac = (z) => ({ q: `${prob(z)}\n式と答え：`, a: line(z), e: `【考え方】${why(z)}\n${line(z)}`, sp: 3, pts: 2 });
      const cis = r.shuffle([0, 1, 2, 3]);
      const set = tryUntil(() => ({ f3: mk(3, cis[0]), f4: mk(4, cis[1]), p1: mk(4, cis[2]), p2: mk(5, cis[3]) }),
        (s) => s.f3.sum / 3 !== s.p1.sum / 4);
      [set.f3, set.f4, set.p1, set.p2].forEach((z) => chkEq(F(z.sum, z.n), F(z.xs.reduce((p, q) => p + q, 0), z.n), 'heikin'));
      return {
        instr: head('平均を求めましょう。', '平均 ＝ 合計 ÷ 個数。まず全部をたして合計を出し，数の個数でわる。', '$3$ 回のテストの点数は $70$ 点，$80$ 点，$90$ 点　$(70+80+90)\\div 3=240\\div 3=80$　$80$ 点'),
        grid: 1,
        items: [fill3(set.f3), fill4(set.f4), prac(set.p1), prac(set.p2)],
      };
    } });
})();
