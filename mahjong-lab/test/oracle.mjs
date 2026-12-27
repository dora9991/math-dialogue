// 向聴数と点数計算を @kobalab/majiang-core と突き合わせる（開発時の確認用）
// 使い方: ORACLE=/path/to/node_modules node test/oracle.mjs
import { createRequire } from "node:module";
import { shanten } from "../src/shanten.js";
import { scoreHand } from "../src/score.js";
const require = createRequire(process.env.ORACLE + "/x.js");
const Majiang = require("@kobalab/majiang-core");

let seed = 1;
const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const str = (c) => {
  let s = "";
  ["m", "p", "s", "z"].forEach((su, i) => {
    let part = "";
    for (let k = 0; k < (i === 3 ? 7 : 9); k++) part += String(k + 1).repeat(c[i * 9 + k]);
    if (part) s += su + part;
  });
  return s;
};
function randomHand(n, oneSuit) {
  const c = new Array(34).fill(0);
  let left = n;
  while (left) {
    const t = oneSuit ? (rnd(4) ? rnd(9) : 27 + rnd(7)) : rnd(34);
    if (c[t] < 4) { c[t]++; left--; }
  }
  return c;
}
let bad = 0;
for (let i = 0; i < 100000; i++) {
  const melds = i % 5 === 0 ? rnd(3) : 0;
  const c = randomHand(13 - melds * 3 + (i % 2), i % 3 === 0);
  const sp = Majiang.Shoupai.fromString(str(c));
  sp._fulou = new Array(melds).fill("z777+");
  const a = shanten(c, melds), b = Majiang.Util.xiangting(sp);
  if (a !== b && bad++ < 8) console.log("shanten", str(c), melds, a, b);
}
console.log("shanten mismatches:", bad);

// 和了形を組み立てて点数を比較
const rule = Majiang.rule({ "切り上げ満貫あり": false, "連風牌は2符": false, "役満の複合あり": true, "ダブル役満あり": false });
let badS = 0, done = 0;
while (done < 40000) {
  const c = new Array(34).fill(0);
  const nMeld = rnd(4) === 0 ? 1 + rnd(3) : 0;
  const style = rnd(5); // 役が出やすいように偏らせる
  const pick = () => {
    const kou = style === 1 ? rnd(3) > 0 : rnd(4) === 0;
    for (let tries = 0; tries < 50; tries++) {
      if (kou) {
        const t = style === 2 ? 27 + rnd(7) : style === 3 ? rnd(9) : rnd(34);
        if (c[t] <= 1) return { kind: "kou", t };
      } else {
        const s = style === 3 ? 0 : rnd(3);
        const n = style === 4 ? [0, 0, 6, 3, rnd(7)][rnd(5)] : rnd(7);
        const t = s * 9 + n;
        if (c[t] < 4 && c[t + 1] < 4 && c[t + 2] < 4) return { kind: "shun", t };
      }
    }
    return null;
  };
  const groups = [];
  for (let g = 0; g < 4; g++) {
    const x = pick();
    if (!x) break;
    if (x.kind === "kou") c[x.t] += 3; else { c[x.t]++; c[x.t + 1]++; c[x.t + 2]++; }
    groups.push(x);
  }
  const head = style === 3 ? (rnd(3) ? rnd(9) : 27 + rnd(7)) : rnd(34);
  if (groups.length < 4 || c[head] > 2) continue;
  c[head] += 2;
  const melds = groups.slice(0, nMeld).map((g) => ({ type: g.kind === "shun" ? "chi" : "pon", t: g.t }));
  const concealed = c.slice();
  for (const m of melds) {
    if (m.type === "chi") { concealed[m.t]--; concealed[m.t + 1]--; concealed[m.t + 2]--; } else concealed[m.t] -= 3;
  }
  const closedTiles = [];
  concealed.forEach((n, t) => { for (let k = 0; k < n; k++) closedTiles.push(t); });
  const win = closedTiles[rnd(closedTiles.length)];
  const tsumo = rnd(2) === 0, riichi = !melds.length && rnd(2) === 0;
  const seat = rnd(4), round = rnd(2);
  const dora = rnd(34);
  const mine = scoreHand({ concealed, melds, win, tsumo, riichi, roundWind: 27 + round, seatWind: 27 + seat, dealer: seat === 0, doraInd: [dora], uraInd: [], aka: 0 });
  const tn = (t) => "mpsz"[(t / 9) | 0] + ((t % 9) + 1);
  const rest = concealed.slice();
  rest[win]--;
  let s = str(rest) + tn(win);
  for (const m of melds) {
    const su = "mpsz"[(m.t / 9) | 0], n = (m.t % 9) + 1;
    s += "," + (m.type === "chi" ? `${su}${n}-${n + 1}${n + 2}` : `${su}${n}${n}${n}+`);
  }
  if (!tsumo && melds.length === 0 && false) continue;
  const sp = Majiang.Shoupai.fromString(s);
  const rongpai = tsumo ? null : tn(win) + "=";
  if (!tsumo) sp.dapai(tn(win));
  const ref = Majiang.Util.hule(sp, rongpai, Majiang.Util.hule_param({ rule, zhuangfeng: round, menfeng: seat, lizhi: riichi, baopai: [tn(dora)] }));
  done++;
  const a = mine ? mine.total : 0, b = ref && ref.defen ? ref.defen : 0;
  if (a !== b && badS++ < 10) console.log("score", s, { tsumo, riichi, seat, round, dora: tn(dora) }, mine && [mine.yaku.join("/"), mine.fu, mine.han, a], ref && [ref.hupai?.map((h) => h.name).join("/"), ref.fu, ref.fanshu, b]);
}
console.log("score mismatches:", badS, "of", done);
