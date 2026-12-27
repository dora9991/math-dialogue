// 局の記録を集計する
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const count = (a, f) => a.reduce((s, x) => s + (f(x) ? 1 : 0), 0);
export const rate = (n, d) => (d ? n / d : null);
const avg = (a, f) => (a.length ? sum(a, f) / a.length : null);

export function basic(recs) {
  const wins = recs.filter((r) => r.won);
  const deals = recs.filter((r) => r.dealt);
  return {
    n: recs.length,
    win: rate(wins.length, recs.length),
    deal: rate(deals.length, recs.length),
    riichi: rate(count(recs, (r) => r.riichi), recs.length),
    call: rate(count(recs, (r) => r.called), recs.length),
    winPoints: avg(wins, (r) => r.winPoints),
    dealPoints: avg(deals, (r) => r.dealPoints),
    delta: avg(recs, (r) => r.delta),
  };
}

export const CONDITIONS = [
  ["全体", () => true],
  ["鳴いた局", (r) => r.called],
  ["鳴かなかった局", (r) => !r.called],
  ["親番", (r) => r.dealer],
  ["子番", (r) => !r.dealer],
  ["東場", (r) => r.round < 4],
  ["南場以降", (r) => r.round >= 4],
  ["オーラス", (r) => r.allLast],
  ["トップ目", (r) => r.rank === 1],
  ["2着目", (r) => r.rank === 2],
  ["3着目", (r) => r.rank === 3],
  ["ラス目", (r) => r.rank === 4],
  ["他家の立直があった局", (r) => r.facedRiichi],
  ["配牌2向聴以内", (r) => r.haipai <= 2],
  ["配牌5向聴以上", (r) => r.haipai >= 5],
];

export function detail(recs) {
  const wins = recs.filter((r) => r.won);
  const deals = recs.filter((r) => r.dealt);
  const riichi = recs.filter((r) => r.riichi && r.riichiInfo);
  const called = recs.filter((r) => r.called);
  const draws = recs.filter((r) => r.tenpaiAtDraw !== undefined);
  const share = (arr, f) => rate(count(arr, f), arr.length);
  const yaku = new Map();
  for (const w of wins) for (const y of w.yaku) yaku.set(y, (yaku.get(y) || 0) + 1);
  return {
    和了: [
      ["ツモ和了の割合", share(wins, (r) => r.winTsumo), "%"],
      ["平均和了巡目", avg(wins, (r) => r.winTurn), "巡"],
      ["立直で和了った割合", share(wins, (r) => r.winStyle === "立直"), "%"],
      ["副露で和了った割合", share(wins, (r) => r.winStyle === "副露"), "%"],
      ["ダマで和了った割合", share(wins, (r) => r.winStyle === "ダマ"), "%"],
      ["満貫以上の割合", share(wins, (r) => r.winPoints >= 7900), "%"],
    ],
    立直: [
      ["平均立直巡目", avg(riichi, (r) => r.riichiInfo.turn), "巡"],
      ["先制立直の割合", share(riichi, (r) => r.riichiInfo.first), "%"],
      ["良形の割合", share(riichi, (r) => r.riichiInfo.good), "%"],
      ["立直後の和了率", share(riichi, (r) => r.won), "%"],
      ["立直後の放銃率", share(riichi, (r) => r.dealt), "%"],
      ["立直して流局", share(riichi, (r) => r.draw), "%"],
      ["一発率（和了のうち）", share(riichi.filter((r) => r.won), (r) => r.ippatsu), "%"],
      ["裏ドラが乗った率", share(riichi.filter((r) => r.won), (r) => r.ura), "%"],
    ],
    副露: [
      ["副露後の和了率", share(called, (r) => r.won), "%"],
      ["副露後の放銃率", share(called, (r) => r.dealt), "%"],
      ["副露和了の平均打点", avg(called.filter((r) => r.won), (r) => r.winPoints), "点"],
    ],
    守備: [
      ["立直に放銃した割合（放銃のうち）", share(deals, (r) => r.dealTo === "立直"), "%"],
      ["副露に放銃した割合", share(deals, (r) => r.dealTo === "副露"), "%"],
      ["ダマに放銃した割合", share(deals, (r) => r.dealTo === "ダマ"), "%"],
      ["自分の立直中の放銃", share(deals, (r) => r.dealWhile === "立直中"), "%"],
      ["自分が副露中の放銃", share(deals, (r) => r.dealWhile === "副露中"), "%"],
      ["2向聴以上からの放銃", share(deals.filter((r) => r.dealShanten !== null), (r) => r.dealShanten >= 2), "%"],
      ["他家立直の局での放銃率", share(recs.filter((r) => r.facedRiichi), (r) => r.dealt), "%"],
      ["被ツモ率", share(recs, (r) => r.tsumoHit), "%"],
    ],
    流局: [["流局時の聴牌率", share(draws, (r) => r.tenpaiAtDraw), "%"]],
    yaku: [...yaku.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n, share: n / wins.length })),
    haipai: [0, 1, 2, 3, 4, 5, 6].map((s) => {
      const g = recs.filter((r) => (s === 6 ? r.haipai >= 6 : r.haipai === s));
      return { s, n: g.length, win: share(g, (r) => r.won), deal: share(g, (r) => r.dealt) };
    }).filter((x) => x.n),
  };
}

