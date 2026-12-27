// 点数状況：順位、オーラスの逆転条件、方針
import { pointsFrom } from "./score.js";

export const roundName = (r) => `${"東南西北"[(r / 4) | 0]}${(r % 4) + 1}局`;

// 同点は起家に近い順が上位
export function rankOf(scores, seat) {
  return 1 + scores.filter((s, i) => s > scores[seat] || (s === scores[seat] && i < seat)).length;
}

export function isAllLast(game, kyoku) {
  return kyoku.round >= (game.hanchan ? 7 : 3);
}

const HANDS = [[1, 30], [1, 40], [2, 30], [2, 40], [3, 30], [3, 40], [5, 30], [6, 30], [8, 30], [11, 30], [13, 30]];
const handName = (han, fu) => (han >= 13 ? "役満" : han >= 11 ? "三倍満" : han >= 8 ? "倍満" : han >= 6 ? "跳満" : han >= 5 ? "満貫" : `${han}翻${fu}符`);

/** seat が1つ上の順位になるために必要な和了（直撃・他家からのロン・ツモ） */
export function overtakeConditions(scores, seat, oya, honba, sticks) {
  const dealer = seat === oya;
  const above = [0, 1, 2, 3].filter((q) => q !== seat && rankOf(scores, q) < rankOf(scores, seat));
  if (!above.length) return [];
  const target = above.sort((a, b) => rankOf(scores, b) - rankOf(scores, a))[0];
  const passes = (s) => rankOf(s, seat) < rankOf(s, target);
  const find = (apply) => {
    for (const [han, fu] of HANDS) {
      for (const tsumo of [apply.tsumo]) {
        const p = pointsFrom(han, fu, dealer, tsumo);
        const s = scores.slice();
        apply.run(s, p);
        if (passes(s)) return handName(han, fu);
      }
    }
    return "不可能";
  };
  const pot = sticks * 1000;
  const ron = (from) => ({
    tsumo: false,
    run: (s, p) => { const v = p.ron + honba * 300; s[seat] += v + pot; s[from] -= v; },
  });
  const other = [0, 1, 2, 3].find((q) => q !== seat && q !== target);
  const tsumo = {
    tsumo: true,
    run: (s, p) => {
      for (let q = 0; q < 4; q++) {
        if (q === seat) continue;
        const pay = (dealer ? p.each : q === oya ? p.oyaPay : p.koPay) + honba * 100;
        s[q] -= pay; s[seat] += pay;
      }
      s[seat] += pot;
    },
  };
  return [{ target, diff: scores[target] - scores[seat], direct: find(ron(target)), other: find(ron(other)), tsumo: find(tsumo) }];
}

export function policy({ game, kyoku, scores, seat, shanten, han, turn, threats }) {
  const rank = rankOf(scores, seat);
  const top = Math.max(...scores.filter((_, i) => i !== seat));
  const reasons = [];
  let label;
  const last = isAllLast(game, kyoku);
  if (threats.length) {
    reasons.push(`相手に${threats.some((t) => t.riichi) ? "立直" : "仕掛け"}がある`);
    if (shanten <= 0) label = han >= 3 ? "勝負" : "聴牌・打点を見て押し引き";
    else if (shanten === 1) label = han >= 4 ? "条件付きで押す" : "守り寄り";
    else label = "守備優先";
  } else if (last && rank === 1) {
    label = "速攻で局を終わらせる";
    reasons.push("オーラスのトップ目");
  } else if (last && rank === 4) {
    label = "条件を満たす打点を狙う";
    reasons.push("オーラスのラス目");
  } else if (shanten <= 1 && turn <= 9) {
    label = "先制を狙う";
    reasons.push("手が早い");
  } else if (han >= 4) {
    label = "打点を活かす";
    reasons.push("打点が十分ある");
  } else if (shanten >= 4 || (shanten >= 3 && turn >= 8)) {
    label = "安全牌を持って構える";
    reasons.push("手が遠い");
  } else {
    label = "手作り（速度と打点の両立）";
  }
  if (rank === 1 && scores[seat] - top >= 8000) reasons.push("点差に余裕があるので放銃回避の価値が高い");
  if (seat === kyoku.oya) reasons.push("親番なので連荘の価値がある");
  return { label, reasons };
}
