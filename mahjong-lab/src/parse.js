// 天鳳の mjlog(XML) を読み込んで、解析しやすい形にする
export function decodeMeld(who, m) {
  const offset = m & 3;
  const from = (who + offset) % 4;
  if (m & 4) {
    let pt = m >> 10;
    const r = pt % 3;
    pt = (pt / 3) | 0;
    const t = ((pt / 7) | 0) * 9 + (pt % 7);
    const tiles = [0, 1, 2].map((i) => 4 * (t + i) + ((m >> (3 + 2 * i)) & 3));
    return { type: "chi", t, tiles, called: tiles[r], from };
  }
  if (m & 0x18) {
    let pt = m >> 9;
    const r = pt % 3;
    const t = (pt / 3) | 0;
    const unused = (m >> 5) & 3;
    const tiles = [0, 1, 2, 3].filter((i) => i !== unused).map((i) => 4 * t + i);
    if (m & 0x10) return { type: "kakan", t, tiles: [...tiles, 4 * t + unused], called: tiles[r], added: 4 * t + unused, from };
    return { type: "pon", t, tiles, called: tiles[r], from };
  }
  const id = m >> 8;
  const t = id >> 2;
  return { type: offset === 0 ? "ankan" : "daiminkan", t, tiles: [0, 1, 2, 3].map((i) => 4 * t + i), called: id, from };
}

const nums = (s) => (s ? s.split(",").map(Number) : []);
const DAN = ["新人", "9級", "8級", "7級", "6級", "5級", "4級", "3級", "2級", "1級", "初段", "二段", "三段", "四段", "五段", "六段", "七段", "八段", "九段", "十段", "天鳳位"];

export function parseMjlog(xml, id = "") {
  if (!/<mjloggm/.test(xml)) throw new Error("天鳳の牌譜(mjlog)ではありません");
  const game = { id, names: ["A", "B", "C", "D"], dans: [], rates: [], kyokus: [], aka: true, level: "", hanchan: true, final: null };
  let kyoku = null;
  const re = /<([A-Za-z_]+)(\d*)((?:\s+[\w-]+="[^"]*")*)\s*\/?>/g;
  let m;
  while ((m = re.exec(xml))) {
    const [, tag, numStr, attrStr] = m;
    const a = {};
    for (const x of attrStr.matchAll(/([\w-]+)="([^"]*)"/g)) a[x[1]] = x[2];
    if (numStr !== "") {
      const tile = Number(numStr);
      const draw = "TUVW".indexOf(tag);
      const disc = "DEFG".indexOf(tag);
      if (!kyoku) continue;
      if (draw >= 0) kyoku.events.push({ type: "draw", p: draw, tile });
      else if (disc >= 0) kyoku.events.push({ type: "discard", p: disc, tile });
      continue;
    }
    if (tag === "GO") {
      const f = Number(a.type);
      if (f & 0x10) throw new Error("三人麻雀の牌譜は対象外です（四麻のみ）");
      game.aka = !(f & 0x02);
      game.kuitan = !(f & 0x04);
      game.hanchan = !!(f & 0x08);
      game.level = ["般", "上", "特", "鳳"][((f & 0x20) >> 4) | ((f & 0x80) >> 7)];
    } else if (tag === "UN" && a.n0 !== undefined && a.dan) {
      game.names = [0, 1, 2, 3].map((i) => decodeURIComponent(a["n" + i] || ""));
      game.dans = nums(a.dan).map((d) => DAN[d] || "");
      game.rates = nums(a.rate).map(Math.floor);
    } else if (tag === "INIT") {
      const seed = nums(a.seed);
      kyoku = {
        round: seed[0],
        honba: seed[1],
        sticks: seed[2],
        oya: Number(a.oya),
        scores: nums(a.ten).map((x) => x * 100),
        doraInd: [seed[5]],
        haipai: [0, 1, 2, 3].map((i) => nums(a["hai" + i])),
        events: [],
        agari: [],
        ryuukyoku: null,
      };
      game.kyokus.push(kyoku);
    } else if (!kyoku) continue;
    else if (tag === "N") {
      const who = Number(a.who);
      kyoku.events.push({ type: "call", p: who, meld: decodeMeld(who, Number(a.m)) });
    } else if (tag === "REACH") {
      kyoku.events.push({ type: "riichi", p: Number(a.who), step: Number(a.step) });
    } else if (tag === "DORA") {
      kyoku.events.push({ type: "dora", ind: Number(a.hai) });
    } else if (tag === "AGARI" || tag === "RYUUKYOKU") {
      const sc = nums(a.sc);
      const deltas = [0, 1, 2, 3].map((i) => sc[i * 2 + 1] * 100);
      if (tag === "AGARI") {
        const ten = nums(a.ten);
        const yaku = nums(a.yaku);
        const list = [];
        for (let i = 0; i < yaku.length; i += 2) list.push({ id: yaku[i], han: yaku[i + 1] });
        kyoku.agari.push({
          who: Number(a.who),
          from: Number(a.fromWho),
          fu: ten[0],
          points: ten[1],
          yaku: list,
          yakuman: nums(a.yakuman),
          hand: nums(a.hai),
          melds: nums(a.m).map((x) => decodeMeld(Number(a.who), x)),
          winTile: Number(a.machi),
          doraInd: nums(a.doraHai),
          uraInd: nums(a.doraHaiUra),
          deltas,
        });
      } else {
        kyoku.ryuukyoku = {
          type: a.type || "",
          deltas,
          hands: [0, 1, 2, 3].map((i) => (a["hai" + i] !== undefined ? nums(a["hai" + i]) : null)),
        };
      }
      if (a.owari) {
        const o = a.owari.split(",");
        game.final = [0, 1, 2, 3].map((i) => Number(o[i * 2]) * 100);
      }
    }
  }
  if (!game.kyokus.length) throw new Error("局のデータがありません");
  return game;
}

// 牌譜URLやIDの文字列から {id, seat} を取り出す
export function parseLogRefs(text) {
  const out = [];
  const re = /(\d{10}gm-[0-9a-f]{4}-[0-9a-f]{4,5}-[0-9a-fx]{8,12})(?:(?:&amp;|&)?tw=?([0-3]))?/g;
  let m;
  while ((m = re.exec(text))) {
    if (!out.some((r) => r.id === m[1])) out.push({ id: m[1], seat: m[2] === undefined ? null : Number(m[2]) });
  }
  return out;
}
