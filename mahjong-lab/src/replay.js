// 局を1手ずつ再生する
import { sortIds, typeOf } from "./tiles.js";

export function initState(kyoku) {
  return {
    hands: kyoku.haipai.map(sortIds),
    melds: [[], [], [], []],
    rivers: [[], [], [], []],
    riichi: [null, null, null, null], // {turn, index} 立直成立後
    declaring: -1,
    passed: [new Set(), new Set(), new Set(), new Set()], // 立直後に通った牌
    scores: kyoku.scores.slice(),
    sticks: kyoku.sticks,
    doraInd: kyoku.doraInd.slice(),
    wall: 70,
    draw: null,
    lastDiscard: null,
    afterKan: false,
  };
}

export function applyEvent(st, ev) {
  if (ev.type === "draw") {
    st.hands[ev.p] = [...st.hands[ev.p], ev.tile];
    st.draw = ev.tile;
    st.wall--;
  } else if (ev.type === "discard") {
    const tsumogiri = st.draw === ev.tile;
    st.hands[ev.p] = sortIds(st.hands[ev.p].filter((x) => x !== ev.tile));
    st.rivers[ev.p].push({ tile: ev.tile, tsumogiri, riichi: st.declaring === ev.p, called: false });
    st.draw = null;
    st.lastDiscard = { p: ev.p, tile: ev.tile };
    for (let q = 0; q < 4; q++) if (st.riichi[q]) st.passed[q].add(typeOf(ev.tile));
    if (st.declaring === ev.p) st.declaring = -2 - ev.p; // 宣言牌を切った
    st.afterKan = false;
  } else if (ev.type === "riichi") {
    if (ev.step === 1) st.declaring = ev.p;
    else {
      st.riichi[ev.p] = { turn: st.rivers[ev.p].length };
      st.scores[ev.p] -= 1000;
      st.sticks++;
      st.declaring = -1;
    }
  } else if (ev.type === "call") {
    const m = ev.meld;
    const p = ev.p;
    const used = m.type === "kakan" ? [m.added] : m.type === "ankan" ? m.tiles : m.tiles.filter((x) => x !== m.called);
    st.hands[p] = st.hands[p].filter((x) => !used.includes(x));
    if (m.type === "kakan") {
      st.melds[p] = st.melds[p].map((x) => (x.type === "pon" && x.t === m.t ? { ...m, from: x.from, called: x.called } : x));
    } else {
      st.melds[p] = [...st.melds[p], m];
      if (m.type !== "ankan") {
        const r = st.rivers[m.from];
        if (r.length) r[r.length - 1].called = true;
      }
    }
    if (m.type === "daiminkan" || m.type === "ankan" || m.type === "kakan") st.afterKan = true;
    st.draw = null;
  } else if (ev.type === "dora") {
    st.doraInd.push(ev.ind);
  }
}

// seat から見えている枚数（自分の手牌込み）
export function visibleCounts(st, seat) {
  const v = new Array(34).fill(0);
  for (const id of st.hands[seat]) v[id >> 2]++;
  for (let p = 0; p < 4; p++) {
    for (const d of st.rivers[p]) if (!d.called) v[d.tile >> 2]++;
    for (const m of st.melds[p]) for (const id of m.tiles) v[id >> 2]++;
  }
  for (const id of st.doraInd) v[id >> 2]++;
  return v;
}

export function snapshot(st) {
  return {
    hands: st.hands.map((h) => h.slice()),
    melds: st.melds.map((m) => m.slice()),
    rivers: st.rivers.map((r) => r.map((d) => ({ ...d }))),
    riichi: st.riichi.map((r) => (r ? { ...r } : null)),
    passed: st.passed.map((s) => new Set(s)),
    scores: st.scores.slice(),
    sticks: st.sticks,
    doraInd: st.doraInd.slice(),
    wall: st.wall,
    draw: st.draw,
    lastDiscard: st.lastDiscard,
  };
}
