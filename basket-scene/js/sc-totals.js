/* バスケ シーン — 📊 これまでの分析とプリント（ホームから）
   考え方：ためた試合を「だれに・何のために」で 1枚の紙（A4）にする。見る・画像で送る・印刷する が、同じ紙。
     🧭 チームのふり返り（コーチ用）：勝敗・得失点・成功率・ピリオド・シュートの場所・守り方 → よい所と「次の練習で」。2枚目に 選手の表
     🙋 選手に渡す（1人 1枚）：その子の数・試合ごとの流れ・のびた所・次のめあて。ほかの選手との順位は 出さない
     👪 保護者へのおたより：試合の結果と、チームの よかった所。失敗の数・選手ごとの数は 出さない。名前は、はじめは出さない
   数え方は js/lib/agg.js（もとの「バスケ タップ記録」の 📊 これまでの集計と同じ）。この端末の試合だけを使い、どこにも送らない

   ■ この端末に残すもの：bscene:sheets = { words: { 'チーム|team' | 'チーム|parents' | 'チーム|#7': 'ひとこと' }, last: { goal, recent } }
   ■ SC.totals.core（DOM なし。tests/unit-totals.cjs）：entries, periodRows, defRows, halves, playerGames, grown, nextGoal, teamNotes, playerNotes, parentNotes
     SC.totals：{ open(), close(), isOpen(), pages() } */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const A = BT.agg;
  if (!A) return;
  const r1 = (v) => Math.round(v * 10) / 10;
  const pct = A.fmtPct, avg = A.fmtAvg;
  const sum = (list, f) => list.reduce((s, x) => s + (f(x) || 0), 0);

  /* ---------- 計算 ---------- */
  /* ある選手の、試合ごとの数（古い順）：[{ id, date, opp, s, sh（外れも記録した試合だけ。なければ null） }] */
  function playerGames(used, no) {
    return used.map(({ game, side }) => {
      const st = BT.stats(game)[side], row = st.rows.find((r) => String(r.no) === String(no));
      if (!row || BT.isEmpty(row.s)) return null;
      const s = A.withTo(row.s);
      return { id: game.id, when: A.when(game), date: game.date || '', opp: BT.teamName(game, 1 - side), s, sh: BT.hasMisses(game) ? s : null };
    }).filter(Boolean).sort((a, b) => a.when - b.when);
  }
  /* 前半と後半に分ける（4試合以上のとき。古いほう・新しいほう） */
  function halves(list) { if (list.length < 4) return null; const k = Math.floor(list.length / 2); return [list.slice(0, k), list.slice(list.length - k)]; }
  const COUNTS = [['pts', '得点', '点'], ['reb', 'リバウンド', '本'], ['ast', 'アシスト', '本'], ['stl', 'スティール', '本']];
  const RATES = [['fg', 'シュート成功率', (s) => s.fg2m + s.fg3m, (s) => s.fg2a + s.fg3a, 8], ['ft', 'フリースロー成功率', (s) => s.ftm, (s) => s.fta, 6]];
  /* のびた所（前半の試合 → 後半の試合）。list：[{ s, sh }] → [{ k, label, from, to, text }]（のびの大きい順） */
  function grown(list) {
    const h2 = halves(list), out = [];
    if (!h2) return out;
    const [a, b] = h2;
    COUNTS.forEach(([k, label, unit]) => {
      const x = sum(a, (g) => g.s[k]) / a.length, y = sum(b, (g) => g.s[k]) / b.length;
      if (y - x >= 0.5 && y >= x * 1.15) out.push({ k, label, from: r1(x), to: r1(y), up: (y - x) / Math.max(1, x), text: `${label}が ふえた（1試合 ${avg(x)}${unit} → ${avg(y)}${unit}）` });
    });
    RATES.forEach(([k, label, m, n, min]) => {
      const f = (l) => l.filter((g) => g.sh), na = sum(f(a), (g) => n(g.sh)), nb = sum(f(b), (g) => n(g.sh));
      if (na < min || nb < min) return;
      const x = sum(f(a), (g) => m(g.sh)) / na, y = sum(f(b), (g) => m(g.sh)) / nb;
      if (y - x >= 0.05) out.push({ k, label, from: x, to: y, up: (y - x) * 4, text: `${label}が 上がった（${pct(x)} → ${pct(y)}）` });
    });
    const x = sum(a, (g) => g.s.to) / a.length, y = sum(b, (g) => g.s.to) / b.length;
    if (x - y >= 0.5 && y <= x * 0.85) out.push({ k: 'to', label: 'ターンオーバー', from: r1(x), to: r1(y), up: (x - y) / Math.max(1, x), text: `ボールを失うことが へった（1試合 ${avg(x)}回 → ${avg(y)}回）` });
    return out.sort((p, q) => q.up - p.up);
  }
  /* 守り方ごと（印のある試合を合わせて）：[{ d, secs, lost, perMin }]（1分あたりの失点の 少ない順） */
  function defRows(used) {
    const D = SC.def && SC.def.core, by = {};
    if (!D) return [];
    used.forEach(({ game, side }) => {
      if (side !== 0 || !D.has(game)) return;
      const end = Math.max((game.parts || []).reduce((s, p) => s + (p.duration || 0), 0), (game.events || []).reduce((m, e) => Math.max(m, e.t), 0));
      D.table(game, end, {}).rows.forEach((r) => { if (r.d == null) return; const x = by[r.d] = by[r.d] || { d: r.d, secs: 0, lost: 0 }; x.secs += r.secs; x.lost += r.lost; });
    });
    return Object.values(by).filter((r) => r.secs >= 120).map((r) => Object.assign(r, { perMin: r1(r.lost / (r.secs / 60)) })).sort((a, b) => a.perMin - b.perMin);
  }
  const periodRows = (R) => (R.periods.n ? R.periods.rows.filter((p) => p.n).map((p) => ({ label: p.label, n: p.n, pf: p.pf / p.n, pa: p.pa / p.n, diff: (p.pf - p.pa) / p.n })) : []);

  /* チーム（コーチ用）：よい所・次の練習で（数からの目安。それぞれ 3つまで） */
  function teamNotes(R, S, D) {
    const good = [], next = [];
    if (!R.n) return { good, next };
    const per = periodRows(R), n = R.n;
    per.slice().sort((a, b) => b.diff - a.diff).slice(0, 1).forEach((p) => { if (p.diff >= 1 && per.length > 1) good.push({ w: p.diff, text: `${p.label} に強い（平均 ${A.fmtDiff(p.diff)}）` }); });
    per.slice().sort((a, b) => a.diff - b.diff).slice(0, 1).forEach((p) => { if (p.diff <= -1 && per.length > 1) next.push({ w: 3 - p.diff, text: `${p.label} で はなされやすい（平均 ${A.fmtDiff(p.diff)}）`, idea: `${p.label} の入りの約束を 1つだけ決めて、5分のゲーム形式で` }); });
    if (S && S.best && S.best.made / S.best.att >= 0.4) good.push({ w: 4, text: `${S.best.label} が よく入る（${S.best.made}/${S.best.att}・${pct(S.best.made / S.best.att)}）` });
    if (S && S.worst && S.worst.made / S.worst.att < 0.35) next.push({ w: 3.5, text: `${S.worst.label} が 入りにくい（${S.worst.made}/${S.worst.att}・${pct(S.worst.made / S.worst.att)}）`, idea: 'その場所から 1人 20本。打つ前の 足の向きを そろえる' });
    const gs = R.games.slice().reverse().map((g) => ({ s: g.s, sh: g.sh, pa: g.pa }));
    grown(gs).slice(0, 2).forEach((g) => good.push({ w: 3 + g.up, text: g.text }));
    const hv = halves(gs);
    if (hv) { const [a, b] = hv.map((l) => sum(l, (g) => g.pa) / l.length); if (a - b >= 3) good.push({ w: 5, text: `失点が へった（1試合 ${avg(a)} → ${avg(b)}）` }); else if (b - a >= 5) next.push({ w: 4, text: `失点が ふえている（1試合 ${avg(a)} → ${avg(b)}）`, idea: '戻りの約束（だれが ボールを止めるか）を、3対2 から' }); }
    const to = R.us.to / n;
    if (R.us.to && to >= 8) next.push({ w: 3 + to / 10, text: `ボールを失うことが 多い（1試合 ${avg(to)}回）`, idea: 'もらう前の動き出しと パスフェイク。3対3 を「パス 5本 つないでから」で' });
    const sh = R.usSh;
    if (sh.fta >= 10) { const v = sh.ftm / sh.fta; if (v < 0.55) next.push({ w: 3.2, text: `フリースロー（${sh.ftm}/${sh.fta}・${pct(v)}）`, idea: '練習の はじめと終わりに 1人 5本ずつ。つかれた時の 1本を大切に' }); else if (v >= 0.7) good.push({ w: 3, text: `フリースローが よく入る（${pct(v)}）` }); }
    if (R.op.oreb / n >= 5) next.push({ w: 3.4, text: `相手に オフェンスリバウンドを取られる（1試合 ${avg(R.op.oreb / n)}本）`, idea: 'シュートのあと、まず相手に体を当てる（ボックスアウト 3対3）' });
    if (D && D.length > 1 && D[D.length - 1].perMin - D[0].perMin >= 0.5) good.push({ w: 3.6, text: `守り方は「${D[0].d}」のとき 失点が少ない（1分 ${D[0].perMin.toFixed(1)}点。「${D[D.length - 1].d}」は ${D[D.length - 1].perMin.toFixed(1)}点）` });
    if (!good.length) good.push({ w: 0, text: R.w ? `${R.n}試合で ${R.w}勝` : `${R.n}試合を 記録して ふり返れている` });
    const top = (l) => l.sort((a, b) => b.w - a.w).slice(0, 3).map(({ text, idea }) => (idea ? { text, idea } : { text }));
    return { good: top(good), next: top(next) };
  }
  /* 選手に渡す紙：よい所（のびた所が先。なければ、いちばん チームを助けたこと）と、次のめあて 1つ。順位・ほかの選手との くらべは 出さない */
  function playerNotes(p, list, R) {
    const good = grown(list).slice(0, 3).map((g) => g.text);
    if (good.length < 2) {
      const share = COUNTS.concat([['blk', 'ブロック', '本']]).map(([k, label, unit]) => ({ k, label, unit, v: p.s[k] || 0, s: R.us[k] ? (p.s[k] || 0) / R.us[k] : 0 })).filter((x) => x.v > 0).sort((a, b) => b.s - a.s);
      share.slice(0, 2 - good.length).forEach((x) => good.push(`${x.label} ${x.v}${x.unit}で チームを 助けた`));
    }
    if (!good.length) good.push(`${p.games}試合に 出て、がんばった`);
    return { good, next: nextGoal(p, list), half: grown(list).length ? halves(list)[1].length : 0 };
  }
  /* 新しいほうの試合の数から（もう できるようになった所を、めあてにしない） */
  function nextGoal(p, list) {
    const l = list && halves(list) ? halves(list)[1] : list && list.length ? list : [{ s: p.s, sh: p.sh }], g = list && list.length ? l.length : Math.max(1, p.games);
    const s = {}, v = {};
    ['fg2m', 'fg2a', 'fg3m', 'fg3a', 'ftm', 'fta'].forEach((k) => { s[k] = sum(l.filter((x) => x.sh), (x) => x.sh[k]); });
    ['to', 'ast', 'reb'].forEach((k) => { v[k] = sum(l, (x) => x.s[k]) / g; });
    const rt = A.rates(s), three = s.fg2a + s.fg3a;
    if (v.to >= 2.5) return { text: 'ボールを もらう前に、まわりを 見よう', why: `ボールを失ったのは 1試合 ${avg(v.to)}回` };
    if (s.fta >= 6 && rt.ft < 0.5) return { text: 'フリースローを、毎日 10本', why: `いま ${s.ftm}/${s.fta}` };
    if (three >= 10 && rt.fg < 0.35) return { text: 'ゴールに 近い所から、シュートの形を そろえよう', why: `いま ${s.fg2m + s.fg3m}/${three}` };
    if (v.ast < 1) return { text: '1試合に 1本、味方を生かすパスを', why: '' };
    if (v.reb < 2) return { text: 'シュートが上がったら、ゴールの近くへ 走ろう', why: '' };
    return { text: 'いまの よさを、もっと。声でも チームを ひっぱろう', why: '' };
  }
  /* 保護者へのおたより：よかった所だけ（チームとして）。失敗・守りの弱い所・選手ごとの数は 出さない */
  function parentNotes(R) {
    const gs = R.games.slice().reverse().map((g) => ({ s: g.s, sh: g.sh, pa: g.pa })), out = grown(gs).filter((g) => g.k !== 'to').slice(0, 2).map((g) => g.text);
    const scorers = R.players.filter((p) => p.s.pts > 0).length;
    if (scorers >= 3) out.push(`${scorers}人が 得点を決めました`);
    if (R.us.ast) out.push(`味方を生かすパス（アシスト）が ${R.us.ast}本`);
    if (R.us.stl) out.push(`相手のボールを うばったプレー（スティール）が ${R.us.stl}本`);
    if (!out.length) out.push(`${R.n}試合を、最後まで 走りきりました`);
    return out.slice(0, 4);
  }
  const entries = (games, key, opt) => A.pick(A.gamesFor(A.eligible(games).filter((g) => !g.practice), key), opt);
  SC.totals = { core: { entries, periodRows, defRows, halves, playerGames, grown, nextGoal, teamNotes, playerNotes, parentNotes } };
  if (typeof document === 'undefined' || !SC.app) return;

  /* ================= 紙（A4 たて。canvas に描く） ================= */
  const W = 1240, H = 1754, M = 76, IN = W - M * 2;
  const INK = '#0f172a', MUTED = '#475569', LINE = '#d6dce6', SOFT = '#f1f5f9', BLUE = '#2563eb', ORANGE = '#ea580c', GRID = '#e5e9f0';
  function paper(color) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    const F = getComputedStyle(document.body).fontFamily || 'sans-serif';
    const P = { c, x, y: 0 };
    P.font = (px, b) => { x.font = `${b ? 800 : 500} ${px}px ${F}`; };
    P.w = (t, px, b) => { P.font(px, b); return x.measureText(String(t)).width; };
    P.text = (t, X, Y, px, o) => { const q = o || {}; let s = String(t); P.font(px, q.b); if (q.max) { while (s.length > 1 && x.measureText(s).width > q.max) s = s.slice(0, -2) + '…'; } x.fillStyle = q.c || INK; x.textAlign = q.a || 'left'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
    P.rect = (X, Y, w, hh, col, r) => { x.fillStyle = col; x.beginPath(); if (r && x.roundRect) x.roundRect(X, Y, w, hh, r); else x.rect(X, Y, w, hh); x.fill(); };
    /* 折り返して書く → 次の y */
    P.wrap = (t, X, Y, px, max, o) => { P.font(px, o && o.b); const ls = []; String(t).split('\n').forEach((line) => { let cur = ''; Array.from(line).forEach((ch) => { if (cur && x.measureText(cur + ch).width > max) { ls.push(cur); cur = ch.trim(); } else cur += ch; }); ls.push(cur); }); const n = (o && o.lines) || 99; if (ls.length > n) ls[n - 1] = ls[n - 1].slice(0, -1) + '…'; ls.slice(0, n).forEach((l, i) => P.text(l, X, Y + px * 0.75 + i * px * 1.5, px, o)); return Y + Math.min(n, ls.length) * px * 1.5; };
    P.h = (t, Y) => { P.rect(M, Y + 6, 8, 30, color, 3); P.text(t, M + 22, Y + 21, 28, { b: true }); return Y + 52; };
    P.rect(0, 0, W, H, '#fff'); P.rect(0, 0, W, 16, color);
    return P;
  }
  const md = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${+m[2]}/${+m[3]}` : d || ''; };
  const span = (R) => { const a = R.games[R.games.length - 1], b = R.games[0]; return a && b ? (a.date === b.date ? md(a.date) : `${md(a.date)} 〜 ${md(b.date)}`) : ''; };
  function title(P, big, sub, right) {
    P.text(big, M, 78, 46, { b: true, max: IN - 330 }); P.text(sub, M, 128, 24, { c: MUTED, max: IN - 20 });
    if (right) P.text(right, W - M, 78, 24, { c: MUTED, a: 'right' });
    P.rect(M, 156, IN, 2, LINE);
    return 176;
  }
  const foot = (P, note) => { P.text(note, M, H - 44, 18, { c: MUTED, max: IN - 180 }); P.text(SC.APP || 'バスケ シーン', W - M, H - 44, 18, { b: true, c: '#94a3b8', a: 'right' }); };
  function tiles(P, y, list, per) {
    const n = per || list.length, g = 14, w = (IN - g * (n - 1)) / n, hh = 118;
    list.forEach((t, i) => { const X = M + (i % n) * (w + g), Y = y + Math.floor(i / n) * (hh + g); P.rect(X, Y, w, hh, SOFT, 14); P.text(t[0], X + 16, Y + 24, 20, { b: true, c: MUTED, max: w - 26 }); P.text(t[1], X + 16, Y + 64, P.w(t[1], 42, true) > w - 28 ? 30 : 42, { b: true, max: w - 26 }); if (t[2]) P.text(t[2], X + 16, Y + 99, 18, { c: MUTED, max: w - 26 }); });
    return y + Math.ceil(list.length / n) * (hh + g) + 10;
  }
  /* 折れ線（試合の古い順）。series：[{ name, color, v: [数 | null] }]。軸は 1つ。線の名前は 右のはしに */
  function lineChart(P, y, hh, labels, series) {
    const x = P.x, L = M + 50, Rr = W - M - (series.length > 1 ? 92 : 24), T = y + 26, B = y + hh - 34, n = labels.length;
    const all = [].concat(...series.map((s) => s.v)).filter((v) => v != null), top = Math.max(4, ...all), step = [1, 2, 5, 10, 20, 25, 50].find((s) => top / s <= 4.5) || 100, mx = Math.ceil(top / step) * step;
    const X = (i) => (n === 1 ? (L + Rr) / 2 : L + 14 + i * (Rr - L - 28) / (n - 1)), Y = (v) => B - (v / mx) * (B - T);
    for (let v = 0; v <= mx; v += step) { P.rect(L, Y(v) - (v ? 0.75 : 1), Rr - L, v ? 1.5 : 2, v ? GRID : '#94a3b8'); P.text(v, L - 12, Y(v), 18, { c: MUTED, a: 'right' }); }
    const every = Math.ceil(n / 12);
    labels.forEach((l, i) => { if ((n - 1 - i) % every === 0) P.text(l, X(i), B + 20, 18, { c: MUTED, a: 'center' }); });
    series.forEach((s) => {
      x.strokeStyle = s.color; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath();
      let on = false;
      s.v.forEach((v, i) => { if (v == null) { on = false; return; } if (on) x.lineTo(X(i), Y(v)); else x.moveTo(X(i), Y(v)); on = true; });
      x.stroke();
      s.v.forEach((v, i) => { if (v == null) return; x.beginPath(); x.arc(X(i), Y(v), 8, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(X(i), Y(v), 6, 0, 7); x.fillStyle = s.color; x.fill(); });
    });
    // さいごの数と、線の名前（近いときは ずらす）
    const ends = series.map((s) => { const i = s.v.length - 1; return { s, v: s.v[i], y: s.v[i] == null ? null : Y(s.v[i]) }; }).filter((e) => e.y != null).sort((a, b) => a.y - b.y);
    if (ends.length > 1 && ends[1].y - ends[0].y < 26) { const c = (ends[0].y + ends[1].y) / 2; ends[0].y = c - 13; ends[1].y = c + 13; }
    if (series.length > 1) ends.forEach((e) => { P.rect(Rr + 6, e.y - 7, 14, 14, e.s.color, 4); P.text(`${e.s.name} ${e.v}`, Rr + 25, e.y, 18, { b: true }); });
    else ends.forEach((e) => P.text(e.v, X(n - 1), e.y - 24, 20, { b: true, a: 'center' }));
    return y + hh;
  }
  /* 横の棒（割合）：[{ label, v（0〜1）, text }] */
  function bars(P, X, y, w, list, labW) {
    list.forEach((r, i) => { const Y = y + i * 38, x0 = X + labW, bw = w - labW - 150; P.text(r.label, X, Y + 16, 20, { b: true, max: labW - 10 }); P.rect(x0, Y + 7, bw, 18, SOFT, 4); if (r.v > 0) P.rect(x0, Y + 7, Math.max(6, bw * Math.min(1, r.v)), 18, r.color || BLUE, 4); P.text(r.text, x0 + bw + 12, Y + 16, 20, {}); });
    return y + list.length * 38 + 8;
  }
  /* ことばの枠：紙の下まで入る行数だけ（入りきらないときは「…」） */
  const words = (P, y, t, lab, max) => { max = Math.min(max || 99, Math.floor((H - 160 - y) / 39)); if (!t || max < 1) return y; const ink = P.wrap(t, M + 24, y + 58, 26, IN - 48, { lines: max, c: '#fff0' }) - y; P.rect(M, y, IN, ink + 22, '#fff7ed', 16); P.text(lab, M + 24, y + 30, 20, { b: true, c: '#9a3412' }); P.wrap(t, M + 24, y + 50, 26, IN - 48, { lines: max }); return y + ink + 42; };

  function teamPages(X) {
    const { R, used, label, word } = X, S = A.shots(used, {}), D = defRows(used), N = teamNotes(R, S, D), rt = A.rates(R.usSh), sh = R.usSh, P = paper(X.color);
    let y = title(P, label, `チームのふり返り　${span(R)}・${R.n}試合`, 'コーチ用');
    y = tiles(P, y + 6, [['勝ち・負け', `${R.w}勝${R.l}敗${R.d ? R.d + '分' : ''}`, ''], ['平均得点', avg(R.pf / R.n), ''], ['平均失点', avg(R.pa / R.n), `差 ${A.fmtDiff((R.pf - R.pa) / R.n)}`],
      sh.fg2a + sh.fg3a ? ['シュート', pct(rt.fg), `${sh.fg2m + sh.fg3m}/${sh.fg2a + sh.fg3a}`] : ['入れた本数', String(R.us.fg2m + R.us.fg3m), '外れの記録なし'], R.us.to ? ['ボールを失った', avg(R.us.to / R.n), '1試合あたり'] : ['リバウンド', avg(R.us.reb / R.n), '1試合あたり']]);
    const gs = R.games.slice().reverse().slice(-20);
    y = P.h('得点と失点', y); y = lineChart(P, y, 300, gs.map((g) => md(g.date)), [{ name: '得点', color: BLUE, v: gs.map((g) => g.pf) }, { name: '失点', color: ORANGE, v: gs.map((g) => g.pa) }]) + 18;
    const per = periodRows(R), zones = S.zones.filter((z) => z.att > 0), half = IN / 2 - 14, y0 = y;
    let yl = y, yr = y;
    if (per.length > 1) {
      P.h('ピリオドごとの差（平均）', y0); yl += 52;
      const mx = Math.max(3, ...per.map((p) => Math.abs(p.diff))), cx = M + 90 + (half - 170) / 2, hw = (half - 170) / 2;
      per.slice(0, 6).forEach((p, i) => { const Y = yl + i * 38; P.text(p.label, M, Y + 16, 20, { b: true }); const w = Math.abs(p.diff) / mx * hw; if (w > 1) P.rect(p.diff > 0 ? cx : cx - w, Y + 7, w, 18, p.diff > 0 ? BLUE : ORANGE, 4); P.text(A.fmtDiff(p.diff), M + half - 66, Y + 16, 20, { b: true }); });
      P.rect(cx - 1, yl, 2, Math.min(6, per.length) * 38, '#94a3b8'); yl += Math.min(6, per.length) * 38 + 8;
    }
    if (D.length) { const Y = P.h('守り方ごと（1分あたりの失点）', yl + (yl > y0 ? 10 : 0)); const mx = Math.max(1, ...D.map((d) => d.perMin)); yl = bars(P, M, Y, half + 40, D.slice(0, 5).map((d) => ({ label: d.d, v: d.perMin / mx, text: `${d.perMin.toFixed(1)}点`, color: ORANGE })), 130); }
    if (zones.length) { const X0 = yl > y0 ? M + half + 28 : M, w = yl > y0 ? half : IN; P.rect(X0, y0 + 6, 8, 30, X.color, 3); P.text('シュートの場所と成功率', X0 + 22, y0 + 21, 28, { b: true }); yr = bars(P, X0, y0 + 52, w, zones.map((z) => (z.att < A.MIN_ZONE ? { label: z.label, v: 0, text: `${z.made}/${z.att}` } : { label: z.label, v: z.made / z.att, text: `${pct(z.made / z.att)} ${z.made}/${z.att}` })), 170); }
    y = Math.max(yl, yr) + 14;
    const notes = (Y, list, X0, lab, col) => { P.rect(X0, Y, half, 40, col, 10); P.text(lab, X0 + 16, Y + 21, 22, { b: true, c: '#fff' }); let q = Y + 52; list.forEach((n) => { q = P.wrap('・' + n.text, X0 + 4, q, 21, half - 8, { b: true, lines: 3 }); if (n.idea) q = P.wrap('→ ' + n.idea, X0 + 26, q, 19, half - 30, { c: MUTED, lines: 3 }); q += 8; }); return q; };
    const a = notes(y, N.good, M, '👍 よい所', '#15803d'), b = notes(y, N.next.length ? N.next : [{ text: '数からは、大きな課題は 見えません。場面を見て 決めましょう' }], M + half + 28, '🏀 次の練習で', '#1d4ed8');
    y = Math.max(a, b) + 8;
    words(P, y, word, 'メモ');
    foot(P, `「よい所」「次の練習で」は、数からの目安（ふえた・へった は、前半と後半の試合の くらべ）。${R.nMiss && R.nMiss < R.n ? `成功率は、外れも記録した ${R.nMiss}試合で。` : ''}`);
    return R.players.length ? [P.c, playersPage(X)] : [P.c];
  }
  function playersPage(X) {
    const { R, label } = X, P = paper(X.color), miss = R.nMiss > 0;
    let y = title(P, label, `選手の数（1試合あたり）　${span(R)}・${R.n}試合`, 'コーチ用') + 10;
    const cols = [['#', 70, (p) => p.no], ['名前', 210, (p) => p.name || ''], ['試合', 80, (p) => p.games], ['得点', 90, (p) => avg(p.s.pts / p.games)]]
      .concat(miss ? [['2P', 130, (p) => (p.sh.fg2a ? `${p.sh.fg2m}/${p.sh.fg2a}` : '—')], ['3P', 110, (p) => (p.sh.fg3a ? `${p.sh.fg3m}/${p.sh.fg3a}` : '—')], ['FT', 110, (p) => (p.sh.fta ? `${p.sh.ftm}/${p.sh.fta}` : '—')]] : [])
      .concat([['reb', 'リバ'], ['ast', 'アシ'], ['stl', 'ステ'], ['to', 'TO'], ['foul', 'F']].filter(([k]) => R.us[k]).map(([k, l]) => [l, 84, (p) => avg(p.s[k] / p.games)]));
    const k = IN / cols.reduce((s, c) => s + c[1], 0), rh = Math.min(52, (H - y - 150) / (R.players.length + 1));
    P.rect(M, y, IN, rh, INK, 8);
    let xx = M;
    const xs = cols.map((c) => { const a = xx; xx += c[1] * k; return a; });
    cols.forEach((c, i) => P.text(c[0], i === 1 ? xs[i] + 8 : xs[i] + c[1] * k / 2, y + rh / 2, 20, { b: true, c: '#fff', a: i === 1 ? 'left' : 'center' }));
    R.players.forEach((p, j) => { const Y = y + rh * (j + 1); if (j % 2) P.rect(M, Y, IN, rh, SOFT); cols.forEach((c, i) => P.text(c[2](p), i === 1 ? xs[i] + 8 : xs[i] + c[1] * k / 2, Y + rh / 2, 22, { b: i === 0 || i === 3, a: i === 1 ? 'left' : 'center', max: c[1] * k - 10 })); });
    y += rh * (R.players.length + 1) + 24;
    P.text(`「試合」は、その番号の記録がある試合の数。${miss ? '2P・3P・FT は 成功/打った数（合計）。' : ''}TO はターンオーバー、F はファウル。`, M, y, 18, { c: MUTED, max: IN });
    foot(P, '選手の名前と数が入っています。コーチの中だけで 使ってください。');
    return P.c;
  }
  function playerPage(X, no) {
    const { R, used, label } = X, p = R.players.find((q) => String(q.no) === String(no));
    if (!p) return null;
    const list = playerGames(used, no), N = playerNotes(p, list, R), P = paper(X.color), sh = p.sh, rt = A.rates(sh), g = p.games;
    let y = title(P, `#${p.no} ${p.name || ''}`, `${label}　${span(R)}・${g}試合`, 'きみの きろく');
    y = tiles(P, y + 6, [['得点', String(p.s.pts), `1試合 ${avg(p.s.pts / g)}`], ['リバウンド', String(p.s.reb), `1試合 ${avg(p.s.reb / g)}`], ['アシスト', String(p.s.ast), `1試合 ${avg(p.s.ast / g)}`], ['スティール', String(p.s.stl), `1試合 ${avg(p.s.stl / g)}`]]);
    P.rect(M, y, IN, 46, '#15803d', 12); P.text('👍 よかった所', M + 20, y + 24, 26, { b: true, c: '#fff' }); y += 62;
    N.good.forEach((t) => { y = P.wrap('・' + t, M + 8, y, 28, IN - 20, { b: true, lines: 2 }) + 6; });
    if (N.half) y = P.wrap(`（はじめの ${N.half}試合 → 新しい ${N.half}試合 の くらべ）`, M + 30, y, 19, IN - 40, { c: MUTED });
    y += 12;
    P.rect(M, y, IN, 46, BLUE, 12); P.text('🏀 次の めあて', M + 20, y + 24, 26, { b: true, c: '#fff' }); y += 62;
    y = P.wrap(N.next.text, M + 8, y, 32, IN - 20, { b: true, lines: 2 }); if (N.next.why) y = P.wrap(N.next.why, M + 8, y, 22, IN - 20, { c: MUTED }); y += 16;
    if (list.length > 1) { const l = list.slice(-20); y = P.h('試合ごとの 得点', y); y = lineChart(P, y, 290, l.map((q) => md(q.date)), [{ name: '得点', color: BLUE, v: l.map((q) => q.s.pts) }]) + 16; }
    const rows = [['2P', sh.fg2m, sh.fg2a, rt.fg2], ['3P', sh.fg3m, sh.fg3a, rt.fg3], ['フリースロー', sh.ftm, sh.fta, rt.ft]].filter((r) => r[2] > 0);
    if (rows.length) { y = P.h('シュート（入った数 / 打った数）', y); y = bars(P, M, y, IN, rows.map((r) => ({ label: r[0], v: r[3], text: `${pct(r[3])} ${r[1]}/${r[2]}` })), 170) + 12; }
    words(P, y, X.word, 'コーチから');
    foot(P, '数に出ない がんばりも、たくさんあります。');
    return P.c;
  }
  function parentPage(X) {
    const { R, label, opt } = X, P = paper(X.color);
    let y = title(P, `${label} だより`, `${span(R)} の ${R.n}試合`, '') + 6;
    y = words(P, y, X.word, 'コーチから', 10);
    y = P.h('チームの よかった所', y);
    parentNotes(R).forEach((t) => { y = P.wrap('・' + t, M + 8, y, 28, IN - 20, { b: true, lines: 2 }) + 8; });
    y += 14;
    y = P.h('試合の きろく', y);
    const sc = opt.names ? R.players.filter((p) => p.s.pts > 0) : [], list = R.games.slice(0, Math.max(3, Math.min(14, Math.floor((H - 200 - y - (sc.length ? 260 : 0)) / 54))));
    list.forEach((g, i) => { const Y = y + i * 54; if (i % 2 === 0) P.rect(M, Y, IN, 54, SOFT, 8); P.text(md(g.date), M + 20, Y + 28, 24, { c: MUTED }); P.text('vs ' + g.opp, M + 130, Y + 28, 26, { b: true, max: opt.score ? 560 : 850 }); if (opt.score) { P.text(`${g.pf} − ${g.pa}`, W - M - 190, Y + 28, 28, { b: true, a: 'center' }); P.text(g.res === 'W' ? '○ 勝ち' : g.res === 'L' ? '● 負け' : '△ 引き分け', W - M - 20, Y + 28, 22, { c: MUTED, a: 'right' }); } });
    y += list.length * 54 + 10;
    if (R.games.length > list.length) { P.text(`ほか ${R.games.length - list.length}試合`, M + 20, y + 12, 20, { c: MUTED }); y += 34; }
    if (sc.length) { y = P.h('得点を決めた選手', y + 8); y = P.wrap(sc.map((p) => p.name || '#' + p.no).join('　'), M + 8, y, 26, IN - 20, { lines: 5 }) + 10; }
    P.text('いつも 応援 ありがとうございます。', W / 2, Math.min(H - 110, y + 50), 28, { b: true, a: 'center', c: MUTED });
    foot(P, '');
    return P.c;
  }

  /* ================= 画面 ================= */
  const S = SC.app.S, { h } = BT.ui, toast = BT.ui.toast;
  const GOALS = { team: ['🧭', 'チームのふり返り', 'コーチ用。次の練習を決める'], player: ['🙋', '選手に渡す', '1人 1枚。よかった所と めあて'], parents: ['👪', '保護者へのおたより', '結果と チームのよかった所だけ'] };
  const T = { el: null, goal: 'team', recent: 0, key: undefined, excl: new Set(), no: null, opt: { score: true, names: false }, E: {}, words: {}, pages: [] };
  const KEY = 'bscene:sheets';
  const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ words: T.words, last: { goal: T.goal, recent: T.recent } })); } catch (e) { /* 残せなくても使える */ } };
  const games = () => SC.store.games().filter((g) => !g.demo && !g.practice).map((g) => SC.store.loadGame(g.id)).filter(Boolean);
  const wkey = () => `${T.key}|${T.goal === 'player' ? '#' + T.no : T.goal}`;

  function model() {
    const all = A.gamesFor(T.games, T.key), win = A.recent(all, T.recent), used = A.pick(all, { recent: T.recent, exclude: T.excl }), R = A.compute(used);
    return { all, win, used, R, label: A.label(T.key), color: R.color || BLUE };
  }
  function pages() {
    const X = model();
    if (!X.R.n) return [];
    X.opt = T.opt; X.word = (T.words[wkey()] || '').trim();
    if (T.goal === 'team') return teamPages(X);
    if (T.goal === 'parents') return [parentPage(X)];
    if (T.no === 'all') return X.R.players.map((p) => playerPage(Object.assign({}, X, { word: (T.words[`${T.key}|#${p.no}`] || '').trim() }), p.no));
    return [playerPage(X, T.no)].filter(Boolean);
  }
  function open() {
    if (T.el) return;
    T.games = A.eligible(games());
    const o = read();
    T.words = o.words && typeof o.words === 'object' ? o.words : {};
    if (o.last && GOALS[o.last.goal]) { T.goal = o.last.goal; T.recent = [0, 3, 5, 10].indexOf(o.last.recent) >= 0 ? o.last.recent : 0; }
    const tm = T.tm = A.teams(T.games, (SC.store.team() || {}).name);
    if (tm.list.some((t) => t.n0)) tm.list = tm.list.filter((t) => t.n0);          // 自分のチームとして記録した名前だけ（相手の名前は 出さない）
    if (!tm.list.some((t) => t.key === T.key)) T.key = tm.def;
    T.excl = new Set(); T.no = null; T.opt = { score: true, names: false };          // 名前は、開くたびに「出さない」から
    T.el = h('div', { class: 'mv tt', id: 'ttScreen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'これまでの分析とプリント', tabindex: '-1' });
    T.el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    document.body.append(T.el);
    SC.app.cover(close);
    build();
    try { T.el.focus({ preventScroll: true }); } catch (e) { /* 無視 */ }
  }
  function close() { if (!T.el) return; keep(); T.el.remove(); T.el = null; T.pages = []; T.E = {}; SC.app.uncover(close); }
  function build() {
    const E = T.E = {};
    E.opts = h('div', { class: 'mv-opts' }); E.see = h('div', { class: 'tt-pages', id: 'ttPages', 'aria-live': 'polite' }); E.foot = h('div', { class: 'mv-foot tt-foot' }); E.sum = h('b', { id: 'ttSum' });
    T.el.append(h('div', { class: 'mv-bar' }, h('b', { class: 'mv-title' }, h('span', { class: 'mv-wide' }, '📊 '), 'これまでの分析'), E.sum, h('button', { class: 'mv-x', id: 'ttClose', onclick: () => close() }, '✕ とじる')),
      h('div', { class: 'mv-main tt-main' }, h('div', { class: 'mv-side' }, E.opts, E.foot), E.see));
    draw();
  }
  function draw() { if (!T.el) return; options(); sheets(); }
  function options() {
    const E = T.E, X = model(), box = E.opts;
    box.innerHTML = '';
    if (T.goal === 'player' && T.no !== 'all' && !X.R.players.some((p) => String(p.no) === String(T.no))) T.no = X.R.players.length ? String(X.R.players[0].no) : null;
    const row = (lab, id, kids) => h('div', { class: 'mv-g', id }, h('span', { class: 'mv-l' }, lab), h('div', { class: 'mv-os' }, kids));
    const opt = (on, lab, fn, ds) => h('button', { class: 'mv-o' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', dataset: ds || {}, onclick: () => { fn(); keep(); draw(); } }, lab);
    box.append(h('div', { class: 'tt-goals', id: 'ttGoals', role: 'group', 'aria-label': '何のため' }, Object.keys(GOALS).map((k) => h('button', { class: 'tt-goal' + (T.goal === k ? ' on' : ''), 'aria-pressed': T.goal === k ? 'true' : 'false', dataset: { ttgoal: k }, onclick: () => { T.goal = k; keep(); draw(); } }, h('i', { 'aria-hidden': 'true' }, GOALS[k][0]), h('span', null, h('b', null, GOALS[k][1]), h('small', null, GOALS[k][2]))))));
    if (T.tm.list.length > 1) box.append(row('チーム', 'ttTeam', [h('select', { class: 'tt-sel', 'aria-label': 'チーム', onchange: (e) => { T.key = T.tm.list[+e.target.value].key; T.excl = new Set(); T.no = null; draw(); } }, T.tm.list.map((t, i) => h('option', { value: String(i), selected: t.key === T.key }, `${t.label}（${t.n}試合）`)))]));
    box.append(row('試合', 'ttRecent', [[0, `ぜんぶ（${X.all.length}）`]].concat([3, 5, 10].filter((n) => X.all.length > n).map((n) => [n, `新しい ${n}`])).map(([n, l]) => opt(T.recent === n, l, () => { T.recent = n; }, { ttrecent: n }))));
    box.append(h('details', { class: 'tt-games', id: 'ttGames', open: !!T.gopen, ontoggle: (e) => { T.gopen = e.target.open; } }, h('summary', null, `入れる試合を えらぶ（${X.used.length} / ${X.win.length}）`), X.win.map(({ game, side }) => { const sc = BT.score(game); return h('label', { class: 'tt-ck' }, h('input', { type: 'checkbox', checked: !T.excl.has(game.id), dataset: { ttgame: game.id }, onchange: (e) => { if (e.target.checked) T.excl.delete(game.id); else T.excl.add(game.id); draw(); } }), h('span', null, `${md(game.date)} vs ${BT.teamName(game, 1 - side)}`), h('small', null, `${sc[side]} − ${sc[1 - side]}`)); })));
    if (T.goal === 'player') box.append(row('だれに', 'ttWho', X.R.players.map((p) => opt(String(T.no) === String(p.no), `#${p.no}${p.name ? ' ' + p.name : ''}`, () => { T.no = String(p.no); }, { ttno: p.no })).concat(X.R.players.length > 1 ? [opt(T.no === 'all', '🖨 全員分', () => { T.no = 'all'; }, { ttno: 'all' })] : [])));
    if (T.goal === 'parents') box.append(row('内容', 'ttShow', [opt(T.opt.score, '点数と 勝ち負け', () => { T.opt.score = !T.opt.score; }, { ttopt: 'score' }), opt(T.opt.names, '得点した選手の名前', () => { T.opt.names = !T.opt.names; }, { ttopt: 'names' })]));
    if (T.no !== 'all' || T.goal !== 'player') {
      const lab = { team: 'メモ（紙の下に入ります）', player: 'コーチからの ひとこと', parents: 'コーチからの ことば' }[T.goal];
      let tm = 0;
      box.append(h('label', { class: 'tt-word' }, h('span', null, lab), h('textarea', { id: 'ttWord', rows: T.goal === 'parents' ? 4 : 2, maxlength: 300, placeholder: T.goal === 'player' ? '例：最後まで 声を出していたね。' : '', oninput: (e) => { const v = e.target.value; if (v.trim()) T.words[wkey()] = v; else delete T.words[wkey()]; clearTimeout(tm); tm = setTimeout(() => { if (T.el) { keep(); sheets(); } }, 350); }, onchange: () => { keep(); } }, T.words[wkey()] || '')));
    }
  }
  function sheets() {
    const E = T.E, X = model(), all = T.goal === 'player' && T.no === 'all';
    E.sum.textContent = `${X.R.n}試合`;
    T.pages = pages();
    E.see.innerHTML = '';
    if (!T.pages.length) E.see.append(h('p', { class: 'note', id: 'ttNone' }, X.R.n ? '背番号の付いた記録がありません。① 記録で 背番号を付けると、選手ごとの紙が作れます。' : '入れる試合を 1つ以上 選んでください。'));
    T.pages.forEach((c, i) => { c.className = 'tt-page'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${GOALS[T.goal][1]}（${i + 1}枚目）`); E.see.append(c); });
    E.foot.innerHTML = '';
    if (!T.pages.length) return;
    E.foot.append(h('button', { class: 'btn', id: 'ttPrint', onclick: print }, '🖨 印刷・PDF'), h('button', { class: 'btn primary', id: 'ttImage', disabled: all, onclick: () => saveImage(0) }, '🖼 画像で送る・保存'));
    if (T.pages.length > 1 && !all) E.foot.append(h('button', { class: 'linkbtn tt-full', id: 'ttImage2', onclick: () => saveImage(1) }, '2枚目（選手の表）も 画像で'));
    if (T.goal === 'team') E.foot.append(h('div', { class: 'row tt-full' }, h('button', { class: 'btn small', id: 'ttCsvP', onclick: () => csv('選手ごと', A.playersCSV(model().R)) }, '📋 選手ごとの表（CSV）'), h('button', { class: 'btn small', id: 'ttCsvG', onclick: () => csv('試合ごと', A.gamesCSV(model().R)) }, '📋 試合ごとの表（CSV）')));
    E.foot.append(h('p', { class: 'note tt-full' }, all ? '全員分は「印刷・PDF」で（1人 1枚）。画像は、1人ずつ選ぶと 保存できます。' : T.goal === 'player' ? '本人（と、おうちの人）に渡す紙です。ほかの選手との順位は 出しません。' : T.goal === 'parents' ? '失敗の数や 選手ごとの数は 出しません。名前は、押したときだけ 出ます。' : '選手の名前と数が入っています。コーチの中だけで。'));
  }
  const base = () => { const X = model(); const g = X.R.games[0]; const p = X.R.players.find((q) => String(q.no) === String(T.no)); return [g ? g.date : '', BT.safeName(X.label), T.goal === 'player' && p ? BT.safeName(`${p.no}番_${p.name || ''}`) : '', GOALS[T.goal][1]].filter(Boolean).join('_'); };
  function saveImage(i) {
    const c = T.pages[i];
    if (!c) return;
    const name = `${base()}${i ? '_選手の表' : ''}.png`;
    c.toBlob((b) => { if (!b) { toast('画像を作れませんでした', 'err'); return; } BT.ui.shareOrDownload(name, b, BT.ui.canShareFiles()).then((r) => { if (r === 'downloaded') toast('保存しました（ダウンロード）', 'ok', 4000); }); }, 'image/png');
  }
  const csv = (nm, text) => { const X = model(); BT.ui.shareOrDownload(`${X.R.games[0] ? X.R.games[0].date : ''}_${BT.safeName(X.label)}_${nm}.csv`, new Blob(['\ufeff' + text], { type: 'text/csv' }), BT.ui.canShareFiles()); };
  /* 印刷：紙の画像だけを、1枚ずつ。終わったら消す（反省会の画面などの印刷には かからないように、そのときだけ） */
  async function print() {
    const imgs = T.pages.map((c) => h('img', { alt: '', src: c.toDataURL('image/png') }));
    const box = h('div', { class: 'tt-print' }, imgs), st = h('style', null, '@page { size: A4 portrait; margin: 0; } @media print { body > *:not(.tt-print) { display: none !important; } }');
    document.body.append(st, box);
    await Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    let done = false;
    const end = () => { if (done) return; done = true; box.remove(); st.remove(); root.removeEventListener('afterprint', end); };
    root.addEventListener('afterprint', end);
    try { root.print(); } catch (e) { end(); }
    setTimeout(end, 60000);
  }

  /* ---------- ホームの入り口 ---------- */
  SC.app.on('home', () => {
    const list = document.getElementById('scGames');
    const n = SC.store.games().filter((g) => !g.demo && !g.practice && g.n).length;
    if (!list || !n) return;
    list.closest('section').before(h('button', { class: 'sc-game tt-card', id: 'scTotals', onclick: open }, h('span', { class: 'tt-ic', 'aria-hidden': 'true' }, '📊'), h('span', { class: 'tt-tx' }, h('b', null, 'これまでの分析・プリント'), h('small', null, `${n}試合から：チームのふり返り・選手に渡す紙・保護者へのおたより`)), h('span', { class: 'arr', 'aria-hidden': 'true' }, '›')));
  });
  SC.app.on('open', close);
  Object.assign(SC.totals, { open, close, isOpen: () => !!T.el, pages: () => T.pages, state: () => ({ goal: T.goal, recent: T.recent, key: T.key, no: T.no }) });
})(typeof window !== 'undefined' ? window : globalThis);
