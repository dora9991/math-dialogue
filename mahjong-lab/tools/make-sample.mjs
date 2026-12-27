// サンプル牌譜の生成：簡単なAI4人を対局させて天鳳形式(mjlog)で書き出す。実際の対局ではない
import { writeFileSync } from "node:fs";
import { shanten, ukeire } from "../src/shanten.js";
import { scoreHand } from "../src/score.js";
import { countsOf, sortIds, doraOf, isRedId, isYaochu } from "../src/tiles.js";
import { YAKU_NAMES } from "../src/analyze.js";

export function makeGame(seed0) {
  let seed = (seed0 * 7919 + 1) % 2147483647;
  const rnd = (n) => { seed = (seed * 48271) % 2147483647; return Math.floor((seed / 2147483647) * n); };
  const names = ["あなた(サンプル)", "相手A", "相手B", "相手C"];
  const out = [`<mjloggm ver="2.3"><SHUFFLE seed="sample" ref=""/><GO type="9" lobby="0"/>`,
    `<UN ${names.map((n, i) => `n${i}="${encodeURIComponent(n)}"`).join(" ")} dan="12,12,12,12" rate="1800.00,1800.00,1800.00,1800.00" sx="M,M,M,M"/><TAIKYOKU oya="0"/>`];
  const scores = [25000, 25000, 25000, 25000];
  let round = 0, honba = 0, sticks = 0, guard = 0;
  // 打ち手ごとのくせ
  const style = [{ noise: 0.14, push: 0.45, call: 0.6 }, { noise: 0.1, push: 0.3, call: 0.4 }, { noise: 0.2, push: 0.6, call: 0.5 }, { noise: 0.12, push: 0.25, call: 0.3 }];

  while (round < 8 && guard++ < 16 && scores.every((s) => s >= 0)) {
    const oya = round % 4;
    const wall = [...Array(136).keys()];
    for (let i = 135; i > 0; i--) { const j = rnd(i + 1); [wall[i], wall[j]] = [wall[j], wall[i]]; }
    const dead = wall.splice(0, 14);
    const dora = [dead[0]], ura = [dead[5]];
    const hands = [0, 1, 2, 3].map(() => sortIds(wall.splice(0, 13)));
    out.push(`<INIT seed="${round},${honba},${sticks},1,1,${dora[0]}" ten="${scores.map((s) => s / 100)}" oya="${oya}" ${hands.map((h, i) => `hai${i}="${h}"`).join(" ")}/>`);
    const melds = [[], [], [], []], rivers = [[], [], [], []], riichi = [false, false, false, false];
    const passed = [new Set(), new Set(), new Set(), new Set()];
    let turn = oya, result = null, needDraw = true, rinshan = false, last = null, live = 70;

    const winInfo = (p, tile, tsumo, extra = {}) => {
      const all = tsumo ? hands[p] : [...hands[p], tile];
      const concealed = countsOf(all);
      const ids = [...all, ...melds[p].flatMap((m) => m.tiles)];
      return scoreHand({
        concealed, melds: melds[p].map((m) => ({ type: m.type, t: m.t })), win: tile >> 2, tsumo, riichi: riichi[p],
        roundWind: 27 + ((round / 4) | 0), seatWind: 27 + ((p - oya + 4) % 4), dealer: p === oya,
        doraInd: dora.map((x) => x >> 2), uraInd: ura.map((x) => x >> 2), aka: ids.filter((x) => isRedId(x, true)).length, ...extra,
      });
    };
    const agari = (who, from, tile, r) => {
      const tsumo = who === from;
      const delta = [0, 0, 0, 0];
      for (let q = 0; q < 4; q++) {
        if (q === who) continue;
        if (tsumo) delta[q] = -((who === oya ? r.each : q === oya ? r.oyaPay : r.koPay) + honba * 100);
        else if (q === from) delta[q] = -(r.ron + honba * 300);
      }
      delta[who] = -delta.reduce((a, b) => a + b, 0) + sticks * 1000;
      const hand = sortIds(tsumo ? hands[who] : [...hands[who], tile]);
      const yaku = [], yakuman = [];
      for (const n of r.yaku) {
        if (r.yakuman) yakuman.push(YAKU_NAMES.indexOf(n));
        else if (n.startsWith("ドラ")) yaku.push(52, Number(n.slice(2)));
        else if (n.startsWith("裏ドラ")) yaku.push(53, Number(n.slice(3)));
        else if (n.startsWith("赤")) yaku.push(54, Number(n.slice(1)));
        else {
          let id = YAKU_NAMES.indexOf(n);
          if (n === "場風") id = 14 + ((round / 4) | 0);
          if (n === "自風") id = 10 + ((who - oya + 4) % 4);
          const han = { 立直: 1, 両立直: 2 }[n] ?? 1;
          yaku.push(id, han);
        }
      }
      // 翻数の合計を点数計算と合わせる
      if (!r.yakuman) {
        let total = 0;
        for (let i = 1; i < yaku.length; i += 2) total += yaku[i];
        if (r.han > total) yaku[1] += r.han - total;
      }
      const sc = scores.flatMap((s, i) => [s / 100, delta[i] / 100]);
      for (let i = 0; i < 4; i++) scores[i] += delta[i];
      sticks = 0;
      const codes = melds[who].map((m) => m.code);
      out.push(`<AGARI ba="${honba},0" hai="${hand}"${codes.length ? ` m="${codes}"` : ""} machi="${tile}" ten="${r.fu},${r.total},0" ${r.yakuman ? `yakuman="${yakuman}"` : `yaku="${yaku}"`} doraHai="${dora}"${riichi[who] ? ` doraHaiUra="${ura}"` : ""} who="${who}" fromWho="${from}" sc="${sc}" />`);
      return { dealerKeeps: who === oya };
    };

    const best = (p) => {
      const vis = new Array(34).fill(0);
      for (const id of hands[p]) vis[id >> 2]++;
      for (let q = 0; q < 4; q++) {
        for (const d of rivers[q]) vis[d >> 2]++;
        for (const m of melds[q]) for (const id of m.tiles) vis[id >> 2]++;
      }
      const c = countsOf(hands[p]);
      const list = [];
      for (let t = 0; t < 34; t++) {
        if (!c[t]) continue;
        c[t]--;
        const u = ukeire(c, melds[p].length, vis);
        c[t]++;
        const ids = hands[p].filter((x) => x >> 2 === t);
        const tile = ids.find((x) => !isRedId(x, true)) ?? ids[0];
        list.push({ t, tile, sh: u.shanten, n: u.total });
      }
      const doraT = dora.map((d) => doraOf(d >> 2));
      list.sort((a, b) => a.sh - b.sh || b.n - a.n || doraT.includes(a.t) - doraT.includes(b.t));
      return list;
    };

    while (!result) {
      const p = turn;
      if (needDraw) {
        if (live <= 0) break;
        const tile = rinshan ? dead.splice(10, 1)[0] : wall.pop();
        live--;
        hands[p] = [...hands[p], tile];
        last = tile;
        out.push(`<${"TUVW"[p]}${tile}/>`);
        const r = winInfo(p, tile, true, { rinshan, haitei: live === 0 && !rinshan });
        rinshan = false;
        if (r) { result = agari(p, p, tile, r); break; }
        const c = countsOf(hands[p]);
        // 暗槓・加槓
        const quad = c.findIndex((n) => n === 4);
        const added = melds[p].find((m) => m.type === "pon" && c[m.t] > 0);
        if (live > 4 && !riichi[p] && (quad >= 0 || added) && rnd(10) < 4) {
          if (quad >= 0) {
            const tiles = hands[p].filter((x) => x >> 2 === quad);
            hands[p] = hands[p].filter((x) => x >> 2 !== quad);
            const code = tiles[0] << 8;
            melds[p].push({ type: "ankan", t: quad, tiles, code });
            out.push(`<N who="${p}" m="${code}" />`);
          } else {
            const id = hands[p].find((x) => x >> 2 === added.t);
            hands[p] = hands[p].filter((x) => x !== id);
            added.code = (added.code & ~8) | 16;
            added.type = "kakan";
            added.tiles = [...added.tiles, id];
            out.push(`<N who="${p}" m="${added.code}" />`);
          }
          const nd = dead[dora.length];
          ura.push(dead[5 + dora.length]);
          dora.push(nd);
          out.push(`<DORA hai="${nd}" />`);
          rinshan = true;
          continue;
        }
      }
      // 打牌
      let discard, declare = false;
      if (riichi[p]) discard = last;
      else {
        const list = best(p);
        let pick = list[0];
        if (rnd(100) < style[p].noise * 100) pick = list[Math.min(list.length - 1, 1 + rnd(3))];
        const threat = [0, 1, 2, 3].find((q) => q !== p && riichi[q]);
        if (threat !== undefined && pick.sh >= 1 && rnd(100) >= style[p].push * 100) {
          const safe = list.find((x) => passed[threat].has(x.t) || rivers[threat].some((d) => d >> 2 === x.t)) ||
            list.find((x) => x.t >= 27 || isYaochu(x.t));
          if (safe) pick = safe;
        }
        discard = pick.tile;
        const closed = melds[p].every((m) => m.type === "ankan");
        declare = closed && pick.sh === 0 && pick.n > 0 && scores[p] >= 1000 && live >= 4 && rnd(10) < 8;
      }
      if (declare) out.push(`<REACH who="${p}" step="1"/>`);
      hands[p] = sortIds(hands[p].filter((x) => x !== discard));
      rivers[p].push(discard);
      out.push(`<${"DEFG"[p]}${discard}/>`);
      for (let q = 0; q < 4; q++) if (riichi[q]) passed[q].add(discard >> 2);

      // ロン
      const order = [1, 2, 3].map((k) => (p + k) % 4);
      for (const q of order) {
        const c = countsOf(hands[q]);
        c[discard >> 2]++;
        if (shanten(c, melds[q].length) !== -1) continue;
        const waits = ukeire(countsOf(hands[q]), melds[q].length, new Array(34).fill(0)).tiles.map((x) => x.t);
        if (waits.some((t) => rivers[q].some((d) => d >> 2 === t) || passed[q].has(t))) continue;
        const r = winInfo(q, discard, false, { haitei: live === 0 });
        if (r) { result = agari(q, p, discard, r); break; }
      }
      if (result) break;
      if (declare) {
        riichi[p] = true;
        scores[p] -= 1000;
        sticks++;
        out.push(`<REACH who="${p}" ten="${scores.map((s) => s / 100)}" step="2"/>`);
      }

      // 鳴き
      let called = false;
      const t = discard >> 2;
      for (const q of order) {
        if (live <= 4 || riichi[q] || rnd(100) >= style[q].call * 100) continue;
        const same = hands[q].filter((x) => x >> 2 === t);
        const yakuhai = t >= 31 || t === 27 + ((round / 4) | 0) || t === 27 + ((q - oya + 4) % 4);
        const before = shanten(countsOf(hands[q]), melds[q].length);
        const offset = (p - q + 4) % 4;
        const apply = (use, meld) => {
          const rest = hands[q].filter((x) => !use.includes(x));
          hands[q] = rest;
          melds[q].push(meld);
          out.push(`<N who="${q}" m="${meld.code}" />`);
          turn = q;
          called = true;
        };
        const better = (use) => {
          const c = countsOf(hands[q].filter((x) => !use.includes(x)));
          let m = 9;
          for (let k = 0; k < 34; k++) if (c[k]) { c[k]--; m = Math.min(m, shanten(c, melds[q].length + 1)); c[k]++; }
          return m < before;
        };
        const hasYaku = melds[q].some((m) => m.yaku) || yakuhai || (!isYaochu(t) && hands[q].filter((x) => isYaochu(x >> 2)).length <= 1);
        if (same.length >= 2 && hasYaku && better(same.slice(0, 2))) {
          const use = same.slice(0, 2);
          const tiles = sortIds([...use, discard]);
          const unused = [0, 1, 2, 3].find((i) => !tiles.includes(t * 4 + i));
          const code = ((t * 3 + tiles.indexOf(discard)) << 9) | (unused << 5) | 8 | offset;
          apply(use, { type: "pon", t, tiles, code, yaku: yakuhai });
          break;
        }
        if (offset === 3 && t < 27 && hasYaku) {
          const n = t % 9;
          for (const s of [n, n - 1, n - 2]) {
            if (s < 0 || s > 6) continue;
            const base = t - n + s;
            const need = [base, base + 1, base + 2].filter((x) => x !== t);
            const use = need.map((x) => hands[q].find((id) => id >> 2 === x));
            if (use.some((x) => x === undefined) || !better(use)) continue;
            const tiles = sortIds([...use, discard]);
            const pt = (((base / 9) | 0) * 7 + (base % 9)) * 3 + tiles.indexOf(discard);
            const code = (pt << 10) | ((tiles[0] & 3) << 3) | ((tiles[1] & 3) << 5) | ((tiles[2] & 3) << 7) | 4 | 3;
            apply(use, { type: "chi", t: base, tiles, code });
            break;
          }
          if (called) break;
        }
      }
      if (called) { needDraw = false; continue; }
      turn = (p + 1) % 4;
      needDraw = true;
    }

    if (!result) {
      const tenpai = [0, 1, 2, 3].map((q) => shanten(countsOf(hands[q]), melds[q].length) === 0);
      const n = tenpai.filter(Boolean).length;
      const delta = tenpai.map((x) => (n === 0 || n === 4 ? 0 : x ? 3000 / n : -3000 / (4 - n)));
      const sc = scores.flatMap((s, i) => [s / 100, delta[i] / 100]);
      for (let i = 0; i < 4; i++) scores[i] += delta[i];
      out.push(`<RYUUKYOKU ba="${honba},${sticks}" sc="${sc}" ${tenpai.map((x, i) => (x ? `hai${i}="${hands[i]}"` : "")).join(" ")} />`);
      honba++;
      if (!tenpai[oya]) round++;
    } else if (result.dealerKeeps) honba++;
    else { honba = 0; round++; }
  }
  // 終局の点数を最後の結果に付ける
  const i = out.length - 1;
  out[i] = out[i].replace(/ ?\/>$/, ` owari="${scores.flatMap((s) => [s / 100, ((s - 25000) / 1000).toFixed(1)])}" />`);
  return out.join("") + "</mjloggm>";
}

export const sampleId = (i) => `20260101${String(i % 24).padStart(2, "0")}gm-0009-0000-${i.toString(16).padStart(8, "0")}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = Number(process.argv[2] || 12);
  const games = [];
  for (let i = 0; i < n; i++) games.push({ id: sampleId(i), xml: makeGame(i + 1) });
  writeFileSync(new URL("../src/sample-data.js", import.meta.url), `// tools/make-sample.mjs が作った架空の対局\nexport const SAMPLE_GAMES = ${JSON.stringify(games)};\n`);
  console.log("games:", n, "bytes:", JSON.stringify(games).length);
}
