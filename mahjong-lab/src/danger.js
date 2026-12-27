// 守備：危険度の分類と放銃率の目安
import { tileName } from "./tiles.js";
export const CLASS_LABEL = {
  genbutsu: "現物", suji19: "筋19", suji28: "筋28", suji37: "筋37", suji456: "両筋456", half456: "片筋456",
  muji19: "無筋19", muji28: "無筋28", muji37: "無筋37", muji456: "無筋456",
  honor0: "字牌（生牌）", honor1: "字牌（1枚見え）", honor2: "字牌（2枚見え）", honor3: "字牌（3枚見え）",
};
// 立直への1打あたり放銃率(%)の目安。統計の実測値ではなく初期設定（画面で変更できる）
export const DEFAULT_RATES = {
  genbutsu: 0, suji19: 2, suji28: 4, suji37: 5, suji456: 3.5, half456: 8,
  muji19: 8, muji28: 10, muji37: 9, muji456: 13,
  honor0: 6, honor1: 4, honor2: 1.5, honor3: 0.2,
};

export function isGenbutsu(st, opp, t) {
  return st.passed[opp].has(t) || st.rivers[opp].some((d) => d.tile >> 2 === t);
}

export function classify(st, opp, t, visible) {
  if (isGenbutsu(st, opp, t)) return { cls: "genbutsu", oneChance: false };
  if (t >= 27) {
    const others = Math.min(3, Math.max(0, visible[t] - 1));
    return { cls: "honor" + others, oneChance: false };
  }
  const base = t - (t % 9);
  const n = (t % 9) + 1;
  const g = (k) => isGenbutsu(st, opp, base + k - 1);
  const c = (k) => visible[base + k - 1];
  let total = 0, alive = 0, oneChance = false;
  const side = (a, b, partner) => {
    total++;
    if (g(partner) || c(a) >= 4 || c(b) >= 4) return;
    alive++;
    if (c(a) === 3 || c(b) === 3) oneChance = true;
  };
  if (n >= 4) side(n - 2, n - 1, n - 3);
  if (n <= 6) side(n + 1, n + 2, n + 3);
  const group = n === 1 || n === 9 ? "19" : n === 2 || n === 8 ? "28" : n === 3 || n === 7 ? "37" : "456";
  if (alive === 0) return { cls: "suji" + group, oneChance: false };
  if (alive < total) return { cls: "half456", oneChance };
  return { cls: "muji" + group, oneChance };
}

// 通りそうに見えて通らない筋を言葉にする。当てはまらなければ null
export function sujiTrap(st, opp, t) {
  if (t >= 27 || isGenbutsu(st, opp, t)) return null;
  const base = t - (t % 9), n = (t % 9) + 1;
  const name = (k) => tileName(base + k - 1);
  const cut = (k) => isGenbutsu(st, opp, base + k - 1);
  if (n >= 4 && n <= 6) {
    if (cut(n - 3) === cut(n + 3)) return null;
    const [a, b] = cut(n + 3) ? [n - 3, n] : [n, n + 3];
    return `${name(n)}は片筋（${name(a)}・${name(b)}待ちは残っています）`;
  }
  const near = n <= 3 ? n + 3 : n - 3, far = n <= 3 ? n + 6 : n - 6;
  if (cut(near) || !cut(far)) return null;
  return `${name(n)}は筋ではありません（安全を決めるのは${name(near)}で、${name(far)}は関係ありません）`;
}

// 副露している相手が聴牌している確率の目安
export function tenpaiProb(st, opp) {
  if (st.riichi[opp]) return 1;
  const open = st.melds[opp].filter((m) => m.type !== "ankan").length;
  if (!open) return 0;
  const turn = st.rivers[opp].length;
  return Math.min(0.9, [0, 0.2, 0.45, 0.7, 0.92][Math.min(4, open)] * Math.min(1.2, turn / 10));
}

export function threatsFor(st, seat) {
  const out = [];
  for (let q = 0; q < 4; q++) {
    if (q === seat) continue;
    const p = tenpaiProb(st, q);
    if (p >= 0.25) out.push({ seat: q, prob: p, riichi: !!st.riichi[q] });
  }
  return out;
}

export function tileDanger(st, threats, t, visible, doraTypes, rates) {
  let safe = 1;
  const per = threats.map((th) => {
    const k = classify(st, th.seat, t, visible);
    let r = (rates[k.cls] ?? 0) / 100;
    if (k.oneChance) r *= 0.7;
    if (doraTypes.includes(t) && k.cls !== "genbutsu") r *= 1.4;
    r *= th.prob;
    safe *= 1 - r;
    return { seat: th.seat, ...k, rate: r };
  });
  return { rate: 1 - safe, per };
}
