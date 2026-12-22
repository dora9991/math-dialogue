/* バスケ シーン — 内蔵の曲（モチベーションビデオの うしろに流す。js/sc-motiv.js）
   音のファイルは持たず、その場で作る（Web Audio。4小節×2 の くり返し）。だから 容量も 著作権の心配も ない。自分の曲を入れるときは、使わない
   ■ SC.tune.make(kind) → Promise<AudioBuffer>（くり返し用）。kind：'hot'（熱い）| 'fun'（楽しい）| 'heart'（感動）
     SC.tune.notes(kind)：楽譜（テスト用。DOM なし）→ { bpm, len, ev: [{ t, d, w（音色）, f（周波数）, g（強さ） }] } */
(function (root) {
  'use strict';
  const SC = root.SC = root.SC || {};
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  /* 和音：低い音と 3つの音（MIDI 番号） */
  const CH = { Am: [45, 57, 60, 64], F: [41, 57, 60, 65], C: [48, 55, 60, 64], G: [43, 55, 59, 62], Em: [40, 55, 59, 64], Dm: [38, 57, 62, 65] };
  const SONG = {
    hot: { bpm: 142, bars: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'G'] },
    fun: { bpm: 122, bars: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'] },
    heart: { bpm: 78, bars: ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'] }
  };
  const LEAD = {          // 旋律（小節ごとに [拍, 長さ, 音]）
    hot: [[], [], [], [], [[0, 1, 76], [1, 0.5, 74], [1.5, 1, 72], [3, 1, 69]], [[0, 1.5, 72], [2, 1, 74], [3, 1, 76]], [[0, 1, 77], [1, 1, 76], [2, 2, 72]], [[0, 1.5, 74], [1.5, 1.5, 71], [3, 1, 74]]],
    fun: [[[0, 0.5, 76], [0.75, 0.5, 79], [1.5, 0.5, 76], [2.5, 0.5, 72]], [[0, 0.5, 74], [0.75, 0.5, 79], [1.5, 1, 74]], [[0, 0.5, 72], [0.75, 0.5, 76], [1.5, 0.5, 72], [2.5, 0.5, 69]], [[0, 0.5, 69], [1, 0.5, 72], [2, 1.5, 77]],
      [[0, 0.5, 76], [0.75, 0.5, 79], [1.5, 0.5, 84], [2.5, 0.5, 79]], [[0, 0.5, 79], [0.75, 0.5, 74], [1.5, 1, 71]], [[0, 0.5, 72], [1, 0.5, 77], [2, 1, 81]], [[0, 1, 79], [1.5, 0.5, 77], [2.5, 1, 74]]],
    heart: [[[0, 2, 72], [2, 1, 76], [3, 1, 77]], [[0, 3, 74]], [[0, 2, 71], [2, 2, 79]], [[0, 3, 76]], [[0, 2, 77], [2, 1, 76], [3, 1, 72]], [[0, 2, 74], [2, 2, 79]], [[0, 4, 76]], [[0, 3, 72]]]
  };
  function notes(kind) {
    const S = SONG[kind] || SONG.hot, k = SONG[kind] ? kind : 'hot', b = 60 / S.bpm, ev = [];
    const put = (bar, beat, d, w, f, g) => ev.push({ t: (bar * 4 + beat) * b, d: d * b, w, f, g });
    S.bars.forEach((c, i) => {
      const [lo, x, y, z] = CH[c], half = i >= 4;
      if (k === 'hot') {
        for (let q = 0; q < 4; q++) { put(i, q, 0.4, 'kick', 0, 1); if (q % 2) put(i, q, 0.4, 'snare', 0, 0.8); }
        for (let q = 0; q < 8; q++) { put(i, q / 2, 0.42, 'bass', hz(lo), 0.55); put(i, q / 2, 0.1, 'hat', 0, q % 2 ? 0.35 : 0.2); }
        [[0, 0.9], [1.5, 0.4], [2.5, 1.2]].forEach(([at, d]) => [x - 12, x, y, z].forEach((m) => put(i, at, d, 'saw', hz(m), 0.13)));
        if (i === 3 || i === 7) [2, 2.5, 3, 3.25, 3.5, 3.75].forEach((q) => put(i, q, 0.2, 'snare', 0, 0.55));
      } else if (k === 'fun') {
        [0, 2, 2.5].forEach((q) => put(i, q, 0.4, 'kick', 0, 0.9)); [1, 3].forEach((q) => put(i, q, 0.3, 'clap', 0, 0.7));
        for (let q = 0; q < 8; q++) put(i, q / 2, 0.08, 'hat', 0, q % 2 ? 0.3 : 0.14);
        [0, 1.5, 2, 3.5].forEach((q) => put(i, q, 0.4, 'bass', hz(lo), 0.5));
        [0.5, 1.5, 2.5, 3.5].forEach((q) => [x, y, z].forEach((m) => put(i, q, 0.3, 'pluck', hz(m + 12), 0.13)));
      } else {
        [x, y, z].forEach((m) => put(i, 0, 4, 'pad', hz(m), 0.1)); put(i, 0, 4, 'pad', hz(lo), 0.16);
        [lo + 12, x, y, z, y + 12, z, y, x].forEach((m, q) => put(i, q / 2, 1.4, 'piano', hz(m), 0.22));
        if (half) { put(i, 0, 0.5, 'kick', 0, 0.5); put(i, 2, 0.4, 'snare', 0, 0.22); }
      }
      (LEAD[k][i] || []).forEach(([at, d, m]) => put(i, at, d, k === 'hot' ? 'lead' : k === 'fun' ? 'pluck' : 'piano', hz(m), k === 'hot' ? 0.2 : k === 'fun' ? 0.3 : 0.42));
    });
    return { bpm: S.bpm, len: S.bars.length * 4 * b, ev };
  }
  SC.tune = { notes, kinds: Object.keys(SONG) };
  const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
  if (!OAC) return;

  const RATE = 44100, cache = {};
  function make(kind) {
    if (cache[kind]) return cache[kind];
    const S = notes(kind), n = Math.round(S.len * RATE), tail = 2;
    const ctx = new OAC(2, n + tail * RATE, RATE);
    const master = ctx.createDynamicsCompressor(); master.connect(ctx.destination);
    const nb = ctx.createBuffer(1, RATE, RATE), nd = nb.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < RATE; i++) { seed = (seed * 16807) % 2147483647; nd[i] = seed / 1073741824 - 1; }
    const env = (t, a, d, g) => { const v = ctx.createGain(); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0001, t + a + d); v.connect(master); return v; };
    const osc = (type, f, t, len, out, det) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.connect(out); o.start(t); o.stop(t + len); return o; };
    const filt = (type, f, out) => { const q = ctx.createBiquadFilter(); q.type = type; q.frequency.value = f; q.connect(out); return q; };
    const noise = (t, len, out) => { const s = ctx.createBufferSource(); s.buffer = nb; s.connect(out); s.start(t, 0, len); };
    S.ev.forEach((e) => {
      const { t, d, f, g } = e;
      if (e.w === 'kick') { const o = osc('sine', 150, t, 0.3, env(t, 0.002, 0.26, g)); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
      else if (e.w === 'snare') { noise(t, 0.2, filt('highpass', 1400, env(t, 0.001, 0.16, g * 0.55))); osc('triangle', 190, t, 0.12, env(t, 0.001, 0.09, g * 0.4)); }
      else if (e.w === 'clap') noise(t, 0.2, filt('bandpass', 1700, env(t, 0.004, 0.15, g * 0.9)));
      else if (e.w === 'hat') noise(t, 0.06, filt('highpass', 7500, env(t, 0.001, 0.04, g * 0.5)));
      else if (e.w === 'bass') osc('sawtooth', f, t, d + 0.1, filt('lowpass', 420, env(t, 0.005, d, g)));
      else if (e.w === 'saw') { const o = filt('lowpass', 2200, env(t, 0.01, d, g)); osc('sawtooth', f, t, d + 0.1, o, -7); osc('sawtooth', f, t, d + 0.1, o, 7); }
      else if (e.w === 'lead') { const o = filt('lowpass', 3200, env(t, 0.02, d * 1.2, g)); osc('square', f, t, d * 1.3, o, 4); osc('sawtooth', f, t, d * 1.3, o, -5); }
      else if (e.w === 'pluck') osc('triangle', f, t, 0.5, env(t, 0.004, Math.max(0.18, d), g));
      else if (e.w === 'pad') { const v = ctx.createGain(); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + d * 0.35); v.gain.linearRampToValueAtTime(0.0001, t + d + 0.4); v.connect(master); const o = filt('lowpass', 1100, v); osc('sawtooth', f, t, d + 0.5, o, -6); osc('sawtooth', f, t, d + 0.5, o, 6); }
      else { osc('sine', f, t, d + 0.8, env(t, 0.004, d + 0.6, g)); osc('triangle', f * 2, t, d, env(t, 0.003, d * 0.5, g * 0.25)); }
    });
    cache[kind] = new Promise((res, rej) => {
      ctx.oncomplete = (e) => res(e.renderedBuffer);
      const p = ctx.startRendering();
      if (p && p.then) p.then(res, rej);
    }).then((full) => {
      // おわりの余韻を はじめに重ねて、つなぎ目が分からないように
      const out = ctx.createBuffer(2, n, RATE);
      for (let c = 0; c < 2; c++) { const a = full.getChannelData(c), b = out.getChannelData(c); for (let i = 0; i < n; i++) b[i] = a[i] + (n + i < a.length ? a[n + i] : 0); }
      return out;
    });
    cache[kind].catch(() => { delete cache[kind]; });
    return cache[kind];
  }
  SC.tune.make = make;
})(typeof window !== 'undefined' ? window : globalThis);