// 1回目の鳴きを「手の近さ」と「打点」で4つに分ける
export function callQuality(recs) {
  return [["近い・高い", false, false], ["遠い・高い", true, false], ["近い・安い", false, true], ["遠い・安い", true, true]].map(([label, far, cheap]) => {
    const g = recs.filter((r) => r.call1 && r.call1.far === far && r.call1.cheap === cheap);
    return { label, ...basic(g) };
  });
}

// その日の何戦目かで分ける（疲れの影響を見る）。牌譜IDの先頭は日付と時刻なので、ID順を対局順とみなす
export function byDayOrder(results) {
  const days = new Map();
  for (const r of results) {
    const m = /^(\d{8})\d{2}gm-/.exec(r.game.id);
    if (!m) continue;
    if (!days.has(m[1])) days.set(m[1], []);
    days.get(m[1]).push(r);
  }
  const groups = [["1〜3戦目", 1, 3], ["4〜6戦目", 4, 6], ["7戦目以降", 7, Infinity]].map(([label, lo, hi]) => ({ label, lo, hi, list: [] }));
  for (const list of days.values()) {
    list.sort((a, b) => a.game.id.localeCompare(b.game.id));
    list.forEach((r, i) => groups.find((g) => i + 1 >= g.lo && i + 1 <= g.hi).list.push(r));
  }
  return groups.map((g) => ({
    label: g.label,
    games: g.list.length,
    place: gameSummary(g.list.map((r) => r.game)).average,
    ...basic(g.list.flatMap((r) => r.records)),
  }));
}

export function gameSummary(games) {
  const done = games.filter((g) => g.placement);
  return {
    games: done.length,
    places: [1, 2, 3, 4].map((p) => count(done, (g) => g.placement === p)),
    average: avg(done, (g) => g.placement),
    score: avg(done, (g) => g.score),
    tobi: rate(count(done, (g) => g.score < 0), done.length),
  };
}

export function mergeStats(list) {
  const out = {};
  for (const s of list) for (const [k, v] of Object.entries(s)) out[k] = (out[k] || 0) + v;
  return out;
}

export function mergeEmpirical(list) {
  const out = {};
  for (const e of list) for (const [k, [n, h]] of Object.entries(e)) {
    const slot = (out[k] ||= [0, 0]);
    slot[0] += n;
    slot[1] += h;
  }
  return out;
}

// 目安の範囲は一般によく言われる値（段位戦の中上級者あたりを想定）。厳密な基準ではない
export function insights(b, st, n) {
  const out = [];
  if (n < 200) out.push({ tone: "note", text: `局数が${n}局なので、率の数字はまだ大きくぶれます。傾向は500局あたりから見えてきます。` });
  const check = (label, v, lo, hi, low, high) => {
    if (v === null) return;
    const s = `${label} ${(v * 100).toFixed(1)}%（目安 ${Math.round(lo * 100)}〜${Math.round(hi * 100)}%）`;
    if (v < lo) out.push({ tone: "watch", text: `${s}：${low}` });
    else if (v > hi) out.push({ tone: "watch", text: `${s}：${high}` });
    else out.push({ tone: "good", text: `${s}：目安の範囲内です。` });
  };
  check("和了率", b.win, 0.2, 0.25, "速度が足りない局面がないか、鳴きと牌効率を見直すと効きそうです。", "よく和了れています。打点が落ちていないかも見てください。");
  check("放銃率", b.deal, 0.1, 0.14, "守りは堅いです。降りすぎで和了を逃していないかも確認を。", "押し引きの「降り推奨で押した場面」を先に見るのがおすすめです。");
  check("立直率", b.riichi, 0.17, 0.22, "聴牌判断の一覧で、立直を逃した場面を確認してください。", "愚形・追っかけ立直の内容を確認してください。");
  check("副露率", b.call, 0.28, 0.38, "役牌やタンヤオの仕掛けを見送っていないか確認してください。", "鳴いた後の打点と守備力が下がっていないか確認してください。");
  if (st.pushSpots > 10 && st.over / st.pushSpots > 0.15) out.push({ tone: "watch", text: `押し引きの判定できた場面の${((st.over / st.pushSpots) * 100).toFixed(0)}%で、降り推奨のところを押しています。` });
  if (st.effChecked > 50) {
    const m = st.effMatch / st.effChecked;
    out.push({ tone: m >= 0.75 ? "good" : "watch", text: `牌効率（受け入れ最大）との一致率は${(m * 100).toFixed(1)}%です。打点を見て外す場面もあるので、100%を目指す数字ではありません。` });
  }
  return out;
}
